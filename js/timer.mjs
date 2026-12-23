/**
 * Stopwatch that can pause, for time spent with the page hidden.
 * now: returns the current time in milliseconds. Passed in so tests can control it.
 */
export function createStopwatch(now) {
  let total = 0;
  let since = null; // null while paused
  return {
    restart() { total = 0; since = now(); },
    pause() { total = this.elapsed(); since = null; },
    resume() { since ??= now(); },
    elapsed: () => total + (since === null ? 0 : now() - since),
  };
}

export const average = (times) => times.reduce((sum, time) => sum + time, 0) / times.length;

/** Milliseconds as m:ss, rounded down. */
export function formatTime(ms) {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
