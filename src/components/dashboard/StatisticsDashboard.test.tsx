import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { StatisticsSnapshot } from '../../types';
import { trackerConfig } from '../../config/trackerConfig';
import { StatisticsDashboard } from './StatisticsDashboard';

const statistics: StatisticsSnapshot = {
  presentsDelivered: 123_456_789,
  distanceTravelledKm: 54321,
  countriesVisited: 12,
  citiesVisited: 34,
  reindeerSnacksConsumed: 476,
  hayConsumedKg: 461.5,
};

describe('StatisticsDashboard', () => {
  it('renders a tile for every configured statistic with its formatted value', () => {
    render(<StatisticsDashboard statistics={statistics} definitions={trackerConfig.statisticsSettings} />);
    expect(screen.getByText('Presents Delivered')).toBeInTheDocument();
    expect(screen.getByText('Distance Travelled')).toBeInTheDocument();
    expect(screen.getByText('34')).toBeInTheDocument(); // citiesVisited, below the compact-notation threshold
    expect(screen.getByText('12')).toBeInTheDocument(); // countriesVisited
  });
});
