import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, TYPES, kindOf, pickProblems, allIn } from '../site/showing-work-v3/js/facts.js';
import { INSIGHTS } from '../site/showing-work-v3/js/insights.js';
import { COUNT, NAME, addRufus, makeRufus, removeRufus, rufusCount } from '../site/showing-work-v3/js/rufus.js';
import { sumsIn } from '../site/showing-work-v3/js/sample.js';
import { KEY, problemsOf, saveProblem } from '../site/showing-work-v3/js/store.js';

const now = new Date(2027, 0, 2, 9);
const made = makeRufus(now);
function memory(start = {}, room = Infinity) {
  const m = new Map(Object.entries(start));
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { if (String(v).length > room) throw new Error('full'); m.set(k, String(v)); }, removeItem: (k) => m.delete(k), get length() { return m.size; }, key: (i) => [...m.keys()][i], all: () => Object.fromEntries(m) };
}

test('there are hundreds of problems, of every kind', () => {
  assert.equal(made.length, COUNT);
  assert.equal(new Set(made.map((p) => p.id)).size, COUNT);
  for (const { id } of KINDS) for (const t of TYPES) assert.ok(made.some((p) => kindOf(p) === id && p.numbers === t.id), `${id} ${t.id}`);
  for (const s of ['one', 'none', 'all']) assert.ok(made.some((p) => p.solution === s), s);
  for (const m of ['step', 'end']) assert.ok(made.some((p) => p.mode === m), m);
  assert.ok(made.some((p) => p.literal) && made.some((p) => p.neg) && made.some((p) => !p.neg));
  assert.ok(new Set(made.map((p) => p.method).filter(Boolean)).size === 8);
  const items = made.flatMap((p) => p.items);
  for (const op of ['add', 'subtract', 'multiply', 'divide', 'simplify']) assert.ok(items.filter((q) => q.side === 'number' && q.op === op).length > 20, op);
});
test('every problem has work on it, in order, and none is from later than now', () => {
  for (const [i, p] of made.entries()) {
    assert.ok(p.items.length, p.problem);
    assert.ok(Date.parse(p.at) < +now && (!i || p.at >= made[i - 1].at), p.at);
    assert.doesNotMatch(JSON.stringify(p), /NaN|undefined|null/);
  }
});
test('the reports can be drawn from it', () => {
  const saved = (() => { const s = memory(); addRufus(now, s); return problemsOf(NAME, s); })();
  for (const mode of ['step', 'end']) {
    const problems = pickProblems(saved, { ...allIn(saved), mode }, now);
    assert.ok(problems.length > 30);
    for (const { id, html } of INSIGHTS) assert.doesNotMatch(html({ problems, picked: '', width: 900, name: NAME, own: {}, problemRow: () => '' }), /NaN|undefined|null%|Infinity/, id);
  }
});
test('like terms are added two at a time', () => {
  const text = (side) => sumsIn(side).map(([a, how, b]) => `${a.p}/${a.q}${how}${b.p}/${b.q}`);
  assert.deepEqual(text('3x + 5 \u2212 x'), ['3/1-1/1']);
  assert.deepEqual(text('\u22122x + 4 + 6x + 1.5'), ['-2/1+6/1', '4/1+3/2']);
  assert.deepEqual(text('2(x + 1)'), []);
});
test('adding and removing Rufus leaves everyone else as they were', () => {
  const start = { [KEY]: JSON.stringify({ '@maple': { name: 'Maple', problems: [{ id: 'm1', at: now.toISOString(), items: [] }] } }), 'sw2-last-student': 'Maple', 'sw2-board x': '{}' };
  const s = memory(start);
  addRufus(now, s);
  addRufus(now, s); // twice doesn't double it
  assert.equal(rufusCount(s), COUNT);
  assert.equal(problemsOf(NAME, s).length, COUNT);
  assert.equal(problemsOf('Maple', s).length, 1);
  assert.equal(s.getItem('sw2-last-student'), NAME);
  removeRufus(s);
  assert.deepEqual(s.all(), start);
});
test('work that was really solved as Rufus is kept', () => {
  const s = memory();
  saveProblem('rufus', { id: 'real', at: now.toISOString(), items: [] }, s);
  addRufus(now, s);
  assert.equal(problemsOf(NAME, s).length, COUNT + 1);
  removeRufus(s);
  assert.deepEqual(problemsOf(NAME, s).map((p) => p.id), ['real']);
});
test('with no room, or saved work that can\u2019t be read, nothing changes', () => {
  for (const s of [memory({ [KEY]: '{}' }, 100), memory({ [KEY]: 'broken{' })]) {
    const before = s.all();
    assert.throws(() => addRufus(now, s));
    assert.deepEqual(s.all(), before);
  }
});
