// UI only. Scoring and content live in the other modules.
import { COMPONENTS, COMPONENT_NAMES, NT, SCALES, scoresFor } from './scales.mjs';
import { findingById, makeDrill, makeScenario } from './generate.mjs';
import { checkDocumentation, format, total } from './score.mjs';
import { average, createStopwatch, formatTime } from './timer.mjs';
import { createStore, mostMissed } from './stats.mjs';
import { loadOptions, saveOptions } from './preferences.mjs';

const RECENT_LIMIT = 24;
const MISSED_LIMIT = 5;
const $ = (id) => document.getElementById(id);

let mode = 'scenario'; // 'scenario', 'drill' or 'document'
let current = null;
let recent = [];

const stopwatch = createStopwatch(() => performance.now());
const times = { scenario: [], drill: [], document: [] }; // this session only, in milliseconds
let answering = false;
const getStorage = () => window.localStorage;
const store = createStore(getStorage);
const checkboxes = [...$('options').querySelectorAll('input')];

/** Creates an element. Text is always set as text, never as HTML. */
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function options() {
  return {
    scales: ['adult', 'infant'].filter((scale) => $(`opt-${scale}`).checked),
    nt: $('opt-nt').checked,
  };
}

const criterion = (scale, c, score) =>
  (score === NT ? { label: 'Not testable' } : SCALES[scale][c][score]);

function choiceText(scale, c, score) {
  const parts = [el('b', {}, String(score))];
  if ($('opt-labels').checked) {
    const { label, older } = criterion(scale, c, score);
    const text = el('span', {}, label);
    if (older) text.append(' ', el('span', { className: 'older' }, `(${older})`));
    parts.push(text);
  }
  return parts;
}

const choices = (scale, c) => [...scoresFor(scale, c), ...($('opt-nt').checked ? [NT] : [])];
const readScore = (value) => (value === NT ? NT : Number(value));

function showTime() {
  const text = formatTime(stopwatch.elapsed());
  if ($('timer').textContent !== text) $('timer').textContent = text;
}

/** Stops the timer and returns a summary line, or null when the timer is off. */
function recordTime() {
  answering = false;
  stopwatch.pause();
  if (!$('opt-timer').checked) return null;
  showTime();
  const taken = times[mode];
  taken.push(stopwatch.elapsed());
  const summary = `Time: ${formatTime(taken.at(-1))}.`;
  return taken.length > 1
    ? `${summary} Average for this mode this session: ${formatTime(average(taken))} over ${taken.length} questions.`
    : summary;
}

function next({ focus = true } = {}) {
  const drill = mode === 'drill';
  const make = drill ? makeDrill : makeScenario;
  current = make(Math.random, options(), recent);
  const used = drill ? [current.finding.id] : current.findings.map((f) => f.id);
  recent = [...recent, ...used].slice(-RECENT_LIMIT);

  $('scale').textContent = SCALES[current.scale].label;
  $('prompt').replaceChildren(...(drill
    ? [current.finding.text]
    : [current.intro, ...current.findings.map((f) => f.text)]).map((text) => el('p', {}, text)));

  renderAnswer();
  $('feedback').hidden = true;
  $('answer').hidden = false;
  answering = true;
  stopwatch.restart();
  if (document.hidden) stopwatch.pause();
  $('timer').hidden = !$('opt-timer').checked;
  showTime();
  if (focus) {
    window.scrollTo(0, 0);
    $('scale').focus({ preventScroll: true });
  }
}

/** A collapsed list of the criteria, for looking up scores while typing. */
function scaleReference() {
  const list = el('dl');
  for (const c of COMPONENTS) for (const score of choices(current.scale, c)) {
    const { label, older } = criterion(current.scale, c, score);
    list.append(el('dt', {}, `${c}${score}`), el('dd', {}, older ? `${label} (${older})` : label));
  }
  return el('details', {}, el('summary', {}, 'Look up the criteria'), list);
}

function renderDocument(form) {
  const input = el('input', {
    type: 'text', id: 'doc', name: 'doc', required: true,
    autocomplete: 'off', autocapitalize: 'characters', spellcheck: false,
  });
  input.setAttribute('aria-describedby', 'doc-hint');
  const hint = 'Give each component, such as E4 V5 M6. You can add the total: E4 V5 M6 = 15.'
    + ($('opt-nt').checked ? ' Use NT for a component you cannot test, such as VNT.' : '');
  form.replaceChildren(
    el('div', {},
      el('label', { htmlFor: 'doc' }, el('b', {}, 'Write the GCS for your report')),
      el('p', { id: 'doc-hint', className: 'older' }, hint),
      input),
    el('button', { type: 'submit', className: 'primary' }, 'Check'),
    ...($('opt-labels').checked ? [scaleReference()] : []));
}

function renderAnswer() {
  const form = $('answer');
  form.classList.toggle('no-labels', !$('opt-labels').checked);
  if (mode === 'document') {
    renderDocument(form);
  } else if (mode === 'scenario') {
    const submit = el('button', { type: 'submit', className: 'primary', disabled: true }, 'Check');
    form.replaceChildren(...COMPONENTS.map((c) => el('fieldset', {},
      el('legend', {}, COMPONENT_NAMES[c]),
      ...choices(current.scale, c).map((score) => el('label', { className: 'choice' },
        el('input', { type: 'radio', name: c, value: score }), ...choiceText(current.scale, c, score))))), submit);
  } else {
    const c = current.component;
    form.replaceChildren(el('fieldset', {},
      el('legend', {}, `${COMPONENT_NAMES[c]} score?`),
      ...choices(current.scale, c).map((score) => {
        const button = el('button', { type: 'button', className: 'choice' }, ...choiceText(current.scale, c, score));
        button.addEventListener('click', () => showFeedback({ [c]: score }));
        return button;
      })));
  }
}

function updateSubmit() {
  if (mode !== 'scenario') return;
  const data = new FormData($('answer'));
  $('answer').querySelector('[type=submit]').disabled = !COMPONENTS.every((c) => data.has(c));
}

/** Redraws the answer form for changed options, keeping what the user has entered. */
function refreshAnswer() {
  const form = $('answer');
  const entered = [...new FormData(form)];
  renderAnswer();
  for (const [name, value] of entered) form.elements[name].value = value;
  updateSubmit();
}

/** Whether the current question could still be asked with the chosen scales and NT setting. */
function stillFits() {
  const { scales, nt } = options();
  const scores = mode === 'drill' ? [current.answer] : Object.values(current.answer);
  return scales.includes(current.scale) && (nt || !scores.includes(NT));
}

function explain(c, given, answer, detail) {
  const right = given === answer;
  const { label } = criterion(current.scale, c, answer);
  // Typed documentation can hold a score that does not exist.
  const exists = given === NT || scoresFor(current.scale, c).includes(given);
  const yours = given === undefined ? ''
    : exists ? ` Your answer: ${given}.` : ` ${COMPONENT_NAMES[c]} has no score of ${given}.`;
  const block = el('div', {},
    el('p', { className: `verdict ${right ? 'right' : 'wrong'}` },
      right ? `✓ ${COMPONENT_NAMES[c]} ${answer}: ${label}` : `✗ ${COMPONENT_NAMES[c]} is ${answer}: ${label}.${yours}`),
    el('p', {}, detail.why));
  if (mode === 'drill' && detail.confusedWith) {
    const other = criterion(current.scale, c, detail.confusedWith);
    block.append(el('p', { className: 'older' }, `Easily confused with ${detail.confusedWith}: ${other.label}.`));
  }
  return block;
}

/**
 * given: the user's score for each component.
 * doc: for documentation mode, { text, issues } from the checker.
 */
function showFeedback(given, doc = null) {
  const time = recordTime();
  const scenario = mode !== 'drill';
  const answer = scenario ? current.answer : { [current.component]: current.answer };
  const asked = Object.keys(answer);
  const correct = asked.filter((c) => given[c] === answer[c]).length;
  const detail = (c) => (scenario ? current.details[c] : current.finding);

  // A component left out of typed documentation is a format slip, not a wrong score.
  const scored = asked.filter((c) => given[c] !== undefined);
  if (scored.length) {
    store.add(scored.map((c) => ({ component: c, id: detail(c).id, right: given[c] === answer[c] })));
    renderStats();
  }

  const verdict = doc ? !doc.issues.length : correct === asked.length;
  const heading = el('h2', { id: 'result', tabIndex: -1 },
    mode === 'scenario' ? `${correct} of 3 correct` : verdict ? 'Correct' : 'Not quite');
  const blocks = asked.map((c) => explain(c, given[c], answer[c], detail(c)));

  // Scoring mistakes are covered by the component blocks above.
  const writing = doc ? doc.issues.filter((issue) => issue.kind !== 'scoring') : [];
  if (writing.length) {
    const names = { format: 'Format', arithmetic: 'Arithmetic' };
    blocks.unshift(el('div', {}, ...writing.map(({ kind, message }) =>
      el('p', {}, el('b', { className: 'wrong' }, `✗ ${names[kind]}: `), message))));
  }
  if (scenario) {
    blocks.unshift(el('p', {}, 'Document it as ', el('b', {}, format(answer))));
  }
  if (doc) blocks.unshift(el('p', {}, 'You wrote ', el('b', {}, doc.text)));
  if (!writing.length && asked.some((c) => answer[c] === NT)) {
    const rule = scenario && total(answer) === null ? 'Give no total when a component is NT. ' : '';
    const suffix = answer.V === NT ? 'Some agencies use a "T" suffix for intubated patients. ' : '';
    blocks.push(el('div', {}, el('p', { className: 'older' }, `${rule}${suffix}Follow your local protocol.`)));
  }
  if (time) blocks.push(el('div', {}, el('p', { className: 'older' }, time)));
  const button = el('button', { type: 'button', className: 'primary' }, 'Next');
  button.addEventListener('click', () => next());

  $('feedback').replaceChildren(heading, ...blocks, button);
  $('answer').hidden = true;
  $('feedback').hidden = false;
  heading.focus();
}

function describeMissed({ id, seen, missed }) {
  const finding = findingById(id);
  if (!finding) return null; // removed from the bank since it was saved
  const answer = finding.score
    ? `${COMPONENT_NAMES[finding.component]} ${finding.score}: ${criterion(finding.scale, finding.component, finding.score).label}`
    : `${finding.components.map((c) => COMPONENT_NAMES[c]).join(', ')} ${NT}`;
  return el('li', {}, finding.text, el('br'),
    el('span', { className: 'older' }, `${answer}. Missed ${missed} of ${seen}.`));
}

function renderStats() {
  const stats = store.read();
  const body = $('stats-body');
  if (COMPONENTS.every((c) => stats.components[c].asked === 0)) {
    body.replaceChildren(el('p', {}, 'Answer a question to see your accuracy here.'));
    return;
  }
  const header = (scope, text) => el('th', { scope }, text);
  const table = el('table', {},
    el('thead', {}, el('tr', {}, ...['Component', 'Correct', 'Accuracy'].map((text) => header('col', text)))),
    el('tbody', {}, ...COMPONENTS.map((c) => {
      const { asked, right } = stats.components[c];
      return el('tr', {}, header('row', COMPONENT_NAMES[c]), el('td', {}, `${right} of ${asked}`),
        el('td', {}, asked ? `${Math.round((100 * right) / asked)}%` : '–'));
    })));

  const missed = mostMissed(stats).map(describeMissed).filter(Boolean).slice(0, MISSED_LIMIT);
  const reset = el('button', { type: 'button', id: 'stats-reset' }, 'Reset progress');
  reset.addEventListener('click', () => {
    if (!window.confirm('Delete your saved progress? This cannot be undone.')) return;
    store.reset();
    renderStats();
    $('stats').querySelector('summary').focus();
  });
  body.replaceChildren(table,
    ...(missed.length ? [el('h3', {}, 'Most missed'), el('ol', {}, ...missed)] : []),
    el('p', { className: 'older' }, store.isSaved()
      ? 'Saved only in this browser.'
      : 'This browser is blocking storage, so progress will be lost when you close the page.'),
    reset);
}

$('answer').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData($('answer'));
  if (mode === 'document') {
    const text = data.get('doc').trim();
    if (!text) return;
    const { issues, parsed } = checkDocumentation(text, current.answer, current.scale);
    showFeedback(parsed.scores, { text, issues });
    return;
  }
  if (COMPONENTS.every((c) => data.has(c))) {
    showFeedback(Object.fromEntries(COMPONENTS.map((c) => [c, readScore(data.get(c))])));
  }
});

$('answer').addEventListener('change', updateSubmit);

$('options').addEventListener('change', (event) => {
  // At least one scale must stay selected.
  if (!options().scales.length) {
    event.target.checked = true;
    return;
  }
  saveOptions(getStorage, Object.fromEntries(checkboxes.map((box) => [box.id, box.checked])));
  $('timer').hidden = !$('opt-timer').checked;
  showTime();
  if (event.target.id === 'opt-timer') return; // nothing else to redraw
  if (!answering) return; // leave the feedback up; the next question uses the new options
  if (stillFits()) refreshAnswer();
  else next({ focus: false });
});

// Time away from the page does not count.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopwatch.pause();
  else if (answering) stopwatch.resume();
});
// Another tab may have added results.
window.addEventListener('storage', renderStats);
setInterval(() => { if (answering && $('opt-timer').checked) showTime(); }, 250);

for (const button of document.querySelectorAll('[data-mode]')) {
  button.addEventListener('click', () => {
    mode = button.dataset.mode;
    for (const other of document.querySelectorAll('[data-mode]')) {
      other.setAttribute('aria-pressed', String(other === button));
    }
    next();
  });
}

const saved = loadOptions(getStorage, Object.fromEntries(checkboxes.map((box) => [box.id, box.defaultChecked])));
for (const box of checkboxes) box.checked = saved[box.id];
if (!options().scales.length) $('opt-adult').checked = true;

next({ focus: false });
renderStats();

// Offline support. Skipped on localhost, where a cached copy would hide edits.
if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) {
  navigator.serviceWorker.register('sw.js').catch(() => {}); // the app still works online without it
}
