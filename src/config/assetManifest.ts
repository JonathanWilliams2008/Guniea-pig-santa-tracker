import type { AssetManifest } from '../types';

/**
 * Central map from logical asset names to files under `public/assets/`.
 * Swap the referenced files (or edit the paths here) to re-theme the whole app
 * without touching any component or service code.
 */
export const assetManifest: AssetManifest = {
  characters: {
    santa: '/assets/characters/santa-guinea-pig.svg',
    reindeerBiscuit: '/assets/characters/reindeer-biscuit.svg',
    reindeerClover: '/assets/characters/reindeer-clover.svg',
    reindeerPepper: '/assets/characters/reindeer-pepper.svg',
    reindeerNibbles: '/assets/characters/reindeer-nibbles.svg',
  },
  markers: {
    sleigh: '/assets/markers/sleigh-marker.svg',
    destination: '/assets/markers/destination-marker.svg',
    northPole: '/assets/markers/north-pole-marker.svg',
  },
  backgrounds: {
    countdownHero: '/assets/backgrounds/countdown-hero.svg',
    nightSky: '/assets/backgrounds/night-sky.svg',
  },
  audio: {
    backgroundMusic: '/assets/audio/jingle-loop.mp3',
    sleighBells: '/assets/audio/sleigh-bells.mp3',
    squeakChime: '/assets/audio/squeak-chime.mp3',
    newsAlert: '/assets/audio/news-alert.mp3',
  },
  placeholders: {
    character: '/assets/placeholders/character-placeholder.svg',
    marker: '/assets/placeholders/marker-placeholder.svg',
  },
};
