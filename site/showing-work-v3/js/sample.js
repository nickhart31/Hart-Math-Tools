// Made-up work, to see what the reports look like before there is any real work. It is never saved. No DOM, unit tested.
// The equations are real ones from make.js, and the mistakes get fewer as the weeks go by.
import { numberText, rat } from '../../js/lib/terms.js';
import { makeEquation } from './make.js';
import { hasNegative } from './record.js';
import { answerOf, mistakeIn, pointsFor, sortCalc } from './score.js';

/** The same numbers every time, so the sample doesn't change while it is looked at. */
export function seeded(seed) {
  let s = seed;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const SIGN = { '+': '+', '-': '\u2212', '*': '\u00d7', '/': '\u00f7' };
/** 3/4, \u22122 and 1.5 as numbers, or null. */
function read(text) {
  const m = /^([\u2212-]?)(\d+)(?:\.(\d+)|\/(\d+))?$/.exec(String(text).replace(/\s/g, ''));
  if (!m) return null;
  const [, sign, whole, dec = '', den] = m;
  const top = Number(whole + dec) * (sign ? -1 : 1);
  return den ? rat(top, Number(den)) : rat(top, 10 ** dec.length, Boolean(dec));
}
/** The number on its own at the end of a side: \u221251 in 2x \u2212 51. */
const lastNumber = (side) => read(/(?:^|[+\u2212]\s?)[\d./]+$/.exec(side)?.[0].replace(/^\+\s?/, '') ?? '');
/** The like terms to add in a side with no parentheses, two at a time: 3x + 5 \u2212 x is 3 \u2212 1. */
export function sumsIn(side) {
  if (/[()]/.test(side)) return [];
  const groups = {};
  for (const [, sign, size, letter] of side.matchAll(/([+\u2212]?)\s?(\d[\d./]*|(?=[a-z]))([a-z]?)/g)) {
    const v = read(size || '1');
    if (v) (groups[letter] ??= []).push({ v, minus: sign === '\u2212' });
  }
  return Object.values(groups).flatMap((terms) => {
    let sum = terms[0].minus ? rat(-terms[0].v.p, terms[0].v.q, terms[0].v.d) : terms[0].v;
    return terms.slice(1).map(({ v, minus }) => { const how = minus ? '-' : '+'; const one = [sum, how, v]; sum = answerOf(sum, how, v); return one; });
  });
}
const HOW = { add: '+', subtract: '-', multiply: '*', divide: '/' };
// The plan: what was practiced, and how hard it is for this student at first.
const PLAN = [
  { kinds: ['one-step'], numbers: ['integers'], hard: 0.2 }, { kinds: ['two-step'], numbers: ['integers'], hard: 0.28 },
  { kinds: ['one-step'], numbers: ['fractions'], hard: 0.5 }, { kinds: ['distribute'], numbers: ['integers'], hard: 0.4 },
  { kinds: ['like-terms'], numbers: ['integers'], hard: 0.34 }, { kinds: ['one-step'], numbers: ['decimals'], hard: 0.3 },
  { kinds: ['both-sides'], numbers: ['integers'], hard: 0.48 }, { kinds: ['two-step'], numbers: ['fractions'], hard: 0.55 },
];
const UNFIT = [['Different on the two sides', 'Add 2 on one side'], ['A move that can\u2019t be done here', 'Combine like terms'], ['Wrong amount to make 0', 'Subtract 1']];

/** An equation from makeEquation as a solved problem, in the shape record.js saves. chance is how likely a mistake is. */
export function problemFrom(eq, id, at, chance, rng) {
  const items = [];
  let step = 0;
  let line = eq.text;
  const number = (a, how, b, worse) => {
    if (!a || !b || !b.p) return;
    const sort = sortCalc(a, how, b);
    const answer = answerOf(a, how, b);
    const misses = [];
    if (rng() < chance * (worse + (sort.neg ? 0.35 : 0))) {
      const wrong = [rat(-answer.p, answer.q, answer.d), rat(answer.p + answer.q, answer.q, answer.d), answerOf(a, how === '-' ? '+' : how === '+' ? '-' : how, b)].filter((v) => mistakeIn(a, how, b, v));
      const got = wrong[Math.floor(rng() * wrong.length)];
      if (got) misses.push({ type: mistakeIn(a, how, b, got), did: numberText(got) });
    }
    const hints = rng() < chance * 0.1 ? 1 : 0;
    items.push({ side: 'number', step, line, ask: `${numberText(a)} ${SIGN[how]} ${b.p < 0 ? `(${numberText(b)})` : numberText(b)}`, did: numberText(answer), ...sort, misses, hints, rate: '', points: pointsFor(misses.length, hints) });
  };
  eq.steps.forEach((s, i) => {
    const before = eq.steps[i - 1];
    if (s.kind === 'check' || !before || !/^(Add \d|Add [\d./]+[a-z]?|Subtract|Multiply|Divide|Distribute|Combine)/.test(s.note)) return;
    line = `${before.left.text} = ${before.right.text}`;
    step += 1;
    const op = /^(Add|Subtract|Multiply|Divide)/.exec(s.note)?.[1].toLowerCase();
    const misses = rng() < chance * 0.45 ? [UNFIT[Math.floor(rng() * UNFIT.length)]].map(([type, did]) => ({ type, did })) : [];
    const rate = !misses.length && rng() < 0.05 ? 'detour' : 'good';
    const hints = rng() < chance * 0.15 ? 1 : 0;
    items.push({ side: 'algebra', step, line, did: s.note.replace(/ (to|from) both sides$| \(.*\)$/, ''), ask: '', op: op ?? '', type: '', skill: '', neg: false, misses, hints, rate, points: pointsFor(misses.length, hints, rate) });
    const by = read(s.move?.amount ?? '');
    const times = /(\u2212?\s?\d+)\((\d*)[a-z] ([+\u2212]) (\d+)\)/.exec(line);
    if (op && by) for (const side of [before.left.text, before.right.text]) number(lastNumber(side), HOW[op], by, 0.6);
    else if (s.note.startsWith('Distribute') && times) {
      number(read(times[1]), '*', read(times[2] || '1'), 0.3);
      number(read(times[1]), '*', read(`${times[3] === '+' ? '' : '\u2212'}${times[4]}`), 0.9);
    } else if (s.note.startsWith('Combine')) for (const side of [before.left.text, before.right.text]) for (const [a, how, b] of sumsIn(side)) number(a, how, b, 0.5);
  });
  const { kinds, method = '', numbers, level, literal, solution } = eq;
  return { id, at, problem: eq.text, answer: solution === 'one' ? `${eq.solveFor} = ${eq.answerText}` : eq.answerText, mode: 'step', kinds, method, numbers, level, literal, solution, neg: hasNegative(eq), items };
}
/** About five weeks of work that ends on the day of `now`. */
export function makeSample(now = new Date(), count = 72) {
  const rng = seeded(31);
  const out = [];
  const days = Array.from({ length: 35 }, (_, i) => 34 - i).filter((d) => !d || rng() < 0.6);
  for (let i = 0; i < count; i++) {
    const far = i / (count - 1);
    const open = Math.max(2, Math.ceil(far * PLAN.length + 1));
    const plan = PLAN[Math.floor(rng() * Math.min(open, PLAN.length))];
    const eq = makeEquation({ kinds: plan.kinds, numbers: plan.numbers, level: 'a', negatives: 'on', answers: 'integers' }, rng, out.at(-1)?.problem);
    const day = days[Math.min(days.length - 1, Math.floor((i + rng()) / count * days.length))];
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day, 0, i);
    out.push(problemFrom(eq, `sample-${i}`, at.toISOString(), plan.hard * (1.25 - 0.85 * far), rng));
  }
  return out;
}
