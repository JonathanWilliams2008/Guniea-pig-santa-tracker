import type { RouteStop } from '../types';

/** The country code used for the North Pole departure/return bookend stops — not a real visited city/country. */
export const NORTH_POLE_COUNTRY_CODE = 'XN';

export function isRealCityStop(stop: RouteStop): boolean {
  return stop.countryCode !== NORTH_POLE_COUNTRY_CODE;
}

/**
 * The next stop (by route order) Santa has not yet reached, given elapsed
 * journey time — correct both mid-flight and while dwelling at a stop
 * (where `TrackingState.nextStop` is the stop currently being dwelled at,
 * not the one still ahead). Null once the final stop has been reached, since
 * there is no next destination left.
 */
export function getNextArrivalStop(route: RouteStop[], elapsedSeconds: number): RouteStop | null {
  return route.find((stop) => stop.arrivalOffsetSeconds > elapsedSeconds) ?? null;
}
