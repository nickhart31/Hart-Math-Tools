// The Configurations page: every setting for the app, saved as soon as it changes.
import { loadSettings, saveSettings, DEFAULTS } from '../lib/settings.js';
import { $ } from '../shared/dom.js';

const form = $('config');
let settings = loadSettings();

const radios = (name) => [...form.querySelectorAll(`input[name="${name}"]`)];
const checkedValues = (name) => radios(name).filter((box) => box.checked).map((box) => box.value);

// Put the saved settings into the form.
function fill() {
  const f = settings.full;
  for (const r of radios('basic-range')) r.checked = Number(r.value) === settings.basicRange;
  for (const r of radios('number-size')) r.checked = Number(r.value) === f.numberSize;
  for (const b of radios('problem-type')) b.checked = f.problemTypes.includes(b.value);
  for (const r of radios('parens')) r.checked = r.value === f.parens;
  for (const r of radios('piece-mode')) r.checked = r.value === f.pieceMode;
  for (const b of radios('show-step')) b.checked = f.steps[b.value];
  for (const r of radios('auto-fill')) r.checked = (r.value === 'on') === f.autoFill;
  for (const r of radios('session-length')) r.checked = Number(r.value) === f.sessionLength;
  for (const r of radios('step-display')) r.checked = (r.value === 'one') === f.progressive;
  for (const b of radios('word-level')) b.checked = settings.wordLevels.includes(b.value);
  notes();
}

function notes() {
  $('basic-range-note').textContent = `Both numbers and the answer stay between −${settings.basicRange} and ${settings.basicRange}.`;
  $('size-note').textContent = `Both numbers and the answer stay between −${settings.full.numberSize} and ${settings.full.numberSize}.`;
  // Auto-fill comes after the sum, so it only applies when that step is shown.
  const sum = settings.full.steps.sum;
  for (const r of radios('auto-fill')) r.disabled = !sum;
  $('auto-fill-note').hidden = sum;
}

// Read the form into settings. A group of checkboxes keeps at least one box checked.
form.addEventListener('change', (event) => {
  const box = event.target;
  for (const name of ['problem-type', 'word-level']) {
    if (box.name === name && !checkedValues(name).length) box.checked = true;
  }
  const steps = Object.fromEntries(radios('show-step').map((b) => [b.value, b.checked]));
  settings = saveSettings({
    full: {
      numberSize: Number(checkedValues('number-size')[0]),
      problemTypes: checkedValues('problem-type'),
      parens: checkedValues('parens')[0],
      pieceMode: checkedValues('piece-mode')[0],
      steps,
      autoFill: checkedValues('auto-fill')[0] !== 'off',
      sessionLength: Number(checkedValues('session-length')[0]),
      progressive: checkedValues('step-display')[0] !== 'all',
    },
    basicRange: Number(checkedValues('basic-range')[0]),
    wordLevels: checkedValues('word-level'),
  });
  notes();
  $('saved').textContent = 'Saved.';
});

$('defaults').addEventListener('click', () => {
  if (!window.confirm('Put every setting back to its default?')) return;
  settings = saveSettings(DEFAULTS);
  fill();
  $('saved').textContent = 'Default settings restored.';
});

fill();
