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

  return (
    <AudioProvider assetManifest={trackerConfig.assetManifest} audioSettings={trackerConfig.audioSettings}>
      <AudioControls />
      {status.phase === 'countdown' && <CountdownView status={status} />}
      {status.phase === 'live' && <LiveView trackingState={trackingState} route={route} journeyWindow={status.window} />}
      {status.phase === 'completed' && <CompletedView status={status} />}
    </AudioProvider>
  );
}

export default App;
