# Deploy and cutover (Cloudflare)

Nothing in this document has been executed. Each step needs an explicit owner go-ahead.

## One-time setup

1. Owner creates a Cloudflare account (free plan) and adds `sab.me` as a site. Cloudflare imports the existing GoDaddy records (currently: `A` apex → GoDaddy hosting, `www` CNAME → apex; no MX/TXT).
2. Owner changes the nameservers at the GoDaddy registrar to the two Cloudflare nameservers shown. Propagation: minutes to 24 h. The old site keeps serving meanwhile because the imported `A` record still points at GoDaddy.
3. `npx wrangler login` (owner's browser), then `npm run build && npx wrangler deploy` publishes `dist/` as a Worker with static assets, on a `*.workers.dev` preview hostname.
4. Run the e2e suite against the preview hostname; owner reviews it.

## Cutover

5. In the Cloudflare dashboard, attach `sab.me` and `www.sab.me` as custom domains of the Worker. Cloudflare replaces the apex `A` record automatically.
6. Verify `https://sab.me`, `https://www.sab.me`, `/resume/sabarish-krishnamoorthi-resume.pdf`, `/robots.txt`, `/sitemap-index.xml`, and that `/life-lessons/anything/` returns 404 with the retirement note.
7. Submit the sitemap in Google Search Console (owner's account).

## Rollback

Detach the custom domain and restore the `A` record to the GoDaddy IP, or switch nameservers back at GoDaddy. Keep GoDaddy hosting alive for 30 days after cutover, then cancel it and delete the WordPress install.

## Status: live (launched 2026-12-06)

- `https://sab.me` serves this site from the `sab-me` Worker as a Cloudflare custom domain, declared in `wrangler.jsonc`. Nameservers are Cloudflare's.
- Verified on the live domain at launch: all routes 200, the two-page résumé PDF, security headers, legacy blog and WordPress paths return 404 with the retirement note, `/feed` redirects to the sitemap, 62 of 62 Playwright tests in Chromium and mobile Chrome.
- `https://www.sab.me` also serves the site through a DNS record managed in the dashboard, not by `wrangler.jsonc`. Pages declare `https://sab.me` as canonical. Adding `www` to `routes` fails while that record exists.
- The `workers.dev` address is disabled, which happens automatically once `routes` is set.
- The old WordPress install on GoDaddy is untouched and unreachable from the domain. Its origin address was 50.63.176.67.

### Follow-ups in the Cloudflare dashboard (owner)

1. SSL/TLS, then Edge Certificates: turn on **Always Use HTTPS**. At launch, plain `http://sab.me` answered 200 without redirecting.
2. Rules, then Redirect Rules: redirect `www.sab.me/*` to `https://sab.me/$1` with status 301, so there is one address.
3. After 30 days without problems: cancel GoDaddy hosting and delete the WordPress install.
4. Submit `https://sab.me/sitemap-index.xml` in Google Search Console.

### What the launch taught

- Cloudflare will not attach a custom domain while a DNS record it did not create exists for that hostname. Delete the imported record first; the hostname does not resolve until the deploy completes.
- A deploy that lists several custom domains is applied partially when one fails.
- Rollback: remove the `routes` entry and deploy, then recreate an `A` record for `sab.me` pointing at the old origin address.

## Repository secrets

- `BANNED_TERMS`: contents of `.private/banned-terms.txt`. Required by CI; set it before the first push.

## Notes

- Static hosting cannot emit HTTP 410 for retired blog URLs; they return 404 via the custom page. Search engines treat both as removal signals.
- `public/_headers` sets CSP and security headers; `public/_redirects` sends old feed and sitemap URLs to the new sitemap.
- A GitHub repository plus Cloudflare's Git integration (or `wrangler deploy` from CI with an API token stored as a GitHub secret) can automate deploys after the first manual one. Not configured yet.
