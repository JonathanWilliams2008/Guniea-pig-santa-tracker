import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { RouteStop, TrackingState } from '../../types';
import { CurrentLocationPanel } from './CurrentLocationPanel';

function stop(overrides: Partial<RouteStop>): RouteStop {
  return {
    id: 'x',
    order: 0,
    city: 'City',
    country: 'Country',
    countryCode: 'CC',
    latitude: 0,
    longitude: 0,
    arrivalOffsetSeconds: 0,
    departureOffsetSeconds: 0,
    description: '',
    eventIds: [],
    ...overrides,
  };
}

function state(overrides: Partial<TrackingState>): TrackingState {
  const a = stop({ id: 'a', city: 'London' });
  const b = stop({ id: 'b', city: 'Paris' });
  return {
    elapsedSeconds: 0,
    totalDurationSeconds: 100,
    currentPosition: { latitude: 0, longitude: 0 },
    previousStop: a,
    nextStop: b,
    segmentProgress: 0.5,
    overallProgress: 0.4,
    journeyComplete: false,
    ...overrides,
  };
}

describe('CurrentLocationPanel', () => {
  it('shows "from -> to" while travelling between stops', () => {
    render(<CurrentLocationPanel trackingState={state({})} />);
    expect(screen.getByText('London')).toBeInTheDocument();
    expect(screen.getByText('Paris')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '40');
  });

  it('shows a single location when dwelling at a stop', () => {
    const atStop = stop({ id: 'a', city: 'London', country: 'United Kingdom' });
    render(<CurrentLocationPanel trackingState={state({ previousStop: atStop, nextStop: atStop })} />);
    expect(screen.getByText(/London, United Kingdom/)).toBeInTheDocument();
  });
});
