import { useEffect, useState } from 'react';
import type { JourneyStatus, TrackerSchedule } from '../types';
import { getJourneyStatus } from '../services/tracking';

/**
 * Re-derives the canonical journey status from wall-clock time once a
 * second. Never trusts elapsed animation-frame time as a clock — each tick
 * recalculates from `Date.now()` and the schedule, so a backgrounded or
 * throttled tab catches back up correctly instead of drifting.
 */
export function useJourneyStatus(schedule: TrackerSchedule, tickMs = 1000): JourneyStatus {
  const [status, setStatus] = useState<JourneyStatus>(() => getJourneyStatus(Date.now(), schedule));

  useEffect(() => {
    const id = window.setInterval(() => {
      setStatus(getJourneyStatus(Date.now(), schedule));
    }, tickMs);
    return () => window.clearInterval(id);
  }, [schedule, tickMs]);

  return status;
}
