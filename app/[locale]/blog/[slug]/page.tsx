import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { articleDateToIso, articles as articleList, legacyBlogRedirects, policyArticleSlugs } from '@/data/articles';
import { getArticleLocales, getArticleMeta } from '@/data/i18n/articles';
import { routing, defaultLocale } from '@/i18n/routing';
import { buildPageMetadata } from '@/i18n/metadata';
import BlogArticleContent, { RICH_ENGLISH_SLUGS } from './ArticleContent';
import TranslatedArticle from '@/components/TranslatedArticle';

// Only known article slugs are valid; everything else 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  const slugs = articleList
    .filter(({ slug, isCostEstimate }) => !isCostEstimate && !Object.hasOwn(legacyBlogRedirects, slug))
    .map(({ slug }) => slug);
  return routing.locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

function resolveArticlePage(locale: string, slug: string) {
  if (!hasLocale(routing.locales, locale)) notFound();

  const article = articleList.find((a) => a.slug === slug && !a.isCostEstimate);
  const availableLocales = getArticleLocales(slug);
  if (!article || !availableLocales.length) notFound();
  if (!availableLocales.includes(locale)) redirect(`/blog/${slug}`);

  return { locale, article, availableLocales };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: requestedLocale, slug } = await params;
  const { locale, article, availableLocales } = resolveArticlePage(requestedLocale, slug);

  const meta = getArticleMeta(slug, locale);
  // Strip any brand suffix; the layout title template appends it once.
  const title = meta.title.replace(/\s*\|\s*Projec?k?to.*$/i, '').trim();
  const policyPage = policyArticleSlugs.has(slug);

  return buildPageMetadata(locale, `/blog/${slug}`, title, meta.excerpt, {
    type: policyPage ? 'website' : 'article',
    publishedTime: policyPage ? undefined : articleDateToIso(article.date),
    image: article.heroImage,
    availableLocales,
  });
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: requestedLocale, slug } = await params;
  const { locale, article } = resolveArticlePage(requestedLocale, slug);
  setRequestLocale(locale);

  // English renders from the original rich JSX where one exists; generated posts
  // (and every non-default locale) render from the translated/HTML source.
  if (locale === defaultLocale && RICH_ENGLISH_SLUGS.has(slug)) {
    return <BlogArticleContent slug={slug} />;
  }
  return <TranslatedArticle article={article} locale={locale} />;
}
