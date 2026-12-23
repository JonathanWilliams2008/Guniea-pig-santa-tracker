import type { TrackingState } from '../../types';
import styles from './CurrentLocationPanel.module.css';

export interface CurrentLocationPanelProps {
  trackingState: TrackingState;
}

export function CurrentLocationPanel({ trackingState }: CurrentLocationPanelProps) {
  const { previousStop, nextStop, overallProgress } = trackingState;
  const atStop = previousStop.id === nextStop.id;
  const percent = Math.round(overallProgress * 100);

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
    </div>
  );
}
