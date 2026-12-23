import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { GeneratedNewsItem, TrackingState } from '../types';
import { route } from '../data/route';
import * as AudioContextModule from '../context/audioContext';
import { useJourneySoundEffects } from './useJourneySoundEffects';

const totalDurationSeconds = route[route.length - 1].departureOffsetSeconds;

function trackingStateAt(elapsedSeconds: number): TrackingState {
  return {
    elapsedSeconds,
    totalDurationSeconds,
    currentPosition: { latitude: 0, longitude: 0 },
    previousStop: route[0],
    nextStop: route[1],
    segmentProgress: 0,
    overallProgress: elapsedSeconds / totalDurationSeconds,
    journeyComplete: elapsedSeconds >= totalDurationSeconds,
  };
}

describe('useJourneySoundEffects', () => {
  it('does not play a sound for whatever has already happened on first mount', () => {
    const playSfx = vi.fn();
    vi.spyOn(AudioContextModule, 'useAudio').mockReturnValue({
      muted: false,
      toggleMuted: vi.fn(),
      musicVolume: 0.4,
      setMusicVolume: vi.fn(),
      sfxVolume: 0.6,
      setSfxVolume: vi.fn(),
      playSfx,
    });

    renderHook(({ elapsed }) => useJourneySoundEffects(route, trackingStateAt(elapsed), []), {
      initialProps: { elapsed: totalDurationSeconds / 2 },
    });

    expect(playSfx).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });

  it('plays the event sound once a new event becomes the latest', () => {
    const playSfx = vi.fn();
    vi.spyOn(AudioContextModule, 'useAudio').mockReturnValue({
      muted: false,
      toggleMuted: vi.fn(),
      musicVolume: 0.4,
      setMusicVolume: vi.fn(),
      sfxVolume: 0.6,
      setSfxVolume: vi.fn(),
      playSfx,
    });

    const { rerender } = renderHook(({ elapsed }) => useJourneySoundEffects(route, trackingStateAt(elapsed), []), {
      initialProps: { elapsed: 0 },
    });
    expect(playSfx).not.toHaveBeenCalled();

    // Advance to just after the departure event (which has soundAssetKey: 'sleighBells') has already happened —
    // re-render with the same point shouldn't replay it, but moving to a later point where a new event fires should.
    rerender({ elapsed: totalDurationSeconds });
    expect(playSfx).toHaveBeenCalledWith('sleighBells');
    vi.restoreAllMocks();
  });

  it('plays a news-alert sound when a new arrival headline reaches the top of the feed', () => {
    const playSfx = vi.fn();
    vi.spyOn(AudioContextModule, 'useAudio').mockReturnValue({
      muted: false,
      toggleMuted: vi.fn(),
      musicVolume: 0.4,
      setMusicVolume: vi.fn(),
      sfxVolume: 0.6,
      setSfxVolume: vi.fn(),
      playSfx,
    });

    const { rerender } = renderHook(
      ({ feed }: { feed: GeneratedNewsItem[] }) => useJourneySoundEffects(route, trackingStateAt(0), feed),
      { initialProps: { feed: [] as GeneratedNewsItem[] } },
    );
    expect(playSfx).not.toHaveBeenCalled();

    rerender({ feed: [{ id: 'arrival-tokyo-jp', templateId: 'arrival-1', text: 'x', occursAtSeconds: 10 }] });
    expect(playSfx).toHaveBeenCalledWith('newsAlert');
    vi.restoreAllMocks();
  });
});
