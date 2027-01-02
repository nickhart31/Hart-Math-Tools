// "Make your own", in the Reports tab: the student picks problems, what to count, how to sort it and how it looks, and can
// keep the result on a dashboard. No DOM, unit tested. reports-tab.js puts it on the page and sends the clicks here.
import { OPERATIONS, percent, scoreOf } from './score.js';
import { KINDS, TYPES, dayText, daysIn, isClean, isLost, itemsIn, kindOf, labelOf, plural, skillOf, wayOf, weeksOf } from './facts.js';
import { bars, card, columns, grid, legend, lines } from './charts.js';
import { esc } from './report.js';

// ---- What there is to pick ----

const sum = (items, f) => items.reduce((n, q) => n + f(q), 0);
const share = (list, test) => (list.length ? Math.round((100 * list.filter(test).length) / list.length) : null);
/** What to count. of({ problems, items, type }) is a number, or null with nothing to go by. Percents have unit '%'. */
export const MEASURES = [
  { id: 'solved', label: 'Equations solved', of: (g) => g.problems.length },
  { id: 'clean', label: 'Right the first time', unit: '%', of: (g) => (g.byItem ? share(g.items, (q) => !isLost(q)) : share(g.problems, isClean)) },
  { id: 'algebra', label: 'Algebra score', unit: '%', of: (g) => percent(scoreOf(g.items).algebra) },
  { id: 'number', label: 'Number score', unit: '%', of: (g) => percent(scoreOf(g.items).number) },
  { id: 'all', label: 'Overall score', unit: '%', of: (g) => percent(scoreOf(g.items).all) },
  { id: 'mistakes', label: 'Mistakes', of: (g) => sum(g.items, (q) => q.misses.filter((m) => !g.type || m.type === g.type).length) },
  { id: 'hints', label: 'Hints used', of: (g) => sum(g.items, (q) => q.hints) },
  { id: 'tries', label: 'Steps and calculations', of: (g) => g.items.length },
];
const byProblem = (list, of) => (problems) => list.map(({ id, label }) => ({ label, problems: problems.filter((p) => of(p) === id) }));
const byTime = (of) => (problems) => of(problems).map(({ label, problems: inside }) => ({ label, problems: inside }));
// Groups of steps and calculations. Each has the problems they are from.
const byItem = (name, only = () => true) => (problems) => {
  const out = new Map();
  for (const q of itemsIn(problems).filter(only)) for (const label of [name(q)].flat()) {
    if (!out.has(label)) out.set(label, { label, items: [], byItem: true });
    if (!out.get(label).items.includes(q)) out.get(label).items.push(q);
  }
  return [...out.values()].map((g) => ({ ...g, problems: [...new Set(g.items.map((q) => q.from))] })).sort((a, b) => b.items.length - a.items.length || a.label.localeCompare(b.label));
};
const SIGNS = [{ id: false, label: 'Positive only' }, { id: true, label: 'Has a negative' }];
/** How to sort it. time groups are in order, so they can be a line. */
export const GROUPS = [
  { id: 'kind', label: 'Kind of equation', groups: byProblem(KINDS, kindOf) },
  { id: 'way', label: 'How it is solved', groups: (problems) => [...new Set(problems.map(wayOf))].sort().map((label) => ({ label, problems: problems.filter((p) => wayOf(p) === label) })) },
  { id: 'type', label: 'Type of number', groups: byProblem(TYPES, (p) => p.numbers) },
  { id: 'sign', label: 'Positive or negative', groups: byProblem(SIGNS, (p) => p.neg) },
  { id: 'week', label: 'Week', time: true, groups: byTime(weeksOf) },
  { id: 'day', label: 'Day', time: true, groups: byTime(daysIn) },
  { id: 'op', label: 'Operation in the arithmetic', groups: byItem((q) => (q.op === 'simplify' ? 'Simplify' : labelOf(OPERATIONS, q.op)), (q) => q.side === 'number') },
  { id: 'skill', label: 'Skill', groups: byItem((q) => skillOf(q, q.from).name) },
  { id: 'mistake', label: 'Type of mistake', groups: (problems) => byItem((q) => q.misses.map((m) => m.type), (q) => q.misses.length)(problems).map((g) => ({ ...g, type: g.label })) },
  { id: 'problem', label: 'Each problem', groups: (problems) => problems.map((p) => ({ label: p.problem, problems: [p] })) },
];
export const LOOKS = [{ id: 'table', label: 'Table' }, { id: 'bars', label: 'Bar graph' }, { id: 'columns', label: 'Column graph' }, { id: 'line', label: 'Line graph' }];
/** What to compare side by side. */
export const SPLITS = [{ id: 'none', label: 'Nothing' }, { id: 'kind', label: 'Kinds of equations' }, { id: 'type', label: 'Types of numbers' }, { id: 'sign', label: 'Positive and negative' }];
const START = { measures: ['solved', 'clean'], group: 'kind', look: 'bars', split: 'none' };
const COLORS = ['rx-c1', 'rx-c2', 'rx-c3'];

const has = (list, id) => list.some((q) => q.id === id);
/** Something saved, or picked, with anything that isn't a choice put back to the start. */
export function checkPlan(plan) {
  const measures = MEASURES.map((m) => m.id).filter((id) => Array.isArray(plan?.measures) && plan.measures.includes(id));
  return {
    measures: measures.length ? measures : START.measures,
    group: has(GROUPS, plan?.group) ? plan.group : START.group,
    look: has(LOOKS, plan?.look) ? plan.look : START.look,
    split: has(SPLITS, plan?.split) ? plan.split : START.split,
  };
}
/** The name of a report: "Algebra score by week, for each type of number". */
export function nameOf(plan) {
  const names = plan.measures.map((id, i) => { const t = labelOf(MEASURES, id); return i ? t[0].toLowerCase() + t.slice(1) : t; });
  const text = names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')}, and ${names.at(-1)}`;
  const split = { kind: ', for each kind of equation', type: ', for each type of number', sign: ', positive and negative' }[plan.split] ?? '';
  return `${text} by ${labelOf(GROUPS, plan.group).replace(/^Each /, '').toLowerCase()}${split}`;
}

// ---- Working it out ----

const fill = (g) => ({ ...g, items: g.items ?? itemsIn(g.problems) });
/**
 * The numbers of a report: { rows: [{ label, cells }], series }. cells[s][m] is measure m for series s, and there is one
 * series unless the report compares something.
 */
export function work(plan, problems) {
  const group = GROUPS.find((g) => g.id === plan.group);
  const parts = plan.split === 'none' ? [{ label: '', inside: problems }] : GROUPS.find((g) => g.id === plan.split).groups(problems).filter((g) => g.problems.length).map((g) => ({ label: g.label, inside: g.problems }));
  const made = parts.map(({ inside }) => new Map(group.groups(inside).map((g, i) => [group.id === 'problem' ? inside[i].id : g.label, fill(g)])));
  const labels = group.id === 'problem' ? problems.map((p) => [p.id, `${p.problem} (${dayText(p.at)})`]) : group.groups(problems).filter((g) => group.time || g.problems.length).map((g) => [g.label, g.label]);
  const measures = plan.measures.map((id) => MEASURES.find((m) => m.id === id));
  const none = { problems: [], items: [] };
  return {
    measures, time: Boolean(group.time), series: parts.map((p) => p.label),
    rows: labels.map(([key, label]) => ({ label, cells: made.map((m) => measures.map((q) => q.of(m.get(key) ?? none))) })),
  };
}
/** The table of a report, as { heads, rows } of text and numbers. */
export function tableOf(plan, problems) {
  const { measures, series, rows } = work(plan, problems);
  const text = (v, m) => (v === null ? null : m.unit ? `${v}%` : v);
  return {
    heads: [labelOf(GROUPS, plan.group), ...series.flatMap((s) => measures.map((m) => (s ? `${s}: ${m.label[0].toLowerCase()}${m.label.slice(1)}` : m.label)))],
    rows: rows.map(({ label, cells }) => [label, ...cells.flatMap((c) => c.map((v, i) => text(v, measures[i])))]),
  };
}
/** The same table for a spreadsheet, Tableau or Power BI. */
export function csvOf({ heads, rows }) {
  const cell = (v) => { const t = String(v ?? '').replace(/^(?=[=+@-])/, "'"); return /[",\n]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t; };
  return [heads, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
}
const LONGEST = 40;
/** One graph for each thing that is counted, so every graph has one scale. */
function graphs(plan, problems, width) {
  const { measures, series, rows, time } = work(plan, problems);
  const inner = Math.max(240, width - 40);
  const cls = (s) => (series.length > 1 ? COLORS[s] : '');
  const key = series.length > 1 && plan.look !== 'columns' ? legend(series.map((label, s) => ({ label, cls: cls(s), line: plan.look === 'line' }))) : '';
  return key + measures.map((m, i) => {
    const show = (v) => (v === null ? 'None' : `${v}${m.unit ?? ''}`);
    const list = rows.flatMap((r) => r.cells.map((c, s) => ({ label: r.label, s, value: c[i] }))).filter((q) => series.length === 1 || q.value || plan.look === 'columns');
    const named = (q) => [q.label, series[q.s]].filter(Boolean).join(', ');
    let drawn;
    if (plan.look === 'line') drawn = lines(rows.map((r) => r.label), series.map((name, s) => ({ name, cls: cls(s), values: rows.map((r) => r.cells[s][i]) })), inner, { unit: m.unit ?? '', label: nameOf(plan) });
    else if (plan.look === 'columns') {
      // A graph for each thing that is compared, so the names under the columns have room.
      drawn = series.map((name, s) => (name ? `<p class="rx-sub rx-each">${esc(name)}</p>` : '') + columns(list.filter((q) => q.s === s).map((q) => ({ label: q.label, value: q.value, cls: cls(s), text: show(q.value), tip: named(q) })), inner, { unit: m.unit ?? '', label: `${m.label}${name ? `, ${name}` : ''}`, height: name ? 170 : 220, high: Math.max(1, ...list.map((q) => q.value ?? 0)) })).join('');
    }
    else {
      const sorted = time || plan.group === 'problem' || series.length > 1 ? list : [...list].sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
      drawn = bars(sorted.slice(0, LONGEST).map((q) => ({ label: q.label, value: q.value, text: q.value === null ? '\u2013' : show(q.value), cls: cls(q.s), tip: named(q) })), m.unit ? 100 : undefined)
        + (sorted.length > LONGEST ? `<p class="rx-sub">These are the first ${LONGEST} of ${sorted.length}. The table has them all.</p>` : '');
    }
    return `<h4 class="rx-what">${esc(m.label)}</h4>${drawn}`;
  }).join('');
}
function result(plan, problems, width) {
  if (!problems.length) return '<p>No problems are picked.</p>';
  const table = tableOf(plan, problems);
  if (!table.rows.length) return '<p>There is nothing to show for this. Try another way to sort it.</p>';
  return plan.look === 'table' ? grid(table.heads, table.rows, nameOf(plan)) : graphs(plan, problems, width);
}

// ---- The dashboard ----

export const KEY = 'sw2-dashboard';
export function loadBoards(storage = globalThis.localStorage) {
  try { const list = JSON.parse(storage.getItem(KEY)); return Array.isArray(list) ? list.slice(0, 12).map(checkPlan) : []; } catch { return []; }
}
function keep(list, storage) {
  try { storage.setItem(KEY, JSON.stringify(list)); } catch { /* private mode: it stays until the page is closed */ }
}

// ---- On the page ----

const ready = (own) => {
  own.plan ??= checkPlan({});
  own.off ??= new Set();
  own.boards ??= loadBoards();
  return own;
};
const select = (name, title, list, now) => `<label><span>${title}</span><select data-own="${name}">${list.map((o) => `<option value="${o.id}"${o.id === now ? ' selected' : ''}>${o.label}</option>`).join('')}</select></label>`;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function html(ctx) {
  const own = ready(ctx.own);
  const { plan, off, boards } = own;
  const problems = ctx.problems.filter((p) => !off.has(p.id));
  const kept = boards.some((b) => same(b, plan));
  const list = [...ctx.problems].reverse();
  const half = ctx.width > 700 ? Math.floor((ctx.width - 14) / 2) : ctx.width;
  const csv = `data:text/csv;charset=utf-8,${encodeURIComponent(`\ufeff${csvOf(tableOf(plan, problems))}`)}`;
  return `<div class="rx-cards"><section class="rx-card rx-wide"><h3>1. Pick what to see</h3>
    <div class="rx-make"><fieldset><legend>Show</legend><div class="rx-checks">${MEASURES.map((m) => `<label><input type="checkbox" data-own="measure:${m.id}"${plan.measures.includes(m.id) ? ' checked' : ''}> ${m.label}</label>`).join('')}</div></fieldset>
    <div class="rx-picks">${select('group', 'Sort it by', GROUPS, plan.group)}${select('split', 'Compare', SPLITS, plan.split)}</div>
    <fieldset><legend>As a</legend><div class="rx-btns">${LOOKS.map((l) => `<button type="button" data-own="look:${l.id}" aria-pressed="${plan.look === l.id}">${l.label}</button>`).join('')}</div></fieldset></div>
    <details class="rx-more"><summary>Pick the problems: ${problems.length === ctx.problems.length ? `all ${problems.length}` : `${problems.length} of ${ctx.problems.length}`}</summary>
      <div class="rx-btns"><button type="button" data-own="every">Pick all</button><button type="button" data-own="nothing">Clear all</button></div>
      <div class="rx-raw" data-keep tabindex="0" role="group" aria-label="Problems">${list.map((p) => `<label><input type="checkbox" data-own="problem:${esc(p.id)}"${off.has(p.id) ? '' : ' checked'}><b>${esc(p.problem)}</b><span>${esc(wayOf(p))}, ${labelOf(TYPES, p.numbers).toLowerCase()}</span><span>${isClean(p) ? 'No mistakes' : p.items.some((q) => q.misses.length) ? plural(sum(p.items, (q) => q.misses.length), 'mistake') : 'Used a hint'}</span><span>${dayText(p.at)}</span></label>`).join('')}</div></details></section>${
    card(`2. ${nameOf(plan)}`, `From ${plural(problems.length, 'problem')}.`, `${result(plan, problems, ctx.width)}<div class="rx-btns rx-after"><button type="button" class="rx-go" data-own="keep"${kept ? ' disabled' : ''}>${kept ? 'On my dashboard' : 'Add to my dashboard'}</button><a class="rx-link" download="showing-work.csv" href="${csv}">Download the numbers (CSV)</a></div>`, 'rx-wide')}</div>
    <h3 class="rx-mine">My dashboard</h3>${boards.length ? `<div class="rx-cards">${boards.map((b, i) => card(nameOf(b), '', `${result(b, problems, half)}<div class="rx-btns rx-after"><button type="button" data-own="edit:${i}">Change</button><button type="button" data-own="drop:${i}">Remove</button></div>`)).join('')}</div>` : '<p class="rx-sub">Add a report to keep it here. Your choices are saved in this browser, and the numbers update as you solve more.</p>'}`;
}
/** Answers a click or a choice, and says whether there is anything to draw again. */
export function click({ own: what, value, checked }, own, storage = globalThis.localStorage, ids = []) {
  ready(own);
  const { plan } = own;
  const [name, ...rest] = (what ?? '').split(':');
  const id = rest.join(':');
  if (name === 'measure') {
    const next = checked ? [...plan.measures, id] : plan.measures.filter((m) => m !== id);
    own.plan = next.length ? checkPlan({ ...plan, measures: next }) : plan; // the last one stays
  } else if (name === 'group' || name === 'split') own.plan = checkPlan({ ...plan, [name]: value });
  else if (name === 'look') own.plan = { ...plan, look: id };
  else if (name === 'problem') { if (checked) own.off.delete(id); else own.off.add(id); } else if (name === 'every') own.off.clear();
  else if (name === 'nothing') for (const q of own.ids ?? ids) own.off.add(q);
  else if (name === 'keep') { own.boards = [...own.boards, plan].slice(-12); keep(own.boards, storage); } else if (name === 'edit') own.plan = own.boards[Number(id)] ?? plan;
  else if (name === 'drop') { own.boards = own.boards.filter((_, i) => i !== Number(id)); keep(own.boards, storage); } else return undefined;
  return true;
}
export const MAKER = {
  id: 'make', name: 'Make your own', about: 'Pick exactly what you want to see, and keep it on a dashboard.',
  html: (ctx) => { ready(ctx.own).ids = ctx.problems.map((p) => p.id); return html(ctx); }, click: (data, own) => click(data, own),
};
