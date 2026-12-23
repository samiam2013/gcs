import test from 'node:test';
import assert from 'node:assert/strict';
import { loadOptions, saveOptions } from '../js/preferences.mjs';

const defaults = { adult: true, nt: false };
function fakeStorage(value = null) {
  return { getItem: () => value, setItem: (key, next) => { value = next; } };
}

test('options are saved and reloaded', () => {
  const storage = fakeStorage();
  assert.deepEqual(loadOptions(() => storage, defaults), defaults);
  saveOptions(() => storage, { adult: false, nt: true });
  assert.deepEqual(loadOptions(() => storage, defaults), { adult: false, nt: true });
});

test('damaged, unknown and missing options use the defaults', () => {
  for (const bad of ['', '{', 'null', '[]', '3', '{"adult":"no","other":true}']) {
    assert.deepEqual(loadOptions(() => fakeStorage(bad), defaults), defaults, bad);
  }
  assert.deepEqual(loadOptions(() => fakeStorage('{"nt":true}'), defaults), { adult: true, nt: true });
});

test('blocked storage is ignored', () => {
  const blocked = () => { throw new Error('blocked'); };
  saveOptions(blocked, defaults);
  assert.deepEqual(loadOptions(blocked, defaults), defaults);
});
