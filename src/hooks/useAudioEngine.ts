import { useCallback, useEffect, useRef, useState } from 'react';
import type { AssetManifest, AudioSettings } from '../types';
import { resolveAsset } from '../utils/resolveAsset';

export interface AudioEngine {
  muted: boolean;
  toggleMuted: () => void;
  musicVolume: number;
  setMusicVolume: (volume: number) => void;
  sfxVolume: number;
  setSfxVolume: (volume: number) => void;
  /** Plays a one-shot sound effect by its asset manifest key (e.g. "sleighBells"). No-op while muted. */
  playSfx: (assetKey: string) => void;
}

function createAudio(src: string): HTMLAudioElement | null {
  if (typeof Audio === 'undefined') return null;
  return new Audio(src);
}

/**
 * Manages background music and one-shot sound effects. Starts muted (per
 * `audioSettings.startMuted`) so nothing is audible before the visitor
 * interacts with the page — browsers allow a muted `<audio>` to autoplay,
 * and `toggleMuted` is only ever called from a real click, which is the
 * user gesture that lets playback continue once unmuted.
 */
export function useAudioEngine(assetManifest: AssetManifest, audioSettings: AudioSettings): AudioEngine {
  const musicElementRef = useRef<HTMLAudioElement | null>(null);
  const [muted, setMuted] = useState(audioSettings.startMuted);
  const [musicVolume, setMusicVolume] = useState(audioSettings.defaultMusicVolume);
  const [sfxVolume, setSfxVolume] = useState(audioSettings.defaultSfxVolume);

  useEffect(() => {
    const audio = createAudio(resolveAsset(assetManifest, `audio.${audioSettings.musicAssetKey}`));
    if (!audio) return;
    audio.loop = true;
    musicElementRef.current = audio;
    audio.play()?.catch(() => {
      // Autoplay was blocked; playback resumes from the toggleMuted click below.
    });
    return () => {
      audio.pause();
      musicElementRef.current = null;
    };
    // Mount-only: assetManifest/audioSettings are static config, not expected to change at runtime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const audio = musicElementRef.current;
    if (!audio) return;
    audio.volume = musicVolume;
    audio.muted = muted;
  }, [muted, musicVolume]);

  const toggleMuted = useCallback(() => {
    setMuted((wasMuted) => {
      if (wasMuted) musicElementRef.current?.play()?.catch(() => {});
      return !wasMuted;
    });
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

  return { muted, toggleMuted, musicVolume, setMusicVolume, sfxVolume, setSfxVolume, playSfx };
}
