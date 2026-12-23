import type { AssetManifest } from '../types';

/**
 * Resolves a dotted asset key (e.g. "characters.santa") against the asset
 * manifest, falling back to a generic placeholder when the key or its
 * category is missing — so a typo or an unfinished theme never breaks
 * rendering.
 */
export function resolveAsset(manifest: AssetManifest, key: string): string {
  const [category, name] = key.split('.');
  const bucket = (manifest as unknown as Record<string, Record<string, string> | undefined>)[category];
  return bucket?.[name] ?? manifest.placeholders.character;
}
