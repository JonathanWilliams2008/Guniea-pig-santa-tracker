export type EventTriggerType = 'routeStop' | 'journeyOffset' | 'milestone';

export type EventType =
  | 'departure'
  | 'arrival'
  | 'countryMilestone'
  | 'presentMilestone'
  | 'reindeerSnackBreak'
  | 'comicIncident'
  | 'halfwayPoint'
  | 'finalDelivery'
  | 'journeyComplete';

export interface StatisticEffect {
  /** Key of the statistic this event nudges, e.g. "reindeerSnacks". */
  statistic: string;
  /** Amount added on top of the baseline deterministic calculation. */
  delta: number;
}

export interface TrackerEvent {
  id: string;
  /** What kind of trigger value this event listens for. */
  trigger: EventTriggerType;
  /** Route stop id for "routeStop", seconds for "journeyOffset", milestone key for "milestone". */
  triggerValue: string;
  type: EventType;
  title: string;
  /** References a news template id, or is used directly if no template matches. */
  descriptionTemplate: string;
  characterId?: string;
  soundAssetKey?: string;
  statisticEffects?: StatisticEffect[];
}

export interface ActiveEvent extends TrackerEvent {
  /** Journey-elapsed seconds at which this event is considered to have fired. */
  occursAtSeconds: number;
}
