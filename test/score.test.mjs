import test from 'node:test';
import assert from 'node:assert/strict';
import { total, format, parse, checkDocumentation } from '../js/score.mjs';

const answer = { E: 3, V: 3, M: 4 };
const ntAnswer = { E: 4, V: 'NT', M: 6 };
const kinds = (text, a = answer) => checkDocumentation(text, a, 'adult').issues.map((i) => i.kind);

test('totals', () => {
  assert.equal(total({ E: 1, V: 1, M: 1 }), 3);
  assert.equal(total({ E: 4, V: 5, M: 6 }), 15);
  assert.equal(total(ntAnswer), null);
  assert.equal(format(answer), 'E3 V3 M4 = 10');
  assert.equal(format(ntAnswer), 'E4 VNT M6');
});

test('accepts common formats', () => {
  for (const text of [
    'E3 V3 M4 = 10', 'e3v3m4 10', 'GCS 10 (E3 V3 M4)', 'E3, V3, M4: 10/15', 'GCS: 10 E3/V3/M4',
    'M4 V3 E3 = 10', 'Eyes 3, Verbal 3, Motor 4, total 10', 'E-3 V-3 M-4 = 10', 'E3+V3+M4=10', 'GCS=10 E=3 V=3 M=4',
    'GCS score: 10 (E3 V3 M4)', 'E3 V3 M4, score 10', 'Eye score 3, verbal score 3, motor score 4', 'GCS10 E3V3M4',
    'E3 V3 M4 \u2013 10', 'E\u20143 V\u20143 M\u20144 = 10',
  ]) assert.deepEqual(kinds(text), [], text);
  for (const text of ['E4 VNT M6', 'e4vntm6', 'GCS E4 V-NT M6', 'E4 V NT M6']) {
    assert.deepEqual(kinds(text, ntAnswer), [], text);
  }
  assert.deepEqual(kinds('E4 V5 M6 = 15/15', { E: 4, V: 5, M: 6 }), []);
});

test('letters inside words are not components', () => {
  for (const text of ['Patient E3 V3 M4 = 10', 'E3 V3 M4 = 10 patient']) {
    const { scores, total: stated, problems } = parse(text);
    assert.deepEqual(scores, answer, text);
    assert.equal(stated, 10, text);
    assert.deepEqual(problems, ['Could not read "patient".'], text);
  }
});

test('separates scoring, arithmetic and format errors', () => {
  assert.deepEqual(kinds('E3 V3 M4 = 11'), ['arithmetic']);
  assert.deepEqual(kinds('E3 V3 M5 = 11'), ['scoring']);
  assert.deepEqual(kinds('E3 V3 M5 = 10'), ['scoring', 'arithmetic']);
  assert.deepEqual(kinds('E3 V3 M4'), [], 'the total is optional');
  assert.deepEqual(kinds('10'), ['format', 'format', 'format'], 'a total alone is not enough');
  assert.deepEqual(kinds('E3 M4 = 10'), ['format']);
  assert.deepEqual(kinds('E3 E3 V3 M4 = 10'), ['format']);
  assert.deepEqual(kinds('E3 V3 M4 = 10 ok'), ['format']);
  assert.deepEqual(kinds('E7 V3 M4 = 14'), ['scoring']);
  assert.equal(checkDocumentation('', answer, 'adult').ok, false);
});

test('NT rules', () => {
  assert.deepEqual(kinds('E4 VNT M6 = 10', ntAnswer), ['format']);
  assert.deepEqual(kinds('E4 V1 M6 = 11', ntAnswer), ['scoring']);
  for (const text of ['E4 V1T M6', 'E4 VT M6']) {
    assert.equal(parse(text).scores.V, 'NT', text);
    assert.deepEqual(kinds(text, ntAnswer), ['format'], text);
  }
  assert.ok(parse('E4 VNT M6 = 10T').problems.length > 0);
});
