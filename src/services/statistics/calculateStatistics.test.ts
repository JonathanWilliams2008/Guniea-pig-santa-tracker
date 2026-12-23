import { describe, expect, it } from 'vitest';
import type { RouteStop } from '../../types';
import { computeTrackingState } from '../tracking';
import { calculateFinalStatistics, calculateStatistics, distanceTravelledKm } from './calculateStatistics';
import { statisticsRules } from './statisticsRules';

function stop(partial: Partial<RouteStop> & Pick<RouteStop, 'id' | 'order' | 'latitude' | 'longitude' | 'arrivalOffsetSeconds' | 'departureOffsetSeconds'>): RouteStop {
  return {
    city: partial.id,
    country: 'Testland',
    countryCode: 'TT',
    description: '',
    eventIds: [],
    ...partial,
  };
}

const total = 1000;
const route: RouteStop[] = [
  stop({ id: 'north-pole-departure', order: 0, latitude: 90, longitude: 0, arrivalOffsetSeconds: 0, departureOffsetSeconds: 0, countryCode: 'XN' }),
  stop({ id: 'a', order: 1, latitude: 0, longitude: 0, arrivalOffsetSeconds: 250, departureOffsetSeconds: 250, countryCode: 'AA' }),
  stop({ id: 'b', order: 2, latitude: 0, longitude: 10, arrivalOffsetSeconds: 500, departureOffsetSeconds: 500, countryCode: 'BB' }),
  stop({ id: 'c', order: 3, latitude: 0, longitude: 20, arrivalOffsetSeconds: 750, departureOffsetSeconds: 750, countryCode: 'BB' }),
  stop({ id: 'north-pole-return', order: 4, latitude: 90, longitude: 0, arrivalOffsetSeconds: 1000, departureOffsetSeconds: 1000, countryCode: 'XN' }),
];

describe('calculateStatistics', () => {
  it('has zero visited cities/countries/distance at the very start', () => {
    const state = computeTrackingState(route, 0, total);
    const stats = calculateStatistics(route, state);
    expect(stats.citiesVisited).toBe(0);
    expect(stats.countriesVisited).toBe(0);
    expect(stats.distanceTravelledKm).toBe(0);
    expect(stats.presentsDelivered).toBe(0);
    expect(stats.reindeerSnacksConsumed).toBe(0);
    expect(stats.hayConsumedKg).toBe(0);
  });

  it('counts a city as visited once its arrival instant is reached, with no double counting', () => {
    const justArrived = computeTrackingState(route, 250, total);
    const stats = calculateStatistics(route, justArrived);
    expect(stats.citiesVisited).toBe(1);
    expect(stats.reindeerSnacksConsumed).toBe(statisticsRules.reindeerSnacksPerCity);
  });

  it('deduplicates countries visited across stops sharing a country code', () => {
    const atC = computeTrackingState(route, 750, total);
    const stats = calculateStatistics(route, atC);
    expect(stats.citiesVisited).toBe(3); // a, b, c
    expect(stats.countriesVisited).toBe(2); // AA, BB (b and c share BB)
  });

  it('never produces negative values', () => {
    const state = computeTrackingState(route, -500, total);
    const stats = calculateStatistics(route, state);
    expect(stats.citiesVisited).toBeGreaterThanOrEqual(0);
    expect(stats.distanceTravelledKm).toBeGreaterThanOrEqual(0);
    expect(stats.presentsDelivered).toBeGreaterThanOrEqual(0);
  });

  it('excludes the North Pole bookend stops from city/country counts even when "visited"', () => {
    const atEnd = computeTrackingState(route, 1000, total);
    const stats = calculateStatistics(route, atEnd);
    expect(stats.citiesVisited).toBe(3); // not 5 — the two North Pole stops are excluded
  });

  it('is deterministic for the same route and state', () => {
    const state = computeTrackingState(route, 400, total);
    expect(calculateStatistics(route, state)).toEqual(calculateStatistics(route, state));
  });

  it('final statistics reach the full presents target and full city/country counts', () => {
    const final = calculateFinalStatistics(route, total);
    expect(final.presentsDelivered).toBe(statisticsRules.totalPresentsTarget);
    expect(final.citiesVisited).toBe(3);
    expect(final.countriesVisited).toBe(2);
  });

  it('current statistics never exceed final statistics at any point in the journey', () => {
    const final = calculateFinalStatistics(route, total);
    for (const elapsed of [0, 100, 250, 400, 600, 900, 1000]) {
      const state = computeTrackingState(route, elapsed, total);
      const current = calculateStatistics(route, state);
      expect(current.presentsDelivered).toBeLessThanOrEqual(final.presentsDelivered);
      expect(current.distanceTravelledKm).toBeLessThanOrEqual(final.distanceTravelledKm);
      expect(current.citiesVisited).toBeLessThanOrEqual(final.citiesVisited);
    }
  });
});

describe('distanceTravelledKm', () => {
  it('increases monotonically with elapsed time', () => {
    let previous = 0;
    for (const elapsed of [0, 100, 300, 500, 700, 1000]) {
      const state = computeTrackingState(route, elapsed, total);
      const distance = distanceTravelledKm(route, state);
      expect(distance).toBeGreaterThanOrEqual(previous);
      previous = distance;
    }
  });
});
