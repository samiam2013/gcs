import { COMPONENTS, COMPONENT_NAMES, NT, scoresFor } from './scales.mjs';

/** Sum of the components, or null when any is not testable. */
export function total(scores) {
  return COMPONENTS.some((c) => scores[c] === NT)
    ? null
    : COMPONENTS.reduce((sum, c) => sum + scores[c], 0);
}

/** "E3 V3 M4 = 10", or "E4 VNT M6" with no total. */
export function format(scores) {
  const parts = COMPONENTS.map((c) => `${c}${scores[c]}`).join(' ');
  const sum = total(scores);
  return sum === null ? parts : `${parts} = ${sum}`;
}

/**
 * Reads typed documentation. Returns { scores, total, problems }.
 * Accepts any component order, words or letters, and common separators.
 */
export function parse(text) {
  const scores = {};
  const problems = [];
  let tSuffix = false;

  let rest = text
    .toUpperCase()
    .replace(/[\u2010-\u2015\u2212]/g, '-') // phone keyboards swap in other dashes
    .replace(/\b(EYES?|VERBAL|MOTOR)\b/g, (word) => word[0])
    .replace(/\b(GCS|TOTAL|SCORE)(?![A-Z])/g, ' ')
    .replace(/([EVM])\s*[:=-]?\s*(NT|T(?![A-Z])|\d+)(T(?![A-Z]))?/g, (match, c, value, suffix, offset, whole) => {
      // Skip a letter inside a word, such as "patiENT", but not one straight after NT, as in "E4VNTM6".
      // This is not a lookbehind in the pattern, because Safari before 16.4 cannot load one.
      const before = whole.slice(0, offset);
      if (/[A-Z]$/.test(before) && !before.endsWith('NT')) return match;
      if (c in scores) problems.push(`${COMPONENT_NAMES[c]} is written more than once.`);
      if (value === 'T' || suffix) tSuffix = true;
      scores[c] = value === 'NT' || value === 'T' || suffix ? NT : Number(value);
      return ' ';
    })
    .replace(/(\d)\s*\/\s*15\b/, '$1') // "10/15"
    .replace(/[\s=:;,.()+/-]+/g, ' ')
    .trim();

  let stated = null;
  rest = rest.replace(/(?:^| )(\d+)(T?)(?= |$)/, (_, sum, suffix) => {
    stated = Number(sum);
    if (suffix) tSuffix = true;
    return '';
  }).trim();
  if (rest) problems.push(`Could not read "${rest.toLowerCase()}".`);

  for (const c of COMPONENTS) {
    if (!(c in scores)) problems.push(`${COMPONENT_NAMES[c]} is missing. Write it as ${c} and a score, or ${c}NT.`);
  }
  if (tSuffix) {
    problems.push('Some agencies use a "T" for an intubated patient. This app uses NT; follow your local protocol on calls.');
  }
  return { scores, total: stated, problems };
}

/**
 * Checks typed documentation against the answer. The total is optional, but must be right if given.
 * Each issue has a kind: 'format', 'scoring' or 'arithmetic'.
 */
export function checkDocumentation(text, answer, scale) {
  const parsed = parse(text);
  const issues = parsed.problems.map((message) => ({ kind: 'format', message }));
  const complete = COMPONENTS.every((c) => c in parsed.scores);

  for (const c of COMPONENTS) {
    const given = parsed.scores[c];
    if (given === undefined || given === answer[c]) continue;
    const valid = given === NT || scoresFor(scale, c).includes(given);
    issues.push({
      kind: 'scoring',
      component: c,
      message: valid
        ? `${COMPONENT_NAMES[c]} is ${answer[c]}, not ${given}.`
        : `${COMPONENT_NAMES[c]} has no score of ${given}. The answer is ${answer[c]}.`,
    });
  }

  if (complete) {
    const sum = total(parsed.scores); // the user's own scores, so one mistake is not counted twice
    if (sum === null && parsed.total !== null) {
      issues.push({ kind: 'format', message: 'Leave out the total when a component is NT.' });
    } else if (parsed.total !== null && sum !== parsed.total) {
      issues.push({ kind: 'arithmetic', message: `Your scores add up to ${sum}, not ${parsed.total}.` });
    }
  }
  return { ok: issues.length === 0, issues, parsed };
}
