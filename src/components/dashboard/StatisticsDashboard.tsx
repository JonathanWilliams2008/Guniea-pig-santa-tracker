import type { StatisticDefinition, StatisticsSnapshot } from '../../types';
import { formatCompactNumber } from '../../utils/formatNumber';
import styles from './StatisticsDashboard.module.css';

export interface StatisticsDashboardProps {
  statistics: StatisticsSnapshot;
  definitions: StatisticDefinition[];
}

export function StatisticsDashboard({ statistics, definitions }: StatisticsDashboardProps) {
  return (
    <div className={styles.grid}>
      {definitions.map((definition) => {
        const value = statistics[definition.key as keyof StatisticsSnapshot] ?? 0;
        const formatted = formatCompactNumber(value, definition.precision);
        return (
          <div key={definition.key} className={styles.tile} aria-label={`${definition.label}: ${formatted}${definition.unit ? ` ${definition.unit}` : ''}`}>
            <span className={styles.value} aria-hidden="true">
              {formatted}
              {definition.unit ? <span className={styles.unit}>{definition.unit}</span> : null}
            </span>
            <span className={styles.label} aria-hidden="true">
              {definition.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
