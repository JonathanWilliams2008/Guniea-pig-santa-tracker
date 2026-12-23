import { DateTime } from 'luxon';
import { describe, expect, it } from 'vitest';
import type { TrackerSchedule } from '../../types';
import { getJourneyStatus, journeyWindowForYear, totalDurationSeconds } from './schedule';

const schedule: TrackerSchedule = {
  timeZone: 'Europe/London',
  startMonth: 12,
  startDay: 24,
  startTime: '11:00',
  durationHours: 24,
};

describe('journeyWindowForYear', () => {
  it('computes the correct UTC instants for a December (GMT, no DST) start/end', () => {
    const window = journeyWindowForYear(schedule, 2026);
    expect(DateTime.fromMillis(window.startEpochMs, { zone: 'utc' }).toISO()).toBe('2026-12-24T11:00:00.000Z');
    expect(DateTime.fromMillis(window.endEpochMs, { zone: 'utc' }).toISO()).toBe('2026-12-25T11:00:00.000Z');
  });

  it('spans exactly the configured duration', () => {
    const window = journeyWindowForYear(schedule, 2026);
    expect(window.endEpochMs - window.startEpochMs).toBe(totalDurationSeconds(schedule) * 1000);
  });
});

describe('getJourneyStatus', () => {
  const window2026 = journeyWindowForYear(schedule, 2026);

  it('is "countdown" well before the start, with correct msUntilNextStart', () => {
    const now = DateTime.fromISO('2026-01-01T00:00:00Z').toMillis();
    const status = getJourneyStatus(now, schedule);
    expect(status.phase).toBe('countdown');
    expect(status.window.year).toBe(2026);
    expect(status.msUntilNextStart).toBe(window2026.startEpochMs - now);
    expect(status.elapsedSeconds).toBe(0);
  });

  it('is "live" at the exact start instant', () => {
    const status = getJourneyStatus(window2026.startEpochMs, schedule);
    expect(status.phase).toBe('live');
    expect(status.elapsedSeconds).toBe(0);
  });

  it('is "live" partway through, with correctly elapsed seconds', () => {
    const now = window2026.startEpochMs + 3600 * 1000 * 5; // 5 hours in
    const status = getJourneyStatus(now, schedule);
    expect(status.phase).toBe('live');
    expect(status.elapsedSeconds).toBe(5 * 3600);
  });

  it('is "completed" at the exact end instant', () => {
    const status = getJourneyStatus(window2026.endEpochMs, schedule);
    expect(status.phase).toBe('completed');
    expect(status.elapsedSeconds).toBe(totalDurationSeconds(schedule));
  });

  it('is "completed" after the end, with nextWindow pointing to next year', () => {
    const now = window2026.endEpochMs + 1000 * 60 * 60 * 12; // 12 hours after, still in December
    const status = getJourneyStatus(now, schedule);
    expect(status.phase).toBe('completed');
    expect(status.nextWindow.year).toBe(2027);
    expect(status.nextWindow.startEpochMs).toBeGreaterThan(status.window.startEpochMs);
  });

  it('is "countdown" to the following year once the new year has turned over', () => {
    const now = window2026.endEpochMs + 1000 * 60 * 60 * 24 * 10; // 10 days after -> into January 2027
    const status = getJourneyStatus(now, schedule);
    expect(status.phase).toBe('countdown');
    expect(status.window.year).toBe(2027);
    expect(status.nextWindow.year).toBe(2027);
  });

  it('handles the year rollover: just after one Christmas Eve, countdown targets the same year label correctly', () => {
    // Just after the 2026 journey completed but still within December 2026.
    const now = window2026.endEpochMs + 1000 * 60 * 60; // 1 hour after end
    const status = getJourneyStatus(now, schedule);
    expect(status.phase).toBe('completed');
    expect(status.window.year).toBe(2026);
    expect(status.nextWindow.year).toBe(2027);
  });

  it('is deterministic: the same timestamp always yields the same result', () => {
    const now = window2026.startEpochMs + 1234567;
    const a = getJourneyStatus(now, schedule);
    const b = getJourneyStatus(now, schedule);
    expect(a).toEqual(b);
  });
});
