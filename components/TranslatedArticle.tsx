import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { articleDateToIso, policyArticleSlugs, type Article } from '@/data/articles';
import { getArticleBody, getArticleMeta, localizeHtmlLinks } from '@/data/i18n/articles';
import { BRAND, SITE, localeUrl } from '@/i18n/metadata';
import type { Locale } from '@/i18n/routing';

export default async function TranslatedArticle({
  article,
  locale,
}: {
  article: Article;
  locale: Locale;
}) {
  const { slug, heroImage } = article;
  const body = getArticleBody(slug, locale);
  if (!body) notFound();
  const meta = getArticleMeta(slug, locale);
  const nav = await getTranslations('nav');
  const html = localizeHtmlLinks(body.bodyHtml, locale);
  const url = localeUrl(locale, `/blog/${slug}`);
  const policyPage = policyArticleSlugs.has(slug);
  const date = articleDateToIso(body.date);
  const dateDisplay = new Date(date).toLocaleDateString(locale, {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
  });

  const blogPostingSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: body.title,
    description: meta.excerpt,
    inLanguage: locale,
    datePublished: date,
    image: heroImage ? `${SITE}${heroImage}` : undefined,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    author: { '@type': 'Organization', name: BRAND, url: SITE },
    publisher: { '@id': `${SITE}/#organization` },
  };
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: nav('home'), item: localeUrl(locale) },
      { '@type': 'ListItem', position: 2, name: nav('blog'), item: localeUrl(locale, '/blog') },
      { '@type': 'ListItem', position: 3, name: body.title, item: url },
    ],
  };

  return (
    <div className="min-h-screen bg-jira-background">
      {!policyPage && (
        <>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingSchema) }} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
        </>
      )}

      <SiteHeader active="blog" />

      <nav aria-label="Breadcrumb" className="container mx-auto px-4 pt-4 sm:pt-6">
        <ol className="flex items-center flex-wrap gap-1 text-sm text-jira-textSecondary">
          <li><Link href="/" className="hover:text-jira-blue transition-colors">{nav('home')}</Link></li>
          <li><span aria-hidden="true" className="mx-1">/</span></li>
          <li><Link href="/blog" className="hover:text-jira-blue transition-colors">{nav('blog')}</Link></li>
        </ol>
      </nav>

      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <article className="card p-8">
          {!policyPage && <time dateTime={date} className="text-sm text-jira-textSecondary block mb-4">{dateDisplay}</time>}
          <h1 className="text-4xl font-bold text-jira-darkBlue mb-8">{body.title}</h1>
          <div dangerouslySetInnerHTML={{ __html: html }} />
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
