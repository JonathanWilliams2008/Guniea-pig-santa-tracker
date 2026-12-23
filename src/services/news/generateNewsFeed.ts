import type { GeneratedNewsItem, RouteStop } from '../../types';
import { isRealCityStop } from '../../utils/routeHelpers';
import { getActiveEvents } from '../events';
import { assignArrivalTemplates, generateArrivalNews } from './arrivalNews';
import { generateEventNews } from './eventNews';

const DEFAULT_FEED_SIZE = 5;

/**
 * The combined, deterministic "breaking news" feed: every arrival the
 * journey has reached so far, plus every event that has fired, newest
 * first. A pure function of `(route, elapsedSeconds, totalDurationSeconds)`
 * — recomputed from scratch each call rather than accumulated, so it is
 * always consistent with the current tracking state.
 */
export function generateNewsFeed(
  route: RouteStop[],
  elapsedSeconds: number,
  totalDurationSeconds: number,
  feedSize: number = DEFAULT_FEED_SIZE,
): GeneratedNewsItem[] {
  const arrivalAssignment = assignArrivalTemplates(route);

  const arrivalItems = route
    .filter((stop) => isRealCityStop(stop) && stop.arrivalOffsetSeconds <= elapsedSeconds)
    .map((stop) => generateArrivalNews(stop, route, arrivalAssignment))
    .filter((item): item is GeneratedNewsItem => item !== null);

  const eventItems = getActiveEvents(route, elapsedSeconds, totalDurationSeconds)
    .map((event) => generateEventNews(event, route, totalDurationSeconds))
    .filter((item): item is GeneratedNewsItem => item !== null);

  return [...arrivalItems, ...eventItems]
    .sort((a, b) => b.occursAtSeconds - a.occursAtSeconds)
    .slice(0, feedSize);
}

/** The single most recent news item, or null if nothing has happened yet. */
export function generateLatestNewsItem(route: RouteStop[], elapsedSeconds: number, totalDurationSeconds: number): GeneratedNewsItem | null {
  const [latest] = generateNewsFeed(route, elapsedSeconds, totalDurationSeconds, 1);
  return latest ?? null;
}
