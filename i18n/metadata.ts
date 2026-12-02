import type { Metadata } from 'next';
import { defaultLocale, indexedLocales, isIndexed, localePath, type Locale } from './routing';

export const SITE = 'https://projecto-calculator.com';
export const BRAND = 'Projecto Calculator';
export const DEFAULT_SOCIAL_IMAGE = '/og-image.png';

export function localeUrl(locale: Locale, path = ''): string {
  return `${SITE}${localePath(locale, path)}`;
}

export function buildLanguageAlternates(path: string, availableLocales: readonly Locale[] = indexedLocales) {
  const languages: Record<string, string> = {};
  for (const locale of indexedLocales) {
    if (availableLocales.includes(locale)) languages[locale] = localeUrl(locale, path);
  }
  if (languages[defaultLocale]) languages['x-default'] = languages[defaultLocale];
  return languages;
}

export function buildPageMetadata(
  locale: Locale,
  path: string,
  title: string,
  description: string,
  {
    type = 'website',
    image = DEFAULT_SOCIAL_IMAGE,
    publishedTime,
    availableLocales = indexedLocales,
  }: {
    type?: 'article' | 'website';
    image?: string;
    publishedTime?: string;
    availableLocales?: readonly Locale[];
  } = {},
): Metadata {
  const url = localeUrl(locale, path);
  const { language, region } = new Intl.Locale(locale).maximize();
  const social = {
    title,
    description,
    url,
    siteName: BRAND,
    locale: `${language}_${region}`,
    images: image === DEFAULT_SOCIAL_IMAGE
      ? [{ url: image, width: 1200, height: 630, alt: BRAND }]
      : [{ url: image }],
  };

  return {
    title: path === '' ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
      languages: isIndexed(locale) ? buildLanguageAlternates(path, availableLocales) : undefined,
    },
    openGraph: type === 'article'
      ? { ...social, type, publishedTime }
      : { ...social, type },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}
