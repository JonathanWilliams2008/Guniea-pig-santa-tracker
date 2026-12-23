import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Countdown } from './Countdown';

describe('Countdown', () => {
  it('renders days/hours/minutes/seconds from milliseconds remaining', () => {
    const oneDayTwoHoursThreeMinFourSec = ((1 * 24 + 2) * 3600 + 3 * 60 + 4) * 1000;
    render(<Countdown msRemaining={oneDayTwoHoursThreeMinFourSec} />);
    expect(screen.getByRole('timer')).toHaveAccessibleName(/1 days, 2 hours, 3 minutes and 4 seconds/i);
    expect(screen.getByText('01')).toBeInTheDocument(); // days
    expect(screen.getByText('02')).toBeInTheDocument(); // hours
    expect(screen.getByText('03')).toBeInTheDocument(); // minutes
    expect(screen.getByText('04')).toBeInTheDocument(); // seconds
  });

  it('clamps negative remaining time to zero instead of showing negative numbers', () => {
    render(<Countdown msRemaining={-5000} />);
    expect(screen.getByRole('timer')).toHaveAccessibleName(/0 days, 0 hours, 0 minutes and 0 seconds/i);
  });
});
