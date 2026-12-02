import type { MetadataRoute } from 'next';
import { articles, legacyBlogRedirects } from '@/data/articles';
import { getAllAppSlugs } from '@/data/appEstimates';
import { getArticleLocales } from '@/data/i18n/articles';
import { indexedLocales, type Locale } from '@/i18n/routing';
import { buildLanguageAlternates } from '@/i18n/metadata';

function routes(): { path: string; availableLocales?: Locale[] }[] {
  const staticPaths = ['', '/calculator', '/blog', '/about', '/contact', '/cookie-policy'];
  const blogPaths = articles
    .filter(({ slug, isCostEstimate }) => !isCostEstimate && !Object.hasOwn(legacyBlogRedirects, slug))
    .map(({ slug }) => ({ path: `/blog/${slug}`, availableLocales: getArticleLocales(slug) }));
  const costPaths = getAllAppSlugs().map((slug) => ({ path: `/cost-to-build/${slug}` }));
  return [...staticPaths.map((path) => ({ path })), ...blogPaths, ...costPaths];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const { path, availableLocales } of routes()) {
    const languages = buildLanguageAlternates(path, availableLocales);
    for (const locale of indexedLocales) {
      const url = languages[locale];
      if (url) entries.push({ url, alternates: { languages } });
    }
  }

  return entries;
}
