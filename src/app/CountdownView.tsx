import type { CSSProperties } from 'react';
import type { JourneyStatus } from '../types';
import { Countdown } from '../components/tracker/Countdown';
import { CharacterProfile } from '../components/characters/CharacterProfile';
import { characters } from '../data/characters';
import { trackerConfig } from '../config/trackerConfig';
import { resolveAsset } from '../utils/resolveAsset';
import styles from './CountdownView.module.css';

export interface CountdownViewProps {
  status: JourneyStatus;
  /** Only meaningful while the real journey is live: shown as the "home" screen rather than the pre-journey countdown. Provide a handler to jump back to the live tracker. */
  onViewLiveTracker?: () => void;
}

export function CountdownView({ status, onViewLiveTracker }: CountdownViewProps) {
  const nightSkyUrl = resolveAsset(trackerConfig.assetManifest, 'backgrounds.nightSky');
  const isLiveNow = status.phase === 'live';

  return (
    <div className={styles.view} style={{ '--bg-night-sky': `url(${nightSkyUrl})` } as CSSProperties}>
      <img className={styles.hero} src={resolveAsset(trackerConfig.assetManifest, 'backgrounds.countdownHero')} alt="" />
      <h1>🐹 Guinea Pig Santa Tracker</h1>
      {isLiveNow ? (
        <>
          <p className={styles.tagline}>
            Santa Guinea Pig has left the North Pole and is delivering presents right now! Jump back in to follow his{' '}
            {status.window.year} Christmas Eve journey around the world.
          </p>
          <button type="button" className={styles.trackerButton} onClick={onViewLiveTracker}>
            🦌 View live tracker
          </button>
        </>
      ) : (
        <>
          <p className={styles.tagline}>
            Santa Guinea Pig is packing the sleigh with hay, carrots and presents. Check back when the countdown
            reaches zero to follow his {status.window.year} Christmas Eve journey around the world.
          </p>
          <Countdown msRemaining={status.msUntilNextStart} />
        </>
      )}

      <section className={styles.characters} aria-label="Meet the crew">
        <h2>Meet the crew</h2>
        <div className={styles.characterGrid}>
          {characters.map((character) => (
            <CharacterProfile key={character.id} character={character} assetManifest={trackerConfig.assetManifest} />
          ))}
        </div>
      </section>
    </div>
  );
}
