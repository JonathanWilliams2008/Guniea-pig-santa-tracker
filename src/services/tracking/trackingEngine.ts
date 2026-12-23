import type { RouteStop, TrackingState } from '../../types';
import { interpolateGreatCircle } from '../../utils/geo';

/**
 * Computes the deterministic tracking state for a generic entity moving
 * along a scheduled route, given elapsed journey time. Contains no
 * guinea-pig-specific assumptions — it would work identically for any
 * themed tracker built on the same route/schedule shape.
 *
 * `stops` must be sorted by `order` ascending (the route data module
 * guarantees this). The same `(stops, elapsedSeconds)` pair always produces
 * the same result, so every visitor computing it locally sees the same
 * position.
 */
export function computeTrackingState(stops: RouteStop[], elapsedSeconds: number, totalDurationSeconds: number): TrackingState {
  if (stops.length === 0) {
    throw new Error('Cannot compute tracking state for an empty route.');
  }

  const clampedElapsed = Math.min(totalDurationSeconds, Math.max(0, elapsedSeconds));
  const first = stops[0];
  const last = stops[stops.length - 1];

  if (clampedElapsed <= first.arrivalOffsetSeconds) {
    return buildState(first, first, 0, clampedElapsed, totalDurationSeconds, clampedElapsed >= last.arrivalOffsetSeconds);
  }

  if (clampedElapsed >= last.arrivalOffsetSeconds) {
    return buildState(last, last, 1, clampedElapsed, totalDurationSeconds, true);
  }

  for (let i = 0; i < stops.length - 1; i++) {
    const current = stops[i];
    const next = stops[i + 1];

    if (clampedElapsed >= current.arrivalOffsetSeconds && clampedElapsed <= current.departureOffsetSeconds) {
      // Dwelling at `current` — not yet travelling toward `next`.
      return buildState(current, current, 1, clampedElapsed, totalDurationSeconds, false);
    }

    if (clampedElapsed >= current.departureOffsetSeconds && clampedElapsed <= next.arrivalOffsetSeconds) {
      const segmentDuration = next.arrivalOffsetSeconds - current.departureOffsetSeconds;
      const progress = segmentDuration > 0 ? (clampedElapsed - current.departureOffsetSeconds) / segmentDuration : 1;
      return buildState(current, next, progress, clampedElapsed, totalDurationSeconds, false);
    }
  }

  // Should be unreachable given a validated, monotonic route, but fall back
  // to the last known stop rather than throwing on malformed data.
  return buildState(last, last, 1, clampedElapsed, totalDurationSeconds, true);
}

function buildState(
  previousStop: RouteStop,
  nextStop: RouteStop,
  segmentProgress: number,
  elapsedSeconds: number,
  totalDurationSeconds: number,
  journeyComplete: boolean,
): TrackingState {
  const clampedProgress = Math.min(1, Math.max(0, segmentProgress));
  const currentPosition = interpolateGreatCircle(
    { latitude: previousStop.latitude, longitude: previousStop.longitude },
    { latitude: nextStop.latitude, longitude: nextStop.longitude },
    clampedProgress,
  );

  return {
    elapsedSeconds,
    totalDurationSeconds,
    currentPosition,
    previousStop,
    nextStop,
    segmentProgress: clampedProgress,
    overallProgress: totalDurationSeconds > 0 ? Math.min(1, Math.max(0, elapsedSeconds / totalDurationSeconds)) : 1,
    journeyComplete,
  };
}
