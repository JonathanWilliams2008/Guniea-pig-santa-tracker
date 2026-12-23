import { describe, expect, it } from 'vitest';
import type { RouteStop } from '../../types';
import { assignArrivalTemplates, generateArrivalNews } from './arrivalNews';

function stop(overrides: Partial<RouteStop>): RouteStop {
  return {
    id: 'stop',
    order: 0,
    city: 'Testville',
    country: 'Testland',
    countryCode: 'TT',
    latitude: 0,
    longitude: 0,
    arrivalOffsetSeconds: 0,
    departureOffsetSeconds: 0,
    description: '',
    eventIds: [],
    ...overrides,
  };
}

const route: RouteStop[] = [
  stop({ id: 'north-pole-departure-xn', order: 0, countryCode: 'XN', city: 'North Pole', country: 'North Pole' }),
  stop({ id: 'a', order: 1, city: 'Apia', country: 'Samoa', countryCode: 'WS', arrivalOffsetSeconds: 10, departureOffsetSeconds: 20 }),
  stop({ id: 'b', order: 2, city: 'Suva', country: 'Fiji', countryCode: 'FJ', arrivalOffsetSeconds: 30, departureOffsetSeconds: 40 }),
  stop({ id: 'c', order: 3, city: 'Nadi', country: 'Fiji', countryCode: 'FJ', arrivalOffsetSeconds: 50, departureOffsetSeconds: 60 }),
];

describe('assignArrivalTemplates', () => {
  it('assigns a template to every real-city stop and skips North Pole bookends', () => {
    const assignment = assignArrivalTemplates(route);
    expect(assignment.has('north-pole-departure-xn')).toBe(false);
    expect(assignment.has('a')).toBe(true);
    expect(assignment.has('b')).toBe(true);
    expect(assignment.has('c')).toBe(true);
  });

  it('is deterministic across repeated calls', () => {
    const first = assignArrivalTemplates(route);
    const second = assignArrivalTemplates(route);
    for (const [id, template] of first) {
      expect(second.get(id)?.id).toBe(template.id);
    }
  });

  it('respects the cooldown: no two of the last few stops repeat a template when enough variants exist', () => {
    const assignment = assignArrivalTemplates(route);
    const chosen = ['a', 'b', 'c'].map((id) => assignment.get(id)?.id);
    expect(new Set(chosen).size).toBe(chosen.length);
  });
});

describe('generateArrivalNews', () => {
  it('fills in the city and country for the assigned template', () => {
    const news = generateArrivalNews(route[1], route);
    expect(news).not.toBeNull();
    expect(news?.text).not.toContain('{');
    expect(news?.occursAtSeconds).toBe(10);
  });

  it('returns null for a stop with no assignment (e.g. not in the given route)', () => {
    const unrelated = stop({ id: 'unrelated', order: 99 });
    const news = generateArrivalNews(unrelated, route, new Map());
    expect(news).toBeNull();
  });
});
