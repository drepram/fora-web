# Automatic deployment

Every push to `main` builds the site and deploys `dist/` to the `forum-rangkai` Cloudflare Pages project. The workflow can also be started manually from the GitHub Actions tab.

## Required GitHub secret

Add `CLOUDFLARE_API_TOKEN` under **Repository settings → Secrets and variables → Actions**. Create a Cloudflare API token with Account-level **Cloudflare Pages: Edit** permission for the account that owns the `forum-rangkai` Pages project.

The Cloudflare account ID is configured in `.github/workflows/deploy.yml`. Do not commit the API token.

## Search engines and link previews

`npm run build` also runs `prerender.mjs`. It writes one HTML file per page into `dist/`, each with its own title, description, canonical URL, link-preview tags and structured data, and it writes `sitemap.xml`, `robots.txt` and `404.html`.

The canonical URLs and the sitemap use `https://forum-rangkai.pages.dev`. When the site moves to its own domain, set `SITE_URL` for the build step, for example `SITE_URL=https://example.org npm run build`.

Each session's link-preview image is `public/og/<slug>.png` (1200×630). A session without one uses `public/og/default.png`.
