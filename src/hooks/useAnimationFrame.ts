import { useEffect, useInsertionEffect, useRef } from 'react';

/**
 * Runs `callback` on every animation frame while `active` is true. The
 * callback receives the current `Date.now()` on each call — consumers
 * should recompute state from that timestamp (and a canonical schedule),
 * never from frame-to-frame deltas, since animation frame timing is not an
 * accurate clock (frames can pause or throttle in a backgrounded tab).
 */
export function useAnimationFrame(callback: (nowEpochMs: number) => void, active: boolean): void {
  const callbackRef = useRef(callback);
  useInsertionEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!active) return undefined;

    let frameId: number;
    const tick = () => {
      callbackRef.current(Date.now());
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [active]);
}
