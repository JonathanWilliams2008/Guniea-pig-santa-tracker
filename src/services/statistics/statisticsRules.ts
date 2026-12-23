/**
 * Deterministic rules for turning route progress into themed statistics.
 * Everything here is guinea-pig/Christmas flavoured by design — unlike the
 * generic tracking engine, this module is allowed to know about presents,
 * hay and reindeer snacks. All values are simple, fixed functions of
 * progress/distance/stop-count, so every visitor computing them from the
 * same tracking state sees exactly the same numbers.
 */
export const statisticsRules = {
  /** Total presents delivered across the whole journey, reached at 100% time-progress. */
  totalPresentsTarget: 2_400_000_000,
  /** Reindeer snacks handed out per city stop visited. */
  reindeerSnacksPerCity: 14,
  /** Kilograms of hay consumed per 1,000km travelled. */
  hayKgPer1000Km: 8.5,
};
