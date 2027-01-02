// The Reports tab: it lays the reports over the board, so the problem underneath stays as it is. The full report
// (report.html) is one of them, shown unchanged. Each of the others is { id, name, about, html(ctx), click?(data, ctx) },
// where ctx has the problems that are in, and html gives the whole report as text.
import { MAKER } from './maker.js';
import { lastName, problemsOf } from './store.js';
import { FILTERS, allIn, modesOf, pickProblems, plural } from './facts.js';
import { makeSample } from './sample.js';
import { esc, workHtml } from './report.js';

import { INSIGHTS } from './insights.js';

// Each line adds reports to the list, and can be taken out by itself.
const LIST = [

  ...INSIGHTS,

  { id: 'full', name: 'Full report', about: 'Every equation and every calculation, all the way down to your work.' },

  MAKER,

];

const $ = (id) => document.getElementById(id);
const main = document.querySelector('.sw-app');
const view = $('reports');
const frame = $('rx-frame');
let sample = null;
const state = { on: false, id: LIST[0].id, filters: null, picked: '', open: '', own: {} };
const report = () => LIST.find((r) => r.id === state.id);
/** Nobody, while the student practices without saving. */
const nameNow = () => ($('report-open').hidden ? '' : lastName());

function fillFilters(saved) {
  const modes = modesOf(saved);
  state.filters ??= allIn(saved);
  if (modes.length && !modes.includes(state.filters.mode)) state.filters.mode = modes[0];
  $('rx-filters').innerHTML = FILTERS.filter((f) => f.name !== 'mode' || modes.length > 1).map(({ name, title, list }) => `<label><span>${title}</span><select data-filter="${name}">${list.map((o) => `<option value="${o.id}"${state.filters[name] === o.id ? ' selected' : ''}>${o.label}</option>`).join('')}</select></label>`).join('');
}
/** Everything a report needs to be drawn. own is the report's own choices, which are kept while the page is open. */
function context(saved) {
  const problems = pickProblems(saved, state.filters);
  const own = (state.own[state.id] ??= {});
  const width = Math.floor($('rx-body').clientWidth);
  return { saved, problems, own, picked: state.picked, width, name: sample ? 'Sample student' : nameNow(), sample: Boolean(sample), problemRow, draw };
}
/** A problem as a row that opens to the work on it. */
function problemRow(p, note = '', key = p.id) {
  const on = state.open === key;
  return `<div class="rx-one"><button type="button" class="rx-open" data-open="${esc(key)}" aria-expanded="${on}"><b>${esc(p.problem)}</b><span>${note}</span></button>${on ? `<div class="rp rx-work">${workHtml(p)}</div>` : ''}</div>`;
}
function draw() {
  if (!state.on) return;
  const name = nameNow();
  const full = state.id === 'full';
  const saved = sample ?? (name ? problemsOf(name) : []);
  $('rx-pick').value = state.id;
  $('rx-about').textContent = report().about;
  $('rx-sample').textContent = sample ? 'Back to my work' : 'See it with sample work';
  $('rx-sample-note').hidden = !sample;
  $('rx-sample').hidden = full && !sample;
  const empty = !saved.length;
  const noFull = full && Boolean(sample);
  $('rx-empty').hidden = !empty && !noFull;
  $('rx-empty').textContent = noFull ? 'The full report only shows your own work. Pick another report to see the sample.'
    : name ? `There are no finished problems for ${name} yet. Solve one, and it shows up here.`
      : 'Add a username to keep your work. Then each problem you finish shows up here.';
  for (const id of ['rx-filters', 'rx-count']) $(id).hidden = full || empty;
  frame.hidden = !full || empty || noFull;
  $('rx-body').hidden = full || empty;
  if (full) {
    const url = `report.html#${encodeURIComponent(name)}`;
    if (!frame.hidden && frame.getAttribute('src') !== url) frame.src = url;
    return;
  }
  if (empty) return;
  fillFilters(saved);
  const ctx = context(saved);
  $('rx-body').innerHTML = ctx.problems.length ? report().html(ctx)
    : '<p class="rx-none">No problems match what is picked above. <button type="button" data-all>Show everything</button></p>';
  $('rx-count').textContent = ctx.problems.length === saved.length ? `All ${plural(saved.length, 'problem')}` : `${ctx.problems.length} of ${plural(saved.length, 'problem')}`;

}

// ---- The tabs ----

// The board stays laid out underneath, and can't be reached, so nothing on it has to be drawn again.
const under = () => [...main.children].filter((el) => el !== view && el.id !== 'tray' && el.tagName !== 'DIALOG');
function show(on) {
  state.on = on;
  view.hidden = !on;
  main.classList.toggle('rx-on', on);
  for (const el of under()) el.inert = on;
  $('tab-practice').setAttribute('aria-pressed', !on);
  $('tab-reports').setAttribute('aria-pressed', on);
  if (on) { $('tray').hidden = false; place(); draw(); }
}
const place = () => view.style.setProperty('--rx-top', `${Math.ceil($('tray').getBoundingClientRect().bottom - main.getBoundingClientRect().top)}px`);
$('tab-practice').addEventListener('click', () => show(false));
$('tab-reports').addEventListener('click', () => show(true));
$('who').addEventListener('close', () => { Object.assign(state, { filters: null, picked: '', open: '' }); draw(); });

// ---- Picking ----

$('rx-pick').innerHTML = LIST.map((r) => `<option value="${r.id}">${r.name}</option>`).join('');
$('rx-pick').addEventListener('change', () => { Object.assign(state, { id: $('rx-pick').value, picked: '', open: '' }); view.scrollTop = 0; draw(); });
$('rx-filters').addEventListener('change', (e) => {
  const { filter } = e.target.dataset;
  Object.assign(state.filters, { [filter]: e.target.value });
  Object.assign(state, { picked: '', open: '' });
  draw();
  view.querySelector(`[data-filter="${filter}"]`)?.focus();
});
$('rx-sample').addEventListener('click', () => { sample = sample ? null : makeSample(); Object.assign(state, { filters: null, picked: '', open: '' }); draw(); });
$('rx-print').addEventListener('click', () => (frame.hidden ? window : frame.contentWindow).print());
const KEYS = ['pick', 'open', 'own'];
$('rx-body').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const { pick, open } = b.dataset;
  if ('all' in b.dataset) { state.filters = null; draw(); return; }
  if (pick !== undefined) Object.assign(state, { picked: state.picked === pick ? '' : pick, open: '' });
  else if (open !== undefined) state.open = state.open === open ? '' : open;
  else if (report().click?.(b.dataset, state.own[state.id]) === undefined) return;
  redraw(b);
});
$('rx-body').addEventListener('change', (e) => { if (report().click?.({ ...e.target.dataset, value: e.target.value, checked: e.target.checked }, state.own[state.id]) !== undefined) redraw(e.target); });
/** Draws the report again, and gives the keyboard back to the same button, and the same things stay closed or open. */
function redraw(from) {
  const key = KEYS.find((k) => from.dataset[k] !== undefined);
  const value = key && from.dataset[key];
  const opened = [...$('rx-body').querySelectorAll('details')].map((d) => d.open);
  const top = view.scrollTop;
  const lists = [...$('rx-body').querySelectorAll('[data-keep]')].map((el) => el.scrollTop);
  hideTip();
  draw();
  $('rx-body').querySelectorAll('details').forEach((d, i) => { d.open = Boolean(opened[i]); });
  $('rx-body').querySelectorAll('[data-keep]').forEach((el, i) => { el.scrollTop = lists[i] ?? 0; });
  view.scrollTop = top;
  const again = key && [...$('rx-body').querySelectorAll(`[data-${key}]`)].find((q) => q.dataset[key] === value);
  again?.focus({ preventScroll: true });
}

// ---- What a mark says when it is pointed at ----

const tip = $('rx-tip');
function hideTip() { tip.hidden = true; }
function showTip(el, x, y) {
  tip.querySelector('b').textContent = el.dataset.tip;
  tip.querySelector('span').textContent = el.dataset.tipOf;
  tip.hidden = false;
  const box = tip.getBoundingClientRect();
  tip.style.left = `${Math.min(Math.max(8, x - box.width / 2), window.innerWidth - box.width - 8)}px`;
  tip.style.top = `${y - box.height - 14 < 8 ? y + 20 : y - box.height - 14}px`;
}
for (const type of ['pointermove', 'pointerdown']) {
  $('rx-body').addEventListener(type, (e) => {
    const el = e.target.closest('[data-tip]');
    if (el) showTip(el, e.clientX, e.clientY); else hideTip();
  });
}
$('rx-body').addEventListener('pointerleave', hideTip);
$('rx-body').addEventListener('focusin', (e) => {
  const el = e.target.closest('[data-tip]');
  if (!el || !e.target.matches(':focus-visible')) return;
  const box = el.getBoundingClientRect();
  showTip(el, box.left + box.width / 2, box.top);
});
$('rx-body').addEventListener('focusout', hideTip);
view.addEventListener('scroll', hideTip, { passive: true });

// ---- Keeping up ----

// The full report is as tall as what is in it, so only this page scrolls. Its own heading and link back aren't needed here.
frame.addEventListener('load', () => {
  const page = frame.contentDocument;
  page.querySelector('.rp-back')?.remove();
  page.documentElement.style.overflow = 'hidden';
  const fit = () => { frame.style.height = `${page.body.scrollHeight}px`; };
  new ResizeObserver(fit).observe(page.body);
  fit();
});
new ResizeObserver(place).observe($('tray'));
let wide = 0;
new ResizeObserver(() => { const now = $('rx-body').clientWidth; if (now && now !== wide) { wide = now; draw(); } }).observe($('rx-body'));
window.addEventListener('storage', draw);
if (location.hash.startsWith('#reports')) {
  const id = location.hash.split('=')[1];
  if (LIST.some((r) => r.id === id)) state.id = id;
  show(true);
}
