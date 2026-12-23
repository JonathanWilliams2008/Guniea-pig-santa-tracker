import { describe, expect, it } from 'vitest';
import { haversineDistanceKm, interpolateGreatCircle, unwrapLongitudes } from './geo';

describe('haversineDistanceKm', () => {
  it('returns 0 for identical points', () => {
    expect(haversineDistanceKm({ latitude: 51.5, longitude: -0.1 }, { latitude: 51.5, longitude: -0.1 })).toBeCloseTo(0, 6);
  });

  it('matches the known London-Paris great-circle distance (~344km)', () => {
    const london = { latitude: 51.5074, longitude: -0.1278 };
    const paris = { latitude: 48.8566, longitude: 2.3522 };
    expect(haversineDistanceKm(london, paris)).toBeCloseTo(343.5, 0);
  });

  it('is symmetric', () => {
    const a = { latitude: 10, longitude: 10 };
    const b = { latitude: -20, longitude: 150 };
    expect(haversineDistanceKm(a, b)).toBeCloseTo(haversineDistanceKm(b, a), 9);
  });
});

describe('interpolateGreatCircle', () => {
  const a = { latitude: 0, longitude: 0 };
  const b = { latitude: 0, longitude: 90 };

  it('returns the start point at fraction 0', () => {
    expect(interpolateGreatCircle(a, b, 0)).toEqual(a);
  });

  it('returns the end point at fraction 1', () => {
    expect(interpolateGreatCircle(a, b, 1)).toEqual(b);
  });

  it('returns the midpoint on the equator halfway through an equatorial segment', () => {
    const mid = interpolateGreatCircle(a, b, 0.5);
    expect(mid.latitude).toBeCloseTo(0, 6);
    expect(mid.longitude).toBeCloseTo(45, 6);
  });

  it('clamps fractions outside [0, 1]', () => {
    expect(interpolateGreatCircle(a, b, -1)).toEqual(a);
    expect(interpolateGreatCircle(a, b, 2)).toEqual(b);
  });

  it('handles crossing the International Date Line without jumping the wrong way', () => {
    const west = { latitude: 10, longitude: 179 };
    const east = { latitude: 10, longitude: -179 };
    const mid = interpolateGreatCircle(west, east, 0.5);
    // The short way across the date line passes through longitude ~180/-180,
    // not through 0 degrees.
    expect(Math.abs(mid.longitude)).toBeGreaterThan(170);
  });

  it('stays well-defined near a pole', () => {
    const nearPoleA = { latitude: 89, longitude: 0 };
    const nearPoleB = { latitude: 89, longitude: 180 };
    const mid = interpolateGreatCircle(nearPoleA, nearPoleB, 0.5);
    expect(Number.isFinite(mid.latitude)).toBe(true);
    expect(Number.isFinite(mid.longitude)).toBe(true);
    expect(mid.latitude).toBeGreaterThan(88);
  });
});

describe('unwrapLongitudes', () => {
  it('leaves a path with no date-line crossing unchanged', () => {
    const points = [
      { latitude: 0, longitude: 10 },
      { latitude: 0, longitude: 20 },
      { latitude: 0, longitude: 30 },
    ];
    expect(unwrapLongitudes(points)).toEqual(points);
  });

  it('unwraps a westward crossing so the path stays continuous', () => {
    const points = [
      { latitude: 10, longitude: -175 },
      { latitude: 10, longitude: 178 },
    ];
    const result = unwrapLongitudes(points);
    expect(result[0].longitude).toBe(-175);
    expect(result[1].longitude).toBeCloseTo(-182, 6);
  });

  it('unwraps an eastward crossing so the path stays continuous', () => {
    const points = [
      { latitude: 10, longitude: 178 },
      { latitude: 10, longitude: -175 },
    ];
    const result = unwrapLongitudes(points);
    expect(result[0].longitude).toBe(178);
    expect(result[1].longitude).toBeCloseTo(185, 6);
  });

  it('handles an empty array', () => {
    expect(unwrapLongitudes([])).toEqual([]);
  });
});
