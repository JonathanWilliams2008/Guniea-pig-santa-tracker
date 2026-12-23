import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { RouteStop } from '../../types';
import { DestinationNews } from './DestinationNews';

const stop: RouteStop = {
  id: 'tokyo-jp',
  order: 10,
  city: 'Tokyo',
  country: 'Japan',
  countryCode: 'JP',
  latitude: 35.68,
  longitude: 139.69,
  arrivalOffsetSeconds: 100,
  departureOffsetSeconds: 110,
  description: 'A preview description.',
  eventIds: [],
};

describe('DestinationNews', () => {
  it('shows the stop name and the given text', () => {
    render(<DestinationNews stop={stop} text="Breaking arrival news!" onClose={vi.fn()} />);
    expect(screen.getByText('Tokyo, Japan')).toBeInTheDocument();
    expect(screen.getByText('Breaking arrival news!')).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn();
    render(<DestinationNews stop={stop} text="Breaking arrival news!" onClose={onClose} />);
    screen.getByRole('button', { name: 'Close' }).click();
    expect(onClose).toHaveBeenCalledOnce();
  });
});
