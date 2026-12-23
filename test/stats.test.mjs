import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, emptyStats, mostMissed, record } from '../js/stats.mjs';

function fakeStorage(initial) {
  const data = new Map(initial === undefined ? [] : [['gcs-stats', initial]]);
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
}
const eye = (right, id = 'e') => ({ component: 'E', id, right });

test('records results without changing the original', () => {
  const start = emptyStats();
  const stats = record(record(start, [eye(true)]), [eye(false), { component: 'M', id: 'm', right: true }]);
  assert.deepEqual(stats.components, { E: { asked: 2, right: 1 }, V: { asked: 0, right: 0 }, M: { asked: 1, right: 1 } });
  assert.deepEqual(stats.findings, { e: { seen: 2, missed: 1 }, m: { seen: 1, missed: 0 } });
  assert.deepEqual(start, emptyStats());
});

test('a finding covering several components counts once', () => {
  const stats = record(emptyStats(), ['E', 'V', 'M'].map((component) => ({ component, id: 'nt', right: component === 'V' })));
  assert.deepEqual(stats.findings, { nt: { seen: 1, missed: 1 } });
  assert.equal(stats.components.E.asked, 1);
});

test('most missed order', () => {
  const stats = { ...emptyStats(), findings: {
    never: { seen: 9, missed: 0 }, often: { seen: 9, missed: 3 }, half: { seen: 4, missed: 2 }, always: { seen: 2, missed: 2 },
  } };
  assert.deepEqual(mostMissed(stats).map((f) => f.id), ['often', 'always', 'half']);
});

test('store saves, reloads, resets and merges with other tabs', () => {
  const storage = fakeStorage();
  const [one, two] = [createStore(() => storage), createStore(() => storage)];
  one.add([eye(true)]);
  two.add([eye(false)]);
  assert.deepEqual(one.read().components.E, { asked: 2, right: 1 });
  one.reset();
  assert.deepEqual(two.read(), emptyStats());
});

test('damaged data is ignored', () => {
  for (const bad of ['', '{', 'null', '[]', '{"version":2}', '{"version":1}',
    JSON.stringify({ ...emptyStats(), findings: { e: { seen: 1, missed: 5 } } }),
    JSON.stringify({ ...emptyStats(), findings: { e: null } }),
    JSON.stringify({ ...emptyStats(), findings: [] })]) {
    const store = createStore(() => fakeStorage(bad));
    assert.deepEqual(store.read(), emptyStats(), bad);
  }
});

test('blocked storage falls back to memory', () => {
  const full = { getItem: () => null, setItem() { throw new Error('full'); } };
  for (const getStorage of [() => { throw new Error('blocked'); }, () => full]) {
    const store = createStore(getStorage);
    store.add([eye(true)]);
    store.add([eye(true)]);
    assert.equal(store.isSaved(), false);
    assert.equal(store.read().components.E.asked, 2);
  }
});
