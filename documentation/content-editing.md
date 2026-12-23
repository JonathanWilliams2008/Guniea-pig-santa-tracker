# Editing the route, characters, events and news

All journey content is version-controlled static data under `src/data/`.
Editing it and redeploying (see [`deployment.md`](./deployment.md)) is the
only way to change what's published — there is no live admin write path.

## Editing the route

The published route (`src/data/route/route.ts`) is a **generated file** —
do not edit it directly. Instead:

1. Edit the curated city list in `src/data/route/cities.ts` (add, remove
   or reorder `{ city, country, countryCode, latitude, longitude }`
   entries). Keep the ordering roughly westward from the International
   Date Line, matching the traditional Santa-tracking path.
2. Run:

   ```bash
   npm run generate-route
   ```

   This recomputes every stop's `id`, `order`, `arrivalOffsetSeconds` and
   `departureOffsetSeconds` from great-circle distance between consecutive
   cities, so the whole route always fits exactly within the configured
   journey duration (`durationHours` in `src/config/trackerConfig.ts`).
   The script validates the result (`validateRoute`) and refuses to write
   an invalid route.
3. Run `npm test` — `src/data/route/route.test.ts` checks the generated
   route's structural integrity (valid, hundreds of stops, fits the
   24-hour window, deterministic).
4. Commit the regenerated `route.ts` alongside your `cities.ts` change.

To change how much dwell time each stop gets, or the North Pole's
coordinates, edit the constants near the top of
`scripts/generate-route.ts`.

### Changing the journey schedule

Start date/time, timezone and duration live in `src/config/trackerConfig.ts`
(`schedule`). Changing `durationHours` changes the total seconds the route
generator has to distribute stops across — re-run `npm run generate-route`
after any such change.

## Characters, events and news

Character profiles, event definitions and news templates will live under
`src/data/characters/`, `src/data/events/` and `src/data/news/`
respectively (added in a later development phase) — each a plain
TypeScript data file, edited directly (no generator script needed, since
there's no derived timing to recompute). This section will be expanded
once those are in place.
