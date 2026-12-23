import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

describe('App', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the countdown view before the journey starts', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-01T00:00:00Z'));
    render(<App />);
    expect(screen.getByRole('timer')).toBeInTheDocument();
    expect(screen.getByText(/packing the sleigh/i)).toBeInTheDocument();
  });

  it('shows the live tracking view during the journey', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-24T18:00:00Z'));
    render(<App />);
    expect(screen.getByText(/on the move/i)).toBeInTheDocument();
  });

  it('shows the completed view after the journey ends', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-26T00:00:00Z'));
    render(<App />);
    expect(screen.getByText(/made it home/i)).toBeInTheDocument();
    expect(screen.getByRole('timer')).toBeInTheDocument();
  });
});
