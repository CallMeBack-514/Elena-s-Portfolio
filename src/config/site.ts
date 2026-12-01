// Site-wide settings.
//
// LAUNCHED stays false until /sdd-release, after build step 2b and Elena's
// review of every English and Italian text. While false, every page and
// every response carries noindex. Flip it in its own PR, and only once
// `npm run check:launch` passes.
export const LAUNCHED = false;

// Canonical origin for absolute URLs (hreflang, Open Graph). Keep in sync
// with `site` in astro.config.mjs. The site is hosted on Cloudflare Workers
// static assets (wrangler.jsonc), not Pages; swap this for the custom
// domain once one is attached.
export const SITE_ORIGIN = "https://elena-meyer.alexandre-diaz-rta.workers.dev";

export const NAME = "Elena Meyer";
