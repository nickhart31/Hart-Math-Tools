// The Fact Fluency menu: the practice modes, the scores for each operation and in total, and a reset.
import { MODES, OPS } from '../lib/facts.js';
import { loadScores, loadSettings, resetScores, totalOf, accuracy } from '../lib/store.js';
import { $, make, fillScoreTable, settingsSummary } from '../shared/ui.js';

function render() {
  const scores = loadScores();
  const groups = [...new Set(MODES.map((m) => m.group))];
  $('groups').replaceChildren(...groups.map((group) => make('section', { class: 'ff-group' },
    make('h2', {}, group),
    make('ul', { class: 'ff-modes' }, ...MODES.filter((m) => m.group === group).map((mode) => {
      const total = totalOf(scores, mode.ops);
      const pct = accuracy(total);
      return make('li', {}, make('a', { class: 'ff-mode', href: `practice.html?mode=${mode.id}` },
        make('span', { class: 'ff-mode-symbols', 'aria-hidden': 'true' }, mode.ops.map((op) => OPS[op].symbol).join(' ')),
        make('span', { class: 'ff-mode-name' }, mode.name),
        make('span', { class: 'ff-mode-score' }, pct === null ? 'Not started' : `${pct}% · ${total.right} of ${total.done}`)));
    })))));
  fillScoreTable($('scores'), scores, Object.keys(OPS), 'All operations');
}

$('settings-summary').textContent = settingsSummary(loadSettings());
$('reset').addEventListener('click', () => {
  if (!window.confirm('Clear the scores for every operation?')) return;
  resetScores();
  render();
});
// Coming back with the browser's Back button shows fresh scores.
window.addEventListener('pageshow', render);
render();
