import { describe, expect, it } from 'vitest';
import { route } from '../../data/route';
import { generateLatestNewsItem, generateNewsFeed } from './generateNewsFeed';

const totalDurationSeconds = route[route.length - 1].departureOffsetSeconds;

describe('generateNewsFeed', () => {
  it('returns only the departure event at the very start of the journey', () => {
    const feed = generateNewsFeed(route, 0, totalDurationSeconds);
    expect(feed.length).toBe(1);
    expect(feed[0].occursAtSeconds).toBe(0);
  });

  it('returns items sorted newest-first, each no older than the elapsed time', () => {
    const elapsed = totalDurationSeconds / 2;
    const feed = generateNewsFeed(route, elapsed, totalDurationSeconds);
    expect(feed.length).toBeGreaterThan(0);
    for (const item of feed) {
      expect(item.occursAtSeconds).toBeLessThanOrEqual(elapsed);
    }
    for (let i = 1; i < feed.length; i++) {
      expect(feed[i - 1].occursAtSeconds).toBeGreaterThanOrEqual(feed[i].occursAtSeconds);
    }
  });

  it('respects the requested feed size', () => {
    const feed = generateNewsFeed(route, totalDurationSeconds, totalDurationSeconds, 3);
    expect(feed.length).toBe(3);
  });

  it('is deterministic for the same inputs', () => {
    const elapsed = totalDurationSeconds * 0.3;
    const first = generateNewsFeed(route, elapsed, totalDurationSeconds);
    const second = generateNewsFeed(route, elapsed, totalDurationSeconds);
    expect(second).toEqual(first);
  });
});

describe('generateLatestNewsItem', () => {
  it('returns the departure item at the very start of the journey', () => {
    const latest = generateLatestNewsItem(route, 0, totalDurationSeconds);
    expect(latest).not.toBeNull();
    expect(latest?.occursAtSeconds).toBe(0);
  });

  it('returns the single most recent item at the end of the journey', () => {
    const latest = generateLatestNewsItem(route, totalDurationSeconds, totalDurationSeconds);
    expect(latest).not.toBeNull();
    expect(latest?.occursAtSeconds).toBe(totalDurationSeconds);
  });
});
