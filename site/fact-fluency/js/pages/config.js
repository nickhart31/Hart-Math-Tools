// Configurations: every Fact Fluency setting, saved as soon as it changes.
import { loadSettings, saveSettings, DEFAULTS } from '../lib/store.js';
import { $ } from '../shared/ui.js';

const form = $('config');
let settings = loadSettings();
const inputs = (name) => [...form.querySelectorAll(`input[name="${name}"]`)];
const value = (name) => inputs(name).find((r) => r.checked)?.value;

function fill() {
  for (const r of inputs('negatives')) r.checked = (r.value === 'on') === settings.negatives;
  for (const r of inputs('factor-max')) r.checked = Number(r.value) === settings.factorMax;
  for (const r of inputs('missing')) r.checked = r.value === settings.missing;
  notes();
}

function notes() {
  $('negatives-note').textContent = settings.negatives
    ? 'Each number can be negative or positive, on its own: either one, both or neither may be negative.'
    : 'Every number is positive, and a subtraction never goes below 0.';
  $('factor-note').textContent = `Facts like ${settings.factorMax} × ${settings.factorMax} = ${settings.factorMax ** 2}. Every division comes out whole.`;
}

form.addEventListener('change', () => {
  settings = saveSettings({
    negatives: value('negatives') === 'on',
    factorMax: Number(value('factor-max')),
    missing: value('missing'),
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
