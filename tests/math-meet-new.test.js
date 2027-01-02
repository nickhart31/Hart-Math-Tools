// The new problems in Math Meet Practice. Every answer is worked out again here from the numbers in the problem, a
// different way from the maker where there is one: by trying numbers, counting, or going step by step.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkAnswer, answerText, parseExpression } from '../site/math-meet/js/lib/answers.js';
import { textParts } from '../site/math-meet/js/lib/math-text.js';
import { MEETS, POINTS, topicQuestions } from '../site/math-meet/js/lib/library.js';
import {
  NEW_TOPICS, makers, written, cook, makeProblem, nextCode, cleanNew, markSeen, newTopics, writtenProblems, examples,
} from '../site/math-meet/js/generate/index.js';
import { q, S, root, poly, factor, expand, randomFrom } from '../site/math-meet/js/generate/kit.js';
import { RECIPES, realOfType } from '../site/math-meet/js/recipes/index.js';
import { draw, readRule } from '../site/math-meet/js/recipes/numbers.js';
import { allItems, changesOf, cleanDrafts, draftText, ruleProblem, setDraft, withDraft } from '../site/math-meet/js/lib/drafts.js';
import { newQuestions, flaggedQuestions, pickReviews, reviewGroups, reviewText, setReview } from '../site/math-meet/js/lib/review.js';
import { ints, sum, near, divisors, prime, gcdOf, only, frac, zero, det, solve, two, compare, inequality } from './math-meet-new-kit.js';
import { CHECKS_2, ANSWERS_2 } from './math-meet-new-2.js';
import { CHECKS_3, ANSWERS_3 } from './math-meet-new-3.js';
import { CHECKS_4, ANSWERS_4 } from './math-meet-new-4.js';
import { CHECKS_5, ANSWERS_5 } from './math-meet-new-5.js';

const module = { exports: {} };
new Function('module', 'exports', readFileSync(
  new URL('../site/calculus-flash-cards/vendor/katex/katex.min.js', import.meta.url), 'utf8'))(module, module.exports);
const katex = module.exports.default || module.exports;

/** Checks for each maker, in order: the answer as a student would type it, or inequality(x => is it true?). */
const CHECKS = {
  ...CHECKS_2,
  ...CHECKS_3,
  ...CHECKS_4,
  ...CHECKS_5,
  'star-operations/3': [
    ({ kind, a, b, c, x, y, z }) => {
      const f = [(m, n) => a * m - b * n + c, (m, n) => a * m ** 2 - b * n, (m, n) => m ** 2 - a * m * n + n ** 2, (m, n) => m * n + a * m - b * n][kind];
      return `${f(f(x, y), z)}`;
    },
    ({ a, b, c, d, p, s, t, u }) => `${c * (a * t ** 2 - b * u) - d * (a * p ** 2 - b * s)}`,
    ({ b, one, two: other, op }) => { const [m, n] = [parseInt(one, b), parseInt(other, b)]; return (op === '+' ? m + n : m - n).toString(b); },
    ({ price, tax, off }) => `${Math.round((price * 100 * (100 - off + tax)) / 100) / 100}`,
    ({ a, b, end }) => `${only(ints(-60, 60), (z) => a * (a * z + b * z) + b * z === end)}`,
  ],
  'star-operations/4': [
    ({ a, b, p, s, end }) => `${only(ints(-50, 50), (x) => a * (a * x - b * p) - b * s === end)}`,
    ({ a, b, s, t, n, k }) => frac(1 / ((a / b) ** -n + t / s) + 2 ** -k),
    ({ n }) => frac(n[0] + n[1] / (n[2] + n[3] / (n[4] + n[5]))),
    ({ p, s, t }) => { // pick C, then find the D that isn't C
      const f = (u, v) => p * u * u + s * v + t;
      const C = 20;
      // f(C, D) - f(D, C) is a quadratic in D with C as one zero; the zeros add to -b/a.
      const g = (D) => f(C, D) - f(D, C);
      const [a, b] = [(g(1) + g(-1) - 2 * g(0)) / 2, (g(1) - g(-1)) / 2];
      const D = -b / a - C;
      assert.ok(near(f(C, D), f(D, C)) && !near(C, D));
      return frac(C + D);
    },
    ({ m, buy, n, sell, profit }) => `${only(ints(1, 400), (x) => near((x / n) * sell - (x / m) * buy, profit))}`,
    ({ k, p, s, t, u }) => { const [f, g] = [(a, b) => a * b - k, (x, y) => x ** 2 - y ** 2]; return `${g(f(p, g(s, t)), u)}`; },
  ],
  'star-operations/5': [
    ({ a, b, c, price }) => `${only(ints(1, 1000), (p) => near(p * (1 - a / 100) * (1 - b / 100) * (1 + c / 100), price))}`,
    ({ a, b, c, d }) => { const f = (x, y) => Math.abs(x - y) / (x + y); return frac(f(a, f(b, f(c, d)))); },
    ({ list }) => frac(list.slice(1).reduce((now, n) => (now + n) / 2, list[0])),
    ({ up, off, profit }) => `${only(ints(1, 2000), (c) => near(c * (1 + up / 100) * (1 - off / 100) - c, profit))}`,
    ({ total }) => { const all = new Set(ints(1, 60).flatMap((a) => ints(1, 60).filter((b) => a * a + a * b + b * b === total).map((b) => a * b))); assert.equal(all.size, 1); return `${[...all][0]}`; },
    ({ p, m, low }) => { const f = (x) => p - m * x; return `${ints(-500, 500).filter((x) => f(f(x)) < 0 && f(f(x)) >= -low).length}`; },
  ],
  'inequalities/3': [
    ({ a, b, c, ask }) => {
      if (ask === 3) return inequality((x) => compare(Math.abs(a * x + b), '<', c));
      const found = ints(-60, 60).filter((x) => Math.abs(a * x + b) < c);
      return `${[found[0] * found.at(-1), found[0] + found.at(-1), found.length][ask]}`;
    },
    ({ a, b, c, d }) => [zero((x) => a * x + b - c * x - d), zero((x) => a * x + b + c * x + d)].map((x) => frac(x)).join(' and '),
    ({ a, b, c, d, sign }) => inequality((x) => compare(a * x + b, sign, c * x + d)),
    ({ b, c, sign }) => inequality((x) => compare(x * x + b * x + c, sign, 0)),
    ({ a, b, sign }) => inequality((x) => compare(Math.abs(a - x), sign, Math.abs(b - x))),
  ],
  'inequalities/4': [
    ({ k, h, m, side }) => inequality((x) => !near(x, h) && compare(k / (x - h), side, m)),
    ({ a, b, c, d, sign }) => inequality((x) => compare(Math.abs(a * x - b), sign, c * x + d)),
    ({ a, b, low, high }) => inequality((x) => compare(low, '<', Math.abs(a * x + b)) && compare(Math.abs(a * x + b), '<', high)),
    ({ a, b, p, sign }) => inequality((x) => !near(x, p) && compare((a * x + b) / (x - p), sign, 0)),
    ({ a, b, c }) => `${ints(-200, 200).filter((x) => Math.abs(x + a) > Math.abs(c * x + b)).length}`,
    ({ b, c, sign }) => inequality((x) => compare(x ** 3 - c * x, sign, b * x ** 2)),
    ({ b, c }) => { const found = ints(-90, 90).filter((x) => Math.abs(x * x - c) === b * x); assert.equal(found.length, 2); return found.join(' or '); },
  ],
  'inequalities/5': [
    ({ k, p, s }) => inequality((x) => !near(x, p) && !near(x, s) && compare(k / (x - p), '≥', x / (x - s))),
    ({ b, m, c, sign }) => inequality((x) => compare(Math.abs(x * x + b * x + m), sign, c)),
    ({ a, b, c, sign }) => inequality((x) => compare(Math.abs(x - a) + Math.abs(x - b), sign, c)),
    ({ b2, c2, a, b, c }) => inequality((x) => compare(x * x + b2 * x + c2, '≤', 0) && compare(Math.abs(a * x + b), '≥', c)),
    ({ a, b, sign }) => inequality((x) => compare((x + a) * (x * x - b) + a * b, sign, 0)),
  ],
  'matrices/3': [
    ({ a, b, c, d, e, f }) => `(${solve([[a, b], [c, d]], [e, f]).join(', ')})`,
    ({ a, b, c, d, e, f, value }) => `${only(ints(-50, 50), (x) => det([[a, b * x + c], [d, e * x + f]]) === value)}`,
    ({ A, B }) => A.map((row) => [0, 1].map((j) => row[0] * B[0][j] + row[1] * B[1][j] + row[2] * B[2][j]).join(', ')).join('; '),
    ({ a, b, c, d, one, two: other, e, f }) => { const [s, l] = solve([[a, b], [c, d]], [one, other]); return `${e * s + f * l}`; },
    ({ k, A, rows }) => `${k * det(two(A)) - det(rows)}`,
    ({ a, b, m, n }) => `(${solve([[a, -1], [1, b]], [m, n]).join(', ')})`,
  ],
  'matrices/4': [
    ({ a, b, c, d, e, f, h }) => { const [x, y, z] = solve([[a, 1, 0], [0, b, 1], [c, 0, -d]], [e, f, h]); return frac(z - y - x); },
    ({ A, B }) => frac(1 / (det(two(A)) * det(two(B)))),
    ({ P }) => frac(Math.abs(sum(P.map(([x, y], i) => { const [u, v] = P[(i + 1) % 3]; return x * v - u * y; }))) / 2),
    ({ a, b, c, d, one, two: other, e, f }) => { const [x, y] = solve([[a, b], [c, d]], [one, other]); return (e * x + f * y).toFixed(2); },
    ({ one, two: other, three }) => { const [w, x] = [7, one - 7]; const y = other - x; return `${w + three - y}`; },
    ({ D, p, m, s, t, swap }) => { // tries it on a real matrix with this determinant
      const [a, b, c] = [[1, 2, 3], [0, 1, 4], [0, 0, D]];
      const mix = (u, k, v, n) => u.map((x, i) => k * x + n * v[i]);
      const rows = [mix(a, 1, c, p), mix(b, m, b, 0), mix(c, s, b, t)];
      return `${det(swap ? [rows[1], rows[0], rows[2]] : rows)}`;
    },
    ({ A, B }) => `${sum(A.flatMap((row) => [0, 1].map((j) => sum(row.map((n, k) => n * B[k][j])))))}`,
  ],
  'matrices/5': [
    ({ a, b, c, d, e, f, g, h, k, l }) => {
      const found = ints(-30, 30).filter((x) => det([[x, a, b], [c, d, x], [e, f, x]]) === det([[g * x, h], [k, l]]));
      assert.equal(found.length, 2);
      return found.join(' or ');
    },
    ({ A, B, C, k }) => { // finds X itself, a column at a time
      const M = C.map((n, i) => k * n - B[i]);
      const [x, z] = solve(two(A), [M[0], M[2]]);
      const [y, w] = solve(two(A), [M[1], M[3]]);
      return frac(x * w - y * z);
    },
    ({ xs, ys }) => `(${solve(xs.map((x) => [x * x, x, 1]), ys).join(', ')})`,
    ({ M, right }) => `(${solve(M, right).join(', ')})`,
    ({ rows }) => `${det(rows)}`,
  ],
  'number-theory/3': [
    ({ n, b }) => n.toString(b),
    ({ m, n, k }) => `${ints(1, 500).find((v) => v % m === 0 && v % n === k)}`,
    ({ list, ask }) => `${ask ? gcdOf(...list) : ints(1, 4000).find((v) => list.every((n) => v % n === 0))}`,
    ({ low, high }) => `${sum(ints(low + 1, high - 1).filter(prime))}`,
    ({ a, b, start, count }) => { const m = ints(0, 999).filter((n) => n % a === 0 && n % b === 0)[count - 1] + start; return `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`; },
    ({ N }) => `${divisors(N).length}`,
  ],
  'number-theory/4': [
    ({ total, known }) => `${total / known}`,
    ({ one, two: other, bits, b }) => `${(parseInt(one, b) + parseInt(other, b)) % parseInt(bits, 2)}`,
    ({ k, low, high }) => `${ints(low, high).filter((n) => n % k === 0).length}`,
    ({ gcf, low, ask }) => {
      const pairs = divisors(low).flatMap((x) => divisors(low).map((y) => [x, y])).filter(([x, y]) => x < y && gcdOf(x, y) === gcf && (x * y) / gcf === low);
      return `${Math.min(...pairs.map(([x, y]) => (ask ? y - x : x + y)))}`;
    },
    ({ N }) => `${sum(ints(2, 9).filter((d) => Number.isInteger(N / d)))}`,
  ],
  'number-theory/5': [
    ({ a, m, b, n, op }) => `${Number((op === '+' ? BigInt(a) ** BigInt(m) + BigInt(b) ** BigInt(n) : BigInt(a) ** BigInt(m) * BigInt(b) ** BigInt(n)) % 10n)}`,
    ({ list, short, count }) => `${sum(ints(1, 2000).filter((v) => list.every((n) => v % n === n - short)).slice(0, count))}`,
    ({ digits }) => { let [page, used] = [0, 0]; while (used < digits) { page += 1; used += String(page).length; } assert.equal(used, digits); return `${page}`; },
    ({ list }) => { let n = list[0] * list[1] * list[2]; let count = 0; for (let d = 1; d * d <= n; d += 1) if (n % d === 0) count += d * d === n ? 1 : 2; return `${count}`; },
    ({ one, two: other, bases: [b, c, end] }) => (parseInt(one, b) + parseInt(other, c)).toString(end),
    ({ N, top }) => `${sum(ints(2, top).map((d) => N - d * Math.floor(N / d)))}`,
  ],
  'similarity/3': [
    ({ sides, other, which }) => { const from = which === 'longest' ? Math.max(...sides) : Math.min(...sides); return frac((sum(sides) * other) / from - other); },
    ({ ab, bc, cd }) => frac(cd * (ab / (ab + bc))),
    ({ a, miles, b }) => frac(((b.n / b.d) * miles) / (a.n / a.d)),
    ({ ad, bd, ce }) => frac((ce * (ad + bd)) / bd),
    ({ k }) => { const b = only(ints(1, 30).filter((n) => near(n * k, Math.round(n * k))).slice(0, 1), () => true); return `${b ** 2 + Math.round(b * k) ** 2}`; },
  ],
  'similarity/4': [
    ({ tall, away, shadow, longer }) => { // the light's height, then where it hits the ground
      const light = tall + (tall * away) / shadow;
      const tip = (d) => (d * light) / (light - tall) - d; // the shadow from d feet away
      assert.ok(near(tip(away), shadow));
      return frac(longer / tip(1) - away);
    },
    ({ a, b, ask }) => { // on a graph: the right angle at (0, 0), M at (a, 0) and the other corner at (0, b)
      const t = (a * a) / (a * a + b * b); // how far from M the closest point to (0, 0) is, as a part of the hypotenuse
      const [x, y] = [a - a * t, b * t];
      return frac(ask ? Math.hypot(a - x, y) : Math.hypot(x, y));
    },
    ({ mass, s, t, up }) => frac(up ? (mass * t ** 3) / s ** 3 : (mass * s ** 3) / t ** 3),
    ({ ab, ac, area, ask }) => { const ratio = (ab / ac) ** 2; return frac(ask ? area * (1 - ratio) : area / ratio - area); },
    ({ AC, BC, AB }) => { // D on a graph: the point of AB that is the same distance from both sides
      const cosA = (AC ** 2 + AB ** 2 - BC ** 2) / (2 * AC * AB);
      const cosB = (BC ** 2 + AB ** 2 - AC ** 2) / (2 * BC * AB);
      const far = (d) => d * Math.sqrt(1 - cosA ** 2) - (AB - d) * Math.sqrt(1 - cosB ** 2);
      return frac(zero(far));
    },
    ({ area }) => { const r = Math.sqrt(area / 4); return `${frac((4 / 3) * r ** 3)}pi`; },
  ],
  'similarity/5': [
    ({ v1, v2, known, up }) => frac(up ? known * Math.cbrt(v2 / v1) ** 2 : known * Math.cbrt(v1 / v2) ** 2),
    ({ ab, ac, bc, bd, ce }) => { // the law of cosines, twice
      const cos = (ab ** 2 + ac ** 2 - bc ** 2) / (2 * ab * ac);
      return frac(Math.sqrt((ab + bd) ** 2 + (ac + ce) ** 2 - 2 * (ab + bd) * (ac + ce) * cos));
    },
    ({ cans, times }) => (cans * Math.cbrt(times * times)).toFixed(3),
    ({ small, large, gap, ask }) => { const side = gap / (Math.sqrt(large / small) - 1); return frac(ask ? side + gap : side); },
    ({ a, c }) => (a / Math.cos(Math.acos(a / c) / 2)).toFixed(8),
    ({ s, t, mass }) => `${Math.round(mass * (t / s) ** 3 * 100) / 100}`,
  ],
};

/** Is x in an answer like "x < 2 or 3 ≤ x < 5", or "x ≠ 1, 3"? */
const inSet = (set, x) => (set.includes('≠') ? set.slice(3).split(', ').every((n) => !near(x, Number(n))) : set.split(' or ').some((piece) => {
  const parts = piece.split(' ');
  const value = (text) => (/^[a-z]$/.test(text) ? x : text.split('/').reduce((a, b) => a / b));
  return ints(0, (parts.length - 3) / 2).every((i) => compare(Number(value(parts[2 * i])), parts[2 * i + 1], Number(value(parts[2 * i + 2]))));
}));

function checkWords(problem) {
  for (const text of [problem.text, ...problem.steps.map((s) => s.body)]) {
    assert.doesNotMatch(text, /undefined|NaN|null|\[object|Infinity/, problem.id);
    for (const part of textParts(text)) {
      if (part.kind === 'inline' || part.kind === 'display') {
        (part.pieces ?? [part.text]).forEach((tex) => katex.renderToString(tex, { throwOnError: true }));
        assert.doesNotMatch(part.text, /[+-] [+-]|(?<![\d.}])1[a-z]\b|\^\d\d/, `${problem.id}: ${part.text}`);
      } else assert.doesNotMatch(part.text, /[\\{}^_*]/, `${problem.id}: ${part.text}`);
    }
  }
  for (const { title } of problem.steps) assert.ok(title && !/[$\\{}]/.test(title), `${problem.id}: ${title}`);
  if (problem.figure) assert.match(problem.figure, /^<svg .*aria-label=/);
}

const SEEDS_TRIED = 60;
/** Recipes that can't make many different problems, and how many different ones to expect. */
const FEW = { 'star-operations/5e': 18, 'inequalities/4g': 18, 'similarity/4f': 18, 'similarity/5e': 18, 'counting/3c': 20, 'counting/4h': 16, 'counting/5b': 8, 'counting/5c': 20, 'counting/5f': 18, 'counting/5g': 15, 'areas/5a': 16,
  'probability/3e': 18, 'probability/4h': 20, 'angles/3b': 20, 'angles/5e': 20, 'literal/5e': 20, 'circles/4d': 20, 'circles/5e': 20, 'circles/5g': 18 };

test('every maker gets the right answer, worked out again here', () => {
  for (const { id } of NEW_TOPICS) {
    for (const points of POINTS) {
      const checks = CHECKS[`${id}/${points}`];
      assert.equal(checks.length, makers(id, points).length, `${id} ${points} has a check for each maker`);
      checks.forEach((check, i) => {
        const seen = new Set();
        for (let seed = 0; seed < SEEDS_TRIED; seed += 1) {
          const problem = makeProblem(id, points, `${'abcdefgh'[i]}${seed}`);
          const expected = check(problem.given, problem.text);
          seen.add(problem.text);
          if (expected.works) {
            const ends = problem.answer.value.match(/-?\d+(\/\d+)?/g).map((t) => Number(t.split('/').reduce((a, b) => a / b)));
            for (const x of [...ints(-400, 400).map((n) => n / 8 + 0.01), ...ends.flatMap((e) => [e, e - 1e-4, e + 1e-4])]) {
              assert.equal(inSet(problem.answer.value, x), expected.works(x), `${problem.id}: ${problem.text} at ${x}, ${problem.answer.value}`);
            }
          } else if (expected.sides) {
            const all = problem.answer.values ?? [problem.answer.value];
            const typed = all.map((text) => parseExpression(text, false, problem.answer.trig, text.includes('log')));
            for (const numbers of [1, 2, 3].map((k) => (l) => 2 + ((l.toLowerCase().charCodeAt(0) * 7 * k + k * k) % 23) / 8 + l.toLowerCase().charCodeAt(0) / 970)) {
              const found = typed.map((t) => t.at(Object.fromEntries([...t.letters].map((l) => [l, numbers(l)]))));
              for (const x of found) { const [left, right] = expected.sides(numbers, x); assert.ok(Math.abs(left - right) < 1e-6 * Math.max(1, Math.abs(left)), `${problem.id}: ${problem.text} ${all}: ${left}, ${right}`); }
              assert.equal(new Set(found.map((x) => x.toFixed(6))).size, all.length, problem.id);
            }
          } else if (expected.fits) {
            expected.fits(problem.answer, problem.id);
          } else assert.equal(checkAnswer(problem.answer, expected), 'right', `${problem.id}: ${problem.text} ${expected}, not ${answerText(problem.answer)}`);
          assert.equal(checkAnswer(problem.answer, answerText(problem.answer)), 'right', problem.id);
          checkWords(problem);
        }
        assert.ok(seen.size >= (FEW[`${id}/${points}${'abcdefgh'[i]}`] ?? 0.45 * SEEDS_TRIED), `${id} ${points} ${i} repeats itself`);
      });
    }
  }
});

test('the written problems have the right answers', () => {
  const answers = {
    ...ANSWERS_2,
    ...ANSWERS_3,
    ...ANSWERS_4,
    ...ANSWERS_5,
    'star-operations/3': [
      () => { const all = ints(0, 999).map((n) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]); return sum(only(all, ([a, b, c]) => 803 + 10 * a - 370 - b === 100 * c + 56)); },
      () => only(ints(9, 50), (n) => n - 6 + 1 === 9),
    ],
    'star-operations/4': [
      () => { const t = only(ints(1, 16).flatMap((a) => ints(a + 1, 16).map((b) => [a, b, 16 - a - b])), ([a, b, c]) => b < c && a * b * c === 120); return sum(t.map((n) => n * n)); },
      () => { const [n, p] = only(ints(1, 20).flatMap((a) => ints(1, 20).map((b) => [a, b])), ([a, b]) => 7 * a + 2 * b === 20); return `(${4 * n}, ${3 * p})`; },
    ],
    'star-operations/5': [() => (100 * (32 + 24 - (100 - 52))) / 32, () => {
      const [m, n] = solve([[2, 1], [4, 5]], [5, 19]); assert.equal(6 * m + 2 * n, 12); return 9 * m + 10 * n;
    }],
    'inequalities/3': [
      () => { const v = ints(1, 999).flatMap((i) => ints(1, 999).filter((j) => j % 50 === 1 || j === 999).map((j) => (3 + (3 * i) / 1000) ** 2 + 2 * (1 + (3 * j) / 1000))); return `${Math.round(Math.min(...v))} < y^2 + 2x < ${Math.round(Math.max(...v))}`; },
      () => Math.max(...[15, -15].flatMap((a) => [9, -9].flatMap((b) => [4, -4].map((c) => a - b - c)))),
    ],
    'inequalities/4': [
      () => ints(0, 500).find((n) => 1200 + 15 * Math.max(0, n - 40) > 2100),
      () => Math.max(...ints(11, 19).flatMap((m) => ints(11, 19).flatMap((n) => ints(11, 19).filter((o) => m > 13 && n < 18 && o < 14 && m + n === 32 && n + o === 28 && new Set([m, n, o]).size === 3).map((o) => m + n + o)))),
    ],
    'inequalities/5': [
      () => ints(1, 60).flatMap((N) => ints(1, 60).filter((D) => gcdOf(N, D) === 1 && 4 * N < 3 * D && 3 + D < 6 + N)).length,
      () => Math.max(Math.abs(3.1 ** 2 - 9), Math.abs(2.9 ** 2 - 9)).toFixed(4),
    ],
    'matrices/3': [
      () => sum(solve([[1, -1, 0, 0], [0, 1, -1, 0], [0, 0, 1, -1], [1, 0, 0, 1]], [3, -5, 8, 10])),
      () => only(ints(0, 90), (t) => 2 * 7 + 3 * t === 2 * (7 + t) + 17),
    ],
    'matrices/4': [
      () => { const d = only(ints(6, 900), (x) => near((x + 30) / 8, x / 6 - 5)); return 2 * d + 30; },
      () => only(ints(40, 90), (r) => near((10 / 11) * ((r + r - 6) / 2), r - 9)),
    ],
    'matrices/5': [() => only(ints(31, 500), (n) => near(n / 30 - 1, n / 20 - 2)), () => det([[2, 0, 0, 1], [3, 1, 0, 2], [0, 4, 3, 0], [1, 0, 2, 5]])],
    'number-theory/3': [
      () => only([...new Set(ints(0, 90).filter((n) => n % 9 === 4).map((n) => (5 * n) % 9))], () => true),
      () => { const t = ints(0, 999).filter((m) => m % 18 === 0 && m % 24 === 0)[3] + 15 * 60 + 25; return `${Math.floor(t / 60) - 12}:${String(t % 60).padStart(2, '0')} PM`; },
    ],
    'number-theory/4': [
      () => ints(1, 9999).find((n) => [12, 11, 10, 9].every((d) => n % d === 0)),
      () => { const [a, b] = ints(1, 20).flatMap((x) => ints(1, 20).map((y) => [x, y])).filter(([x, y]) => 40 * x === 24 * y)[0]; return a + b; },
    ],
    'number-theory/5': [
      () => ints(1, 30000).find((n) => Number.isInteger(Math.sqrt(6 * n)) && Math.round(Math.cbrt(10 * n)) ** 3 === 10 * n),
      () => ints(10000, 39999).filter((n) => { const [a, b, c, d, e] = String(n); return a > b && b > c && c < d && d < e; }).length,
    ],
    'similarity/3': [() => { const inches = (66 / 132) * 148; return `${Math.floor(inches / 12)} ft ${inches % 12} in`; }, () => Math.max(...[5, 7, 10].map((s) => (35 / s) * 22))],
    'similarity/4': [() => frac(81 / ((3 / 4) * (2 / 5)) ** 2), () => only(ints(1, 20), (a) => { const b = 20; return a < b && a * a + b * b === (40 - a) ** 2; })],
    'similarity/5': [() => (5 * Math.sqrt(0.5)).toFixed(6), () => frac(27 * Math.sqrt(50 / 18) ** 3)],
  };
  let count = 0;
  for (const [place, list] of Object.entries(answers)) {
    const [topic, points] = [place.split('/')[0], Number(place.split('/')[1])];
    assert.equal(written(topic, points).length, list.length, place);
    list.forEach((answer, i) => {
      const problem = makeProblem(topic, points, `w${i + 1}`);
      assert.equal(checkAnswer(problem.answer, String(answer())), 'right', `${problem.id}: ${answer()}`);
      assert.equal(checkAnswer(problem.answer, answerText(problem.answer)), 'right', problem.id);
      checkWords(problem);
      count += 1;
    });
  }
  assert.equal(count, writtenProblems().length);
});

test('each new problem links to a real question of the same kind, and its code opens it again', () => {
  for (const problem of [...examples(), ...writtenProblems()]) {
    assert.ok(problem.real, problem.id);
    assert.equal(problem.real.points, problem.points);
    assert.ok(newTopics(problem.real.paper.meet).some((t) => t.id === problem.topic));
    assert.notEqual(problem.text, problem.real.text);
    const again = makeProblem(problem.topic, problem.points, problem.code);
    assert.equal(again.text, problem.text);
  }
  for (const code of ['', 'z1', 'a', 'a12345', 'w0', 'w99', 'b-1', 'constructor']) assert.equal(makeProblem('matrices', 4, code), null, code);
  assert.equal(makeProblem('not-a-topic', 3, 'a1'), null);
  assert.equal(makeProblem('constructor', 3, 'a1'), null);
  assert.equal(newTopics(1).length, 5);
  assert.equal(newTopics(2).length, 5);
  assert.equal(newTopics(3).length, 5);
  assert.equal(newTopics(4).length, 5);
  assert.equal(newTopics(5).length, 5);
  assert.equal(newTopics('State').length, 0);
});

test('every real question is in one type, and every recipe says which real ones it is based on', () => {
  for (const { id } of NEW_TOPICS) {
    const { types, recipes } = RECIPES[id];
    const sorted = types.flatMap(realOfType);
    const real = topicQuestions(id).map((x) => `${x.paper.id}/${x.points}`);
    assert.deepEqual(sorted.toSorted(), real.toSorted(), `${id}: list each real question once, in js/recipes/${id}.js`);
    assert.deepEqual(recipes.map((r) => r.code), POINTS.flatMap((p) => makers(id, p).map((_, i) => `${p}${'abcdefgh'[i]}`)), id);
    for (const r of recipes) {
      for (const part of ['name', 'pattern', 'trap', 'harder']) assert.ok(r[part], `${id} ${r.code} has a ${part}`);
      for (const rule of Object.values(r.numbers)) assert.equal(ruleProblem(rule), '', `${id} ${r.code}`);
    }
    for (const { code, type, real: based, ...rest } of [...recipes, ...POINTS.flatMap((p) => written(id, p))]) {
      assert.ok(types.some((t) => t.id === type), `${id} ${code}: ${type}`);
      assert.ok(based.length && based.every((place) => real.includes(place)), `${id} ${code}: ${based}`);
      assert.equal(new Set(based).size, based.length, `${id} ${code}`);
      assert.equal(based[0].slice(-1), code[0], `${id} ${code}: the closest one has the same points`);
      assert.ok(rest.name || rest.text);
    }
    const codes = POINTS.flatMap((p) => written(id, p)).map((w) => w.code);
    assert.equal(new Set(codes).size, codes.length, 'each pre-made problem has a code of its own');
  }
  const { similar } = makeProblem('star-operations', 5, 'c1');
  assert.deepEqual(similar.based.map((x) => x.id), ['1998-10/star-operations/5', '1993-10/star-operations/3']);
  assert.ok(similar.more.length > 5 && similar.more.every((x) => !similar.based.includes(x)));
  assert.equal(similar.more[0].points, 5);
});

test('each kind takes its turn, and a written problem is shown once', () => {
  let store = cleanNew(null);
  const codes = [];
  for (let i = 0; i < 40; i += 1) {
    const code = nextCode('matrices', 4, store.seen['matrices/4']);
    assert.ok(makeProblem('matrices', 4, code), code);
    codes.push(code);
    store = markSeen(store, { topic: 'matrices', points: 4, code });
  }
  assert.equal(new Set(codes).size, codes.length);
  const kinds = makers('matrices', 4).length + written('matrices', 4).length;
  assert.equal(new Set(codes.slice(0, kinds).map((c) => (c[0] === 'w' ? c : c[0]))).size, kinds);
  assert.equal(store.last, 'matrices/4');
  assert.deepEqual(cleanNew(JSON.parse(JSON.stringify(store))), store);
  for (const bad of [null, 3, [], 'x', { last: 'not-a-topic/3', seen: 4 }, { seen: { 'matrices/4': 'a1', nope: [] } }]) assert.deepEqual(cleanNew(bad), { last: null, seen: {} });
});

test('the new problems are on the review screen in groups of their own', () => {
  const groups = Object.fromEntries(reviewGroups().map(([id, , list]) => [id, list]));
  assert.equal(groups.real.length, flaggedQuestions().length);
  assert.equal(groups.written.length, writtenProblems().length);
  assert.equal(groups.made.length, examples().length);
  const all = Object.values(groups).flat();
  const list = reviewGroups();
  const one = pickReviews(list, {}, 'made', 1);
  assert.equal(one.questions.length, groups.made.filter((x) => x.real.paper.meet === 1).length);
  assert.equal(one.meets[0][1], groups.made.length);
  assert.equal(pickReviews(list, {}, 'all', 'all').questions.length, all.length);
  const state = pickReviews(list, {}, 'all', 'State');
  assert.ok(state.questions.length && state.questions.every((x) => x.paper.meet === 'State'));
  assert.equal(state.groups[1][2], state.questions.length);
  assert.equal(MEETS.reduce((n, m) => n + pickReviews(list, {}, 'all', m).questions.length, 0), all.length);
  assert.equal(pickReviews(list, setReview({}, groups.made[0], { choice: 'deny' }), 'made', 1).meets[1][1], one.questions.length - 1);
  assert.equal(new Set(all.map((x) => x.id)).size, all.length);
  const [first] = newQuestions();
  assert.match(reviewText(setReview({}, first, { choice: 'confirm' }), all), /CONFIRM new\/star-operations\/3\/w1 \(New problem, Star Operations, 3 points, w1\)$/);
});

test('numbers are written the way a person would', () => {
  assert.equal(poly([1, -1, 0]), 'x^2 - x');
  assert.equal(poly([-2, 0, 5]), '-2x^2 + 5');
  assert.equal(factor(q(-1, 2)), '(2x + 1)');
  assert.deepEqual(expand([1, -2], [1, 2]), [1, 0, -4]);
  assert.equal(S(q(6, -4)), '-3/2');
  assert.equal(root(12).text, '2√3');
});

/** The value of TeX with only numbers in it, or null when it has anything else. */
function valueOf(tex) {
  if (/\*|@/.test(tex)) return null; // a made-up operation
  let s = tex.replace(/(\d+)\\tfrac\{(\d+)\}\{(\d+)\}/g, '($1 + \\tfrac{$2}{$3})').replace(/\\left|\\right|\\[,;! ]|\\(?:tfrac12)/g, (m) => (m === '\\tfrac12' ? '(1/2)' : '')).replace(/\\cdot/g, '*').replace(/\\div/g, '/').replace(/\^(\d)/g, '^{$1}');
  for (let last = ''; last !== s;) {
    last = s;
    s = s.replace(/\\[td]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\{([^{}]*)\}/g, '(Math.sqrt($1))').replace(/\^\{([^{}]*)\}/g, '**($1)');
  }
  s = s.replace(/\|([^|]*)\|/g, '(Math.abs($1))').replace(/(\d|\))\s*(?=\(|Math)/g, '$1*').replace(/\)\s*(?=\d)/g, ')*').replace(/Math\.(sqrt|abs)\*/g, 'Math.$1');
  if (!s.trim() || /[^\d\s.+\-*/()]/.test(s.replace(/Math\.(sqrt|abs)/g, '')) || /-\s*\d[\d.]*\s*\*\*/.test(s)) return null;
  try { return Function(`return (${s})`)(); } catch { return null; }
}

test('every line of number work in the solutions is true', () => {
  assert.ok(near(valueOf('\\frac{\\tfrac{8}{11}}{2} + 3(-2)^2'), 4 / 11 + 12));
  let lines = 0;
  const all = NEW_TOPICS.flatMap(({ id }) => POINTS.flatMap((p) => [
    ...makers(id, p).flatMap((_, i) => ints(0, 25).map((seed) => makeProblem(id, p, `${'abcdefgh'[i]}${seed}`))),
    ...written(id, p).map((_, i) => makeProblem(id, p, `w${i + 1}`)),
  ]));
  for (const problem of all) {
    for (const { body } of problem.steps) {
      for (const part of textParts(body).filter((x) => x.kind === 'inline' || x.kind === 'display')) {
        const pieces = [part.pieces?.join(' ') ?? part.text].flatMap((t) => t.replace(/\\(begin|end)\{aligned\}/g, '').split(/\\\\|\\qquad|&(?!=)|\\text\{ leaves/));
        for (const line of pieces.filter((t) => t.includes('='))) {
          const values = line.replace(/&/g, '').split('=').map(valueOf);
          values.slice(1).forEach((value, i) => {
            if (value === null || values[i] === null) return;
            lines += 1;
            assert.ok(near(value, values[i]), `${problem.id}: ${line}`);
          });
        }
      }
    }
  }
  assert.ok(lines > 3000, `${lines}`);
});

test('number rules in plain words', () => {
  const all = (rule) => readRule(rule).choices;
  assert.deepEqual(all('2 to 5'), [2, 3, 4, 5]);
  assert.deepEqual(all('−2 to 2, not 0'), [-2, -1, 1, 2]);
  assert.deepEqual(all('1.5 to 2.25, by 0.25'), [1.5, 1.75, 2, 2.25]);
  assert.deepEqual(all('10 to 40, by 10, not 20, 30'), [10, 40]);
  assert.deepEqual(all('one of 3, a desk, 3-4-5'), [3, 'a desk', '3-4-5']);
  const r = randomFrom(4);
  const list = draw('5 different numbers, 1 to 6', r);
  assert.equal(new Set(list).size, 5);
  assert.equal(draw('4 numbers, one of 7', r).join(), '7,7,7,7');
  assert.ok(ints(0, 200).every(() => { const n = draw('-3 to 3, not 0', r); return n && Math.abs(n) <= 3; }));
  for (const bad of ['', '5', '9 to 2', '2 to', 'a to b', '1 to 3, by 0', '3 to 3, not 3', '9 different numbers, 1 to 4', '0 numbers, 1 to 2', '1 to 99999999']) assert.ok(ruleProblem(bad), bad);
});

test('a recipe that is used more often, or taken out', () => {
  const list = makers('star-operations', 3);
  const turns = (code, n) => {
    const seen = [];
    for (let i = 0; i < n; i += 1) seen.push(nextCode('star-operations', 3, seen));
    return seen.filter((c) => c.startsWith(code)).length;
  };
  try {
    list[0].often = 2;
    assert.ok(turns('a', 100) > 1.5 * turns('b', 100), 'twice as often');
    list[0].off = true;
    assert.equal(turns('a', 40), 0);
    assert.ok(makeProblem('star-operations', 3, 'a1'), 'old links still work');
  } finally {
    delete list[0].often;
    delete list[0].off;
  }
});

test('the changes a teacher makes on the Recipes page', () => {
  const [place, item] = allItems()[0];
  let drafts = setDraft({}, place, { numbers: { a: '5 to 6' } });
  drafts = setDraft(drafts, place, { numbers: { b: item.numbers.b }, off: false, often: 2, note: ' more\n like 2024 ' });
  assert.deepEqual(changesOf(item, drafts[place]), { numbers: { a: '5 to 6' }, often: 2, note: 'more\n like 2024' });
  assert.match(cook('star-operations', withDraft(item, drafts[place]), 3).text, /[56]/);
  assert.equal(item.numbers.a, '2 to 4', 'the recipe itself stays the same');
  assert.throws(() => cook('star-operations', withDraft(item, { numbers: { x: '3 to 3', y: '3 to 3' } }), 1, 50), /No numbers fit/);
  drafts = setDraft(drafts, 'matrices/3w1', { off: true });
  assert.equal(draftText(drafts), ['Math Meet Practice recipes', 'star-operations/3a: a is “5 to 6” (was “2 to 4”)', 'star-operations/3a: how often 2 (was 1)',
    'star-operations/3a: NOTE more like 2024', 'matrices/3w1: TAKE OUT'].join('\n'));
  assert.deepEqual(cleanDrafts(JSON.parse(JSON.stringify(drafts))), drafts);
  for (const bad of [null, 4, [], { a: 3 }]) assert.deepEqual(cleanDrafts(bad), {});
  assert.deepEqual(cleanDrafts({ x: { numbers: 3, off: 'no', often: 9, note: 1 } }), { x: {} });
  assert.equal(new Set(allItems().map(([id]) => id)).size, allItems().length);
});
