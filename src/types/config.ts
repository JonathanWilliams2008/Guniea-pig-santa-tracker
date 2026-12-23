import type { TrackerSchedule } from './schedule';
import type { StatisticDefinition } from './statistics';

export interface AssetManifest {
  characters: Record<string, string>;
  markers: Record<string, string>;
  backgrounds: Record<string, string>;
  audio: Record<string, string>;
  placeholders: Record<string, string>;
}

export interface AudioSettings {
  musicAssetKey: string;
  defaultMusicVolume: number;
  defaultSfxVolume: number;
  startMuted: boolean;
}

export interface ThemeSettings {
  primaryColor: string;
  accentColor: string;
  nightMapStyle: string;
  fallbackMapStyle: string;
}

export interface TrackerConfiguration {
  schedule: TrackerSchedule;
  mapStyle: string;
  assetManifest: AssetManifest;
  audioSettings: AudioSettings;
  statisticsSettings: StatisticDefinition[];
  themeSettings: ThemeSettings;
}
