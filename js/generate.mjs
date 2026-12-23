import { COMPONENTS, NT, SCALES, scoresFor } from './scales.mjs';
import { FINDINGS, NT_CAUSES } from './findings.mjs';
import { total } from './score.mjs';

const NT_CHANCE = 0.25;

// Call descriptions must not reveal or contradict any finding. {age} is filled in.
export const CALLS = [
  { scale: 'adult', setting: 'trauma', ages: [18, 80], text: 'You respond to a car crash. The driver, age {age}, is still in the seat.' },
  { scale: 'adult', setting: 'trauma', ages: [65, 92], text: 'You respond to a fall at home. The patient, age {age}, is on the kitchen floor.' },
  { scale: 'adult', setting: 'trauma', ages: [19, 60], text: 'You respond to an assault outside a bar. The patient, age {age}, is on the sidewalk.' },
  { scale: 'adult', setting: 'trauma', ages: [9, 15], text: 'You respond to a bicycle crash. The rider, age {age}, was not wearing a helmet.' },
  { scale: 'adult', setting: 'medical', ages: [20, 60], text: 'You respond to a possible overdose. The patient, age {age}, is on a couch.' },
  { scale: 'adult', setting: 'medical', ages: [25, 75], text: 'You respond to a diabetic emergency. The patient, age {age}, is in bed.' },
  { scale: 'adult', setting: 'medical', ages: [55, 90], text: 'You respond to a possible stroke. The patient, age {age}, is in an armchair.' },
  { scale: 'adult', setting: 'medical', ages: [18, 60], text: 'You respond to a reported seizure that has now stopped. The patient, age {age}, is on an office floor.' },
  { scale: 'adult', setting: 'transfer', ages: [20, 85], text: 'You are assisting with a transfer between hospitals. The patient is {age} years old.' },
  { scale: 'infant', setting: 'trauma', ages: [6, 11], text: 'You respond to a fall from a changing table. The baby is {age} months old.' },
  { scale: 'infant', setting: 'trauma', ages: [6, 11], text: 'You respond to a car crash. A {age}-month-old baby was in a rear car seat.' },
  { scale: 'infant', setting: 'medical', ages: [6, 11], text: 'You respond to a sick baby, {age} months old, with a fever since yesterday.' },
  { scale: 'infant', setting: 'medical', ages: [6, 11], text: 'You respond to a reported seizure that has now stopped. The baby is {age} months old.' },
  { scale: 'infant', setting: 'transfer', ages: [6, 11], text: 'You are assisting with a transfer between hospitals. The baby is {age} months old.' },
];

// [component, at least, other component, other must be at least]
// "If V is 4 or more, E must be 3 or more." Rules involving an NT component are skipped.
const RULES = {
  adult: [
    ['E', 4, 'V', 2], ['E', 3, 'V', 2], ['E', 3, 'M', 4],
    ['V', 3, 'E', 2], ['V', 4, 'E', 3], ['V', 2, 'M', 2], ['V', 3, 'M', 4], ['V', 4, 'M', 5], ['V', 5, 'M', 6],
    ['M', 6, 'E', 3], ['M', 6, 'V', 3],
  ],
  infant: [
    ['E', 3, 'V', 2], ['E', 4, 'V', 3], ['E', 3, 'M', 4],
    ['V', 3, 'E', 2], ['V', 4, 'E', 3], ['V', 2, 'M', 2], ['V', 3, 'M', 4], ['V', 5, 'M', 5],
    ['M', 5, 'E', 2], ['M', 6, 'E', 3], ['M', 5, 'V', 2], ['M', 6, 'V', 3],
  ],
};

export function compatible(scale, scores) {
  return RULES[scale].every(([a, min, b, needed]) =>
    scores[a] === NT || scores[b] === NT || scores[a] < min || scores[b] >= needed);
}

/** Every plausible set of scores, with the given components fixed as NT. */
export function combinations(scale, ntComponents = []) {
  const options = (c) => (ntComponents.includes(c) ? [NT] : scoresFor(scale, c));
  const all = [];
  for (const E of options('E')) for (const V of options('V')) for (const M of options('M')) {
    if (compatible(scale, { E, V, M })) all.push({ E, V, M });
  }
  return all;
}

const pick = (rng, items) => items[Math.floor(rng() * items.length)];

/** Picks an item whose id was not used recently, if there is one. */
function pickFresh(rng, items, recent) {
  const fresh = items.filter((item) => !recent.includes(item.id));
  return pick(rng, fresh.length ? fresh : items);
}

function fill(text, scale) {
  const noun = SCALES[scale].patient;
  return text.replaceAll('{P}', `The ${noun}`).replaceAll('{p}', `the ${noun}`);
}

/** The finding or NT cause with this id, or null if it no longer exists. */
export function findingById(id) {
  const item = [...FINDINGS, ...NT_CAUSES].find((f) => f.id === id);
  return item ? filled(item, item.scale ?? 'adult') : null;
}

const filled = (item, scale) => ({ ...item, text: fill(item.text, scale) });

/**
 * options: { scales: ['adult', 'infant'], nt: boolean }
 * recent: ids of findings to avoid repeating
 * Returns { scale, intro, findings, answer, details }, where details[c] is the finding behind each score.
 */
export function makeScenario(rng, options, recent = []) {
  const scale = pick(rng, options.scales);
  const cause = options.nt && rng() < NT_CHANCE ? pickFresh(rng, NT_CAUSES, recent) : null;

  let candidates = combinations(scale, cause?.components);
  if (!cause) {
    const totals = [...new Set(candidates.map(total))];
    const target = pick(rng, totals);
    candidates = candidates.filter((scores) => total(scores) === target);
  }
  const answer = pick(rng, candidates);

  const details = {};
  for (const c of COMPONENTS) {
    details[c] = filled(answer[c] === NT
      ? cause
      : pickFresh(rng, FINDINGS.filter((f) => f.scale === scale && f.component === c && f.score === answer[c]
        && !cause?.excludes?.includes(f.id)), recent), scale);
  }

  const calls = CALLS.filter((call) => call.scale === scale && (!cause || call.setting === cause.setting));
  const call = pick(rng, calls);
  const [min, max] = call.ages;
  const intro = call.text.replace('{age}', min + Math.floor(rng() * (max - min + 1)));

  // An NT cause can cover several components but should be read once, first.
  const tested = COMPONENTS.filter((c) => answer[c] !== NT).map((c) => details[c]);
  const findings = [...(cause ? [filled(cause, scale)] : []), ...tested].map(({ id, text }) => ({ id, text }));
  return { scale, intro, findings, answer, details };
}

/** One finding to score. Returns { scale, component, answer, finding }. */
export function makeDrill(rng, options, recent = []) {
  const scale = pick(rng, options.scales);
  const component = pick(rng, COMPONENTS);
  const answer = pick(rng, [...scoresFor(scale, component), ...(options.nt ? [NT] : [])]);
  const pool = answer === NT
    ? NT_CAUSES.filter((cause) => cause.components.includes(component))
    : FINDINGS.filter((f) => f.scale === scale && f.component === component && f.score === answer);
  return { scale, component, answer, finding: filled(pickFresh(rng, pool, recent), scale) };
}
