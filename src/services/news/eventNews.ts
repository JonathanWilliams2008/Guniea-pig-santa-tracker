import type { ActiveEvent, GeneratedNewsItem, NewsTemplate, RouteStop } from '../../types';
import { characters } from '../../data/characters';
import { newsTemplates } from '../../data/news/templates';
import { statisticsRules } from '../statistics/statisticsRules';
import { formatCompactNumber } from '../../utils/formatNumber';
import { fillTemplate } from './fillTemplate';

function cityForEvent(event: ActiveEvent, route: RouteStop[]): string | undefined {
  if (event.trigger !== 'routeStop') return undefined;
  const stop = route.find((s) => s.id === event.triggerValue);
  return stop?.city;
}

function presentsDeliveredAt(occursAtSeconds: number, totalDurationSeconds: number): number {
  const fraction = totalDurationSeconds > 0 ? occursAtSeconds / totalDurationSeconds : 0;
  return Math.round(statisticsRules.totalPresentsTarget * Math.min(1, Math.max(0, fraction)));
}

/** Generates the news item for a single hand-authored or algorithmically generated event. */
export function generateEventNews(
  event: ActiveEvent,
  route: RouteStop[],
  totalDurationSeconds: number,
  templates: NewsTemplate[] = newsTemplates,
): GeneratedNewsItem | null {
  const template = templates.find((t) => t.id === event.descriptionTemplate);
  if (!template) return null;

  const character = event.characterId ? characters.find((c) => c.id === event.characterId) : undefined;

  const text = fillTemplate(template.template, {
    city: cityForEvent(event, route),
    characterName: character?.name,
    eventTitle: event.title,
    presentsDelivered: formatCompactNumber(presentsDeliveredAt(event.occursAtSeconds, totalDurationSeconds)),
  });

  return { id: `event-${event.id}`, templateId: template.id, text, occursAtSeconds: event.occursAtSeconds };
}
