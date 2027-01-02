import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENOUGH, INSIGHTS, changesOf, mistakesOf, sentences, strongAndWeak } from '../site/showing-work-v3/js/insights.js';
import { makeSample } from '../site/showing-work-v3/js/sample.js';

const sample = makeSample(new Date(2027, 0, 2, 15));
const ctx = (problems, picked = '') => ({ problems, picked, width: 900, name: '<b>Ana</b>', own: {}, problemRow: (p, note) => `<p>${p.id} ${note}</p>` });

test('each report can be drawn with a lot of work, a little, and after something is picked', () => {
  assert.equal(INSIGHTS.length, 5);
  for (const { id, html } of INSIGHTS) for (const list of [sample, sample.slice(0, 1), sample.slice(0, 5), [{ ...sample[0], items: [] }]]) {
    const out = html(ctx(list));
    assert.ok(out.length > 50 && !/NaN|undefined|null%|Infinity|<b>Ana/.test(out), `${id} ${list.length}`);
  }
});

test('mistakes are counted by kind, and picking one shows its examples', () => {
  const list = mistakesOf(sample);
  const all = sample.flatMap((p) => p.items).flatMap((q) => q.misses).length;
  assert.equal(list.reduce((n, m) => n + m.count, 0), all);
  assert.ok(list.every((m, i) => !i || list[i - 1].count >= m.count));
  const { html } = INSIGHTS.find((r) => r.id === 'mistakes');
  assert.match(html(ctx(sample, list[1].key)), new RegExp(`<h3>${list[1].type}</h3>`));
});

test('a skill is only called strong or weak after enough tries, and never both', () => {
  const { strong, weak } = strongAndWeak(sample);
  assert.ok(strong.length && weak.length && [...strong, ...weak].every((s) => s.tries >= ENOUGH));
  assert.ok(!strong.some((s) => weak.some((w) => w.id === s.id)));
  assert.ok(changesOf(sample).every((s) => s.change === s.now - s.then));
});

test('the summary says what was done', () => {
  const [first] = sentences('Ana', sample);
  assert.match(first, /^Ana solved 72 equations from \w+ \d+ to Jan 2: \d+ one step, \d+ two step, and \d+ multi step\.$/);
  assert.match(sentences('Ana', sample.slice(0, 1))[0], /^Ana solved 1 equation on /);
});
