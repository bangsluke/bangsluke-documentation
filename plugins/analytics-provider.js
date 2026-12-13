/**
 * Which analytics provider the site uses: Cloudflare Web Analytics, Umami, both, or none.
 *
 * Read from ANALYTICS_PROVIDER at build time (redeploy after changing it). A missing or unknown value counts as
 * "cloudflare". The Umami plugin is kept: setting this to "umami" (or "both") brings its script back.
 */
const PROVIDERS = ['cloudflare', 'umami', 'both', 'none'];

function parseAnalyticsProvider(value) {
  const v = String(value || '').trim().toLowerCase();
  return PROVIDERS.includes(v) ? v : 'cloudflare';
}

function providerIncludesCloudflare(provider) {
  return provider === 'cloudflare' || provider === 'both';
}

function providerIncludesUmami(provider) {
  return provider === 'umami' || provider === 'both';
}

module.exports = { parseAnalyticsProvider, providerIncludesCloudflare, providerIncludesUmami };
