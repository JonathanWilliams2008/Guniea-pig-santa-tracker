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
| `backgrounds.countdownHero`     | `backgrounds/countdown-hero.svg`                   | SVG/PNG/JPG, wide     | Decorative banner above the countdown heading |
| `backgrounds.nightSky`          | `backgrounds/night-sky.svg`                        | SVG, tileable square  | Tiled starfield behind the countdown/completed views (`--bg-night-sky` CSS variable) |
| `audio.backgroundMusic`         | `audio/jingle-loop.mp3`                            | MP3 (or OGG), looped  | Background music, muted by default      |
| `audio.sleighBells`             | `audio/sleigh-bells.mp3`                           | Short MP3             | Plays on departure/journey-complete events |
| `audio.squeakChime`             | `audio/squeak-chime.mp3`                           | Short MP3             | Plays on comic-incident events          |
| `audio.newsAlert`                | `audio/news-alert.mp3`                             | Short MP3             | Plays when a new arrival headline appears |
| `placeholders.character`        | `placeholders/character-placeholder.svg`           | SVG, square           | Generic fallback portrait               |
| `placeholders.marker`           | `placeholders/marker-placeholder.svg`              | SVG, 24x24 viewport   | Generic fallback marker                 |

SVG is recommended for markers and icons (scales cleanly, tiny file size).
Character portraits and backgrounds can be SVG, PNG or JPG — components
render them with plain `<img>`/CSS `background-image`, so any standard web
image format works.

All current files are original placeholder artwork and audio created for
this project (the audio is synthesised tones, generated with `ffmpeg`'s
`sine`/`lavfi` filters) — no NORAD or third-party assets are used.

### Audio and the audio engine

Background music and sound effects are managed by
`src/hooks/useAudioEngine.ts`, shared app-wide through
`src/context/AudioProvider.tsx`/`audioContext.ts` so the music keeps
playing as the countdown/live/completed views change. Defaults —
starting muted, initial music/effects volume — live in
`trackerConfig.audioSettings`. Music starts muted and browsers allow a
muted `<audio>` to autoplay; playback only becomes audible once the
visitor clicks the mute button in `AudioControls`, which is the user
gesture required to satisfy browser autoplay policies — no sound ever
plays before that click.

To add a new sound effect: drop the file under `public/assets/audio/`,
add a key for it in `assetManifest.audio`, then call
`playSfx('yourKey')` (from `useAudio()`) wherever it should trigger — e.g.
a `TrackerEvent`'s optional `soundAssetKey` is already wired up in
`src/hooks/useJourneySoundEffects.ts`.

Every asset path resolved through `resolveAsset()` is automatically
prefixed with the app's base URL (`import.meta.env.BASE_URL`, i.e. Vite's
`base` config), so assets keep working whether the site is deployed at
domain root or under a sub-path like GitHub Pages' `/repo-name/`.
