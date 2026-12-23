import { useMemo } from 'react';
import type { RouteStop, TrackingState } from '../types';
import { computeTrackingState } from '../services/tracking';

export function useTrackingState(stops: RouteStop[], elapsedSeconds: number, totalDurationSeconds: number): TrackingState {
  return useMemo(
    () => computeTrackingState(stops, elapsedSeconds, totalDurationSeconds),
    [stops, elapsedSeconds, totalDurationSeconds],
  );
}
