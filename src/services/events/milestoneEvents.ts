import type { ActiveEvent, RouteStop } from '../../types';
import { isRealCityStop } from '../../utils/routeHelpers';
import { statisticsRules } from '../statistics/statisticsRules';

/** Round-number thresholds for algorithmically generated milestone events. Extend these arrays to add more — no other code needs to change. */
export const COUNTRY_MILESTONE_THRESHOLDS = [10, 25, 50, 75];
export const CITY_MILESTONE_THRESHOLDS = [50, 100, 150, 200];
export const PRESENT_MILESTONE_THRESHOLDS = [500_000_000, 1_000_000_000, 2_000_000_000];

/**
 * Generates "Nth country visited" and "Nth city visited" milestone events by
 * scanning the route for the stop at which each threshold is first reached,
 * and "X presents delivered" milestones from the (time-proportional)
 * presents formula. Purely a function of `route` and
 * `totalDurationSeconds` — deterministic and shared by every visitor, and
 * extending the threshold lists above is the only change needed to add
 * more without touching the tracking engine.
 */
export function generateMilestoneEvents(route: RouteStop[], totalDurationSeconds: number): ActiveEvent[] {
  const events: ActiveEvent[] = [];
  const seenCountries = new Set<string>();
  let citiesSoFar = 0;

  for (const stop of route) {
    if (!isRealCityStop(stop)) continue;
    citiesSoFar += 1;
    const countriesBefore = seenCountries.size;
    seenCountries.add(stop.countryCode);
    const newCountryReached = seenCountries.size > countriesBefore;

    if (CITY_MILESTONE_THRESHOLDS.includes(citiesSoFar)) {
      events.push({
        id: `milestone-cities-${citiesSoFar}`,
        trigger: 'milestone',
        triggerValue: `cities-${citiesSoFar}`,
        type: 'presentMilestone',
        title: `${citiesSoFar} cities visited!`,
        descriptionTemplate: 'event-city-milestone',
        occursAtSeconds: stop.arrivalOffsetSeconds,
      });
    }

    if (newCountryReached && COUNTRY_MILESTONE_THRESHOLDS.includes(seenCountries.size)) {
      events.push({
        id: `milestone-countries-${seenCountries.size}`,
        trigger: 'milestone',
        triggerValue: `countries-${seenCountries.size}`,
        type: 'countryMilestone',
        title: `${seenCountries.size} countries visited!`,
        descriptionTemplate: 'event-country-milestone',
        occursAtSeconds: stop.arrivalOffsetSeconds,
      });
    }
  }

  for (const threshold of PRESENT_MILESTONE_THRESHOLDS) {
    if (threshold > statisticsRules.totalPresentsTarget) continue;
    events.push({
      id: `milestone-presents-${threshold}`,
      trigger: 'milestone',
      triggerValue: `presents-${threshold}`,
      type: 'presentMilestone',
      title: `${Intl.NumberFormat(undefined, { notation: 'compact' }).format(threshold)} presents delivered!`,
      descriptionTemplate: 'event-present-milestone',
      occursAtSeconds: (threshold / statisticsRules.totalPresentsTarget) * totalDurationSeconds,
    });
  }

  return events;
}
