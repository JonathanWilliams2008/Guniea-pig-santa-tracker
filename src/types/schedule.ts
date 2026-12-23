export interface TrackerSchedule {
  /** IANA timezone used to anchor the schedule, e.g. "Europe/London". */
  timeZone: string;
  startMonth: number;
  startDay: number;
  /** 24-hour "HH:mm" local start time within timeZone. */
  startTime: string;
  durationHours: number;
}

export type JourneyPhase = 'countdown' | 'live' | 'completed';

export interface JourneyWindow {
  /** The calendar year the journey departs in. */
  year: number;
  /** UTC instant (epoch ms) the journey starts. */
  startEpochMs: number;
  /** UTC instant (epoch ms) the journey ends. */
  endEpochMs: number;
}

export interface JourneyStatus {
  phase: JourneyPhase;
  window: JourneyWindow;
  /** Next journey window — same as `window` while countdown/live, the following year's once completed. */
  nextWindow: JourneyWindow;
  /** Milliseconds remaining until nextWindow.startEpochMs. 0 while live or at the exact start instant. */
  msUntilNextStart: number;
  /** Seconds elapsed since the current/most recent journey's start. Only meaningful while live. */
  elapsedSeconds: number;
}
