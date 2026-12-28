// The student's report as HTML. No DOM, unit tested. report-page.js puts it on the page and keeps track of what is open.
//
// It is made from the problems saved in the browser (store.js). Algebraic concepts has every equation, sorted by how it is
// solved, and Number operations has every calculation, sorted by its own numbers. Saved text is escaped here, since anyone
// could change what a browser has saved.
import { LEVELS } from '../../equation-steps-v4/js/make.js';
import { LONGER, OPERATIONS as WAYS } from './make.js';
import { OPERATIONS, SKILLS, percent, pointsText, scoreOf } from './score.js';

export const esc = (text) => String(text ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Math as HTML: fractions are stacked, and letters are in italics. */
export const mathHtml = (text) => esc(text).replace(/(?<![&#\w])(\d*[a-z]{0,2}|\d+)\/(\d+[a-z]?|[a-z])(?!\w)/gi, (all, top, bottom) => (top ? `<span class="rp-frac"><span>${top}</span><span>${bottom}</span></span>` : all)).replace(/(?<![&#\w])(\d*)([a-z])(?![\w;])/gi, '$1<i>$2</i>');

const TYPES = [{ id: 'integers', label: 'Integers' }, { id: 'fractions', label: 'Fractions' }, { id: 'decimals', label: 'Decimals' }];
const labelOf = (list, id) => list.find((q) => q.id === id)?.label ?? '';
const SIDES = { add: 'Add to both sides', subtract: 'Subtract from both sides', multiply: 'Multiply both sides', divide: 'Divide both sides' };
const longer = (p) => LONGER.filter((k) => p.kinds.includes(k.id));
const lower = (text, i) => (i ? text[0].toLowerCase() + text.slice(1) : text);
const mixName = (p) => longer(p).map((k, i) => lower(k.label, i)).join(' + ');

// ---- Picking what is shown ----

/** The filters of each section, as { name, title, list }. A list of choices with none picked leaves everything in. */
export const FILTERS = {
  algebra: [
    { name: 'type', title: 'Number type', list: TYPES },
    { name: 'op', title: 'Operation used to solve', list: OPERATIONS },
    { name: 'level', title: 'Equation level', list: LEVELS.map(({ id }) => ({ id, label: `Level ${id.toUpperCase()}` })) },
    { name: 'only', title: 'Show only', list: [{ id: 'missed', label: 'Problems with a mistake or hint' }] },
  ],
  number: [
    { name: 'type', title: 'Number type', list: TYPES },
    { name: 'only', title: 'Show only', list: [{ id: 'missed', label: 'Calculations that lost points' }] },
  ],
};
export const noFilters = () => ({ algebra: { type: [], op: [], level: [], only: [] }, number: { type: [], only: [] } });
const lost = (q) => q.misses.length > 0 || q.hints > 0;
const opsOf = (p) => (p.method ? p.method.split('-') : p.items.filter((q) => q.side === 'algebra').map((q) => q.op));
const allows = (picked, id) => !picked.length || picked.includes(id);
const showsProblem = (f) => (p) => allows(f.type, p.numbers) && allows(f.level, p.level) && (!f.op.length || opsOf(p).some((op) => f.op.includes(op))) && (!f.only.length || p.items.some(lost));
const showsCalc = (f) => (q) => allows(f.type, q.type) && (!f.only.length || q.points < 1);
/** sign is 'all', 'pos' or 'neg'. Equations and calculations each go by their own numbers. */
const signed = (list, sign) => (sign === 'all' ? list : list.filter((q) => q.neg === (sign === 'neg')));
/** What the whole report is about: { problems, calcs }. mode says when the work was checked, 'step' or 'end'. */
export function pickWork(saved, { sign = 'all', mode = 'step' } = {}) {
  const problems = saved.filter((p) => p.mode === mode);
  return { problems: signed(problems, sign), calcs: signed(problems.flatMap((p) => p.items.filter((q) => q.side === 'number').map((q, n) => ({ ...q, id: `${p.id}.${n}`, from: p }))), sign) };
}

// ---- The rows ----

const score = ({ points, of }) => `${pointsText(points)} of ${pointsText(of)}`;
/** One row of a table: list is what it counts, and total has its points and how many were right the first time. */
function row(state, cls, id, depth, name, list, { points, of, first }) {
  const end = of ? `<span>${first}</span><span>${score({ points, of })}</span><span class="rp-pc"><span class="rp-bar ${cls}"><u style="width:${percent({ points, of })}%"></u></span><b>${percent({ points, of })}%</b></span>` : '<span>\u2013</span><span>\u2013</span><span>None yet</span>';
  return `<button type="button" class="rp-row rp-l${depth}${list.length ? '' : ' rp-zero'}" data-open="${esc(id)}" aria-expanded="${state.open.has(id)}"><span class="rp-name">${esc(name)}</span><span>${list.length}</span>${end}</button>`;
}
const heads = (names) => `<div class="rp-row rp-heads">${names.map((n) => `<span>${n}</span>`).join('')}</div>`;
const algebraOf = (p) => p.items.filter((q) => q.side === 'algebra');
function algebraTotal(problems) {
  return { ...scoreOf(problems.flatMap(algebraOf)).algebra, first: problems.filter((p) => algebraOf(p).every((q) => !lost(q))).length };
}

const pts = (n) => (n === 1 ? '1 point' : n ? `${pointsText(n)} point` : '0 points');
const missText = (q, write = 'First tried') => q.misses.map((m) => `<p class="rp-no">${write} ${mathHtml(m.did)}: ${esc(m.type.toLowerCase())}.</p>`).join('');
const RATES = { early: 'It works, but in a different order there would be no fractions yet.', detour: 'It keeps the sides equal, but doesn\u2019t get closer to solving it.' };
const partly = (q) => (q.op !== 'simplify' || q.full ? '' : q.factor ? 'Equivalent, but not yet in simplest form.' : 'Not simplified yet.');
function settingsUsed(p) {
  const way = p.method ? labelOf([...WAYS.one.list, ...WAYS.two.list], p.method) : mixName(p);
  const kind = p.method ? (p.method.includes('-') ? 'Two step' : 'One step') : 'Multi step';
  return [kind, way, labelOf(TYPES, p.numbers), p.level && `Level ${p.level.toUpperCase()}`, p.literal && 'Several letters', { none: 'No solution', all: 'Infinitely many solutions' }[p.solution]].filter(Boolean);
}
/** The student's work on a problem: each step, with its algebra on the left and its numbers on the right. */
export function workHtml(p) {
  const steps = [...new Set(p.items.map((q) => q.step))].map((step) => p.items.filter((q) => q.step === step));
  return `<div class="rp-work"><p class="rp-used">Settings used: ${settingsUsed(p).map((t) => `<span>${esc(t)}</span>`).join('')}</p>${steps.map((items) => {
    const [a, n] = ['algebra', 'number'].map((side) => items.filter((q) => q.side === side));
    const did = a.map((q) => `${missText(q)}<p>${mathHtml(q.did)} <span class="rp-a">${pts(q.points)}</span></p>${RATES[q.rate] ? `<p class="rp-a">${RATES[q.rate]}</p>` : ''}${q.hints ? '<p class="rp-a">Used a hint.</p>' : ''}`).join('');
    const calcs = n.map((q) => `${missText(q, `${mathHtml(q.ask)}, first wrote`)}<p>${mathHtml(q.ask)} = ${mathHtml(q.did)} <span class="rp-n">${pts(q.points)}</span></p>${partly(q) || q.hints ? `<p class="rp-n">${[partly(q), q.hints && 'Used a hint.'].filter(Boolean).join(' ')}</p>` : ''}`).join('');
    return `<div class="rp-step"><div><p class="rp-line">${mathHtml(items[0].line)}</p>${did}</div><div>${calcs || '<p class="rp-soft2">No arithmetic to score</p>'}</div></div>`;
  }).join('')}<p class="rp-line">${mathHtml(p.answer)}</p></div>`;
}
const dayText = (at) => new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const many = (n, one, more = `${one}s`) => (n ? `${n} ${n > 1 ? more : one}` : '');
const upper = (text) => text && text[0].toUpperCase() + text.slice(1);
const nothing = (what) => `<div class="rp-list"><p class="rp-soft">No ${what} here yet.</p></div>`;
function problemList(state, problems) {
  if (!problems.length) return nothing('equations');
  return `<div class="rp-list">${[...problems].reverse().map((p) => {
    const id = `p:${p.id}`;
    const count = (side) => p.items.filter((q) => q.side === side).reduce((n, q) => n + q.misses.length, 0);
    const how = upper([many(count('algebra'), 'algebra mistake'), many(count('number'), 'number mistake'), p.items.some((q) => q.rate === 'early' || q.rate === 'detour') && 'less efficient step', p.items.some((q) => q.hints) && 'hint'].filter(Boolean).join(', '));
    return `<button type="button" class="rp-item" data-open="${esc(id)}" aria-expanded="${state.open.has(id)}"><b>${mathHtml(p.problem)}</b><span class="rp-soft">${dayText(p.at)}</span><span class="${how ? 'rp-no' : 'rp-ok'}">${how || 'All correct the first time'}</span></button>${state.open.has(id) ? workHtml(p) : ''}`;
  }).join('')}</div>`;
}

/** Every equation, by how it is solved. state is { open, filters }: open has the ids of the rows that are open. */
export function algebraTable(state, all) {
  const problems = all.filter(showsProblem(state.filters.algebra));
  const add = (id, depth, name, list, inside) => row(state, 'rp-alg', id, depth, name, list, algebraTotal(list)) + (state.open.has(id) ? inside(id, depth + 1, list) : '');
  const types = (id, depth, list) => TYPES.filter((t) => allows(state.filters.algebra.type, t.id)).map((t) => add(`${id}.${t.id}`, depth, t.label, list.filter((p) => p.numbers === t.id), (_, __, q) => problemList(state, q))).join('');
  const ways = (list, name = (w) => w.label) => (id, depth, inside) => list.map((w) => add(`${id}.${w.id}`, depth, name(w), inside.filter((p) => p.method === w.id), types)).join('');
  const mixed = (id, depth, list) => (!list.length ? nothing('equations') : [...new Set(list.map(mixName))].sort().map((name) => add(`${id}.${name}`, depth, name, list.filter((p) => mixName(p) === name), types)).join(''));
  const multi = (id, depth, list) => LONGER.map((k) => add(`${id}.${k.id}`, depth, k.label, list.filter((p) => p.kinds.length === 1 && p.kinds[0] === k.id), types)).join('')
    + add(`${id}.mix`, depth, 'A mix of these', list.filter((p) => p.kinds.length > 1), mixed);
  const of = (kind) => problems.filter((p) => (kind ? p.kinds[0] === kind : !p.kinds[0]?.endsWith('-step')));
  return heads(['Equations, by how they are solved', 'Solved', 'Correct the first time', 'Algebra points', 'Percent of points'])
    + add('a:one', 0, 'One step', of('one-step'), ways(WAYS.one.list, (w) => SIDES[w.id]))
    + add('a:two', 0, 'Two step', of('two-step'), ways(WAYS.two.list))
    + add('a:multi', 0, 'Multi step', of(''), multi);
}

// What a calculation earned, or one part of simplifying a fraction, which is half of its point.
const WHOLE = { worth: 1, earned: (q) => q.points };
const PARTS = [
  { id: 'factor', label: 'Finding a common factor', worth: 0.5, earned: (q) => (lost(q) || !q.factor ? 0 : 0.5) },
  { id: 'full', label: 'Reaching simplest form', worth: 0.5, earned: (q) => (lost(q) || !q.full ? 0 : 0.5) },
];
const numberTotal = (calcs, { worth, earned }) => ({ points: calcs.reduce((n, q) => n + earned(q), 0), of: calcs.length * worth, first: calcs.filter((q) => earned(q) === worth).length });
function calcList(state, calcs, part, at) {
  if (!calcs.length) return nothing('calculations');
  return `<div class="rp-list">${[...calcs].reverse().sort((a, b) => part.earned(a) - part.earned(b)).map((q) => {
    const id = `${at}:${q.id}`;
    const how = [...q.misses.map((m) => `First wrote ${mathHtml(m.did)}: ${esc(m.type.toLowerCase())}.`), partly(q), q.hints && 'Used a hint.'].filter(Boolean).join(' ');
    return `<button type="button" class="rp-item" data-open="${esc(id)}" aria-expanded="${state.open.has(id)}"><b>${mathHtml(q.ask)} = ${mathHtml(q.did)}</b><span class="rp-soft">${dayText(q.from.at)}</span><span class="${how ? 'rp-no' : 'rp-ok'}">${how || 'Correct the first time'}</span><span class="rp-soft">${pts(part.earned(q))}</span><span class="rp-soft rp-from">In ${mathHtml(q.from.problem)}</span></button>${state.open.has(id) ? workHtml(q.from) : ''}`;
  }).join('')}</div>`;
}
/** Every calculation, by its operation, its type of number and the skill. */
export function numberTable(state, all) {
  const calcs = all.filter(showsCalc(state.filters.number));
  const add = (id, depth, name, list, inside, part = WHOLE) => row(state, 'rp-num', id, depth, name, list, numberTotal(list, part)) + (state.open.has(id) ? inside(id, depth + 1, list) : '');
  const items = (part = WHOLE) => (id, _, list) => calcList(state, list, part, id);
  const types = (op) => (id, depth, list) => TYPES.filter((t) => allows(state.filters.number.type, t.id)).map((t) => add(`${id}.${t.id}`, depth, t.label, list.filter((q) => q.type === t.id),
    (at, deep, inside) => Object.entries(SKILLS[op][t.id]).map(([skill, label]) => add(`${at}.${skill}`, deep, label, inside.filter((q) => q.skill === skill), items())).join(''))).join('');
  return heads(['Calculations, by operation', 'Done', 'Correct the first time', 'Number points', 'Percent of points'])
    + OPERATIONS.map((op) => add(`n:${op.id}`, 0, op.label, calcs.filter((q) => q.op === op.id), types(op.id))).join('')
    + add('n:simplify', 0, 'Simplify fractions', calcs.filter((q) => q.op === 'simplify'),
      (id, depth, list) => `<p class="rp-soft rp-half">Each part is worth \u00bd point, so the same fractions are in both rows.</p>${PARTS.map((part) => add(`${id}.${part.id}`, depth, part.label, list, items(part), part)).join('')}`);
}

// ---- Around the tables ----

export function filterHtml(section, picked) {
  return FILTERS[section].map(({ name, title, list }) => `<div class="rp-filter" role="group" aria-label="${title}"><b>${title}</b>${list.map(({ id, label }) => `<button type="button" class="rp-chip" data-filter="${section}.${name}.${id}" aria-pressed="${picked[section][name].includes(id)}">${label}</button>`).join('')}</div>`).join('');
}
/** "All 12 equations", or "Showing 3 of 12 equations". */
export function countText(section, state, all) {
  const shown = all.filter((section === 'algebra' ? showsProblem : showsCalc)(state.filters[section])).length;
  const what = `${section === 'algebra' ? 'equation' : 'calculation'}${all.length === 1 ? '' : 's'}`;
  return Object.values(state.filters[section]).some((l) => l.length) ? `Showing ${shown} of ${all.length} ${what}` : `${all.length} ${what}`;
}
/** The scores of the whole report: { algebra, number }. */
export const scoresOf = ({ problems, calcs }) => ({ algebra: scoreOf(problems.flatMap(algebraOf)).algebra, number: scoreOf(calcs).number });

// ---- Equations solved each day ----

const startOf = (at) => { const d = new Date(at); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
/** Every day from the first problem to the last, as { day, count }. Days with nothing solved are in it with 0. */
export function daysOf(problems) {
  const times = problems.map((p) => startOf(p.at).getTime());
  if (!times.length) return [];
  const last = Math.max(...times);
  const out = [];
  for (let d = new Date(Math.min(...times)); d.getTime() <= last; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) out.push({ day: d, count: times.filter((t) => t === d.getTime()).length });
  return out;
}
/** The line graph, drawn for a box that is width wide. Each day has a [data-day] to point at. */
export function dayGraph(days, width) {
  const [height, left, right, top, bottom] = [210, 34, 18, 14, 30];
  const most = Math.max(1, ...days.map((d) => d.count));
  const step = [1, 2, 5, 10, 20, 50, 100, 200, 500].find((s) => most / s <= 5) ?? most;
  const high = Math.ceil(most / step) * step;
  const wide = width - left - right;
  const x = (i) => left + (days.length > 1 ? (i * wide) / (days.length - 1) : wide / 2);
  const y = (n) => top + (height - top - bottom) * (1 - n / high);
  const at = (d, i) => `${x(i).toFixed(1)},${y(d.count).toFixed(1)}`;
  const every = Math.max(1, Math.ceil(days.length / Math.max(2, Math.floor(wide / 64))));
  const gap = days.length > 1 ? wide / (days.length - 1) : wide;
  const lines = Array.from({ length: high / step + 1 }, (_, i) => i * step).map((n) => `<line class="rp-grid" x1="${left}" x2="${width - right}" y1="${y(n)}" y2="${y(n)}"/><text x="${left - 8}" y="${y(n) + 4}" text-anchor="end">${n}</text>`).join('');
  const names = days.map((d, i) => (i % every ? '' : `<text x="${x(i).toFixed(1)}" y="${height - 8}" text-anchor="middle">${dayText(d.day)}</text>`)).join('');
  const dots = days.length > 45 ? '' : days.map((d, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(d.count).toFixed(1)}" r="4"/>`).join('');
  const hits = days.map((d, i) => `<rect data-day="${i}" data-x="${x(i).toFixed(1)}" data-y="${y(d.count).toFixed(1)}" x="${(x(i) - gap / 2).toFixed(1)}" y="0" width="${gap.toFixed(1)}" height="${height}"/>`).join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">${lines}${names}<polyline points="${days.map(at).join(' ')}"/>${dots}${hits}</svg>`;
}
/** The same numbers as a table, for a screen reader. */
export const dayTable = (days) => `<table class="rp-sr"><caption>Equations solved each day</caption><thead><tr><th scope="col">Day</th><th scope="col">Solved</th></tr></thead><tbody>${days.map((d) => `<tr><th scope="row">${dayText(d.day)}</th><td>${d.count}</td></tr>`).join('')}</tbody></table>`;
export const dayLabel = ({ day, count }) => `${dayText(day)}: ${count} solved`;
/** "December 1 to 18, 2026". */
export function datesText(problems) {
  const days = daysOf(problems);
  if (!days.length) return '';
  const [a, b] = [days[0].day, days.at(-1).day];
  const write = (d, options) => d.toLocaleDateString('en-US', options);
  const all = { month: 'long', day: 'numeric', year: 'numeric' };
  if (+a === +b) return write(a, all);
  if (a.getFullYear() !== b.getFullYear()) return `${write(a, all)} to ${write(b, all)}`;
  return `${write(a, { month: 'long', day: 'numeric' })} to ${a.getMonth() === b.getMonth() ? `${b.getDate()}, ${b.getFullYear()}` : write(b, all)}`;
}
