import type { JourneyStatus } from '../types';
import { Countdown } from '../components/tracker/Countdown';
import styles from './CountdownView.module.css';

export interface CompletedViewProps {
  status: JourneyStatus;
}

export function CompletedView({ status }: CompletedViewProps) {
  return (
    <div className={styles.view}>
      <h1>🐹 Santa Guinea Pig made it home!</h1>
      <p className={styles.tagline}>
        The {status.window.year} journey is complete. All presents delivered, all hay reserves depleted. The
        reindeer are resting up for next year.
      </p>
      <Countdown msRemaining={status.msUntilNextStart} />
    </div>
  );
}
