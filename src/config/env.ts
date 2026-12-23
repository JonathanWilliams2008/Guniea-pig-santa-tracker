/**
 * Public, build-time configuration read from Vite env vars. Only ever holds
 * values safe to ship in browser code — never secrets. See .env.example.
 */
export const env = {
  /** Public Mapbox access token. Restrict it to your site's URLs in the Mapbox dashboard. */
  mapboxToken: import.meta.env.VITE_MAPBOX_TOKEN ?? '',
};

export function isMapboxConfigured(): boolean {
  return typeof env.mapboxToken === 'string' && env.mapboxToken.trim().length > 0;
}
