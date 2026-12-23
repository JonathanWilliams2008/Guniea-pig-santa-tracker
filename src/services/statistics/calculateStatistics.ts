import type { RouteStop, StatisticsProjection, StatisticsSnapshot, TrackingState } from '../../types';
import { haversineDistanceKm } from '../../utils/geo';
import { computeTrackingState } from '../tracking';
import { statisticsRules } from './statisticsRules';

/** The country code used for the North Pole departure/return bookend stops — excluded from city/country counts. */
const NORTH_POLE_COUNTRY_CODE = 'XN';

function isRealCityStop(stop: RouteStop): boolean {
  return stop.countryCode !== NORTH_POLE_COUNTRY_CODE;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Distance travelled so far along the route, in kilometres. Sums completed
 * legs plus the (great-circle-proportional) partial distance into the
 * current segment — never the whole current leg, so nothing is
 * double-counted while mid-segment.
 */
export function distanceTravelledKm(route: RouteStop[], state: TrackingState): number {
  let total = 0;
  for (let i = 0; i < state.previousStop.order; i++) {
    total += haversineDistanceKm(route[i], route[i + 1]);
  }
  if (state.previousStop.id !== state.nextStop.id) {
    total += state.segmentProgress * haversineDistanceKm(state.previousStop, state.nextStop);
  }
  return total;
}

/**
 * Computes the deterministic statistics snapshot for a given tracking
 * state. The same `(route, state)` pair always yields the same numbers, so
 * every visitor sees identical totals for a given instant.
 */
export function calculateStatistics(route: RouteStop[], state: TrackingState): StatisticsSnapshot {
  // Keyed on the arrival offset directly (not on `previousStop`/`nextStop`),
  // because the tracking engine resolves an exact zero-dwell arrival as
  // "100% progress of the segment ending at this stop" rather than
  // flipping `previousStop` to it — using elapsed time keeps counting
  // correct regardless of that boundary convention.
  const visitedRealCities = route.filter((stop) => stop.arrivalOffsetSeconds <= state.elapsedSeconds && isRealCityStop(stop));
  const citiesVisited = visitedRealCities.length;
  const countriesVisited = new Set(visitedRealCities.map((stop) => stop.countryCode)).size;
  const distanceKm = distanceTravelledKm(route, state);

  return {
    presentsDelivered: Math.round(state.overallProgress * statisticsRules.totalPresentsTarget),
    distanceTravelledKm: Math.round(distanceKm),
    countriesVisited,
    citiesVisited,
    reindeerSnacksConsumed: citiesVisited * statisticsRules.reindeerSnacksPerCity,
    hayConsumedKg: round1((distanceKm * statisticsRules.hayKgPer1000Km) / 1000),
  };
}

/** The statistics snapshot the journey will reach once fully complete. */
export function calculateFinalStatistics(route: RouteStop[], totalDurationSeconds: number): StatisticsSnapshot {
  const completedState = computeTrackingState(route, totalDurationSeconds, totalDurationSeconds);
  return calculateStatistics(route, completedState);
}

export function calculateStatisticsProjection(route: RouteStop[], state: TrackingState): StatisticsProjection {
  return {
    current: calculateStatistics(route, state),
    final: calculateFinalStatistics(route, state.totalDurationSeconds),
  };
}
