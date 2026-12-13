/**
 * Cloudflare Web Analytics plugin for Docusaurus.
 * Injects the Cloudflare beacon in production only, when ANALYTICS_PROVIDER is "cloudflare" (the default) or "both"
 * and a beacon token is set (option `token` or env CF_BEACON_TOKEN).
 * spa: true counts client-side page changes, which Docusaurus uses between docs pages.
 */
const { parseAnalyticsProvider, providerIncludesCloudflare } = require('./analytics-provider');

const BEACON_SRC = 'https://static.cloudflareinsights.com/beacon.min.js';

/** @type {import('@docusaurus/types').PluginModule} */
function cloudflareWebAnalyticsPlugin(context, options = {}) {
  const { token = process.env.CF_BEACON_TOKEN } = options;
  const isProduction = process.env.NODE_ENV === 'production';
  const enabled = providerIncludesCloudflare(parseAnalyticsProvider(process.env.ANALYTICS_PROVIDER));

  return {
    name: 'cloudflare-web-analytics',

    injectHtmlTags() {
      if (!isProduction || !enabled || !token) {
        return {};
      }
      return {
        headTags: [
          {
            tagName: 'script',
            attributes: {
              src: BEACON_SRC,
              defer: true,
              'data-cf-beacon': JSON.stringify({ token, spa: true }),
            },
          },
        ],
      };
    },
  };
}

module.exports = cloudflareWebAnalyticsPlugin;
