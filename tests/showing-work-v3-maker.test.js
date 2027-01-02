import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GROUPS, KEY, LOOKS, MAKER, MEASURES, SPLITS, checkPlan, click, csvOf, loadBoards, nameOf, tableOf, work } from '../site/showing-work-v3/js/maker.js';
import { totalsOf } from '../site/showing-work-v3/js/facts.js';
import { makeSample } from '../site/showing-work-v3/js/sample.js';

const sample = makeSample(new Date(2027, 0, 2, 15));
const store = (at = {}) => ({ at, getItem: (k) => at[k] ?? null, setItem: (k, v) => { at[k] = String(v); } });
const plan = (more) => checkPlan({ measures: ['solved'], ...more });

test('every mix of choices can be drawn', () => {
  const measures = MEASURES.map((m) => m.id);
  for (const group of GROUPS) for (const look of LOOKS) for (const split of SPLITS) for (const problems of [sample, sample.slice(0, 2), []]) {
    const own = { plan: plan({ measures, group: group.id, look: look.id, split: split.id }), off: new Set(), boards: [] };
    const out = MAKER.html({ problems, own, width: 900 });
    assert.ok(!/NaN|undefined|Infinity|null%/.test(out), `${group.id} ${look.id} ${split.id} ${problems.length}`);
  }
});

test('the numbers add up to the whole, however they are sorted', () => {
  const all = totalsOf(sample);
  for (const group of ['kind', 'way', 'type', 'sign', 'week', 'day', 'problem']) for (const split of SPLITS) {
    const { rows } = work(plan({ measures: ['solved', 'mistakes'], group, split: split.id }), sample);
    const sum = (i) => rows.reduce((n, r) => n + r.cells.reduce((k, c) => k + c[i], 0), 0);
    assert.deepEqual([sum(0), sum(1)], [72, all.mistakes], `${group} ${split.id}`);
  }
  const mistakes = tableOf(plan({ measures: ['mistakes'], group: 'mistake' }), sample).rows.reduce((n, r) => n + r[1], 0);
  assert.equal(mistakes, all.mistakes);
});

test('picking, keeping and removing', () => {
  const storage = store();
  const own = { boards: [] };
  const go = (data) => click(data, own, storage, sample.map((p) => p.id));
  go({ own: 'measure:algebra', checked: true });
  go({ own: 'group', value: 'week' });
  go({ own: 'look:line' });
  assert.deepEqual(own.plan, { measures: ['solved', 'clean', 'algebra'], group: 'week', look: 'line', split: 'none' });
  for (const m of ['solved', 'clean', 'algebra']) go({ own: `measure:${m}`, checked: false });
  assert.deepEqual(own.plan.measures, ['algebra']);
  assert.equal(nameOf(own.plan), 'Algebra score by week');
  go({ own: 'nothing' });
  go({ own: `problem:${sample[3].id}`, checked: true });
  assert.equal(own.off.size, 71);
  assert.match(MAKER.html({ problems: sample, own, width: 900 }), /1 of 72/);
  go({ own: 'keep' });
  assert.deepEqual(loadBoards(storage), [own.plan]);
  go({ own: 'drop:0' });
  assert.deepEqual(loadBoards(storage), []);
  assert.equal(go({ open: 'x' }), undefined);
});

test('a dashboard that was saved wrong is still read', () => {
  assert.deepEqual(loadBoards(store({ [KEY]: '{oops' })), []);
  assert.deepEqual(loadBoards(store({ [KEY]: '[null,{"measures":["x"],"group":"week"}]' })).map((p) => p.group), ['kind', 'week']);
});

test('the spreadsheet file is quoted', () => {
  assert.equal(csvOf({ heads: ['A, b', 'C'], rows: [['=1+1', null], ['say "hi"', 2]] }), '"A, b",C\r\n\'=1+1,\r\n"say ""hi""",2');
});
