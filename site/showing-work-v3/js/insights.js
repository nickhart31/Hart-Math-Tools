// Five reports for the Reports tab, each built to answer one question. No DOM, unit tested.
// They all read the same saved problems as the full report (facts.js), and reports-tab.js puts them on the page.
import { OPERATIONS, percent, scoreOf } from './score.js';
import { KINDS, TYPES, dayText, daysIn, isClean, isLost, itemsIn, kindOf, labelOf, plural, skillsOf, totalsOf, wayOf, weeksOf } from './facts.js';
import { bars, card, columns, grid, heat, legend, lines, numbers, shadeKey, tiles } from './charts.js';
import { esc, mathHtml, scoresOf } from './report.js';

const pc = (n) => (n === null ? '\u2013' : `${n}%`);
const SIDE = { algebra: 'rx-alg', number: 'rx-num-c' };
const KEY = [{ cls: 'rx-alg', label: 'Algebra' }, { cls: 'rx-num-c', label: 'Number operations' }];
/** A skill needs this many tries before a report calls it strong or weak. */
export const ENOUGH = 4;
const inner = (ctx, part = 1) => Math.max(240, Math.floor((ctx.width > 700 && part < 1 ? (ctx.width - 14) * part : ctx.width) - 40));
/** Weeks, or days when it has all been in the last two weeks. */
export const spansOf = (problems) => { const weeks = weeksOf(problems); return weeks.length > 2 ? { word: 'week', list: weeks } : { word: 'day', list: daysIn(problems) }; };
const spanTip = (word, s) => (word === 'week' ? `Week of ${s.label}` : s.label);
const signedText = (n) => (n > 0 ? `+${n}` : n < 0 ? `\u2212${-n}` : 'No change');
const said = (q) => q.misses.map((m, i) => `${i ? '' : q.side === 'number' ? 'first wrote ' : 'first tried '}${mathHtml(m.did)}`).join(', then ');
/** One calculation or step, with what went wrong, that opens to the whole problem. */
function itemRow(ctx, q) {
  const what = q.side === 'number' ? `${mathHtml(q.ask)} = ${mathHtml(q.did)}` : esc(q.did);
  const how = [said(q), q.hints && 'used a hint'].filter(Boolean).join(', ') || 'correct the first time';
  return ctx.problemRow(q.from, `${what}: ${how} \u00b7 ${dayText(q.from.at)}`, q.id);
}
const newest = (items) => [...items].sort((a, b) => Date.parse(b.from.at) - Date.parse(a.from.at));
const MOST = 12;
function examples(ctx, title, items) {
  const list = newest(items);
  return card(title, `${plural(list.length, 'time')}. Pick one to see the whole problem.`, list.slice(0, MOST).map((q) => itemRow(ctx, q)).join('') + (list.length > MOST ? `<p class="rx-sub">These are the newest ${MOST}. The full report has them all.</p>` : ''), 'rx-wide');
}

// ---- 1. At a glance ----

/** The skills that came up often enough, as { strong, weak }, three of each at most. A skill is never in both. */
export function strongAndWeak(problems) {
  const known = skillsOf(problems).filter((s) => s.tries >= ENOUGH);
  return { strong: [...known].reverse().filter((s) => s.score >= 85).slice(0, 3), weak: known.filter((s) => s.score < 85).slice(0, 3) };
}
function glance(ctx) {
  const { problems } = ctx;
  const all = totalsOf(problems);
  const { word, list } = spansOf(problems);
  const { strong, weak } = strongAndWeak(problems);
  const kinds = KINDS.map((k) => ({ ...k, inside: problems.filter((p) => kindOf(p) === k.id) })).filter((k) => k.inside.length);
  const skills = (title, sub, some, none) => card(title, sub, some.length ? bars(some.map((s) => ({ label: s.name, value: s.score, text: pc(s.score), cls: SIDE[s.side], tip: `${s.name}, ${plural(s.tries, 'try', 'tries')}` })), 100) : `<p>${none}</p>`);
  return tiles([
    { label: 'Equations solved', value: all.count, note: `${plural(daysIn(problems).filter((d) => d.problems.length).length, 'day')} of practice` },
    { label: 'Solved with no mistakes', value: pc(all.clean), note: `${problems.filter(isClean).length} of ${all.count}, with no hints` },
    { label: 'Algebra score', value: pc(all.algebra), note: 'Picking the right steps' },
    { label: 'Number score', value: pc(all.number), note: 'Doing the arithmetic' },
  ]) + `<div class="rx-cards">${card(`Equations solved each ${word}`, '', columns(list.map((s) => ({ label: s.label, value: s.problems.length, text: `${s.problems.length} solved`, tip: spanTip(word, s) })), inner(ctx, 0.5), { label: `Equations solved each ${word}` }) + numbers([word === 'week' ? 'Week of' : 'Day', 'Solved'], list.map((s) => [s.label, s.problems.length]), 'Equations solved'))}${
    card('Solved with no mistakes, by kind', 'The share of equations with no mistakes and no hints.', bars(kinds.map((k) => { const n = totalsOf(k.inside).clean; return { label: `${k.label} (${k.inside.length})`, value: n, text: pc(n), tip: `${k.label}: ${k.inside.filter(isClean).length} of ${k.inside.length}` }; }), 100))}${
    skills('Going well', 'The highest scores.', strong, `Skills show up here with a score of 85% or more on at least ${ENOUGH} tries.`)}${
    skills('Work on these next', 'The lowest scores.', weak, 'Nothing stands out. Try a harder kind of equation.')}</div>`;
}

// ---- 2. Mistakes ----

/** Every kind of mistake, most often first: { type, side, count, items }. */
export function mistakesOf(problems) {
  const out = new Map();
  for (const q of itemsIn(problems)) for (const m of q.misses) {
    const key = `${q.side}:${m.type}`;
    const now = out.get(key) ?? { key, type: m.type, side: q.side, count: 0, items: [] };
    now.count += 1;
    if (!now.items.includes(q)) now.items.push(q);
    out.set(key, now);
  }
  return [...out.values()].sort((a, b) => b.count - a.count || a.type.localeCompare(b.type));
}
function mistakes(ctx) {
  const { problems } = ctx;
  const list = mistakesOf(problems);
  const total = list.reduce((n, m) => n + m.count, 0);
  if (!total) return card('No mistakes', '', '<p>Every step and calculation here was right the first time.</p>');
  const on = list.find((m) => m.key === ctx.picked) ?? list[0];
  const of = (side) => list.filter((m) => m.side === side).reduce((n, m) => n + m.count, 0);
  const { word, list: spans } = spansOf(problems);
  const each = spans.map((s) => (s.problems.length ? Number((totalsOf(s.problems).mistakes / s.problems.length).toFixed(1)) : null));
  return tiles([
    { label: 'Mistakes', value: total, note: `${(total / problems.length).toFixed(1)} for each equation` },
    { label: 'In algebra steps', value: of('algebra') },
    { label: 'In the arithmetic', value: of('number') },
  ]) + `<div class="rx-cards">${card('What went wrong', 'Most often first. Pick one to see each time it happened.', legend(KEY) + bars(list.map((m) => ({ label: m.type, value: m.count, cls: SIDE[m.side], pick: m.key, on: m === on, tip: `${m.type}, ${m.side === 'algebra' ? 'an algebra mistake' : 'a number mistake'}` }))))}${
    card(`Mistakes for each equation, by ${word}`, 'Lower is better.', lines(spans.map((s) => s.label), [{ name: 'Mistakes', cls: '', values: each }], inner(ctx, 0.5), { label: `Mistakes for each equation, by ${word}`, tips: spans.map((s) => spanTip(word, s)) }) + numbers([word === 'week' ? 'Week of' : 'Day', 'Equations', 'Mistakes for each'], spans.map((s, i) => [s.label, s.problems.length, each[i]]), 'Mistakes for each equation'))}${
    examples(ctx, on.type, on.items)}</div>`;
}

// ---- 3. Skills map ----

const ROWS = [...OPERATIONS, { id: 'simplify', label: 'Simplify' }];
function skillsMap(ctx) {
  const items = itemsIn(ctx.problems);
  const cellOf = (key, name, list) => (list.length ? { score: percent(scoreOf(list).all), tries: list.length, name, pick: key, on: ctx.picked === key, list } : null);
  const calc = (r, c) => cellOf(`n.${r.id}.${c.id}`, `${r.label}, ${c.label.toLowerCase()}`, items.filter((q) => q.side === 'number' && q.op === r.id && q.type === c.id));
  const ways = [...new Map([...ctx.problems].sort((a, b) => KINDS.findIndex((k) => k.id === kindOf(a)) - KINDS.findIndex((k) => k.id === kindOf(b)) || wayOf(a).localeCompare(wayOf(b))).map((p) => [`${kindOf(p)}.${wayOf(p)}`, { id: `${kindOf(p)}.${wayOf(p)}`, label: `${labelOf(KINDS, kindOf(p))}: ${wayOf(p)}` }])).values()];
  const solve = (r, c) => cellOf(`a.${r.id}.${c.id}`, `${r.label}, ${c.label.toLowerCase()}`, items.filter((q) => q.side === 'algebra' && `${kindOf(q.from)}.${wayOf(q.from)}` === r.id && q.from.numbers === c.id));
  const cells = [...ROWS.flatMap((r) => TYPES.map((c) => calc(r, c))), ...ways.flatMap((r) => TYPES.map((c) => solve(r, c)))].filter(Boolean);
  const on = cells.find((q) => q.on);
  const types = TYPES.filter((c) => [...ROWS.map((r) => calc(r, c)), ...ways.map((r) => solve(r, c))].some(Boolean));
  return shadeKey() + `<div class="rx-cards">${card('Algebra steps', 'The score for picking steps, by kind of equation.', heat(ways, types, solve, { corner: 'Equation', caption: 'Algebra score by kind of equation and type of number' }))}${
    card('Number operations', 'The score for arithmetic, by the numbers in each calculation.', heat(ROWS.filter((r) => types.some((c) => calc(r, c))), types, calc, { corner: 'Operation', caption: 'Number score by operation and type of number' }))}${
    on ? examples(ctx, on.name, [...on.list].filter(isLost).concat(on.list.every(isLost) ? [] : on.list.filter((q) => !isLost(q)))) : card('See the work', '', '<p>Pick a square to see the problems in it.</p>', 'rx-wide')}</div>`;
}

// ---- 4. Progress ----

/** Each skill in the first half of the problems and in the second half, with the biggest change first. */
export function changesOf(problems) {
  const half = Math.floor(problems.length / 2);
  const [then, now] = [problems.slice(0, half), problems.slice(half)].map((list) => new Map(skillsOf(list).map((s) => [s.id, s])));
  return [...now.values()].filter((s) => s.tries >= ENOUGH && then.get(s.id)?.tries >= ENOUGH).map((s) => ({ ...s, then: then.get(s.id).score, now: s.score, change: s.score - then.get(s.id).score })).sort((a, b) => b.change - a.change);
}
function progress(ctx) {
  const { problems } = ctx;
  const { word, list } = spansOf(problems);
  if (problems.length < 4) return card('Not enough yet', '', '<p>Solve at least 4 equations to see how your scores change.</p>');
  const scores = list.map((s) => totalsOf(s.problems));
  const half = Math.floor(problems.length / 2);
  const [then, now] = [totalsOf(problems.slice(0, half)), totalsOf(problems.slice(half))];
  const change = (key) => ({ value: pc(now[key]), note: then[key] === null || now[key] === null ? '' : `${signedText(now[key] - then[key])}${now[key] === then[key] ? '' : ' points'}, from ${pc(then[key])}` });
  const changes = changesOf(problems);
  return `<p class="rx-sub">This compares your first ${plural(half, 'equation')} with the ${problems.length - half} after that.</p>` + tiles([
    { label: 'Algebra score now', ...change('algebra') },
    { label: 'Number score now', ...change('number') },
    { label: 'Solved with no mistakes now', ...change('clean') },
  ]) + `<div class="rx-cards">${card(`Scores by ${word}`, `Percent of points. Point at a ${word} to see both scores.`, legend(KEY.map((k) => ({ ...k, line: true }))) + lines(list.map((s) => s.label), [
    { name: 'Algebra', cls: 'rx-alg', values: scores.map((s) => s.algebra) }, { name: 'Numbers', cls: 'rx-num-c', values: scores.map((s) => s.number) },
  ], inner(ctx), { unit: '%', label: `Algebra and number scores by ${word}`, tips: list.map((s) => `${spanTip(word, s)}, ${plural(s.problems.length, 'equation')}`) })
    + numbers([word === 'week' ? 'Week of' : 'Day', 'Equations', 'Algebra', 'Numbers'], list.map((s, i) => [s.label, s.problems.length, pc(scores[i].algebra), pc(scores[i].number)]), 'Scores over time'), 'rx-wide')}${
    card('How each skill changed', changes.length ? 'The most improved is first.' : '', changes.length ? grid(['Skill', 'First half', 'Second half', 'Change'], changes.map((s) => [s.name, pc(s.then), pc(s.now), s.change ? signedText(s.change) : '0']), 'How each skill changed') : `<p>A skill shows up here after ${ENOUGH} tries in each half.</p>`, 'rx-wide')}</div>`;
}

// ---- 5. Summary to share ----

const listText = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')}${list.length > 2 ? ',' : ''} and ${list.at(-1)}`);
const each = (list) => list.join('; ');
const small = (text) => text[0].toLowerCase() + text.slice(1);
/** The summary in sentences. */
export function sentences(name, problems) {
  const all = totalsOf(problems);
  const { strong, weak } = strongAndWeak(problems);
  const kinds = KINDS.map((k) => [problems.filter((p) => kindOf(p) === k.id).length, k.label.toLowerCase()]).filter(([n]) => n);
  const [first, last] = [problems[0].at, problems.at(-1).at].map(dayText);
  // A plain calculation mistake doesn't say what to work on, so it is left out.
  const top = mistakesOf(problems).find((m) => m.type !== 'Calculation mistake');
  return [
    `${name} solved ${plural(all.count, 'equation')} ${first === last ? `on ${first}` : `from ${first} to ${last}`}: ${listText(kinds.map(([n, k]) => `${n} ${k}`))}.`,
    `${pc(all.clean)} were solved with no mistakes and no hints.${all.algebra === null ? '' : ` The algebra score is ${pc(all.algebra)}, which is picking the right steps.`}${all.number === null ? '' : ` The number score is ${pc(all.number)}, which is doing the arithmetic.`}`,
    strong.length ? `Going well: ${each(strong.map((s) => s.name))}.` : '',
    weak.length ? `To work on next: ${each(weak.map((s) => s.name))}.` : '',
    top && top.count > 1 ? `The mistake to watch for is \u201c${small(top.type)}\u201d, ${top.count} times.` : '',
  ].filter(Boolean);
}
function summary(ctx) {
  const { problems, name } = ctx;
  const { algebra, number } = scoresOf({ problems, calcs: problems.flatMap((p) => p.items.filter((q) => q.side === 'number')) });
  const { weak } = strongAndWeak(problems);
  const shown = weak.map((s) => newest(s.items.filter((q) => q.misses.length))[0]).filter(Boolean);
  return card(`Summary for ${name}`, 'One page for a parent, a teacher or a folder.', `<div class="rx-words">${sentences(name, problems).map((t) => `<p>${esc(t)}</p>`).join('')}</div>${
    bars([['Algebra', algebra, 'rx-alg'], ['Number operations', number, 'rx-num-c']].filter(([, s]) => s.of).map(([label, s, cls]) => ({ label, value: percent(s), text: pc(percent(s)), cls, tip: label })), 100)}`)
    + (weak.length ? `<div class="rx-cards">${card('A plan for next time', '', `<ol class="rx-plan">${weak.map((s) => `<li><b>${esc(s.name)}</b>: ${s.score}% on ${plural(s.tries, 'try', 'tries')} so far. Do 5 more, and aim for 4 right the first time.</li>`).join('')}</ol>`, 'rx-wide')}${
      shown.length ? card('One example of each', 'Pick one to see the whole problem.', shown.map((q) => itemRow(ctx, q)).join(''), 'rx-wide') : ''}</div>` : '');
}

export const INSIGHTS = [
  { id: 'glance', name: 'At a glance', about: 'How much you practiced, how it went, and what to work on next.', html: glance },
  { id: 'mistakes', name: 'Mistakes', about: 'What went wrong, how often, and every time it happened.', html: mistakes },
  { id: 'skills', name: 'Skills map', about: 'Every skill as a square with its score. The low ones are what to practice.', html: skillsMap },
  { id: 'progress', name: 'Progress', about: 'Whether your scores are going up.', html: progress },
  { id: 'summary', name: 'Summary to share', about: 'A short write-up in words, to print or send.', html: summary },
];
