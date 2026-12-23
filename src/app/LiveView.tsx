import { lazy, Suspense, useMemo, useState } from 'react';
import type { JourneyWindow, RouteStop, TrackingState } from '../types';
import { trackerConfig } from '../config/trackerConfig';
import { calculateStatistics } from '../services/statistics';
import { CurrentLocationPanel } from '../components/tracker/CurrentLocationPanel';
import { StatisticsDashboard } from '../components/dashboard/StatisticsDashboard';
import { DestinationNews } from '../components/news/DestinationNews';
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
  const [selectedStop, setSelectedStop] = useState<RouteStop | null>(null);
  const statistics = useMemo(() => calculateStatistics(route, trackingState), [route, trackingState]);

  return (
    <div className={styles.view}>
      <Suspense fallback={<div className={styles.mapLoading}>Loading map…</div>}>
        <TrackerMap
          route={route}
          journeyWindow={journeyWindow}
          mapStyle={trackerConfig.mapStyle}
          assetManifest={trackerConfig.assetManifest}
          onSelectStop={setSelectedStop}
        />
      </Suspense>

      <div className={styles.overlay}>
        <h1>🐹 Santa Guinea Pig is on the move!</h1>
        <CurrentLocationPanel trackingState={trackingState} />
        <StatisticsDashboard statistics={statistics} definitions={trackerConfig.statisticsSettings} />
      </div>

      {selectedStop ? <DestinationNews stop={selectedStop} onClose={() => setSelectedStop(null)} /> : null}
    </div>
  );
}
