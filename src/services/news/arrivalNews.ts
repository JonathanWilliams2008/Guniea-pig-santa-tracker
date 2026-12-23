import type { GeneratedNewsItem, NewsTemplate, RouteStop } from '../../types';
import { isRealCityStop } from '../../utils/routeHelpers';
import { hashString } from '../../utils/hash';
import { newsTemplates } from '../../data/news/templates';
import { fillTemplate } from './fillTemplate';

const ARRIVAL_COOLDOWN = 3;

/**
 * Deterministically assigns an arrival template to every real-city stop,
 * picking a stable "random" starting choice from a hash of the stop's id,
 * then stepping forward past any template used within the last
 * `ARRIVAL_COOLDOWN` stops — so the same line doesn't repeat too often,
 * without ever using `Math.random()` (which would make the choice differ
 * per visitor).
 */
export function assignArrivalTemplates(route: RouteStop[], templates: NewsTemplate[] = newsTemplates): Map<string, NewsTemplate> {
  const arrivalTemplates = templates.filter((t) => t.triggerType === 'arrival');
  const assignment = new Map<string, NewsTemplate>();
  if (arrivalTemplates.length === 0) return assignment;

  const recent: string[] = [];

  for (const stop of route) {
    if (!isRealCityStop(stop)) continue;

    const startIndex = hashString(stop.id) % arrivalTemplates.length;
    let chosen = arrivalTemplates[startIndex];
    for (let offset = 0; offset < arrivalTemplates.length; offset++) {
      const candidate = arrivalTemplates[(startIndex + offset) % arrivalTemplates.length];
      if (!recent.includes(candidate.id)) {
        chosen = candidate;
        break;
      }
    }

    assignment.set(stop.id, chosen);
    recent.push(chosen.id);
    if (recent.length > ARRIVAL_COOLDOWN) recent.shift();
  }

  return assignment;
}

function neighborCityName(route: RouteStop[], order: number): string {
  const neighbor = route.find((s) => s.order === order);
  if (!neighbor) return '';
  return isRealCityStop(neighbor) ? neighbor.city : 'the North Pole';
}

/** Generates the arrival news item for a single (real-city) route stop. */
export function generateArrivalNews(
  stop: RouteStop,
  route: RouteStop[],
  assignment: Map<string, NewsTemplate> = assignArrivalTemplates(route),
): GeneratedNewsItem | null {
  const template = assignment.get(stop.id);
  if (!template) return null;

  const text = fillTemplate(template.template, {
    city: stop.city,
    country: stop.country,
    previousCity: neighborCityName(route, stop.order - 1),
    nextCity: neighborCityName(route, stop.order + 1),
  });

  return { id: `arrival-${stop.id}`, templateId: template.id, text, occursAtSeconds: stop.arrivalOffsetSeconds };
}
