export interface StatisticDefinition {
  key: string;
  label: string;
  unit: string;
  /** Number formatting precision (decimal places). */
  precision: number;
}

export interface StatisticsSnapshot {
  presentsDelivered: number;
  distanceTravelledKm: number;
  countriesVisited: number;
  citiesVisited: number;
  reindeerSnacksConsumed: number;
  hayConsumedKg: number;
}

export interface StatisticsProjection {
  current: StatisticsSnapshot;
  /** Values the journey will reach once complete. Always >= current for monotonic stats. */
  final: StatisticsSnapshot;
}
