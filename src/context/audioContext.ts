import { createContext, use } from 'react';
import type { AudioEngine } from '../hooks/useAudioEngine';

export const AudioContext = createContext<AudioEngine | null>(null);

export function useAudio(): AudioEngine {
  const engine = use(AudioContext);
  if (!engine) throw new Error('useAudio must be used within an AudioProvider');
  return engine;
}
