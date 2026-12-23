import { lazy, Suspense } from 'react';
import type { JourneyWindow, RouteStop, TrackingState } from '../types';
import { trackerConfig } from '../config/trackerConfig';
import styles from './LiveView.module.css';

// Mapbox GL JS is a large dependency — loading it lazily keeps it out of the
// countdown/completed pages, which never need a map.
const TrackerMap = lazy(() => import('../components/map/TrackerMap').then((m) => ({ default: m.TrackerMap })));

export interface LiveViewProps {
  trackingState: TrackingState;
  route: RouteStop[];
  journeyWindow: JourneyWindow;
}

export function LiveView({ trackingState, route, journeyWindow }: LiveViewProps) {
  const { previousStop, nextStop, segmentProgress, overallProgress } = trackingState;
  const atStop = previousStop.id === nextStop.id;

  return (
    <div className={styles.view}>
      <Suspense fallback={<div className={styles.mapLoading}>Loading map…</div>}>
        <TrackerMap
          route={route}
          journeyWindow={journeyWindow}
          mapStyle={trackerConfig.mapStyle}
          assetManifest={trackerConfig.assetManifest}
        />
      </Suspense>
      <div className={styles.overlay}>
        <h1>🐹 Santa Guinea Pig is on the move!</h1>
        <p>
          {atStop
            ? `Currently stopped in ${previousStop.city}, ${previousStop.country}.`
            : `Travelling from ${previousStop.city} to ${nextStop.city} (${Math.round(segmentProgress * 100)}% of the way there).`}
        </p>
        <p>Overall journey progress: {Math.round(overallProgress * 100)}%</p>
      </div>
    </div>
  );
}
