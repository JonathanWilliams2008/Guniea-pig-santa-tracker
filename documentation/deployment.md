# Deployment (GitHub Pages)

The site is a static build deployed to GitHub Pages — there is no backend
or database. Every visitor's browser calculates the same journey from the
same published, version-controlled data (route, schedule, characters,
events, news templates), so "deploying" is the only way the published
journey changes.

## One-time setup

1. In the repository: **Settings → Pages → Build and deployment → Source**,
   select **GitHub Actions**.
2. Add the `VITE_MAPBOX_TOKEN` repository secret — see
   [`mapbox-setup.md`](./mapbox-setup.md).
3. Confirm the Vite `base` path in `vite.config.ts` matches the repository
   name **exactly, including letter case** (it defaults to
   `/Guniea-pig-santa-tracker/`). GitHub Pages serves asset paths
   case-sensitively, so a mismatched case here loads the page but 404s
   every JS/CSS asset — a blank white screen rather than an error.
   If the repository is renamed, or the site moves to a custom domain,
   update it (or set the `BASE_PATH` env var in the workflow) to match.

## Normal deployment

Push to `main`. `.github/workflows/deploy.yml` runs the test suite, builds
the production bundle, and publishes it to GitHub Pages automatically.
There is no manual build/upload step.

## Important: this is a redeploy-to-change system

Because the journey is static, version-controlled data:

- Editing `src/data/route/*`, `src/data/characters/*`,
  `src/data/events/*` or `src/data/news/*` and pushing to `main` is the
  only way to change the published route, characters, events or news
  copy.
- There is no live admin panel that writes back to the repository. A
  future "configuration preview" tool could, at most, produce a
  downloadable file or a diff for the site owner to commit — it must not
  (and does not) expose a public write API or repository credentials.

## Verifying a deployment from a clean checkout

```bash
git clone <repo-url>
cd Guniea-pig-santa-tracker
npm ci
cp .env.example .env.local   # add a Mapbox token for local map testing
npm test
npm run build
npm run preview
```
