import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allIn, daysIn, itemsIn, kindOf, modesOf, pickProblems, skillsOf, totalsOf, weeksOf } from '../site/showing-work-v3/js/facts.js';
import { bars, columns, grid, heat, lines, shade } from '../site/showing-work-v3/js/charts.js';
import { makeSample } from '../site/showing-work-v3/js/sample.js';
import { checkProblems } from '../site/showing-work-v3/js/store.js';
import { pickWork, scoresOf } from '../site/showing-work-v3/js/report.js';
import { percent } from '../site/showing-work-v3/js/score.js';

const NOW = new Date(2027, 0, 2, 15);
const sample = makeSample(NOW);

test('the sample is the same every time, and has the shape of saved work', () => {
  assert.deepEqual(makeSample(NOW), sample);
  assert.equal(sample.length, 72);
  for (const p of checkProblems(sample)) assert.ok(p.items.length && p.items.every((q) => (q.misses.length || q.hints ? q.points === 0 : q.points > 0)), p.problem);
  const pc = (list) => totalsOf(list).all;
  assert.ok(pc(sample.slice(36)) > pc(sample.slice(0, 36)));
});

test('the new reports have the same scores as the full report', () => {
  const inside = pickProblems(sample, allIn(sample), NOW);
  const { algebra, number } = scoresOf(pickWork(sample));
  const all = totalsOf(inside);
  assert.deepEqual([all.count, all.algebra, all.number], [72, percent(algebra), percent(number)]);
  const tries = skillsOf(inside).reduce((n, s) => n + s.tries, 0);
  assert.equal(tries, itemsIn(inside).length);
});

test('picking dates, kinds, numbers and signs', () => {
  const pick = (more) => pickProblems(sample, { ...allIn(sample), ...more }, NOW);
  assert.ok(pick({ days: '7' }).every((p) => new Date(p.at) >= new Date(2026, 11, 27)));
  assert.ok(pick({ days: '7' }).length < pick({ days: '30' }).length);
  assert.ok(pick({ kind: 'two' }).every((p) => kindOf(p) === 'two'));
  assert.ok(pick({ type: 'fractions' }).every((p) => p.numbers === 'fractions'));
  assert.equal(pick({ sign: 'pos' }).length + pick({ sign: 'neg' }).length, 72);
  assert.deepEqual(modesOf([{ mode: 'end' }]), ['end']);
  assert.equal(allIn([{ mode: 'end' }]).mode, 'end');
  assert.equal(pick({ mode: 'end' }).length, 0);
});

test('weeks and days have every problem once, with the empty ones in between', () => {
  for (const of of [weeksOf, daysIn]) assert.equal(of(sample).reduce((n, s) => n + s.problems.length, 0), 72);
  assert.ok(weeksOf(sample).every((w) => w.at.getDay() === 0));
  assert.deepEqual(daysIn([{ at: '2026-12-01T12:00' }, { at: '2026-12-04T12:00' }]).map((d) => d.problems.length), [1, 0, 0, 1]);
  assert.deepEqual([weeksOf([]), daysIn([])], [[], []]);
});

test('charts escape what was saved, and stay inside the box', () => {
  const bad = '<img src=x onerror=1>"';
  for (const html of [bars([{ label: bad, value: 1, pick: bad }]), columns([{ label: bad, value: 2 }], 300), lines([bad], [{ name: bad, cls: '', values: [1] }], 300), grid([bad], [[bad]], bad), heat([{ id: 1, label: bad }], [{ id: 1, label: bad }], () => ({ score: 50, tries: 1, pick: bad, name: bad }))]) {
    assert.ok(!html.includes('<img') && !/="[^"]*<img/.test(html));
  }
  assert.ok(![columns([], 300), lines([], [], 300), columns([{ label: 'a', value: 0 }], 10)].join('').includes('NaN'));
  assert.deepEqual([null, 0, 40, 60, 75, 90, 100].map(shade), [0, 1, 2, 3, 4, 5, 5]);
});
