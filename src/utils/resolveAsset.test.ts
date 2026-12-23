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

function withBase(path: string): string {
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`;
}

describe('resolveAsset', () => {
  it('resolves a known key, prefixed with the app base path', () => {
    expect(resolveAsset(manifest, 'characters.santa')).toBe(withBase('/assets/characters/santa.svg'));
  });

  it('falls back to the character placeholder for an unknown key', () => {
    expect(resolveAsset(manifest, 'characters.nonexistent')).toBe(withBase('/assets/placeholders/character.svg'));
  });

  it('falls back to the character placeholder for an unknown category', () => {
    expect(resolveAsset(manifest, 'nope.nothing')).toBe(withBase('/assets/placeholders/character.svg'));
  });

  it('leaves a fully-qualified URL untouched', () => {
    const external: AssetManifest = { ...manifest, characters: { santa: 'https://cdn.example.com/santa.svg' } };
    expect(resolveAsset(external, 'characters.santa')).toBe('https://cdn.example.com/santa.svg');
  });
});
