import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// jsdom doesn't implement real media playback; without this, every
// HTMLMediaElement.play()/pause() call logs a noisy "not implemented" error
// and returns undefined instead of a promise, which the audio engine relies
// on for its autoplay-rejection handling.
Object.defineProperty(window.HTMLMediaElement.prototype, 'play', {
  configurable: true,
  value: vi.fn().mockResolvedValue(undefined),
});
Object.defineProperty(window.HTMLMediaElement.prototype, 'pause', {
  configurable: true,
  value: vi.fn(),
});

// mapbox-gl requires a real WebGL context and does Blob/Worker setup at
// import time that jsdom cannot support. Components are expected to guard
// real map creation behind a configured access token (see
// src/config/env.ts), so tests never need the real library — replace it
// with a minimal stand-in so merely importing map components doesn't crash
// under jsdom.
vi.mock('mapbox-gl', () => {
  class FakeMap {
    on() {
      return this;
    }
    addControl() {
      return this;
    }
    addSource() {
      return this;
    }
    addLayer() {
      return this;
    }
    getSource() {
      return { setData() {} };
    }
    getCanvas() {
      return { style: {} };
    }
    getZoom() {
      return 1;
    }
    flyTo() {}
    remove() {}
  }

  class FakeMarker {
    setLngLat() {
      return this;
    }
    addTo() {
      return this;
    }
    getLngLat() {
      return { lng: 0, lat: 0 };
    }
    remove() {}
  }

  class FakePopup {
    setLngLat() {
      return this;
    }
    setHTML() {
      return this;
    }
    addTo() {
      return this;
    }
    remove() {}
  }

  class FakeNavigationControl {}

  return {
    default: {
      Map: FakeMap,
      Marker: FakeMarker,
      Popup: FakePopup,
      NavigationControl: FakeNavigationControl,
      accessToken: '',
    },
  };
});
