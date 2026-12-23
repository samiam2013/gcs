import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const files = ['index.html', ...['js', 'css'].flatMap((dir) =>
  readdirSync(new URL(`../${dir}`, import.meta.url)).map((name) => `${dir}/${name}`))];

test('the app loads nothing external and has no npm files', () => {
  for (const file of files) assert.doesNotMatch(read(file), /https?:|["'(]\/\//, file);
  for (const name of ['package.json', 'package-lock.json', 'node_modules']) {
    assert.equal(existsSync(new URL(`../${name}`, import.meta.url)), false, name);
  }
});

test('elements the app looks up exist in the page', () => {
  const html = read('index.html');
  for (const [, id] of read('js/app.mjs').matchAll(/\$\('([\w-]+)'\)/g)) {
    assert.ok(html.includes(`id="${id}"`), id);
  }
});
