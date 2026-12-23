import { useAudio } from '../../context/audioContext';
import styles from './AudioControls.module.css';

/** Visible mute/unmute toggle and volume sliders, present on every view. */
export function AudioControls() {
  const { muted, toggleMuted, musicVolume, setMusicVolume, sfxVolume, setSfxVolume } = useAudio();

  return (
    <div className={styles.controls}>
      <button type="button" className={styles.muteButton} onClick={toggleMuted} aria-pressed={!muted} aria-label={muted ? 'Unmute sound' : 'Mute sound'}>
        {muted ? '🔇' : '🔊'}
      </button>
      <div className={styles.sliders}>
        <label className={styles.sliderRow}>
          <span className={styles.sliderLabel}>Music</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={musicVolume}
            onChange={(event) => setMusicVolume(Number(event.target.value))}
            aria-label="Music volume"
          />
        </label>
        <label className={styles.sliderRow}>
          <span className={styles.sliderLabel}>Effects</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={sfxVolume}
            onChange={(event) => setSfxVolume(Number(event.target.value))}
            aria-label="Sound effects volume"
          />
        </label>
      </div>
    </div>
  );
}
