import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { trackerConfig } from '../config/trackerConfig';
import { getJourneyStatus } from '../services/tracking';
import { useJourneyStatus } from './useJourneyStatus';

/**
 * Spec §15: "Keep the countdown and tracking calculations correct even if
 * the visitor's browser tab has been inactive and later becomes active
 * again." A backgrounded tab has its timers throttled or paused entirely —
 * ticks are skipped, not merely delayed — so the hook must re-derive the
 * status from the current wall clock on whatever tick does fire, rather
 * than accumulate elapsed time from missed ticks.
 */
describe('useJourneyStatus', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('recovers correctly after a long gap with no intermediate ticks (simulated backgrounded tab)', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-24T12:00:00Z')); // 1 hour into the live journey

    const { result } = renderHook(() => useJourneyStatus(trackerConfig.schedule));
    expect(result.current.phase).toBe('live');
    const elapsedAfterOneHour = result.current.elapsedSeconds;

    // Jump 20 hours forward in one go — as if the tab was backgrounded and
    // every intervening 1-second tick was skipped by the browser — then
    // let exactly one tick fire.
    vi.setSystemTime(new Date('2026-12-25T08:00:00Z'));
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    const expected = getJourneyStatus(Date.now(), trackerConfig.schedule);
    expect(result.current.phase).toBe(expected.phase);
    expect(result.current.elapsedSeconds).toBe(expected.elapsedSeconds);
    // It caught up by the real wall-clock gap (20h + the final 1s tick), not
    // by counting the thousands of 1-second ticks that would have fired had
    // the tab stayed active.
    expect(result.current.elapsedSeconds - elapsedAfterOneHour).toBe(20 * 3600 + 1);
  });
});
