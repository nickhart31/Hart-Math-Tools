// The report's page: it reads the student's saved work, and draws the report again when something is picked or opened.
import { cleanName, lastName, problemsOf } from './store.js';
import { percent, pointsText } from './score.js';
import { algebraTable, countText, datesText, dayGraph, dayLabel, dayTable, daysOf, filterHtml, noFilters, numberTable, pickWork, scoresOf } from './report.js';

const $ = (id) => document.getElementById(id);
// The link in the settings has the username after the #, which never leaves the browser.
function nameNow() {
  try { return cleanName(decodeURIComponent(location.hash.slice(1))) || lastName(); } catch { return lastName(); }
}
const state = { sign: 'all', mode: '', open: new Set(), filters: noFilters() };
let work = { problems: [], calcs: [] };

function showScore(side, { points, of }) {
  const text = of ? `${percent({ points, of })}%` : '\u2013';
  for (const el of document.querySelectorAll(`[data-score="${side}"]`)) el.textContent = text;
  $(`${side}-bar`).style.width = `${percent({ points, of }) ?? 0}%`;
  $(`${side}-points`).textContent = of ? `${pointsText(points)} of ${of} ${of === 1 ? 'point' : 'points'}` : 'Nothing to score';
}
function drawGraph() {
  const days = daysOf(work.problems);
  $('graph-part').hidden = !days.length;
  if (!days.length) return;
  $('graph').innerHTML = dayGraph(days, Math.max(260, Math.floor($('graph').clientWidth)));
  $('graph-table').innerHTML = dayTable(days);
  $('graph-tip').hidden = true;
}
function drawTables() {
  for (const [section, table, all] of [['algebra', algebraTable, work.problems], ['number', numberTable, work.calcs]]) {
    $(`${section}-filters`).innerHTML = filterHtml(section, state.filters);
    $(`${section}-count`).textContent = countText(section, state, all);
    $(`${section}-clear`).hidden = !Object.values(state.filters[section]).some((l) => l.length);
    $(`${section}-table`).innerHTML = table(state, all);
    document.querySelector(`[data-close="${section}"]`).hidden = !$(`${section}-table`).querySelector('[aria-expanded="true"]');
  }
}
function draw() {
  const name = nameNow();
  const saved = name ? problemsOf(name) : [];
  const modes = ['step', 'end'].filter((m) => saved.some((p) => p.mode === m));
  if (!modes.includes(state.mode)) state.mode = modes[0] ?? 'step';
  work = pickWork(saved, state);
  document.title = name ? `${name} \u00b7 Showing Work report` : 'Showing Work report';
  $('who').textContent = name;
  $('when').textContent = saved.length ? `${datesText(saved)} \u00b7 ${saved.length} ${saved.length === 1 ? 'equation' : 'equations'} solved` : '';
  $('who-part').hidden = !name;
  $('empty').hidden = saved.length > 0;
  $('report').hidden = !saved.length;
  // Work that was only checked at the end is scored by itself.
  $('modes').hidden = modes.length < 2;
  for (const b of document.querySelectorAll('[data-sign]')) b.setAttribute('aria-pressed', b.dataset.sign === state.sign);
  for (const b of document.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === state.mode);
  const { algebra, number } = scoresOf(work);
  showScore('algebra', algebra);
  showScore('number', number);
  drawGraph();
  drawTables();
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const { sign, mode, filter, open, clear, close, jump } = b.dataset;
  if (jump) { $(jump).scrollIntoView(); return; }
  if (sign || mode) { Object.assign(state, sign ? { sign } : { mode }); draw(); return; }
  if (filter) {
    const [section, name, id] = filter.split('.');
    const list = state.filters[section][name];
    state.filters[section][name] = list.includes(id) ? list.filter((q) => q !== id) : [...list, id];
  } else if (open) { if (!state.open.delete(open)) state.open.add(open); } else if (clear) state.filters[clear] = noFilters()[clear];
  else if (close) { for (const id of [...state.open]) if (close === 'number' ? id.startsWith('n:') : !id.startsWith('n:')) state.open.delete(id); } else return;
  drawTables();
  // The same button is drawn again, so the keyboard goes back to it.
  const again = [...document.querySelectorAll(filter ? '[data-filter]' : '[data-open]')].find((q) => (filter ? q.dataset.filter === filter : q.dataset.open === open));
  again?.focus({ preventScroll: true });
});
$('print').addEventListener('click', () => window.print());

// The number for the day that is pointed at, or tapped.
for (const type of ['pointermove', 'pointerdown']) {
  $('graph').addEventListener(type, (e) => {
    const { day, x, y } = e.target.dataset ?? {};
    if (day === undefined) return;
    const tip = $('graph-tip');
    tip.textContent = dayLabel(daysOf(work.problems)[day]);
    tip.hidden = false;
    const half = tip.offsetWidth / 2;
    tip.style.left = `${Math.min(Math.max(Number(x), half), $('graph').clientWidth - half)}px`;
    tip.style.top = `${Number(y)}px`;
  });
}
$('graph').addEventListener('pointerleave', () => { $('graph-tip').hidden = true; });

let wide = 0;
new ResizeObserver(() => { if ($('graph').clientWidth !== wide) { wide = $('graph').clientWidth; drawGraph(); } }).observe($('graph'));
// Problems finished in another tab show up here too.
window.addEventListener('storage', draw);
window.addEventListener('hashchange', draw);
draw();
