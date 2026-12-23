// UI only. Scoring and content live in the other modules.
import { COMPONENTS, COMPONENT_NAMES, NT, SCALES, scoresFor } from './scales.mjs';
import { makeDrill, makeScenario } from './generate.mjs';
import { format, total } from './score.mjs';

const RECENT_LIMIT = 24;
const $ = (id) => document.getElementById(id);

let mode = 'scenario';
let current = null;
let recent = [];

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

function next({ focus = true } = {}) {
  const make = mode === 'scenario' ? makeScenario : makeDrill;
  current = make(Math.random, options(), recent);
  const used = mode === 'scenario' ? current.findings.map((f) => f.id) : [current.finding.id];
  recent = [...recent, ...used].slice(-RECENT_LIMIT);

  $('scale').textContent = SCALES[current.scale].label;
  $('prompt').replaceChildren(...(mode === 'scenario'
    ? [current.intro, ...current.findings.map((f) => f.text)]
    : [current.finding.text]).map((text) => el('p', {}, text)));

  renderAnswer();
  $('feedback').hidden = true;
  $('answer').hidden = false;
  if (focus) {
    window.scrollTo(0, 0);
    $('scale').focus({ preventScroll: true });
  }
}

function renderAnswer() {
  const form = $('answer');
  form.classList.toggle('no-labels', !$('opt-labels').checked);
  if (mode === 'scenario') {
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

function explain(c, given, answer, detail) {
  const right = given === answer;
  const { label } = criterion(current.scale, c, answer);
  const block = el('div', {},
    el('p', { className: `verdict ${right ? 'right' : 'wrong'}` },
      right ? `✓ ${COMPONENT_NAMES[c]} ${answer}: ${label}` : `✗ ${COMPONENT_NAMES[c]} is ${answer}: ${label}. You chose ${given}.`),
    el('p', {}, detail.why));
  if (mode === 'drill' && detail.confusedWith) {
    const other = criterion(current.scale, c, detail.confusedWith);
    block.append(el('p', { className: 'older' }, `Easily confused with ${detail.confusedWith}: ${other.label}.`));
  }
  return block;
}

function showFeedback(given) {
  const scenario = mode === 'scenario';
  const answer = scenario ? current.answer : { [current.component]: current.answer };
  const asked = Object.keys(answer);
  const correct = asked.filter((c) => given[c] === answer[c]).length;

  const heading = el('h2', { id: 'result', tabIndex: -1 },
    scenario ? `${correct} of 3 correct` : correct ? 'Correct' : 'Not quite');
  const blocks = asked.map((c) => explain(c, given[c], answer[c], scenario ? current.details[c] : current.finding));

  if (scenario) {
    blocks.unshift(el('p', {}, 'Document it as ', el('b', {}, format(answer))));
  }
  if (asked.some((c) => answer[c] === NT)) {
    const rule = scenario && total(answer) === null ? 'Give no total when a component is NT. ' : '';
    blocks.push(el('div', {}, el('p', { className: 'older' },
      `${rule}Some agencies use a "T" suffix for intubated patients. Follow your local protocol.`)));
  }
  const button = el('button', { type: 'button', className: 'primary' }, 'Next');
  button.addEventListener('click', () => next());

  $('feedback').replaceChildren(heading, ...blocks, button);
  $('answer').hidden = true;
  $('feedback').hidden = false;
  heading.focus();
}

$('answer').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData($('answer'));
  if (COMPONENTS.every((c) => data.has(c))) {
    showFeedback(Object.fromEntries(COMPONENTS.map((c) => [c, readScore(data.get(c))])));
  }
});

$('answer').addEventListener('change', () => {
  const data = new FormData($('answer'));
  const submit = $('answer').querySelector('[type=submit]');
  if (submit) submit.disabled = !COMPONENTS.every((c) => data.has(c));
});

$('options').addEventListener('change', (event) => {
  // At least one scale must stay selected.
  if (!options().scales.length) event.target.checked = true;
  next({ focus: false });
});

for (const button of document.querySelectorAll('[data-mode]')) {
  button.addEventListener('click', () => {
    mode = button.dataset.mode;
    for (const other of document.querySelectorAll('[data-mode]')) {
      other.setAttribute('aria-pressed', String(other === button));
    }
    next();
  });
}

next({ focus: false });
