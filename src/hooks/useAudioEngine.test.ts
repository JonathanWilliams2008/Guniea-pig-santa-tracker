import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { AssetManifest, AudioSettings } from '../types';
import { useAudioEngine } from './useAudioEngine';

const assetManifest: AssetManifest = {
  characters: {},
  markers: {},
  backgrounds: {},
  audio: { backgroundMusic: '/assets/audio/jingle-loop.mp3', sleighBells: '/assets/audio/sleigh-bells.mp3' },
  placeholders: { character: '/placeholder.svg', marker: '/placeholder.svg' },
};

const audioSettings: AudioSettings = {
  musicAssetKey: 'backgroundMusic',
  defaultMusicVolume: 0.4,
  defaultSfxVolume: 0.6,
  startMuted: true,
};

describe('useAudioEngine', () => {
  it('starts muted and at the configured default volumes', () => {
    const { result } = renderHook(() => useAudioEngine(assetManifest, audioSettings));
    expect(result.current.muted).toBe(true);
    expect(result.current.musicVolume).toBe(0.4);
    expect(result.current.sfxVolume).toBe(0.6);
  });

  it('toggles muted state', () => {
    const { result } = renderHook(() => useAudioEngine(assetManifest, audioSettings));
    act(() => result.current.toggleMuted());
    expect(result.current.muted).toBe(false);
    act(() => result.current.toggleMuted());
    expect(result.current.muted).toBe(true);
  });

  it('updates music and sfx volume independently', () => {
    const { result } = renderHook(() => useAudioEngine(assetManifest, audioSettings));
    act(() => result.current.setMusicVolume(0.1));
    act(() => result.current.setSfxVolume(0.9));
    expect(result.current.musicVolume).toBe(0.1);
    expect(result.current.sfxVolume).toBe(0.9);
  });

  it('does not throw when playing an sfx while unmuted or muted', () => {
    const { result } = renderHook(() => useAudioEngine(assetManifest, audioSettings));
    expect(() => result.current.playSfx('sleighBells')).not.toThrow();
    act(() => result.current.toggleMuted());
    expect(() => result.current.playSfx('sleighBells')).not.toThrow();
  });
});
