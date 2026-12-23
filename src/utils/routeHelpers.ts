import type { RouteStop } from '../types';

/** The country code used for the North Pole departure/return bookend stops — not a real visited city/country. */
export const NORTH_POLE_COUNTRY_CODE = 'XN';

export function isRealCityStop(stop: RouteStop): boolean {
  return stop.countryCode !== NORTH_POLE_COUNTRY_CODE;
}
