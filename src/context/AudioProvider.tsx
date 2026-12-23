import type { ReactNode } from 'react';
import type { AssetManifest, AudioSettings } from '../types';
import { useAudioEngine } from '../hooks/useAudioEngine';
import { AudioContext } from './audioContext';

export interface AudioProviderProps {
  assetManifest: AssetManifest;
  audioSettings: AudioSettings;
  children: ReactNode;
}

/** Provides a single shared audio engine instance to the whole app. */
export function AudioProvider({ assetManifest, audioSettings, children }: AudioProviderProps) {
  const engine = useAudioEngine(assetManifest, audioSettings);
  return <AudioContext value={engine}>{children}</AudioContext>;
}
