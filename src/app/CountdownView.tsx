import type { JourneyStatus } from '../types';
import { Countdown } from '../components/tracker/Countdown';
import styles from './CountdownView.module.css';

export interface CountdownViewProps {
  status: JourneyStatus;
}

export function CountdownView({ status }: CountdownViewProps) {
  return (
    <div className={styles.view}>
      <h1>🐹 Guinea Pig Santa Tracker</h1>
      <p className={styles.tagline}>
        Santa Guinea Pig is packing the sleigh with hay, carrots and presents. Check back when the countdown
        reaches zero to follow his {status.window.year} Christmas Eve journey around the world.
      </p>
      <Countdown msRemaining={status.msUntilNextStart} />
    </div>
  );
}
