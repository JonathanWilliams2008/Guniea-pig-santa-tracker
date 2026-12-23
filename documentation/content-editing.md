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

Character profiles, event definitions and news templates live under
`src/data/characters/`, `src/data/events/` and `src/data/news/`
respectively — each a plain TypeScript data file, edited directly (no
generator script needed, since there's no derived timing to recompute).

### Characters

Edit `src/data/characters/characters.ts`. Each `Character` needs an `id`
(used elsewhere to reference it, e.g. an event's `characterId`), `name`,
`role`, `biography`, `funFacts`, `personality`, an `imageAssetKey`
pointing at an entry in `src/config/assetManifest.ts`, a `displayOrder`
and `isActive` (set `false` to hide a character without deleting it).
They're shown in `CountdownView`'s "Meet the crew" section.

### Events

Edit `src/data/events/events.ts`. Each `TrackerEvent` fires at a point
determined by its `trigger`:

- `'routeStop'` — `triggerValue` is a route stop `id` (from
  `src/data/route/route.ts`); the event fires at that stop's arrival time.
- `'journeyOffset'` — `triggerValue` is a literal number of elapsed
  seconds.
- `'milestone'` — currently only `'halfway'` is recognised (fires at
  `totalDurationSeconds / 2`).

Set `descriptionTemplate` to the `id` of a matching entry in
`src/data/news/templates.ts` (triggerType `'event'` or `'milestone'`),
optionally `characterId` (must match a character's `id`) to fill
`{characterName}`, and `statisticEffects` to nudge a statistic (e.g.
reindeer snacks) beyond its baseline formula.

Round-number "Nth country/city visited" and "X presents delivered"
milestones don't need hand-authored events — they're generated
automatically by `src/services/events/milestoneEvents.ts` by scanning the
route. Add more thresholds by extending the `*_MILESTONE_THRESHOLDS`
arrays there; no other code needs to change.

### News templates

Edit `src/data/news/templates.ts`. Arrival templates (`triggerType:
'arrival'`) are assigned to every real-city stop deterministically (by
`src/services/news/arrivalNews.ts`, hashing the stop's `id`), cycling
through variants so repeated phrasing is avoided — add more variants
there to increase variety. Event/milestone templates are matched 1:1
against a `TrackerEvent`'s `descriptionTemplate` field; add a new
template with a matching `id` whenever you add a new kind of event.
Placeholders are plain `{variableName}` tokens filled in by
`src/services/news/fillTemplate.ts` — an unmatched placeholder renders as
an empty string, so keep each template's `variables` list accurate.

The combined, deterministic "breaking news" feed shown on the live view
(`src/services/news/generateNewsFeed.ts`) recomputes from scratch on every
call — there's no persisted state to go stale or get out of sync between
visitors.
