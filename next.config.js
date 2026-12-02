const createNextIntlPlugin = require('next-intl/plugin');

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Keep the blog pagination's canonical and hreflang links in the document head.
  htmlLimitedBots: /.*/,
};

module.exports = withNextIntl(nextConfig);
