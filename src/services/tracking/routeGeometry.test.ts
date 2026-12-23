import { describe, expect, it } from 'vitest';
import type { RouteStop } from '../../types';
import { computeTrackingState } from './trackingEngine';
import { buildTravelledPath, buildUpcomingPath } from './routeGeometry';

function stop(partial: Partial<RouteStop> & Pick<RouteStop, 'id' | 'order' | 'latitude' | 'longitude' | 'arrivalOffsetSeconds' | 'departureOffsetSeconds'>): RouteStop {
  return { city: partial.id, country: 'Testland', countryCode: 'TT', description: '', eventIds: [], ...partial };
}

const stops: RouteStop[] = [
  stop({ id: 'a', order: 0, latitude: 0, longitude: 0, arrivalOffsetSeconds: 0, departureOffsetSeconds: 0 }),
  stop({ id: 'b', order: 1, latitude: 0, longitude: 10, arrivalOffsetSeconds: 400, departureOffsetSeconds: 400 }),
  stop({ id: 'c', order: 2, latitude: 0, longitude: 20, arrivalOffsetSeconds: 1000, departureOffsetSeconds: 1000 }),
];

describe('buildTravelledPath / buildUpcomingPath', () => {
  it('splits the route at the current interpolated position mid-segment', () => {
    const state = computeTrackingState(stops, 200, 1000);
    const travelled = buildTravelledPath(stops, state);
    const upcoming = buildUpcomingPath(stops, state);

    expect(travelled[0]).toEqual([0, 0]);
    expect(travelled[travelled.length - 1][0]).toBeCloseTo(5, 1);
    expect(upcoming[0][0]).toBeCloseTo(5, 1);
    expect(upcoming[upcoming.length - 1]).toEqual([20, 0]);
  });

  it('travelled path contains only the start stop at the very beginning', () => {
    const state = computeTrackingState(stops, 0, 1000);
    const travelled = buildTravelledPath(stops, state);
    expect(travelled).toEqual([[0, 0]]);
  });

  it('upcoming path contains only the end stop at the very end', () => {
    const state = computeTrackingState(stops, 1000, 1000);
    const upcoming = buildUpcomingPath(stops, state);
    expect(upcoming[upcoming.length - 1]).toEqual([20, 0]);
  });

  it('unwraps a travelled path that crosses the International Date Line', () => {
    const dlStops: RouteStop[] = [
      stop({ id: 'west', order: 0, latitude: 10, longitude: 170, arrivalOffsetSeconds: 0, departureOffsetSeconds: 0 }),
      stop({ id: 'east', order: 1, latitude: 10, longitude: -170, arrivalOffsetSeconds: 100, departureOffsetSeconds: 100 }),
    ];
    const state = computeTrackingState(dlStops, 50, 100);
    const travelled = buildTravelledPath(dlStops, state);
    // The second point should not jump back down near -170/170; it should
    // continue past 180 so the line renders as a short hop, not a trip
    // across the whole map.
    const [secondLon] = travelled[1];
    expect(secondLon).toBeGreaterThan(170);
  });
});
