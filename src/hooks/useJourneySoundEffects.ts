import { useEffect, useRef } from 'react';
import type { GeneratedNewsItem, RouteStop, TrackingState } from '../types';
import { useAudio } from '../context/audioContext';
import { getLatestEvent } from '../services/events';

/**
 * Plays a short sound effect whenever a new event or arrival headline
 * appears, without replaying on mount for whatever has already happened
 * (e.g. a visitor loading the page mid-journey). `newsFeed` must be sorted
 * newest-first, as `generateNewsFeed` produces it.
 */
export function useJourneySoundEffects(route: RouteStop[], trackingState: TrackingState, newsFeed: GeneratedNewsItem[]): void {
  const { playSfx } = useAudio();
  const lastEventIdRef = useRef<string | null | undefined>(undefined);
  const lastArrivalIdRef = useRef<string | null | undefined>(undefined);

  const latestEvent = getLatestEvent(route, trackingState.elapsedSeconds, trackingState.totalDurationSeconds);

  useEffect(() => {
    if (lastEventIdRef.current === undefined) {
      lastEventIdRef.current = latestEvent?.id ?? null;
      return;
    }
    if (latestEvent && latestEvent.id !== lastEventIdRef.current) {
      lastEventIdRef.current = latestEvent.id;
      if (latestEvent.soundAssetKey) playSfx(latestEvent.soundAssetKey);
    }
  }, [latestEvent, playSfx]);

  useEffect(() => {
    const topArrivalId = newsFeed[0]?.id.startsWith('arrival-') ? newsFeed[0].id : null;

    if (lastArrivalIdRef.current === undefined) {
      lastArrivalIdRef.current = topArrivalId;
      return;
    }
    if (topArrivalId && topArrivalId !== lastArrivalIdRef.current) {
      lastArrivalIdRef.current = topArrivalId;
      playSfx('newsAlert');
    }
  }, [newsFeed, playSfx]);
}
