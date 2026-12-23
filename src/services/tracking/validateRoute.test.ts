import { describe, expect, it } from 'vitest';
import type { RouteStop } from '../../types';
import { validateRoute } from './validateRoute';

function baseStop(overrides: Partial<RouteStop>): RouteStop {
  return {
    id: 'stop',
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

describe('validateRoute', () => {
  it('rejects an empty route', () => {
    const result = validateRoute([], 1000);
    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe('EMPTY_ROUTE');
  });

  it('accepts a valid, well-ordered route', () => {
    const stops = [
      baseStop({ id: 'a', order: 0, arrivalOffsetSeconds: 0, departureOffsetSeconds: 0 }),
      baseStop({ id: 'b', order: 1, arrivalOffsetSeconds: 500, departureOffsetSeconds: 500 }),
      baseStop({ id: 'c', order: 2, arrivalOffsetSeconds: 1000, departureOffsetSeconds: 1000 }),
    ];
    expect(validateRoute(stops, 1000).valid).toBe(true);
  });

  it('flags invalid coordinates', () => {
    const stops = [baseStop({ latitude: 200, longitude: 0 })];
    const result = validateRoute(stops, 1000);
    expect(result.errors.some((e) => e.code === 'INVALID_COORDINATES')).toBe(true);
  });

  it('flags duplicate ids', () => {
    const stops = [
      baseStop({ id: 'dup', order: 0 }),
      baseStop({ id: 'dup', order: 1, arrivalOffsetSeconds: 10, departureOffsetSeconds: 10 }),
    ];
    const result = validateRoute(stops, 1000);
    expect(result.errors.some((e) => e.code === 'DUPLICATE_ID')).toBe(true);
  });

  it('flags duplicate order values', () => {
    const stops = [
      baseStop({ id: 'a', order: 0 }),
      baseStop({ id: 'b', order: 0, arrivalOffsetSeconds: 10, departureOffsetSeconds: 10 }),
    ];
    const result = validateRoute(stops, 1000);
    expect(result.errors.some((e) => e.code === 'DUPLICATE_ORDER')).toBe(true);
  });

  it('flags non-sequential order values', () => {
    const stops = [
      baseStop({ id: 'a', order: 0 }),
      baseStop({ id: 'b', order: 5, arrivalOffsetSeconds: 10, departureOffsetSeconds: 10 }),
    ];
    const result = validateRoute(stops, 1000);
    expect(result.errors.some((e) => e.code === 'NON_SEQUENTIAL_ORDER')).toBe(true);
  });

  it('flags timing that exceeds the journey duration', () => {
    const stops = [baseStop({ arrivalOffsetSeconds: 2000, departureOffsetSeconds: 2000 })];
    const result = validateRoute(stops, 1000);
    expect(result.errors.some((e) => e.code === 'TIMING_OUT_OF_BOUNDS')).toBe(true);
  });

  it('flags non-monotonic timing between stops', () => {
    const stops = [
      baseStop({ id: 'a', order: 0, arrivalOffsetSeconds: 0, departureOffsetSeconds: 500 }),
      baseStop({ id: 'b', order: 1, arrivalOffsetSeconds: 100, departureOffsetSeconds: 600 }),
    ];
    const result = validateRoute(stops, 1000);
    expect(result.errors.some((e) => e.code === 'TIMING_NOT_MONOTONIC')).toBe(true);
  });

  it('flags a departure before arrival at the same stop', () => {
    const stops = [baseStop({ arrivalOffsetSeconds: 500, departureOffsetSeconds: 100 })];
    const result = validateRoute(stops, 1000);
    expect(result.errors.some((e) => e.code === 'INVALID_TIMING')).toBe(true);
  });
});
