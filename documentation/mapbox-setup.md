# Mapbox setup

The tracker map is built on [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js/guides/). You need a free Mapbox account and a **public** access token.

## 1. Create an account and token

1. Sign up at <https://account.mapbox.com/>.
2. Go to **Tokens** in your Mapbox account.
3. Create a new token (or use the default public token).
4. Restrict the token to your site's URL(s), e.g.:
   - `https://<your-username>.github.io/*`
   - `http://localhost:*` (for local development)

   Restricting the token's allowed URLs is the main protection against
   abuse of a token that is, by necessity, visible in browser code — it is
   a *public* token, not a secret.

## 2. Configure it locally

Copy `.env.example` to `.env.local` and paste the token in:

```bash
cp .env.example .env.local
```

```
VITE_MAPBOX_TOKEN=pk.your_public_token_here
```

`.env.local` is git-ignored and never committed.

## 3. Configure it for the deployed (GitHub Pages) site

The GitHub Actions workflow in `.github/workflows/deploy.yml` reads the
token from a repository secret named `VITE_MAPBOX_TOKEN` and bakes it into
the production build at build time (Vite env vars are build-time only —
there is no server to read them from at request time on static hosting).

In the GitHub repository: **Settings → Secrets and variables → Actions →
New repository secret**, name `VITE_MAPBOX_TOKEN`, value your public token.

This is still a public token embedded in the shipped JavaScript bundle —
anyone can view it in the browser. That is expected and normal for Mapbox
GL JS; the URL restriction from step 1 is what limits its use elsewhere.

## 4. Usage and pricing

Mapbox's free tier covers a generous number of map loads per month, which
is more than sufficient for a small family site. Mapbox's pricing and
terms can change — check <https://www.mapbox.com/pricing> and
<https://www.mapbox.com/legal/tos> before relying on this for anything
beyond light personal use, and keep an eye on usage in the Mapbox account
dashboard.

## 5. If the token is missing or invalid

The app detects a missing token (`src/config/env.ts`) and renders a
friendly fallback message instead of a broken map, so the rest of the site
(countdown, characters, statistics) still works without Mapbox configured.
