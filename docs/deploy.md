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

## Repository secrets

- `BANNED_TERMS`: contents of `.private/banned-terms.txt`. Required by CI; set it before the first push.

## Notes

- Static hosting cannot emit HTTP 410 for retired blog URLs; they return 404 via the custom page. Search engines treat both as removal signals.
- `public/_headers` sets CSP and security headers; `public/_redirects` sends old feed and sitemap URLs to the new sitemap.
- A GitHub repository plus Cloudflare's Git integration (or `wrangler deploy` from CI with an API token stored as a GitHub secret) can automate deploys after the first manual one. Not configured yet.
