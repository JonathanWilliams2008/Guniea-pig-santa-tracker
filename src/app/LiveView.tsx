import { lazy, Suspense, useMemo, useState } from 'react';
import type { JourneyWindow, RouteStop, TrackingState } from '../types';
import { trackerConfig } from '../config/trackerConfig';
import { calculateStatistics } from '../services/statistics';
import { generateArrivalNews, generateNewsFeed } from '../services/news';
import { useJourneySoundEffects } from '../hooks/useJourneySoundEffects';
import { CurrentLocationPanel } from '../components/tracker/CurrentLocationPanel';
import { StatisticsDashboard } from '../components/dashboard/StatisticsDashboard';
import { DestinationNews } from '../components/news/DestinationNews';
import { NewsFeed } from '../components/news/NewsFeed';
import styles from './LiveView.module.css';

// Mapbox GL JS is a large dependency — loading it lazily keeps it out of the
// countdown/completed pages, which never need a map.
const TrackerMap = lazy(() => import('../components/map/TrackerMap').then((m) => ({ default: m.TrackerMap })));

export interface LiveViewProps {
  trackingState: TrackingState;
  route: RouteStop[];
  journeyWindow: JourneyWindow;
  onGoHome: () => void;
}

export function LiveView({ trackingState, route, journeyWindow, onGoHome }: LiveViewProps) {
  const [selectedStop, setSelectedStop] = useState<RouteStop | null>(null);
  // Collapsed by default so the info box doesn't cover the map on small screens;
  // has no effect above the small-screen breakpoint, where the panel is always shown in full.
  const [expanded, setExpanded] = useState(false);
  const statistics = useMemo(() => calculateStatistics(route, trackingState), [route, trackingState]);
  const newsFeed = useMemo(
    () => generateNewsFeed(route, trackingState.elapsedSeconds, trackingState.totalDurationSeconds),
    [route, trackingState],
  );
  const selectedStopNews = useMemo(() => {
    if (!selectedStop) return null;
    return selectedStop.arrivalOffsetSeconds <= trackingState.elapsedSeconds ? generateArrivalNews(selectedStop, route) : null;
  }, [selectedStop, route, trackingState.elapsedSeconds]);

  useJourneySoundEffects(route, trackingState, newsFeed);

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
        <div className={styles.header}>
          <h1>🐹 Guinea Santa is on the move!</h1>
          <div className={styles.headerButtons}>
            <button
              type="button"
              className={styles.expandButton}
              onClick={() => setExpanded((wasExpanded) => !wasExpanded)}
              aria-expanded={expanded}
              aria-label={expanded ? 'Show less detail' : 'Show more detail'}
            >
              {expanded ? '▲ Less' : '▼ More'}
            </button>
            <button type="button" className={styles.homeButton} onClick={onGoHome} aria-label="Go to the home screen">
              🏠 Home
            </button>
          </div>
        </div>
        <CurrentLocationPanel trackingState={trackingState} route={route} />
        <div className={expanded ? styles.body : `${styles.body} ${styles.bodyCollapsed}`}>
          <StatisticsDashboard statistics={statistics} definitions={trackerConfig.statisticsSettings} />
          <NewsFeed items={newsFeed} />
        </div>
      </div>

      {selectedStop ? (
        <DestinationNews stop={selectedStop} text={selectedStopNews?.text ?? selectedStop.description} onClose={() => setSelectedStop(null)} />
      ) : null}
    </div>
  );
}
