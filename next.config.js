const createNextIntlPlugin = require('next-intl/plugin');
const { PHASE_PRODUCTION_BUILD } = require('next/constants');

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

/** @param {string} phase */
module.exports = (phase) => withNextIntl({
  reactStrictMode: true,
  // Keep the blog pagination's canonical and hreflang links in the document head.
  htmlLimitedBots: /.*/,
  env: {
    // Freeze the serving project's deployment decision into the build.
    PROJECTO_ADSENSE_ENABLED: String(
      phase === PHASE_PRODUCTION_BUILD &&
      process.env.VERCEL === '1' &&
      process.env.VERCEL_ENV === 'production' &&
      process.env.VERCEL_TARGET_ENV === 'production' &&
      process.env.VERCEL_PROJECT_ID === 'prj_Q3tSBQBeztm3w8ikgrktcdekyLJi'
    ),
  },
});
