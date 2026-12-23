import type { RouteStop, TrackingState } from '../../types';
import { getNextArrivalStop } from '../../utils/routeHelpers';
import { formatDurationCompact } from '../../utils/formatDuration';
import styles from './CurrentLocationPanel.module.css';

export interface CurrentLocationPanelProps {
  trackingState: TrackingState;
  route: RouteStop[];
}

export function CurrentLocationPanel({ trackingState, route }: CurrentLocationPanelProps) {
  const { previousStop, nextStop, overallProgress, elapsedSeconds } = trackingState;
  const atStop = previousStop.id === nextStop.id;
  const percent = Math.round(overallProgress * 100);
  const nextArrivalStop = getNextArrivalStop(route, elapsedSeconds);
  const secondsUntilNextArrival = nextArrivalStop ? nextArrivalStop.arrivalOffsetSeconds - elapsedSeconds : null;

  return (
    <div className={styles.panel}>
      <div className={styles.route}>
        {atStop ? (
          <strong>
            📍 {previousStop.city}, {previousStop.country}
          </strong>
        ) : (
          <>
            <span>{previousStop.city}</span>
            <span className={styles.arrow} aria-hidden="true">
              →
            </span>
            <strong>{nextStop.city}</strong>
          </>
        )}
      </div>
      <div
        className={styles.progressTrack}
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Overall journey progress"
      >
        <div className={styles.progressFill} style={{ width: `${percent}%` }} />
      </div>
      <span className={styles.progressLabel}>{percent}% of the journey complete</span>
      {nextArrivalStop && secondsUntilNextArrival !== null ? (
        <p className={styles.nextArrival} role="timer">
          Next stop: <strong>{nextArrivalStop.city}, {nextArrivalStop.country}</strong> in{' '}
          {formatDurationCompact(secondsUntilNextArrival)}
        </p>
      ) : null}
    </div>
  );
}
