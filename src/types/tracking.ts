import type { RouteStop } from './route';

export interface GeoPosition {
  latitude: number;
  longitude: number;
}

/** The deterministic, shared tracking result for a given instant. Generic — describes a moving entity, not Santa specifically. */
export interface TrackingState {
  /** Journey-elapsed seconds this state was computed for, clamped to [0, totalDurationSeconds]. */
  elapsedSeconds: number;
  totalDurationSeconds: number;
  currentPosition: GeoPosition;
  previousStop: RouteStop;
  nextStop: RouteStop;
  /** 0..1 progress through the current segment (previousStop -> nextStop). */
  segmentProgress: number;
  /** 0..1 progress through the whole route by elapsed time. */
  overallProgress: number;
  /** True once elapsedSeconds has reached the final stop's arrival offset. */
  journeyComplete: boolean;
}
