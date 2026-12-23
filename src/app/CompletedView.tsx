import type { CSSProperties } from 'react';
import type { JourneyStatus } from '../types';
import { Countdown } from '../components/tracker/Countdown';
import { trackerConfig } from '../config/trackerConfig';
import { resolveAsset } from '../utils/resolveAsset';
import styles from './CountdownView.module.css';

export interface CompletedViewProps {
  status: JourneyStatus;
}

export function CompletedView({ status }: CompletedViewProps) {
  const nightSkyUrl = resolveAsset(trackerConfig.assetManifest, 'backgrounds.nightSky');

  return (
    <div className={styles.view} style={{ '--bg-night-sky': `url(${nightSkyUrl})` } as CSSProperties}>
      <h1>🐹 Santa Guinea Pig made it home!</h1>
      <p className={styles.tagline}>
        The {status.window.year} journey is complete. All presents delivered, all hay reserves depleted. The
        reindeer are resting up for next year.
      </p>
      <Countdown msRemaining={status.msUntilNextStart} />
    </div>
  );
}
