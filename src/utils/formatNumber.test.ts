import { describe, expect, it } from 'vitest';
import { formatCompactNumber } from './formatNumber';

describe('formatCompactNumber', () => {
  it('formats small numbers in full', () => {
    expect(formatCompactNumber(284)).toBe('284');
  });

  it('respects precision for small numbers', () => {
    expect(formatCompactNumber(8.456, 1)).toBe('8.5');
  });

  it('compacts large numbers', () => {
    expect(formatCompactNumber(12_900)).toBe('12.9K');
  });

  it('compacts billions', () => {
    expect(formatCompactNumber(2_400_000_000)).toBe('2.4B');
  });

  it('handles zero', () => {
    expect(formatCompactNumber(0)).toBe('0');
  });
});
