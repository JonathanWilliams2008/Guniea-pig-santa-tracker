import { describe, expect, it } from 'vitest';
import { route } from '../../data/route';
import { totalDurationSeconds } from '../tracking';
import { trackerConfig } from '../../config/trackerConfig';
import { getActiveEvents, getLatestEvent } from './getActiveEvents';

const total = totalDurationSeconds(trackerConfig.schedule);

describe('getActiveEvents (against the real published route)', () => {
  it('has no active events at the very start except possibly the departure event', () => {
    const active = getActiveEvents(route, 0, total);
    expect(active.every((e) => e.occursAtSeconds <= 0)).toBe(true);
    expect(active.some((e) => e.id === 'departure')).toBe(true);
  });

  it('includes the halfway event exactly at the midpoint', () => {
    const active = getActiveEvents(route, total / 2, total);
    expect(active.some((e) => e.id === 'halfway-point')).toBe(true);
  });

  it('includes the journey-complete event at the very end', () => {
    const active = getActiveEvents(route, total, total);
    expect(active.some((e) => e.id === 'journey-complete')).toBe(true);
    expect(active.some((e) => e.id === 'departure')).toBe(true); // earlier events remain in the fired set
  });

  it('returns events sorted earliest-first with no duplicates', () => {
    const active = getActiveEvents(route, total, total);
    for (let i = 1; i < active.length; i++) {
      expect(active[i].occursAtSeconds).toBeGreaterThanOrEqual(active[i - 1].occursAtSeconds);
    }
    expect(new Set(active.map((e) => e.id)).size).toBe(active.length);
  });

  it('is deterministic for the same elapsed time', () => {
    const a = getActiveEvents(route, 40000, total);
    const b = getActiveEvents(route, 40000, total);
    expect(a).toEqual(b);
  });

  it('getLatestEvent returns the last-fired event, or null before anything has fired', () => {
    expect(getLatestEvent(route, -100, total)).toBeNull();
    const latest = getLatestEvent(route, total, total);
    expect(latest?.id).toBe('journey-complete');
  });
});
