import type { ActiveEvent, RouteStop, TrackerEvent } from '../../types';
import { events as handAuthoredEvents } from '../../data/events/events';
import { generateMilestoneEvents } from './milestoneEvents';

/** Resolves a hand-authored event's trigger into a journey-elapsed-seconds instant, or null if it can't be resolved against this route. */
function resolveOccurrence(event: TrackerEvent, route: RouteStop[], totalDurationSeconds: number): number | null {
  if (event.trigger === 'routeStop') {
    const stop = route.find((s) => s.id === event.triggerValue);
    return stop ? stop.arrivalOffsetSeconds : null;
  }
  if (event.trigger === 'journeyOffset') {
    const seconds = Number(event.triggerValue);
    return Number.isFinite(seconds) ? seconds : null;
  }
  if (event.trigger === 'milestone' && event.triggerValue === 'halfway') {
    return totalDurationSeconds / 2;
  }
  return null;
}

/**
 * All events (hand-authored + algorithmically generated milestones) that
 * have occurred by `elapsedSeconds`, sorted earliest-first. A pure function
 * of `(route, elapsedSeconds, totalDurationSeconds)` — the same inputs
 * always return the same set, so there is no risk of firing an event twice
 * or missing one on a re-render.
 */
export function getActiveEvents(route: RouteStop[], elapsedSeconds: number, totalDurationSeconds: number): ActiveEvent[] {
  const resolvedHandAuthored: ActiveEvent[] = handAuthoredEvents
    .map((event) => {
      const occursAtSeconds = resolveOccurrence(event, route, totalDurationSeconds);
      return occursAtSeconds === null ? null : { ...event, occursAtSeconds };
    })
    .filter((e): e is ActiveEvent => e !== null);

  const milestoneEvents = generateMilestoneEvents(route, totalDurationSeconds);

  return [...resolvedHandAuthored, ...milestoneEvents]
    .filter((event) => event.occursAtSeconds <= elapsedSeconds)
    .sort((a, b) => a.occursAtSeconds - b.occursAtSeconds);
}

/** The most recent event to have occurred by `elapsedSeconds`, if any. */
export function getLatestEvent(route: RouteStop[], elapsedSeconds: number, totalDurationSeconds: number): ActiveEvent | null {
  const active = getActiveEvents(route, elapsedSeconds, totalDurationSeconds);
  return active.length > 0 ? active[active.length - 1] : null;
}
