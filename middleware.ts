import createMiddleware from 'next-intl/middleware';
import { hasLocale } from 'next-intl';
import { NextResponse, type NextRequest } from 'next/server';
import { legacyBlogRedirects } from './data/articles';
import { defaultLocale, localePath, routing } from './i18n/routing';

const localize = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  const segments = request.nextUrl.pathname.split('/').slice(1);
  const prefix = segments[0];
  const hasPrefix = hasLocale(routing.locales, prefix);
  const [section, slug, ...rest] = hasPrefix ? segments.slice(1) : segments;

  if (section === 'blog' && !rest.length && Object.hasOwn(legacyBlogRedirects, slug)) {
    const url = request.nextUrl.clone();
    url.pathname = localePath(hasPrefix ? prefix : defaultLocale, legacyBlogRedirects[slug]);
    return NextResponse.redirect(url, 308);
  }

  return localize(request);
}

export const config = {
  // Match all pathnames except API routes, Next internals, and any file with an
  // extension (ads.txt, robots.txt, sitemap.xml, llms.txt, *.webp, og-image.png …).
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
