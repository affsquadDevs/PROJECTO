import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { routing, isIndexed } from '@/i18n/routing';
import { SITE, BRAND } from '@/i18n/metadata';
import GoogleTagManager from '@/components/GoogleTagManager';
import '../globals.css';

const inter = Inter({ subsets: ['latin'] });

const ADSENSE_CLIENT = 'ca-pub-2980943706375055';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    metadataBase: new URL(SITE),
    title: { default: BRAND, template: `%s | ${BRAND}` },
    applicationName: BRAND,
    icons: { icon: '/icon.svg', apple: '/logo.png' },
    robots: {
      index: isIndexed(locale),
      follow: true,
      googleBot: { index: isIndexed(locale), follow: true, 'max-image-preview': 'large' },
    },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html lang={locale}>
      <head>
        {/* Initialize Consent Mode before Google Tag Manager runs. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('consent', 'default', {
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                analytics_storage: 'denied',
                wait_for_update: 500
              });
            `,
          }}
        />
        {process.env.PROJECTO_ADSENSE_ENABLED === 'true' && (
          <>
            <meta name="google-adsense-account" content={ADSENSE_CLIENT} />
            {/* Check the browser origin before loading AdSense and its privacy messages. */}
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  if (window.location.origin === ${JSON.stringify(SITE)}) {
                    const script = document.createElement('script');
                    script.async = true;
                    script.crossOrigin = 'anonymous';
                    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}';
                    document.head.appendChild(script);
                  }
                `,
              }}
            />
          </>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              '@id': `${SITE}/#organization`,
              name: BRAND,
              url: `${SITE}/`,
              logo: { '@type': 'ImageObject', url: `${SITE}/logo.png` },
              sameAs: [
                'https://www.facebook.com/people/Projecto-Calculator/61586748986123/',
                'https://www.instagram.com/projecto_calculator/',
                'https://www.youtube.com/@projecto_calculator',
                'https://www.threads.com/@projecto_calculator',
              ],
            }),
          }}
        />
      </head>
      <body className={inter.className}>
        <NextIntlClientProvider>
          <GoogleTagManager />
          <noscript>
            <iframe
              src="https://www.googletagmanager.com/ns.html?id=GTM-NHQZVH2P"
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
