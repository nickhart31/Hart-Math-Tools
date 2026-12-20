// The main menu: one row per module with its score, number of problems, status, and a reset button.
import { formatScore } from '../../../js/lib/math.js';
import { MODULES, scoreIds } from '../lib/modules.js';
import {
  loadProgress, updateProgress, resetIds, entry, percentOf, statusOf, quizOf, quizStatus, STATUS_LABELS,
} from '../lib/progress.js';
import { loadSettings } from '../lib/settings.js';
import { $, make } from '../shared/dom.js';

function scoreCells(totals) {
  const percent = percentOf(totals);
  return [
    make('span', { class: 'is-score' },
      make('span', { class: 'is-cell-label' }, 'Score '),
      percent === null ? '—' : `${Math.round(percent)}%`,
      percent === null ? '' : make('span', { class: 'is-points' }, ` (${formatScore(totals.points)} pts)`)),
    make('span', { class: 'is-count' },
      make('span', { class: 'is-cell-label' }, 'Problems '), String(totals.count)),
  ];
}

const statusPill = (status) => make('span', { class: `is-status is-${status}` }, STATUS_LABELS[status]);

// A reset button for the given score ids, disabled when none of them has a score yet.
function resetButton(ids, name, data) {
  const button = make('button', { type: 'button', class: 'secondary is-reset', 'data-ids': ids.join(' '),
    'data-name': name, 'aria-label': `Reset ${name}` }, 'Reset');
  button.disabled = ids.every((id) => !entry(data, id).count);
  return button;
}

function openLink(module) {
  return module.page
    ? make('a', { class: 'is-button is-open', href: module.page }, 'Open')
    : make('span', { class: 'is-soon' }, 'Coming soon');
}

function moduleRow(module, data) {
  const heading = make('div', { class: 'is-module-title' },
    make('span', { class: 'is-module-num', 'aria-hidden': 'true' }, String(module.number)),
    make('div', {},
      make('h2', {}, module.page ? make('a', { href: module.page }, module.title) : module.title,
        make('span', { class: 'visually-hidden' }, `, module ${module.number}`)),
      make('p', {}, module.description)));
  const row = make('li', { class: `is-module${module.page ? '' : ' is-unbuilt'}`, id: `module-${module.id}` });
  if (module.quiz) {
    // The Learn quiz: the last attempt's score, the number of attempts, and passed or not.
    const quiz = quizOf(data, module.id);
    row.append(make('div', { class: 'is-row' }, heading,
      make('span', { class: 'is-score' }, make('span', { class: 'is-cell-label' }, 'Last quiz '),
        quiz.last === null ? '—' : `${quiz.last}%`),
      make('span', { class: 'is-count' }, make('span', { class: 'is-cell-label' }, 'Attempts '), String(quiz.attempts)),
      statusPill(quizStatus(quiz)),
      make('span', { class: 'is-actions' }, openLink(module), resetButton([module.id], module.title, data))));
    return row;
  }
  if (!module.levels) {
    const totals = entry(data, module.id);
    row.append(make('div', { class: 'is-row' }, heading, ...scoreCells(totals), statusPill(statusOf(totals)),
      make('span', { class: 'is-actions' }, openLink(module), resetButton([module.id], module.title, data))));
    return row;
  }
  // A module with levels: a score and status for each level, and a reset for the whole module.
  row.append(make('div', { class: 'is-row' }, heading,
    make('span', { class: 'is-actions' }, openLink(module), resetButton(scoreIds(module), module.title, data))));
  const levels = make('ul', { class: 'is-levels', 'aria-label': `${module.title} levels` });
  const enabled = loadSettings().wordLevels;
  for (const level of module.levels) {
    // Each level opens on its own; a level turned off in Configurations says so.
    const open = !module.page ? null : enabled.includes(level.id)
      ? make('a', { class: 'is-button is-open', href: `${module.page}?level=${level.id}`,
        'aria-label': `Open ${module.title}, ${level.title}` }, 'Open')
      : make('span', { class: 'is-soon' }, 'Turned off');
    const id = `${module.id}:${level.id}`;
    const totals = entry(data, id);
    levels.append(make('li', { class: 'is-row is-level' },
      make('span', { class: 'is-level-name' }, level.title), ...scoreCells(totals), statusPill(statusOf(totals)),
      make('span', { class: 'is-actions' }, ...(open ? [open] : []), resetButton([id], `${module.title}, ${level.title}`, data))));
  }
  row.append(levels);
  return row;
}

function render() {
  const data = loadProgress();
  $('modules').replaceChildren(...MODULES.map((module) => moduleRow(module, data)));
}

$('modules').addEventListener('click', (event) => {
  const button = event.target.closest('.is-reset');
  if (!button) return;
  if (!window.confirm(`Reset the score for ${button.dataset.name}? This can't be undone.`)) return;
  updateProgress((data) => resetIds(data, button.dataset.ids.split(' ')));
  render();
});

$('reset-all').addEventListener('click', () => {
  if (MODULES.flatMap(scoreIds).every((id) => !entry(loadProgress(), id).count)) return;
  if (!window.confirm('Reset the scores for every module? This can\'t be undone.')) return;
  updateProgress((data) => resetIds(data, MODULES.flatMap(scoreIds)));
  render();
});

// Coming back with the browser's Back button can show a cached page: redraw with the latest scores.
window.addEventListener('pageshow', (event) => { if (event.persisted) render(); });
render();
