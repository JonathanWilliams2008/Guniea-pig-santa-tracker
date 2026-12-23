import { describe, expect, it } from 'vitest';
import { route } from '../../data/route';
import { getActiveEvents } from '../events';
import { generateEventNews } from './eventNews';

const totalDurationSeconds = route[route.length - 1].departureOffsetSeconds;

describe('generateEventNews', () => {
  it('fills in the character name and city for a snack-break event', () => {
    const snackBreak = getActiveEvents(route, totalDurationSeconds, totalDurationSeconds).find((e) => e.id === 'snack-break-singapore');
    expect(snackBreak).toBeDefined();
    const news = generateEventNews(snackBreak!, route, totalDurationSeconds);
    expect(news).not.toBeNull();
    expect(news?.text).toContain('Clover');
    expect(news?.text).toContain('Singapore');
    expect(news?.text).not.toContain('{');
    expect(news?.occursAtSeconds).toBe(snackBreak!.occursAtSeconds);
  });

  it('fills in the formatted presents count for the halfway event', () => {
    const halfway = getActiveEvents(route, totalDurationSeconds / 2, totalDurationSeconds).find((e) => e.id === 'halfway-point');
    expect(halfway).toBeDefined();
    const news = generateEventNews(halfway!, route, totalDurationSeconds);
    expect(news?.text).toMatch(/presents delivered/);
    expect(news?.text).not.toContain('{');
  });

  it('returns null when no template matches the event descriptionTemplate', () => {
    const news = generateEventNews(
      { id: 'x', trigger: 'milestone', triggerValue: 'x', type: 'presentMilestone', title: 'x', descriptionTemplate: 'does-not-exist', occursAtSeconds: 0 },
      route,
      totalDurationSeconds,
    );
    expect(news).toBeNull();
  });

  it('generates text for every active event at journey end without leftover placeholders', () => {
    const allEvents = getActiveEvents(route, totalDurationSeconds, totalDurationSeconds);
    for (const event of allEvents) {
      const news = generateEventNews(event, route, totalDurationSeconds);
      expect(news).not.toBeNull();
      expect(news?.text).not.toContain('{');
    }
  });
});
