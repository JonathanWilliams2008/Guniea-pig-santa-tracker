import { useCallback, useState } from 'react';
import type { AssetManifest, AudioSettings } from '../types';
import { resolveAsset } from '../utils/resolveAsset';

export interface AudioEngine {
  muted: boolean;
  toggleMuted: () => void;
  sfxVolume: number;
  setSfxVolume: (volume: number) => void;
  /** Plays a one-shot sound effect by its asset manifest key (e.g. "sleighBells"). No-op while muted. */
  playSfx: (assetKey: string) => void;
}

function createAudio(src: string): HTMLAudioElement | null {
  if (typeof Audio === 'undefined') return null;
  return new Audio(src);
}

/** Manages one-shot sound effects, with a mute toggle and a shared volume. */
export function useAudioEngine(assetManifest: AssetManifest, audioSettings: AudioSettings): AudioEngine {
  const [muted, setMuted] = useState(audioSettings.startMuted);
  const [sfxVolume, setSfxVolume] = useState(audioSettings.defaultSfxVolume);

  const toggleMuted = useCallback(() => {
    setMuted((wasMuted) => !wasMuted);
  }, []);

  const playSfx = useCallback(
    (assetKey: string) => {
      if (muted) return;
      const sfx = createAudio(resolveAsset(assetManifest, `audio.${assetKey}`));
      if (!sfx) return;
      sfx.volume = sfxVolume;
      sfx.play()?.catch(() => {});
    },
    [assetManifest, muted, sfxVolume],
  );

  return { muted, toggleMuted, sfxVolume, setSfxVolume, playSfx };
}
