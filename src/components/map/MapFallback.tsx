import styles from './MapFallback.module.css';

export interface MapFallbackProps {
  reason: 'missing-token' | 'load-error';
}

export function MapFallback({ reason }: MapFallbackProps) {
  return (
    <div className={styles.fallback} role="status">
      <div className={styles.card}>
        <h2>🗺️ Map unavailable</h2>
        {reason === 'missing-token' ? (
          <p>
            No Mapbox access token is configured. Set <code>VITE_MAPBOX_TOKEN</code> to see the interactive map —
            see <code>documentation/mapbox-setup.md</code> for setup steps.
          </p>
        ) : (
          <p>The map could not be loaded right now. Please check your internet connection and try again later.</p>
        )}
      </div>
    </div>
  );
}
