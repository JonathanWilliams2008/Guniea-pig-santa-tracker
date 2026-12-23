import { describe, expect, it } from 'vitest';
import { trackerConfig } from '../../config/trackerConfig';
import { computeTrackingState, totalDurationSeconds, validateRoute } from '../../services/tracking';
import { route } from './index';

const total = totalDurationSeconds(trackerConfig.schedule);

describe('the published route', () => {
  it('contains hundreds of stops', () => {
    expect(route.length).toBeGreaterThanOrEqual(200);
  });

  it('passes structural and timing validation', () => {
    const result = validateRoute(route, total);
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it('starts and ends at the same North Pole location', () => {
    expect(route[0].id).toContain('north-pole');
    expect(route[route.length - 1].id).toContain('north-pole');
    expect(route[0].latitude).toBe(route[route.length - 1].latitude);
  });

  it('fits exactly within the configured 24-hour journey', () => {
    expect(route[route.length - 1].arrivalOffsetSeconds).toBe(total);
  });

  it('produces a deterministic tracking state at a given elapsed time', () => {
    const a = computeTrackingState(route, 43200, total);
    const b = computeTrackingState(route, 43200, total);
    expect(a).toEqual(b);
  });

  it('is at the North Pole at the very start and end', () => {
    const start = computeTrackingState(route, 0, total);
    const end = computeTrackingState(route, total, total);
    expect(start.previousStop.id).toContain('north-pole');
    expect(end.journeyComplete).toBe(true);
    expect(end.nextStop.id).toContain('north-pole');
  });
});
