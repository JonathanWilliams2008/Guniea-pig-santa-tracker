/** Compact number formatting for stat tiles (1,284 / 12.9K / 2.4B), using the browser's locale-aware Intl API. */
export function formatCompactNumber(value: number, precision = 0): string {
  const formatter = new Intl.NumberFormat(undefined, {
    notation: Math.abs(value) >= 10_000 ? 'compact' : 'standard',
    maximumFractionDigits: Math.abs(value) >= 10_000 ? 1 : precision,
    minimumFractionDigits: Math.abs(value) >= 10_000 ? 0 : precision,
  });
  return formatter.format(value);
}
