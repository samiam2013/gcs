import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const at = (path) => new URL(`../${path}`, import.meta.url);
const worker = readFileSync(at('sw.js'), 'utf8');
const assets = [...worker.match(/const ASSETS = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);

test('every app file is cached for offline use', () => {
  const files = ['css', 'icons', 'js'].flatMap((dir) => readdirSync(at(dir))
    .filter((name) => !name.startsWith('.')).map((name) => `${dir}/${name}`));
  assert.deepEqual([...assets].sort(), ['./', 'manifest.webmanifest', ...files].sort());
});

test('the cache version matches the files', () => {
  const hash = createHash('sha256');
  for (const path of assets) hash.update(path).update(readFileSync(at(path === './' ? 'index.html' : path)));
  const expected = hash.digest('hex').slice(0, 12);
  const actual = worker.match(/const VERSION = '([^']*)'/)[1];
  assert.ok(actual === expected, `App files changed. In sw.js, set VERSION to '${expected}'`);
});

test('the page opens offline at both of its addresses', async () => {
  const base = 'https://example.com/gcs/';
  const handlers = {};
  const cache = {
    match: async (request) => {
      const url = new URL(request.url ?? request, base);
      return assets.some((path) => new URL(path, base).pathname === url.pathname) ? url.pathname : undefined;
    },
  };
  runInNewContext(worker, {
    URL,
    self: { location: { href: `${base}sw.js` }, addEventListener: (type, handler) => { handlers[type] = handler; } },
    caches: { open: async () => cache },
    fetch: async () => { throw new Error('offline'); },
  });
  const open = (path) => new Promise((resolve) => {
    handlers.fetch({ request: { method: 'GET', mode: 'navigate', url: base + path }, respondWith: resolve });
  });
  assert.equal(await open(''), '/gcs/');
  assert.equal(await open('index.html'), '/gcs/');
  assert.equal(await open('index.html?from=home'), '/gcs/');
  await assert.rejects(open('missing.html'), /offline/);
  await assert.rejects(open('sub/index.html'), /offline/, 'only the index.html beside the worker');
});
