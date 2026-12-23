import type { RouteStop, RouteValidationError, RouteValidationResult } from '../../types';

function isValidLatitude(lat: number): boolean {
  return Number.isFinite(lat) && lat >= -90 && lat <= 90;
}

function isValidLongitude(lon: number): boolean {
  return Number.isFinite(lon) && lon >= -180 && lon <= 180;
}

/**
 * Validates a route's structural and timing invariants, independent of any
 * presentation concerns. Used both at build time (via `generate-route`) and
 * in tests, so a malformed route is caught long before it reaches a browser.
 */
export function validateRoute(stops: RouteStop[], totalDurationSeconds: number): RouteValidationResult {
  const errors: RouteValidationError[] = [];

  if (stops.length === 0) {
    return { valid: false, errors: [{ code: 'EMPTY_ROUTE', message: 'Route has no stops.' }] };
  }

  const seenIds = new Set<string>();
  const seenOrders = new Set<number>();

  for (const stop of stops) {
    if (seenIds.has(stop.id)) {
      errors.push({ code: 'DUPLICATE_ID', message: `Duplicate stop id "${stop.id}".`, stopId: stop.id });
    }
    seenIds.add(stop.id);

    if (seenOrders.has(stop.order)) {
      errors.push({
        code: 'DUPLICATE_ORDER',
        message: `Duplicate order value ${stop.order} ("${stop.id}").`,
        stopId: stop.id,
      });
    }
    seenOrders.add(stop.order);

    if (!isValidLatitude(stop.latitude) || !isValidLongitude(stop.longitude)) {
      errors.push({
        code: 'INVALID_COORDINATES',
        message: `Stop "${stop.id}" has invalid coordinates (${stop.latitude}, ${stop.longitude}).`,
        stopId: stop.id,
      });
    }

    if (
      !Number.isFinite(stop.arrivalOffsetSeconds) ||
      !Number.isFinite(stop.departureOffsetSeconds) ||
      stop.arrivalOffsetSeconds < 0 ||
      stop.departureOffsetSeconds < stop.arrivalOffsetSeconds
    ) {
      errors.push({
        code: 'INVALID_TIMING',
        message: `Stop "${stop.id}" has invalid arrival/departure offsets.`,
        stopId: stop.id,
      });
    }

    if (stop.arrivalOffsetSeconds > totalDurationSeconds || stop.departureOffsetSeconds > totalDurationSeconds) {
      errors.push({
        code: 'TIMING_OUT_OF_BOUNDS',
        message: `Stop "${stop.id}" timing exceeds the journey duration of ${totalDurationSeconds}s.`,
        stopId: stop.id,
      });
    }
  }

  const sorted = [...stops].sort((a, b) => a.order - b.order);
  sorted.forEach((stop, index) => {
    if (stop.order !== index) {
      errors.push({
        code: 'NON_SEQUENTIAL_ORDER',
        message: `Stop orders must be a contiguous 0..n-1 sequence; found gap/mismatch at "${stop.id}".`,
        stopId: stop.id,
      });
    }
  });

  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const curr = sorted[i];
    if (curr.arrivalOffsetSeconds < prev.departureOffsetSeconds) {
      errors.push({
        code: 'TIMING_NOT_MONOTONIC',
        message: `Stop "${curr.id}" arrives before stop "${prev.id}" departs.`,
        stopId: curr.id,
      });
    }
  }

  return { valid: errors.length === 0, errors };
}
