/**
 * Seconds between two frames, capped after a pause. A frame can carry an
 * earlier time than the performance.now() that started the loop, and a negative
 * step would send the movement out of its limits.
 */
export function frameDelta(now: number, last: number) {
  return Math.min(Math.max(now - last, 0) / 1000, 1 / 30);
}
