import type { RouteStop } from '../../types';
import styles from './DestinationNews.module.css';

export interface DestinationNewsProps {
  stop: RouteStop;
  /** Generated arrival news text once the stop has been reached, or a plain preview description beforehand. */
  text: string;
  onClose: () => void;
}

export function DestinationNews({ stop, text, onClose }: DestinationNewsProps) {
  return (
    <div className={styles.panel} role="dialog" aria-label={`News from ${stop.city}`}>
      <div className={styles.header}>
        <h2>
          {stop.city}, {stop.country}
        </h2>
        <button type="button" className={styles.closeButton} onClick={onClose} aria-label="Close">
          ✕
        </button>
      </div>
      <p className={styles.body}>{text}</p>
    </div>
  );
}
