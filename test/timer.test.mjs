import test from 'node:test';
import assert from 'node:assert/strict';
import { average, createStopwatch, formatTime } from '../js/timer.mjs';

test('stopwatch excludes paused time', () => {
  let time = 1000;
  const watch = createStopwatch(() => time);
  watch.restart();
  time += 5000;
  assert.equal(watch.elapsed(), 5000);
  watch.pause();
  watch.pause(); // pausing twice changes nothing
  time += 60000;
  assert.equal(watch.elapsed(), 5000);
  watch.resume();
  time += 1000;
  watch.resume(); // resuming while running changes nothing
  time += 1000;
  assert.equal(watch.elapsed(), 7000);
  watch.restart();
  assert.equal(watch.elapsed(), 0);
});

test('time formatting and average', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(9999), '0:09');
  assert.equal(formatTime(61000), '1:01');
  assert.equal(formatTime(3600000), '60:00');
  assert.equal(average([1000, 2000, 6000]), 3000);
});
