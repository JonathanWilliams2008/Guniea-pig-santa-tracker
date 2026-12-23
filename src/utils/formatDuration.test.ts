import { describe, expect, it } from 'vitest';
import { formatDurationCompact } from './formatDuration';

describe('formatDurationCompact', () => {
  it('formats seconds-only durations', () => {
    expect(formatDurationCompact(7)).toBe('7s');
    expect(formatDurationCompact(0)).toBe('0s');
  });

  it('formats minutes and seconds', () => {
    expect(formatDurationCompact(65)).toBe('1m 05s');
  });

  it('formats hours, minutes and seconds', () => {
    expect(formatDurationCompact(2 * 3600 + 14 * 60 + 3)).toBe('2h 14m 03s');
  });

  it('clamps negative durations to zero', () => {
    expect(formatDurationCompact(-10)).toBe('0s');
  });

  it('rounds fractional seconds', () => {
    expect(formatDurationCompact(59.6)).toBe('1m 00s');
  });
});
