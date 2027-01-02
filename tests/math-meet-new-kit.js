// What the checks of the new Math Meet problems share (math-meet-new.test.js, math-meet-new-2.js and so on).
import assert from 'node:assert/strict';
import { q, S } from '../site/math-meet/js/generate/kit.js';

export const ints = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const sum = (list) => list.reduce((a, b) => a + b, 0);
export const near = (a, b) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
export const divisors = (n) => ints(1, n).filter((d) => n % d === 0);
export const prime = (n) => divisors(n).length === 2;
export const gcdOf = (...list) => Math.max(...divisors(Math.min(...list)).filter((d) => list.every((n) => n % d === 0)));
/** The one number in a list that works. */
export const only = (list, works) => { const found = list.filter(works); assert.equal(found.length, 1, `${found}`); return found[0]; };
/** A fraction for a decimal, by trying bottoms. */
export const frac = (x, top = 200000) => { for (let d = 1; d <= top; d += 1) if (Math.abs(x * d - Math.round(x * d)) < 1e-7) return S(q(Math.round(x * d), d)); throw new Error(`${x}`); };
/** Where a straight line is 0. */
export const zero = (f) => -f(0) / (f(1) - f(0));
export const det = (m) => (m.length === 1 ? m[0][0] : sum(m[0].map((n, j) => (j % 2 ? -n : n) * det(m.slice(1).map((row) => row.filter((_, k) => k !== j))))));
/** Cramer's rule. */
export const solve = (m, right) => m.map((_, j) => det(m.map((row, i) => row.map((n, k) => (k === j ? right[i] : n)))) / det(m));
export const two = ([a, b, c, d]) => [[a, b], [c, d]];
export const compare = (a, sign, b) => ({ '<': a < b && !near(a, b), '>': a > b && !near(a, b), '≤': a < b || near(a, b), '≥': a > b || near(a, b) })[sign];
export const inequality = (works) => ({ works });
/** An answer with letters: both sides of an equation, from v('a') for a letter's number and the answer's own number. */
export const solves = (sides) => ({ sides });
