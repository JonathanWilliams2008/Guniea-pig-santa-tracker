import { describe, expect, it } from 'vitest';
import type { RouteStop } from '../../types';
import { CITY_MILESTONE_THRESHOLDS, COUNTRY_MILESTONE_THRESHOLDS, generateMilestoneEvents } from './milestoneEvents';

function stop(partial: Partial<RouteStop> & Pick<RouteStop, 'id' | 'order' | 'countryCode' | 'arrivalOffsetSeconds'>): RouteStop {
  return {
    city: partial.id,
    country: 'Testland',
    latitude: 0,
    longitude: 0,
    departureOffsetSeconds: partial.arrivalOffsetSeconds,
    description: '',
    eventIds: [],
    ...partial,
  };
}

// 60 "cities" across 15 distinct countries (4 cities per country), plus North Pole bookends.
function buildRoute(): RouteStop[] {
  const stops: RouteStop[] = [stop({ id: 'np-depart', order: 0, countryCode: 'XN', arrivalOffsetSeconds: 0 })];
  for (let i = 0; i < 60; i++) {
    const countryIndex = Math.floor(i / 4);
    stops.push(
      stop({
        id: `city-${i}`,
        order: i + 1,
        countryCode: `C${countryIndex}`,
        arrivalOffsetSeconds: (i + 1) * 100,
      }),
    );
  }
  stops.push(stop({ id: 'np-return', order: 61, countryCode: 'XN', arrivalOffsetSeconds: 6200 }));
  return stops;
}

describe('generateMilestoneEvents', () => {
  const route = buildRoute();
  const events = generateMilestoneEvents(route, 10000);

  it('generates exactly one event per city-count threshold reached', () => {
    const cityEvents = events.filter((e) => e.id.startsWith('milestone-cities-'));
    const reachableThresholds = CITY_MILESTONE_THRESHOLDS.filter((t) => t <= 60);
    expect(cityEvents).toHaveLength(reachableThresholds.length);
    expect(new Set(cityEvents.map((e) => e.id)).size).toBe(cityEvents.length); // no duplicates
  });

  it('generates exactly one event per country-count threshold reached, with no duplicate firing while the count plateaus', () => {
    // 60 cities / 4 per country = 15 distinct countries total.
    const countryEvents = events.filter((e) => e.id.startsWith('milestone-countries-'));
    const reachableThresholds = COUNTRY_MILESTONE_THRESHOLDS.filter((t) => t <= 15);
    expect(countryEvents).toHaveLength(reachableThresholds.length);
    expect(new Set(countryEvents.map((e) => e.id)).size).toBe(countryEvents.length);
  });

  it('places each milestone event at the correct stop\'s arrival time', () => {
    const cities50 = events.find((e) => e.id === 'milestone-cities-50');
    expect(cities50?.occursAtSeconds).toBe(50 * 100);
  });

  it('is deterministic', () => {
    expect(generateMilestoneEvents(route, 10000)).toEqual(generateMilestoneEvents(route, 10000));
  });
});
