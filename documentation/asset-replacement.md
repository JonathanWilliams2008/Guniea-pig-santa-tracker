# Replacing artwork and audio

All media is referenced indirectly through the **asset manifest**
(`src/config/assetManifest.ts`), which maps a logical name (e.g.
`characters.santa`) to a file path under `public/assets/`. No component or
service hardcodes an asset path directly — to replace artwork, you only
ever need to touch files under `public/assets/` and/or the manifest, never
`src/components`.

## How to replace an asset

1. Drop your new file into the matching folder under `public/assets/`
   (`characters/`, `markers/`, `backgrounds/`, `audio/`, `placeholders/`).
2. Either keep the same filename (simplest — nothing else to change), or
   update the corresponding path in `src/config/assetManifest.ts`.
3. Rebuild/redeploy.

## Current assets and recommended specs

| Logical key                    | File                                              | Format               | Notes                                  |
| ------------------------------- | -------------------------------------------------- | --------------------- | ---------------------------------------- |
| `markers.sleigh`                | `markers/sleigh-marker.svg`                        | SVG, ~44x44 viewport  | The animated Santa marker on the map   |
| `markers.destination`           | `markers/destination-marker.svg`                   | SVG, 24x24 viewport   | Not currently rendered as an icon (the map uses a plain circle layer for performance with hundreds of stops) — kept for a future icon-based destinations layer |
| `markers.northPole`             | `markers/north-pole-marker.svg`                    | SVG, 24x24 viewport   | Reserved for a distinct North Pole icon |
| `characters.santa`              | `characters/santa-guinea-pig.svg`                   | SVG or PNG, square    | Used by `CharacterProfile` (Phase 5)    |
| `characters.reindeer*`          | `characters/reindeer-*.svg`                        | SVG or PNG, square    | One per named reindeer                 |
| `backgrounds.countdownHero`     | `backgrounds/countdown-hero.svg`                   | SVG/PNG/JPG, wide     | Reserved for Phase 6 visual polish      |
| `audio.backgroundMusic`         | `audio/jingle-loop.mp3`                            | MP3 (or OGG), looped  | Reserved for Phase 6                    |
| `audio.sleighBells`             | `audio/sleigh-bells.mp3`                           | Short MP3             | Reserved for Phase 6                    |
| `placeholders.character`        | `placeholders/character-placeholder.svg`           | SVG, square           | Generic fallback portrait               |
| `placeholders.marker`           | `placeholders/marker-placeholder.svg`              | SVG, 24x24 viewport   | Generic fallback marker                 |

SVG is recommended for markers and icons (scales cleanly, tiny file size).
Character portraits and backgrounds can be SVG, PNG or JPG — components
render them with plain `<img>`/CSS `background-image`, so any standard web
image format works.

All current files are original placeholder artwork created for this
project — no NORAD or third-party assets are used.
