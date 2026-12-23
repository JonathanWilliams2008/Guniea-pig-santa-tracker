import { trackerConfig } from './config/trackerConfig';
import { route } from './data/route';
import { useJourneyStatus } from './hooks/useJourneyStatus';
import { useTrackingState } from './hooks/useTrackingState';
import { CountdownView } from './app/CountdownView';
import { LiveView } from './app/LiveView';
import { CompletedView } from './app/CompletedView';

function App() {
  const status = useJourneyStatus(trackerConfig.schedule);
  const totalDurationSeconds = (status.window.endEpochMs - status.window.startEpochMs) / 1000;
  const trackingState = useTrackingState(route, status.elapsedSeconds, totalDurationSeconds);

  if (status.phase === 'countdown') return <CountdownView status={status} />;
  if (status.phase === 'live') {
    return <LiveView trackingState={trackingState} route={route} journeyWindow={status.window} />;
  }
  return <CompletedView status={status} />;
}

export default App;
