import type { GeoPosition, RouteStop, TrackingState } from '../../types';
import { unwrapLongitudes } from '../../utils/geo';

export type LineCoordinates = [number, number][];

function toLineCoordinates(points: GeoPosition[]): LineCoordinates {
  return unwrapLongitudes(points).map((p) => [p.longitude, p.latitude]);
}

/**
 * The travelled portion of the route: every fully-visited stop up to
 * `previousStop`, plus the current interpolated position when mid-segment.
 * Assumes `route` is sorted by `order` ascending.
 */
export function buildTravelledPath(route: RouteStop[], state: TrackingState): LineCoordinates {
  const points: GeoPosition[] = route
    .filter((stop) => stop.order <= state.previousStop.order)
    .map((stop) => ({ latitude: stop.latitude, longitude: stop.longitude }));

  if (state.previousStop.id !== state.nextStop.id) {
    points.push(state.currentPosition);
  }

  return toLineCoordinates(points);
}

/**
 * The upcoming portion of the route: the current interpolated position
 * (or the next stop, if currently dwelling there) through every remaining
 * stop. Assumes `route` is sorted by `order` ascending.
 */
export function buildUpcomingPath(route: RouteStop[], state: TrackingState): LineCoordinates {
  const points: GeoPosition[] = [state.currentPosition];

  const remaining = route
    .filter((stop) => stop.order >= state.nextStop.order)
    .map((stop) => ({ latitude: stop.latitude, longitude: stop.longitude }));

  points.push(...remaining);

  return toLineCoordinates(points);
}
