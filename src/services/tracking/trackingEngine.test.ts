import { describe, expect, it } from 'vitest';
import type { RouteStop } from '../../types';
import { computeTrackingState } from './trackingEngine';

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
const stops: RouteStop[] = [
  stop({ id: 'a', order: 0, latitude: 0, longitude: 0, arrivalOffsetSeconds: 0, departureOffsetSeconds: 0 }),
  stop({ id: 'b', order: 1, latitude: 0, longitude: 10, arrivalOffsetSeconds: 400, departureOffsetSeconds: 400 }),
  stop({ id: 'c', order: 2, latitude: 0, longitude: 20, arrivalOffsetSeconds: 1000, departureOffsetSeconds: 1000 }),
];

describe('computeTrackingState', () => {
  it('is at the first stop at the beginning of the route', () => {
    const state = computeTrackingState(stops, 0, total);
    expect(state.previousStop.id).toBe('a');
    expect(state.nextStop.id).toBe('a');
    expect(state.currentPosition).toEqual({ latitude: 0, longitude: 0 });
    expect(state.overallProgress).toBe(0);
    expect(state.journeyComplete).toBe(false);
  });

  it('is exactly at the next stop at the end of a segment (progress 1)', () => {
    const state = computeTrackingState(stops, 400, total);
    expect(state.previousStop.id).toBe('a');
    expect(state.nextStop.id).toBe('b');
    expect(state.segmentProgress).toBe(1);
    expect(state.currentPosition.longitude).toBeCloseTo(10, 6);
  });

  it('is halfway through a segment', () => {
    const state = computeTrackingState(stops, 200, total);
    expect(state.previousStop.id).toBe('a');
    expect(state.nextStop.id).toBe('b');
    expect(state.segmentProgress).toBeCloseTo(0.5, 6);
    expect(state.currentPosition.longitude).toBeCloseTo(5, 1);
  });

  it('transitions cleanly between stops with no jump at the boundary', () => {
    const justBefore = computeTrackingState(stops, 399.999, total);
    const atBoundary = computeTrackingState(stops, 400, total);
    const justAfter = computeTrackingState(stops, 400.001, total);
    expect(justBefore.currentPosition.longitude).toBeCloseTo(atBoundary.currentPosition.longitude, 2);
    expect(justAfter.currentPosition.longitude).toBeCloseTo(atBoundary.currentPosition.longitude, 2);
  });

  it('reports journey complete at the final stop', () => {
    const state = computeTrackingState(stops, 1000, total);
    expect(state.journeyComplete).toBe(true);
    expect(state.overallProgress).toBe(1);
    expect(state.previousStop.id).toBe('c');
    expect(state.nextStop.id).toBe('c');
  });

  it('clamps elapsed seconds outside the valid range', () => {
    const before = computeTrackingState(stops, -500, total);
    const after = computeTrackingState(stops, 5000, total);
    expect(before.currentPosition).toEqual({ latitude: 0, longitude: 0 });
    expect(after.journeyComplete).toBe(true);
  });

  it('is deterministic for the same inputs', () => {
    const a = computeTrackingState(stops, 250, total);
    const b = computeTrackingState(stops, 250, total);
    expect(a).toEqual(b);
  });

  it('handles the International Date Line without discontinuity', () => {
    const dlStops: RouteStop[] = [
      stop({ id: 'west', order: 0, latitude: 10, longitude: 179, arrivalOffsetSeconds: 0, departureOffsetSeconds: 0 }),
      stop({ id: 'east', order: 1, latitude: 10, longitude: -179, arrivalOffsetSeconds: 100, departureOffsetSeconds: 100 }),
    ];
    const mid = computeTrackingState(dlStops, 50, 100);
    expect(Math.abs(mid.currentPosition.longitude)).toBeGreaterThan(170);
  });

  it('stays well-defined travelling near a high latitude', () => {
    const polarStops: RouteStop[] = [
      stop({ id: 'polar-a', order: 0, latitude: 85, longitude: 0, arrivalOffsetSeconds: 0, departureOffsetSeconds: 0 }),
      stop({ id: 'polar-b', order: 1, latitude: 85, longitude: 170, arrivalOffsetSeconds: 100, departureOffsetSeconds: 100 }),
    ];
    const mid = computeTrackingState(polarStops, 50, 100);
    expect(Number.isFinite(mid.currentPosition.latitude)).toBe(true);
    expect(Number.isFinite(mid.currentPosition.longitude)).toBe(true);
  });

  it('dwells at a stop with non-zero dwell duration without jumping to the next', () => {
    const dwellStops: RouteStop[] = [
      stop({ id: 'a', order: 0, latitude: 0, longitude: 0, arrivalOffsetSeconds: 0, departureOffsetSeconds: 0 }),
      stop({ id: 'b', order: 1, latitude: 0, longitude: 10, arrivalOffsetSeconds: 100, departureOffsetSeconds: 150 }),
      stop({ id: 'c', order: 2, latitude: 0, longitude: 20, arrivalOffsetSeconds: 250, departureOffsetSeconds: 250 }),
    ];
    const whileDwelling = computeTrackingState(dwellStops, 120, 250);
    expect(whileDwelling.previousStop.id).toBe('b');
    expect(whileDwelling.nextStop.id).toBe('b');
    expect(whileDwelling.currentPosition.longitude).toBeCloseTo(10, 6);
  });
});
