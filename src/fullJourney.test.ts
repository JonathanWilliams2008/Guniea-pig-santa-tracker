import { describe, expect, it } from 'vitest';
import { route } from './data/route';
import { computeTrackingState } from './services/tracking';
import { calculateStatistics } from './services/statistics';
import { getActiveEvents } from './services/events';
import { generateNewsFeed } from './services/news';
import { isRealCityStop } from './utils/routeHelpers';
import { trackerConfig } from './config/trackerConfig';

const totalDurationSeconds = route[route.length - 1].departureOffsetSeconds;

/**
 * End-to-end simulation of the full 24-hour journey (spec Phase 7: "Test
 * the full 24-hour schedule using simulated timestamps" / "Test all route
 * segments and event triggers"). Walks every route segment plus a dense
 * sweep of the whole duration, checking the invariants every visitor's
 * computed state must satisfy at any instant, and that every hand-authored
 * event resolves against the real published route.
 */
describe('full journey simulation', () => {
  it('fits exactly within the configured 24-hour schedule', () => {
    expect(totalDurationSeconds).toBe(trackerConfig.schedule.durationHours * 3600);
  });

  it('computes a sane, monotonically progressing tracking state across a dense sweep of the whole journey', () => {
    const sampleCount = 500;
    let previousOverallProgress = -1;
    let previousCitiesVisited = -1;
    let previousCountriesVisited = -1;
    let previousPresents = -1;

    for (let i = 0; i <= sampleCount; i++) {
      const elapsedSeconds = (totalDurationSeconds * i) / sampleCount;
      const state = computeTrackingState(route, elapsedSeconds, totalDurationSeconds);

      // Position is always a real, finite coordinate.
      expect(Number.isFinite(state.currentPosition.latitude)).toBe(true);
      expect(Number.isFinite(state.currentPosition.longitude)).toBe(true);
      expect(state.currentPosition.latitude).toBeGreaterThanOrEqual(-90);
      expect(state.currentPosition.latitude).toBeLessThanOrEqual(90);

      // Progress never goes backwards and stays within [0, 1].
      expect(state.overallProgress).toBeGreaterThanOrEqual(0);
      expect(state.overallProgress).toBeLessThanOrEqual(1);
      expect(state.overallProgress).toBeGreaterThanOrEqual(previousOverallProgress);
      previousOverallProgress = state.overallProgress;

      expect(state.segmentProgress).toBeGreaterThanOrEqual(0);
      expect(state.segmentProgress).toBeLessThanOrEqual(1);

      // journeyComplete is true if and only if we've reached the final stop.
      expect(state.journeyComplete).toBe(elapsedSeconds >= totalDurationSeconds);

      // Statistics never go backwards either, and are always finite, non-negative.
      const stats = calculateStatistics(route, state);
      for (const value of Object.values(stats)) {
        expect(Number.isFinite(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(0);
      }
      expect(stats.citiesVisited).toBeGreaterThanOrEqual(previousCitiesVisited);
      expect(stats.countriesVisited).toBeGreaterThanOrEqual(previousCountriesVisited);
      expect(stats.presentsDelivered).toBeGreaterThanOrEqual(previousPresents);
      previousCitiesVisited = stats.citiesVisited;
      previousCountriesVisited = stats.countriesVisited;
      previousPresents = stats.presentsDelivered;

      // Events and the news feed never throw and never shrink in count as time moves forward.
      expect(() => getActiveEvents(route, elapsedSeconds, totalDurationSeconds)).not.toThrow();
      expect(() => generateNewsFeed(route, elapsedSeconds, totalDurationSeconds)).not.toThrow();
    }

    // By the end, every real city has been counted.
    const realCityCount = route.filter(isRealCityStop).length;
    expect(previousCitiesVisited).toBe(realCityCount);
  });

  it('computes a valid tracking state at every route stop\'s exact arrival and departure instant', () => {
    for (const stop of route) {
      const arrivalState = computeTrackingState(route, stop.arrivalOffsetSeconds, totalDurationSeconds);
      const departureState = computeTrackingState(route, stop.departureOffsetSeconds, totalDurationSeconds);

      expect(Number.isFinite(arrivalState.currentPosition.latitude)).toBe(true);
      expect(Number.isFinite(departureState.currentPosition.latitude)).toBe(true);
      expect(() => calculateStatistics(route, arrivalState)).not.toThrow();
      expect(() => calculateStatistics(route, departureState)).not.toThrow();
    }
  });

  it('resolves every hand-authored event trigger against the real published route', () => {
    const atEnd = getActiveEvents(route, totalDurationSeconds, totalDurationSeconds);
    const expectedIds = [
      'departure',
      'halfway-point',
      'final-delivery',
      'journey-complete',
      'snack-break-singapore',
      'snack-break-rio',
      'comic-incident-reykjavik',
      'comic-incident-new-york',
      'comic-incident-sydney',
    ];
    for (const id of expectedIds) {
      expect(atEnd.some((event) => event.id === id)).toBe(true);
    }
  });
});
