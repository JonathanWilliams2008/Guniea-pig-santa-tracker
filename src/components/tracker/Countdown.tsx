import styles from './Countdown.module.css';

export interface CountdownProps {
  msRemaining: number;
}

function splitDuration(msRemaining: number) {
  const totalSeconds = Math.max(0, Math.floor(msRemaining / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

/** Pure, stateless countdown display — the parent is responsible for re-rendering it each tick from the canonical schedule. */
export function Countdown({ msRemaining }: CountdownProps) {
  const { days, hours, minutes, seconds } = splitDuration(msRemaining);
  const units = [
    { label: 'Days', value: days },
    { label: 'Hours', value: hours },
    { label: 'Minutes', value: minutes },
    { label: 'Seconds', value: seconds },
  ];

  return (
    <div
      className={styles.countdown}
      role="timer"
      aria-label={`${days} days, ${hours} hours, ${minutes} minutes and ${seconds} seconds until Santa Guinea Pig departs`}
    >
      {units.map((unit) => (
        <div className={styles.unit} key={unit.label} aria-hidden="true">
          <span className={styles.value}>{String(unit.value).padStart(2, '0')}</span>
          <span className={styles.label}>{unit.label}</span>
        </div>
      ))}
    </div>
  );
}
