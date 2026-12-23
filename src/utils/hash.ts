/** A small, fast, deterministic string hash (djb2 variant) — used to pick a stable "random" choice from a fixed seed, never `Math.random()`. */
export function hashString(value: string): number {
  let hash = 5381;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 33) ^ value.charCodeAt(i);
  }
  return hash >>> 0;
}
