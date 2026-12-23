import type { TrackerConfiguration } from '../types';
import { assetManifest } from './assetManifest';

/**
 * Single source of truth for the journey schedule, map style, audio defaults,
 * statistics labelling and theme. Change values here to retime or re-theme
 * the tracker without touching the tracking engine or components.
 */
export const trackerConfig: TrackerConfiguration = {
  schedule: {
    timeZone: 'Europe/London',
    startMonth: 12,
    startDay: 24,
    startTime: '11:00',
    durationHours: 24,
  },
  mapStyle: 'mapbox://styles/mapbox/dark-v11',
  assetManifest,
  audioSettings: {
    musicAssetKey: 'backgroundMusic',
    defaultMusicVolume: 0.4,
    defaultSfxVolume: 0.6,
    startMuted: true,
  },
  statisticsSettings: [
    { key: 'presentsDelivered', label: 'Presents Delivered', unit: '', precision: 0 },
    { key: 'distanceTravelledKm', label: 'Distance Travelled', unit: 'km', precision: 0 },
    { key: 'countriesVisited', label: 'Countries Visited', unit: '', precision: 0 },
    { key: 'citiesVisited', label: 'Cities Visited', unit: '', precision: 0 },
    { key: 'reindeerSnacksConsumed', label: 'Reindeer Snacks Consumed', unit: '', precision: 0 },
    { key: 'hayConsumedKg', label: 'Hay Consumed', unit: 'kg', precision: 1 },
  ],
  themeSettings: {
    primaryColor: '#c1272d',
    accentColor: '#2e8b57',
    nightMapStyle: 'mapbox://styles/mapbox/dark-v11',
    fallbackMapStyle: 'mapbox://styles/mapbox/navigation-night-v1',
  },
};
