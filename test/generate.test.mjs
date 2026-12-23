import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPONENTS, NT, SCALES, scoresFor } from '../js/scales.mjs';
import { FINDINGS, NT_CAUSES } from '../js/findings.mjs';
import { CALLS, combinations, compatible, findingById, makeDrill, makeScenario } from '../js/generate.mjs';
import { checkDocumentation, format, total } from '../js/score.mjs';

// Small seeded generator (mulberry32), so failures are repeatable.
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const ALL = { scales: ['adult', 'infant'], nt: true };

test('every score has several findings, each with a valid neighbor', () => {
  for (const scale of Object.keys(SCALES)) for (const c of COMPONENTS) for (const score of scoresFor(scale, c)) {
    const found = FINDINGS.filter((f) => f.scale === scale && f.component === c && f.score === score);
    assert.ok(found.length >= 4, `${scale} ${c}${score}`);
    for (const f of found) {
      assert.ok(f.text && f.why, f.id);
      assert.ok(f.confusedWith !== score && scoresFor(scale, c).includes(f.confusedWith), f.id);
    }
  }
  const ids = [...FINDINGS, ...NT_CAUSES].map((f) => f.id);
  assert.equal(new Set(ids).size, ids.length, 'ids are unique');
});

test('verbal and motor findings do not mention the eyes', () => {
  for (const f of FINDINGS) if (f.component !== 'E') assert.doesNotMatch(f.text, /\beye/i, f.id);
});

test('findings fit any scene, scale and combination', () => {
  for (const f of FINDINGS) {
    assert.doesNotMatch(f.text, /ambulance/i, f.id);
    if (f.scale === 'infant') assert.doesNotMatch(f.text, /trapezius/i, f.id);
    // Faces can move at eye 1 and verbal 1, so motor 1 must be about the limbs.
    if (f.component === 'M' && f.score === 1) assert.match(f.text, /limb|\barms?\b/, f.id);
  }
  const ids = FINDINGS.map((f) => f.id);
  for (const id of NT_CAUSES.flatMap((cause) => cause.excludes ?? [])) assert.ok(ids.includes(id), id);
});

test('every total from 3 to 15 is reachable on both scales', () => {
  for (const scale of Object.keys(SCALES)) {
    const totals = [...new Set(combinations(scale).map(total))].sort((a, b) => a - b);
    assert.deepEqual(totals, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], scale);
  }
});

test('implausible combinations are rejected', () => {
  assert.equal(compatible('adult', { E: 1, V: 5, M: 6 }), false);
  assert.equal(compatible('adult', { E: 4, V: 5, M: 2 }), false);
  assert.equal(compatible('adult', { E: NT, V: 5, M: 6 }), true);
  assert.equal(compatible('infant', { E: 1, V: 5, M: 6 }), false);
  assert.equal(compatible('infant', { E: 2, V: 4, M: 5 }), false, 'crying untouched, but eyes closed to sound');
});

test('every NT cause has a matching call on both scales', () => {
  for (const cause of NT_CAUSES) for (const scale of Object.keys(SCALES)) {
    assert.ok(CALLS.some((c) => c.scale === scale && c.setting === cause.setting), `${cause.id} ${scale}`);
  }
});

test('generated scenarios are consistent', () => {
  const rng = seeded(1);
  const totals = new Set();
  for (let i = 0; i < 20000; i++) {
    const s = makeScenario(rng, ALL);
    assert.ok(compatible(s.scale, s.answer));
    const hasNt = COMPONENTS.some((c) => s.answer[c] === NT);
    assert.equal(total(s.answer) === null, hasNt);
    totals.add(total(s.answer));
    const used = s.findings.map((f) => f.id);
    for (const { id, excludes = [] } of NT_CAUSES) {
      if (used.includes(id)) assert.ok(!excludes.some((other) => used.includes(other)), used.join(' '));
    }
    for (const c of COMPONENTS) {
      if (s.answer[c] === NT) assert.ok(s.details[c].components.includes(c));
      else assert.equal(s.details[c].score, s.answer[c]);
    }
    assert.doesNotMatch([s.intro, ...s.findings.map((f) => f.text)].join(' '), /[{}]|undefined|NaN/);
    assert.equal(checkDocumentation(format(s.answer), s.answer, s.scale).ok, true);
  }
  assert.equal(totals.size, 14); // 3 to 15, and null
});

test('findings can be looked up by id', () => {
  for (const { id } of [...FINDINGS, ...NT_CAUSES]) assert.doesNotMatch(findingById(id).text, /[{}]/, id);
  assert.equal(findingById('removed'), null);
});

test('options are respected and recent findings avoided', () => {
  const rng = seeded(2);
  let recent = [];
  for (let i = 0; i < 3000; i++) {
    const s = makeScenario(rng, { scales: ['adult'], nt: false }, recent);
    assert.equal(s.scale, 'adult');
    assert.notEqual(total(s.answer), null);
    for (const f of s.findings) assert.ok(!recent.includes(f.id));
    recent = s.findings.map((f) => f.id);
    const d = makeDrill(rng, { scales: ['infant'], nt: false });
    assert.equal(d.scale, 'infant');
    assert.equal(d.finding.score, d.answer);
  }
});
