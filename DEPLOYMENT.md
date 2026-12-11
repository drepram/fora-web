# Automatic deployment

Every push to `main` builds the site and deploys `dist/` to the `forum-rangkai` Cloudflare Pages project. The workflow can also be started manually from the GitHub Actions tab.

## Required GitHub secret

Add `CLOUDFLARE_API_TOKEN` under **Repository settings → Secrets and variables → Actions**. Create a Cloudflare API token with Account-level **Cloudflare Pages: Edit** permission for the account that owns the `forum-rangkai` Pages project.

The Cloudflare account ID is configured in `.github/workflows/deploy.yml`. Do not commit the API token.
