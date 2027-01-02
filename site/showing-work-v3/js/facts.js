// The saved work as plain facts for the Reports tab: which problems are in, and what each one and each skill earned.
// No DOM, unit tested. The full report (report.js) reads the same saved problems, so the scores agree.
import { LONGER, OPERATIONS as WAYS } from './make.js';
import { OPERATIONS, SKILLS, percent, scoreOf } from './score.js';

export const KINDS = [{ id: 'one', label: 'One step' }, { id: 'two', label: 'Two step' }, { id: 'multi', label: 'Multi step' }];
export const TYPES = [{ id: 'integers', label: 'Integers' }, { id: 'fractions', label: 'Fractions' }, { id: 'decimals', label: 'Decimals' }];
export const labelOf = (list, id) => list.find((q) => q.id === id)?.label ?? '';

export const kindOf = (p) => ({ 'one-step': 'one', 'two-step': 'two' })[p.kinds[0]] ?? 'multi';
/** How a problem is solved: "Subtract, then divide", or "Distributing + combine like terms". */
export function wayOf(p) {
  if (p.method) return labelOf([...WAYS.one.list, ...WAYS.two.list], p.method);
  return LONGER.filter((k) => p.kinds.includes(k.id)).map((k, i) => (i ? k.label[0].toLowerCase() + k.label.slice(1) : k.label)).join(' + ') || 'Other';
}
/** The skill an item is about, and the group it is in. Algebra goes by the kind of equation, and numbers by the calculation. */
export function skillOf(q, p) {
  if (q.side === 'algebra') return { id: `a.${kindOf(p)}.${wayOf(p)}`, name: `${labelOf(KINDS, kindOf(p))}: ${wayOf(p)}`, side: 'algebra' };
  if (q.op === 'simplify') return { id: 'n.simplify', name: 'Simplifying fractions', side: 'number' };
  const type = labelOf(TYPES, q.type).toLowerCase();
  const skill = SKILLS[q.op]?.[q.type]?.[q.skill] ?? '';
  return { id: `n.${q.op}.${q.type}.${q.skill}`, name: `${labelOf(OPERATIONS, q.op)} ${type}${skill ? `: ${skill[0].toLowerCase()}${skill.slice(1)}` : ''}`, side: 'number' };
}
export const isLost = (q) => q.misses.length > 0 || q.hints > 0;

// ---- Which problems are in ----

const startOf = (at) => { const d = new Date(at); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
export const FILTERS = [
  { name: 'days', title: 'Dates', list: [{ id: 'all', label: 'All dates' }, { id: '7', label: 'Last 7 days' }, { id: '30', label: 'Last 30 days' }] },
  { name: 'kind', title: 'Equations', list: [{ id: 'all', label: 'All kinds' }, ...KINDS] },
  { name: 'type', title: 'Numbers', list: [{ id: 'all', label: 'All numbers' }, ...TYPES] },
  { name: 'sign', title: 'Signs', list: [{ id: 'all', label: 'Any signs' }, { id: 'pos', label: 'Positive only' }, { id: 'neg', label: 'Has a negative' }] },
  { name: 'mode', title: 'Work checked', list: [{ id: 'step', label: 'After each step' }, { id: 'end', label: 'At the end' }] },
];
/** Work checked after each step and work checked at the end are scored by themselves, as in the full report. */
export const modesOf = (saved) => ['step', 'end'].filter((m) => saved.some((p) => p.mode === m));
export const allIn = (saved) => ({ days: 'all', kind: 'all', type: 'all', sign: 'all', mode: modesOf(saved)[0] ?? 'step' });
/** The saved problems that are in, oldest first. */
export function pickProblems(saved, { days, kind, type, sign, mode }, now = new Date()) {
  const today = startOf(now);
  const from = days === 'all' ? null : new Date(today.getFullYear(), today.getMonth(), today.getDate() - Number(days) + 1);
  return saved.filter((p) => p.mode === mode && (!from || new Date(p.at) >= from) && (kind === 'all' || kindOf(p) === kind)
    && (type === 'all' || p.numbers === type) && (sign === 'all' || p.neg === (sign === 'neg'))).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
}

// ---- Adding up ----

export const itemsIn = (problems) => problems.flatMap((p) => p.items.map((q, n) => ({ ...q, id: `${p.id}.${n}`, from: p })));
/** A problem with no mistakes and no hints. */
export const isClean = (p) => !p.items.some(isLost);
const share = (list, test) => (list.length ? Math.round((100 * list.filter(test).length) / list.length) : null);
/** { count, clean, algebra, number, all, mistakes, hints }: the scores are percents, or null with nothing to score. */
export function totalsOf(problems) {
  const items = problems.flatMap((p) => p.items);
  const { algebra, number, all } = scoreOf(items);
  const sum = (f) => items.reduce((n, q) => n + f(q), 0);
  return { count: problems.length, clean: share(problems, isClean), algebra: percent(algebra), number: percent(number), all: percent(all), mistakes: sum((q) => q.misses.length), hints: sum((q) => q.hints) };
}
/** Every skill that came up: { id, name, side, items, tries, score }, with the lowest score first. */
export function skillsOf(problems) {
  const out = new Map();
  for (const q of itemsIn(problems)) {
    const skill = skillOf(q, q.from);
    if (!out.has(skill.id)) out.set(skill.id, { ...skill, items: [] });
    out.get(skill.id).items.push(q);
  }
  return [...out.values()].map((s) => ({ ...s, tries: s.items.length, score: percent(scoreOf(s.items).all) })).sort((a, b) => a.score - b.score || b.tries - a.tries);
}
/** Problems in groups by week: { at, label, problems }. Weeks start on Sunday, and weeks with nothing are in it. */
export function weeksOf(problems) {
  if (!problems.length) return [];
  const sunday = (at) => { const d = startOf(at); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay()); };
  const last = sunday(problems.at(-1).at);
  const out = [];
  for (let d = sunday(problems[0].at); d <= last; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7)) {
    out.push({ at: d, label: dayText(d), problems: problems.filter((p) => +sunday(p.at) === +d) });
  }
  return out;
}
/** The same for days. */
export function daysIn(problems) {
  if (!problems.length) return [];
  const last = startOf(problems.at(-1).at);
  const out = [];
  for (let d = startOf(problems[0].at); d <= last; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    out.push({ at: d, label: dayText(d), problems: problems.filter((p) => +startOf(p.at) === +d) });
  }
  return out;
}
export const dayText = (at) => new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
export const plural = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
