# Host on Cloudflare Pages, not Vercel

The site must be free to host. Vercel's free (Hobby) plan is limited to personal, non-commercial use, and a portfolio meant to win paid commissions sits in a grey area; Cloudflare Pages' free plan permits commercial use, has unlimited bandwidth, per-PR previews and Astro support, and also gives us a free scheduler (Cron Triggers) with no inactivity cut-off. Chosen before anything was deployed, so the switch cost nothing. No custom domain: the site lives on a free `*.pages.dev` subdomain.

## Considered Options

- Vercel (original plan) — rejected for the licence grey area.
- Netlify — viable, but Cloudflare's scheduler also solves ADR-0003.

## Amendment, 2026-12-01

The decision to host on Cloudflare stands; the product within Cloudflare
changed. The first deploy went to **Workers static assets**
(`wrangler.jsonc` serving `dist/`), not Pages, because Cloudflare now
directs new static projects to Workers — every reason above (commercial
use, unlimited bandwidth, Astro support, Cron Triggers) applies equally.
The address is therefore a free `*.workers.dev` subdomain,
`elena-meyer.alexandre-diaz-rta.workers.dev`, rather than `*.pages.dev`.
One constraint is specific to this path: static assets are capped at
25 MiB per file, which set the Thèse audio's bitrate (see
`specs/tech-stack.md`).
