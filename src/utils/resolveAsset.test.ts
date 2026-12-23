import { describe, expect, it } from 'vitest';
import type { AssetManifest } from '../types';
import { resolveAsset } from './resolveAsset';

const manifest: AssetManifest = {
  characters: { santa: '/assets/characters/santa.svg' },
  markers: {},
  backgrounds: {},
  audio: {},
  placeholders: { character: '/assets/placeholders/character.svg', marker: '/assets/placeholders/marker.svg' },
};

describe('resolveAsset', () => {
  it('resolves a known key', () => {
    expect(resolveAsset(manifest, 'characters.santa')).toBe('/assets/characters/santa.svg');
  });

  it('falls back to the character placeholder for an unknown key', () => {
    expect(resolveAsset(manifest, 'characters.nonexistent')).toBe('/assets/placeholders/character.svg');
  });

  it('falls back to the character placeholder for an unknown category', () => {
    expect(resolveAsset(manifest, 'nope.nothing')).toBe('/assets/placeholders/character.svg');
  });
});
