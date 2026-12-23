import type { TrackerEvent } from '../../types';

/**
 * Hand-authored events — a modest, flavourful selection (spec section 9.2),
 * not one entry per route stop. Structural milestones (country/city/present
 * count thresholds) are generated algorithmically instead — see
 * `services/events/milestoneEvents.ts` — so adding more of those needs no
 * new data here.
 */
export const events: TrackerEvent[] = [
  {
    id: 'departure',
    trigger: 'routeStop',
    triggerValue: 'north-pole-departure-xn',
    type: 'departure',
    title: 'Wheels up!',
    descriptionTemplate: 'event-departure',
    characterId: 'santa-guinea-pig',
    soundAssetKey: 'sleighBells',
  },
  {
    id: 'halfway-point',
    trigger: 'milestone',
    triggerValue: 'halfway',
    type: 'halfwayPoint',
    title: 'Halfway there!',
    descriptionTemplate: 'event-halfway',
  },
  {
    id: 'final-delivery',
    trigger: 'routeStop',
    triggerValue: 'whitehorse-ca',
    type: 'finalDelivery',
    title: 'Final delivery run',
    descriptionTemplate: 'event-final-delivery',
  },
  {
    id: 'journey-complete',
    trigger: 'routeStop',
    triggerValue: 'north-pole-return-xn',
    type: 'journeyComplete',
    title: 'Home for breakfast',
    descriptionTemplate: 'event-journey-complete',
    characterId: 'santa-guinea-pig',
    soundAssetKey: 'sleighBells',
  },
  {
    id: 'snack-break-singapore',
    trigger: 'routeStop',
    triggerValue: 'singapore-sg',
    type: 'reindeerSnackBreak',
    title: 'Unscheduled snack break',
    descriptionTemplate: 'event-snack-break',
    characterId: 'clover',
    statisticEffects: [{ statistic: 'reindeerSnacksConsumed', delta: 6 }],
  },
  {
    id: 'snack-break-rio',
    trigger: 'routeStop',
    triggerValue: 'rio-de-janeiro-br',
    type: 'reindeerSnackBreak',
    title: 'Carnival-adjacent snack break',
    descriptionTemplate: 'event-snack-break',
    characterId: 'nibbles',
    statisticEffects: [{ statistic: 'reindeerSnacksConsumed', delta: 6 }],
  },
  {
    id: 'comic-incident-reykjavik',
    trigger: 'routeStop',
    triggerValue: 'reykjavik-is',
    type: 'comicIncident',
    title: 'A chilly mishap',
    descriptionTemplate: 'event-comic-incident-cold',
    characterId: 'pepper',
    soundAssetKey: 'squeakChime',
  },
  {
    id: 'comic-incident-new-york',
    trigger: 'routeStop',
    triggerValue: 'new-york-city-us',
    type: 'comicIncident',
    title: 'Sleigh traffic',
    descriptionTemplate: 'event-comic-incident-traffic',
    characterId: 'biscuit',
    soundAssetKey: 'squeakChime',
  },
  {
    id: 'comic-incident-sydney',
    trigger: 'routeStop',
    triggerValue: 'sydney-au',
    type: 'comicIncident',
    title: 'Upside-down confusion',
    descriptionTemplate: 'event-comic-incident-hemisphere',
    characterId: 'pepper',
    soundAssetKey: 'squeakChime',
  },
];
