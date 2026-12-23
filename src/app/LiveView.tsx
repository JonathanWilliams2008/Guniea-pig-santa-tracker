import type { TrackingState } from '../types';
import styles from './LiveView.module.css';

export interface LiveViewProps {
  trackingState: TrackingState;
}

/** Placeholder live view — the map, dashboard and news panels are added in later phases. */
export function LiveView({ trackingState }: LiveViewProps) {
  const { previousStop, nextStop, segmentProgress, overallProgress } = trackingState;
  const atStop = previousStop.id === nextStop.id;

  return (
    <div className={styles.view}>
      <h1>🐹 Santa Guinea Pig is on the move!</h1>
      <p>
        {atStop
          ? `Currently stopped in ${previousStop.city}, ${previousStop.country}.`
          : `Travelling from ${previousStop.city} to ${nextStop.city} (${Math.round(segmentProgress * 100)}% of the way there).`}
      </p>
      <p>Overall journey progress: {Math.round(overallProgress * 100)}%</p>
    </div>
  );
}
