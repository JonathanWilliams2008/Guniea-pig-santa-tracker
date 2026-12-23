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
    const route = [stop({ id: 'a', order: 0, city: 'London', arrivalOffsetSeconds: 0, departureOffsetSeconds: 0 })];
    render(<CurrentLocationPanel trackingState={state({})} route={route} />);
    expect(screen.getByText('London')).toBeInTheDocument();
    expect(screen.getByText('Paris')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '40');
  });

  it('shows a single location when dwelling at a stop', () => {
    const atStop = stop({ id: 'a', city: 'London', country: 'United Kingdom' });
    render(<CurrentLocationPanel trackingState={state({ previousStop: atStop, nextStop: atStop })} route={[atStop]} />);
    expect(screen.getByText(/London, United Kingdom/)).toBeInTheDocument();
  });

  it('counts down to the next stop while travelling', () => {
    const a = stop({ id: 'a', order: 0, city: 'London', arrivalOffsetSeconds: 0, departureOffsetSeconds: 0 });
    const b = stop({ id: 'b', order: 1, city: 'Paris', country: 'France', arrivalOffsetSeconds: 125, departureOffsetSeconds: 125 });
    const route = [a, b];
    render(<CurrentLocationPanel trackingState={state({ previousStop: a, nextStop: b, elapsedSeconds: 65 })} route={route} />);
    expect(screen.getByRole('timer')).toHaveTextContent('Next stop: Paris, France in 1m 00s');
  });

  it('looks ahead to the following stop while dwelling, not the one currently being dwelled at', () => {
    const a = stop({ id: 'a', order: 0, city: 'London', arrivalOffsetSeconds: 50, departureOffsetSeconds: 70 });
    const b = stop({ id: 'b', order: 1, city: 'Paris', country: 'France', arrivalOffsetSeconds: 130, departureOffsetSeconds: 130 });
    const route = [a, b];
    // Dwelling at London (50 <= 60 <= 70): "next destination" should be Paris, not London.
    render(<CurrentLocationPanel trackingState={state({ previousStop: a, nextStop: a, elapsedSeconds: 60 })} route={route} />);
    expect(screen.getByRole('timer')).toHaveTextContent('Next stop: Paris, France in 1m 10s');
  });

  it('hides the countdown once the final stop has been reached', () => {
    const a = stop({ id: 'a', order: 0, city: 'London', arrivalOffsetSeconds: 0, departureOffsetSeconds: 0 });
    render(
      <CurrentLocationPanel trackingState={state({ previousStop: a, nextStop: a, elapsedSeconds: 100, journeyComplete: true })} route={[a]} />,
    );
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
  });
});
