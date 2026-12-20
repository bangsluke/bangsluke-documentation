/**
 * Cloudflare Web Analytics plugin for Docusaurus.
 * Injects the Cloudflare beacon in production only, when ANALYTICS_PROVIDER is "cloudflare" (the default) or "both"
 * and a beacon token is set (option `token` or env CF_BEACON_TOKEN).
 * spa: true counts client-side page changes, which Docusaurus uses between docs pages.
 * The beacon is added by a small inline script, only on the production host (option `hosts` or env
 * CF_PRODUCTION_HOST, comma-separated; default bangsluke-documentation.netlify.app) and never in an automated
 * browser (navigator.webdriver), so deploy previews, localhost and test runs aren't counted.
 */
const { parseAnalyticsProvider, providerIncludesCloudflare } = require('./analytics-provider');

const BEACON_SRC = 'https://static.cloudflareinsights.com/beacon.min.js';
const DEFAULT_PRODUCTION_HOSTS = ['bangsluke-documentation.netlify.app'];

function normaliseHost(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/[/?#:].*$/, '')
    .replace(/^www\./, '');
}

function parseProductionHosts(value) {
  const hosts = String(value || '').split(',').map(normaliseHost).filter(Boolean);
  return hosts.length ? hosts : DEFAULT_PRODUCTION_HOSTS.slice();
}

function beaconLoaderScript(token, hosts) {
  const js = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
  return `(function(){try{if(navigator.webdriver)return;var h=location.hostname.toLowerCase().replace(/^www\\./,"");if(${js(hosts)}.indexOf(h)<0)return;var s=document.createElement("script");s.defer=true;s.src=${js(BEACON_SRC)};s.setAttribute("data-cf-beacon",${js(JSON.stringify({ token, spa: true }))});document.head.appendChild(s);}catch(e){}})();`;
}

/** @type {import('@docusaurus/types').PluginModule} */
function cloudflareWebAnalyticsPlugin(context, options = {}) {
  const { token = process.env.CF_BEACON_TOKEN, hosts = parseProductionHosts(process.env.CF_PRODUCTION_HOST) } = options;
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
            innerHTML: beaconLoaderScript(token, hosts),
          },
        ],
      };
    },
  };
}

module.exports = cloudflareWebAnalyticsPlugin;
module.exports.parseProductionHosts = parseProductionHosts;
module.exports.beaconLoaderScript = beaconLoaderScript;
