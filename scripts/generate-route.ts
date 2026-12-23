/**
 * Regenerates `src/data/route/route.ts` from the curated city list in
 * `src/data/route/cities.ts`.
 *
 * Timing is distributed proportionally to great-circle distance between
 * consecutive stops (so Santa doesn't travel at wildly different implied
 * speeds between a short hop and a long ocean crossing), plus a small fixed
 * dwell time at every stop, all rescaled to fit exactly within the
 * configured journey duration.
 *
 * Run with `npm run generate-route` after editing cities.ts.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { haversineDistanceKm } from '../src/utils/geo';
import { rawCities } from '../src/data/route/cities';
import { trackerConfig } from '../src/config/trackerConfig';
import { validateRoute } from '../src/services/tracking/validateRoute';
import type { RouteStop } from '../src/types';

const __dirname = dirname(fileURLToPath(import.meta.url));

const NORTH_POLE = { city: 'North Pole', country: 'Santa Guinea Pig Workshop', countryCode: 'XN', latitude: 84.0, longitude: -40.0 };
const DWELL_SECONDS_PER_STOP = 30;
const TOTAL_DURATION_SECONDS = trackerConfig.schedule.durationHours * 3600;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function makeId(city: string, countryCode: string, usedIds: Set<string>): string {
  const base = `${slugify(city)}-${countryCode.toLowerCase()}`;
  let id = base;
  let suffix = 2;
  while (usedIds.has(id)) {
    id = `${base}-${suffix}`;
    suffix += 1;
  }
  usedIds.add(id);
  return id;
}

function buildStops(): RouteStop[] {
  const points = [NORTH_POLE, ...rawCities, NORTH_POLE];
  const legDistances: number[] = [];
  for (let i = 1; i < points.length; i++) {
    legDistances.push(haversineDistanceKm(points[i - 1], points[i]));
  }

  const totalDistanceKm = legDistances.reduce((sum, d) => sum + d, 0);
  const totalDwellSeconds = DWELL_SECONDS_PER_STOP * (points.length - 2); // not counting the two North Pole bookends
  const travelSecondsBudget = TOTAL_DURATION_SECONDS - totalDwellSeconds;

  if (travelSecondsBudget <= 0) {
    throw new Error('Dwell time at every stop exceeds the total journey duration; reduce DWELL_SECONDS_PER_STOP or the city count.');
  }

  const usedIds = new Set<string>();
  const stops: RouteStop[] = [];
  let cumulativeSeconds = 0;

  points.forEach((point, index) => {
    const isFirst = index === 0;
    const isLast = index === points.length - 1;
    const arrivalOffsetSeconds = isFirst ? 0 : cumulativeSeconds;
    const dwell = isFirst || isLast ? 0 : DWELL_SECONDS_PER_STOP;
    const departureOffsetSeconds = isLast ? TOTAL_DURATION_SECONDS : arrivalOffsetSeconds + dwell;

    const id = isFirst
      ? makeId('north-pole-departure', 'xn', usedIds)
      : isLast
        ? makeId('north-pole-return', 'xn', usedIds)
        : makeId(point.city, point.countryCode, usedIds);

    stops.push({
      id,
      order: index,
      city: point.city,
      country: point.country,
      countryCode: point.countryCode,
      latitude: point.latitude,
      longitude: point.longitude,
      arrivalOffsetSeconds: Math.round(arrivalOffsetSeconds),
      departureOffsetSeconds: Math.round(isLast ? TOTAL_DURATION_SECONDS : departureOffsetSeconds),
      description: isFirst
        ? "Santa Guinea Pig departs the North Pole workshop, sleigh packed with hay and presents."
        : isLast
          ? 'Santa Guinea Pig returns home to the North Pole workshop, journey complete.'
          : `A festive stop in ${point.city}, ${point.country}.`,
      eventIds: [],
    });

    if (!isLast) {
      const legKm = legDistances[index];
      const legSeconds = totalDistanceKm > 0 ? (legKm / totalDistanceKm) * travelSecondsBudget : 0;
      cumulativeSeconds = departureOffsetSeconds + legSeconds;
    }
  });

  // Floating point rounding can leave the final stop a few seconds off the
  // exact journey duration; pin it exactly so the route always fits.
  stops[stops.length - 1].arrivalOffsetSeconds = TOTAL_DURATION_SECONDS;
  stops[stops.length - 1].departureOffsetSeconds = TOTAL_DURATION_SECONDS;

  return stops;
}

function main() {
  const stops = buildStops();
  const result = validateRoute(stops, TOTAL_DURATION_SECONDS);
  if (!result.valid) {
    console.error('Generated route failed validation:');
    for (const error of result.errors) {
      console.error(`  [${error.code}] ${error.message}`);
    }
    process.exit(1);
  }

  const header = `/**
 * GENERATED FILE — do not edit by hand.
 * Produced by \`npm run generate-route\` from \`src/data/route/cities.ts\`.
 * Re-run that script after changing the curated city list or the journey
 * duration in \`src/config/trackerConfig.ts\`.
 */
import type { RouteStop } from '../../types';

export const routeStops: RouteStop[] = `;

  const outputPath = resolve(__dirname, '../src/data/route/route.ts');
  writeFileSync(outputPath, `${header}${JSON.stringify(stops, null, 2)};\n`, 'utf-8');
  console.log(`Generated ${stops.length} route stops (${(stops.length - 2)} cities) -> ${outputPath}`);
}

main();
