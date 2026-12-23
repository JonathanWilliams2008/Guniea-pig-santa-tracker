import type { RouteStop } from '../../types';
import styles from './DestinationNews.module.css';

export interface DestinationNewsProps {
  stop: RouteStop;
  onClose: () => void;
}

/**
 * Shows a selected destination's info. Currently displays the stop's plain
 * description; a later phase swaps the body for generated, templated news
 * copy without changing this component's shape.
 */
export function DestinationNews({ stop, onClose }: DestinationNewsProps) {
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
      <p className={styles.body}>{stop.description}</p>
    </div>
  );
}
