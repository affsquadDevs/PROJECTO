import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { articleDateToIso, articles, legacyBlogRedirects } from '@/data/articles';
import { getArticleMeta } from '@/data/i18n/articles';
import { getLocalizedApp } from '@/data/i18n/cost';
import type { Locale } from '@/i18n/routing';
import { buildPageMetadata } from '@/i18n/metadata';
import BlogListing, { blogPagePath, type BlogListItem } from './BlogListing';

const ARTICLES_PER_PAGE = 10;

const sortedArticles = articles
  .filter(({ slug }) => !legacyBlogRedirects[slug])
  .sort((a, b) => articleDateToIso(b.date).localeCompare(articleDateToIso(a.date)));
const totalPages = Math.ceil(sortedArticles.length / ARTICLES_PER_PAGE);

type BlogProps = {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

function getPage(value: string | string[] | undefined): number {
  if (value === undefined) return 1;
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) notFound();

  const page = Number(value);
  if (page > totalPages) notFound();
  return page;
}

export async function generateMetadata({
  params,
  searchParams,
}: BlogProps): Promise<Metadata> {
  const page = getPage((await searchParams).page);
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return buildPageMetadata(locale, blogPagePath(page), t('blogTitle'), t('blogDescription'));
}

export default async function BlogPage({
  params,
  searchParams,
}: BlogProps) {
  const page = getPage((await searchParams).page);
  const { locale } = await params;
  setRequestLocale(locale);
  const tc = await getTranslations('costPage');
  const start = (page - 1) * ARTICLES_PER_PAGE;

  const list: BlogListItem[] = sortedArticles.slice(start, start + ARTICLES_PER_PAGE).map((a) => {
    const dateTime = articleDateToIso(a.date);
    if (a.isCostEstimate) {
      const app = getLocalizedApp(a.slug, locale);
      return {
        slug: a.slug,
        isCostEstimate: true,
        date: a.date,
        dateTime,
        heroImage: a.heroImage,
        title: app ? tc('heroTitle', { name: app.appName }) : a.title,
        excerpt: app?.description ?? a.excerpt,
      };
    }
    const meta = getArticleMeta(a.slug, locale);
    return { slug: a.slug, date: a.date, dateTime, heroImage: a.heroImage, title: meta.title, excerpt: meta.excerpt };
  });

  return <BlogListing articles={list} currentPage={page} totalPages={totalPages} />;
}
