import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { buildPageMetadata, DEFAULT_SOCIAL_IMAGE, localeUrl, SITE } from '@/i18n/metadata';
import CalculatorClient from './CalculatorClient';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: 'meta' });
  return buildPageMetadata(locale, '/calculator', t('calculatorTitle'), t('calculatorDescription'));
}

export default async function CalculatorPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('meta');
  const url = localeUrl(locale, '/calculator');
  const webApplication = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${url}#webapp`,
    name: t('calculatorTitle'),
    description: t('calculatorDescription'),
    url,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: 0 },
    publisher: { '@id': `${SITE}/#organization` },
    image: `${SITE}${DEFAULT_SOCIAL_IMAGE}`,
    inLanguage: locale,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webApplication) }} />
      <CalculatorClient />
    </>
  );
}
