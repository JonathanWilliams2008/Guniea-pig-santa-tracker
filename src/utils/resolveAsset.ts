import type { AssetManifest } from '../types';

const ABSOLUTE_URL_PATTERN = /^[a-z][a-z0-9+.-]*:/i;

/**
 * Prefixes a manifest-relative asset path (e.g. "/assets/foo.svg") with the
 * app's configured base URL (`vite.config.ts`'s `base`, e.g.
 * "/Guniea-pig-santa-tracker/"), so assets resolve correctly once deployed
 * under a sub-path rather than domain root. Fully-qualified URLs (http(s),
 * data:, etc.) are left untouched.
 */
function withBasePath(path: string): string {
  if (ABSOLUTE_URL_PATTERN.test(path)) return path;
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const relative = path.startsWith('/') ? path.slice(1) : path;
  return `${base}/${relative}`;
}

/**
 * Resolves a dotted asset key (e.g. "characters.santa") against the asset
 * manifest, falling back to a generic placeholder when the key or its
 * category is missing — so a typo or an unfinished theme never breaks
 * rendering.
 */
export function resolveAsset(manifest: AssetManifest, key: string): string {
  const [category, name] = key.split('.');
  const bucket = (manifest as unknown as Record<string, Record<string, string> | undefined>)[category];
  const path = bucket?.[name] ?? manifest.placeholders.character;
  return withBasePath(path);
}
