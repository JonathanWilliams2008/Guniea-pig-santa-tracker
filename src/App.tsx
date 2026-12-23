import { useState } from 'react';
import { trackerConfig } from './config/trackerConfig';
import { route } from './data/route';
import { useJourneyStatus } from './hooks/useJourneyStatus';
import { useTrackingState } from './hooks/useTrackingState';
import { AudioProvider } from './context/AudioProvider';
import { AudioControls } from './components/audio/AudioControls';
import { CountdownView } from './app/CountdownView';
import { LiveView } from './app/LiveView';
import { CompletedView } from './app/CompletedView';

function App() {
  const status = useJourneyStatus(trackerConfig.schedule);
  const totalDurationSeconds = (status.window.endEpochMs - status.window.startEpochMs) / 1000;
  const trackingState = useTrackingState(route, status.elapsedSeconds, totalDurationSeconds);

  // Lets a visitor step away from the live tracker to the home/countdown
  // screen and back, without losing the journey's real (time-driven) phase —
  // only meaningful while live, so it's reset the moment the real phase
  // changes, and the live tracker is always the default view once live.
  const [showHomeDuringLive, setShowHomeDuringLive] = useState(false);
  const [lastSeenPhase, setLastSeenPhase] = useState(status.phase);
  if (status.phase !== lastSeenPhase) {
    setLastSeenPhase(status.phase);
    if (status.phase !== 'live') setShowHomeDuringLive(false);
  }

  const showCountdownScreen = status.phase === 'countdown' || (status.phase === 'live' && showHomeDuringLive);
  const showLiveTracker = status.phase === 'live' && !showHomeDuringLive;

  return (
    <AudioProvider assetManifest={trackerConfig.assetManifest} audioSettings={trackerConfig.audioSettings}>
      <AudioControls />
      {showCountdownScreen && (
        <CountdownView status={status} onViewLiveTracker={status.phase === 'live' ? () => setShowHomeDuringLive(false) : undefined} />
      )}
      {showLiveTracker && (
        <LiveView
          trackingState={trackingState}
          route={route}
          journeyWindow={status.window}
          onGoHome={() => setShowHomeDuringLive(true)}
        />
      )}
      {status.phase === 'completed' && <CompletedView status={status} />}
    </AudioProvider>
  );
}

export default App;
