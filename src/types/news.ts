export type NewsTriggerType = 'arrival' | 'departure' | 'event' | 'milestone' | 'generic';

export interface NewsTemplate {
  id: string;
  triggerType: NewsTriggerType;
  /** Template string with {variable} placeholders, e.g. "Santa has landed in {city}, {country}!" */
  template: string;
  /** Names of variables the template expects, for validation. */
  variables: string[];
  /** Relative selection weight; higher is picked more often. Defaults to 1. */
  weight?: number;
  /** How many other news items must appear before this template id can repeat. */
  cooldown?: number;
}

export interface NewsContext {
  city?: string;
  country?: string;
  previousCity?: string;
  nextCity?: string;
  milestone?: string;
  eventTitle?: string;
  presentsDelivered?: string | number;
  reindeerStat?: string;
  [key: string]: string | number | undefined;
}

export interface GeneratedNewsItem {
  id: string;
  templateId: string;
  text: string;
  /** Journey-elapsed seconds this item corresponds to, used for deterministic ordering/dedup. */
  occursAtSeconds: number;
}
