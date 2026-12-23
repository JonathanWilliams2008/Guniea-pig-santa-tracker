import { describe, expect, it } from 'vitest';
import type { RouteStop } from '../types';
import { getNextArrivalStop, isRealCityStop, NORTH_POLE_COUNTRY_CODE } from './routeHelpers';

function stop(overrides: Partial<RouteStop>): RouteStop {
  return {
    id: 'x',
    order: 0,
    city: 'City',
    country: 'Country',
    countryCode: 'CC',
    latitude: 0,
    longitude: 0,
    arrivalOffsetSeconds: 0,
    departureOffsetSeconds: 0,
    description: '',
    eventIds: [],
    ...overrides,
  };
}

describe('isRealCityStop', () => {
  it('treats the North Pole bookend stops as not real cities', () => {
    expect(isRealCityStop(stop({ countryCode: NORTH_POLE_COUNTRY_CODE }))).toBe(false);
  });

  it('treats any other country code as a real city', () => {
    expect(isRealCityStop(stop({ countryCode: 'FR' }))).toBe(true);
  });
});

describe('getNextArrivalStop', () => {
  const route = [
    stop({ id: 'a', order: 0, city: 'A', arrivalOffsetSeconds: 0, departureOffsetSeconds: 0 }),
    stop({ id: 'b', order: 1, city: 'B', arrivalOffsetSeconds: 100, departureOffsetSeconds: 120 }),
    stop({ id: 'c', order: 2, city: 'C', arrivalOffsetSeconds: 200, departureOffsetSeconds: 200 }),
  ];

  it('returns the first stop not yet reached while travelling', () => {
    expect(getNextArrivalStop(route, 50)?.id).toBe('b');
  });

  it('skips ahead to the following stop while dwelling at the current one', () => {
    // Dwelling at B (100 <= 110 <= 120): B has already been reached, so C is next.
    expect(getNextArrivalStop(route, 110)?.id).toBe('c');
  });

  it('returns the very first stop before the journey has started', () => {
    expect(getNextArrivalStop(route, -5)?.id).toBe('a');
  });

  it('returns null once the final stop has been reached', () => {
    expect(getNextArrivalStop(route, 200)).toBeNull();
    expect(getNextArrivalStop(route, 9999)).toBeNull();
  });
});
