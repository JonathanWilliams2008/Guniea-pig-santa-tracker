import { DateTime } from 'luxon';
import type { JourneyStatus, JourneyWindow, TrackerSchedule } from '../../types';

export function totalDurationSeconds(schedule: TrackerSchedule): number {
  return schedule.durationHours * 3600;
}

/** Builds the journey window (start/end UTC instants) for a given calendar year, anchored in the schedule's timezone. */
export function journeyWindowForYear(schedule: TrackerSchedule, year: number): JourneyWindow {
  const [hour, minute] = schedule.startTime.split(':').map(Number);
  const start = DateTime.fromObject(
    {
      year,
      month: schedule.startMonth,
      day: schedule.startDay,
      hour,
      minute,
      second: 0,
      millisecond: 0,
    },
    { zone: schedule.timeZone },
  );

  if (!start.isValid) {
    throw new Error(`Invalid journey start for year ${year}: ${start.invalidReason} ${start.invalidExplanation ?? ''}`);
  }

  const end = start.plus({ hours: schedule.durationHours });

  return { year, startEpochMs: start.toMillis(), endEpochMs: end.toMillis() };
}

/**
 * Determines the journey's current phase (countdown / live / completed)
 * deterministically from a timestamp and the canonical schedule — the same
 * inputs always produce the same result for every visitor, with no
 * dependency on an individual browser session.
 */
export function getJourneyStatus(nowEpochMs: number, schedule: TrackerSchedule): JourneyStatus {
  const nowInZone = DateTime.fromMillis(nowEpochMs, { zone: schedule.timeZone });
  const thisYearWindow = journeyWindowForYear(schedule, nowInZone.year);
  const durationSeconds = totalDurationSeconds(schedule);

  if (nowEpochMs < thisYearWindow.startEpochMs) {
    return {
      phase: 'countdown',
      window: thisYearWindow,
      nextWindow: thisYearWindow,
      msUntilNextStart: thisYearWindow.startEpochMs - nowEpochMs,
      elapsedSeconds: 0,
    };
  }

  if (nowEpochMs < thisYearWindow.endEpochMs) {
    const elapsedSeconds = Math.min(durationSeconds, (nowEpochMs - thisYearWindow.startEpochMs) / 1000);
    return {
      phase: 'live',
      window: thisYearWindow,
      nextWindow: thisYearWindow,
      msUntilNextStart: 0,
      elapsedSeconds,
    };
  }

  const nextWindow = journeyWindowForYear(schedule, nowInZone.year + 1);
  return {
    phase: 'completed',
    window: thisYearWindow,
    nextWindow,
    msUntilNextStart: nextWindow.startEpochMs - nowEpochMs,
    elapsedSeconds: durationSeconds,
  };
}
