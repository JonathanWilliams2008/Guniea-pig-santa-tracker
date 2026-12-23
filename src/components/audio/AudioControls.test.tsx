import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { AssetManifest, AudioSettings } from '../../types';
import { AudioProvider } from '../../context/AudioProvider';
import { AudioControls } from './AudioControls';

const assetManifest: AssetManifest = {
  characters: {},
  markers: {},
  backgrounds: {},
  audio: { backgroundMusic: '/assets/audio/jingle-loop.mp3' },
  placeholders: { character: '/placeholder.svg', marker: '/placeholder.svg' },
};

const audioSettings: AudioSettings = {
  musicAssetKey: 'backgroundMusic',
  defaultMusicVolume: 0.4,
  defaultSfxVolume: 0.6,
  startMuted: true,
};

function renderControls() {
  return render(
    <AudioProvider assetManifest={assetManifest} audioSettings={audioSettings}>
      <AudioControls />
    </AudioProvider>,
  );
}

describe('AudioControls', () => {
  it('shows a muted state by default with an accessible label', () => {
    renderControls();
    expect(screen.getByRole('button', { name: 'Unmute sound' })).toBeInTheDocument();
  });

  it('toggles to unmuted when clicked', () => {
    renderControls();
    fireEvent.click(screen.getByRole('button', { name: 'Unmute sound' }));
    expect(screen.getByRole('button', { name: 'Mute sound' })).toBeInTheDocument();
  });

  it('exposes music and effects volume sliders', () => {
    renderControls();
    expect(screen.getByLabelText('Music volume')).toHaveValue('0.4');
    expect(screen.getByLabelText('Sound effects volume')).toHaveValue('0.6');
  });
});
