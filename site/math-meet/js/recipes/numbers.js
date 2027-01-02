// Number rules: the plain words in a recipe that say which numbers a letter can be. No DOM.
//   '2 to 7'                       a whole number from 2 to 7
//   '20 to 200, by 5'              20, 25, 30, ... 200 ('1.5 to 6, by 0.25' works too)
//   '-9 to 9, not 0'               leave some out: 'not 0, 1, 5'
//   'one of 10, 15, 25'            from a list. Words work too: 'one of a desk, a lamp'
//   '4 numbers, -6 to 7'           a list of 4 numbers that can repeat
//   '3 different numbers, 4 to 20' a list of 3 numbers that can't
import { range } from '../generate/kit.js';

const MOST = 200000;

/** Reads a rule: { choices, count, different }. Throws an Error that says what is wrong in words for the teacher. */
export function readRule(text) {
  const rule = String(text).trim().replace(/−/g, '-');
  const [, many, different, rest] = /^(?:(\d+) (different )?numbers?, *)?(.*)$/s.exec(rule);
  const count = many ? Number(many) : 0;
  let choices;
  const list = /^one of (.+)$/s.exec(rest);
  const span = /^(-?[\d.]+) to (-?[\d.]+)(?:, *by ([\d.]+))?(?:, *not (-?[\d.]+(?: *, *-?[\d.]+)*))?$/.exec(rest);
  if (list) {
    choices = list[1].split(',').map((x) => x.trim()).filter(Boolean).map((x) => (Number.isFinite(Number(x)) ? Number(x) : x));
  } else if (span) {
    const [low, high, by] = [span[1], span[2], span[3] ?? 1].map(Number);
    if (![low, high, by].every(Number.isFinite) || by <= 0) throw new Error(`“${text}” has a number that can't be read.`);
    if (low > high) throw new Error(`“${text}” starts higher than it ends.`);
    if ((high - low) / by > MOST) throw new Error(`“${text}” has too many numbers.`);
    const out = (span[4] ?? '').split(',').filter(Boolean).map(Number);
    choices = range(0, Math.floor((high - low) / by + 1e-9)).map((i) => Number((low + i * by).toFixed(6))).filter((x) => !out.includes(x));
  } else throw new Error(`“${text}” is not a rule I know. Try one like “2 to 7”, “-9 to 9, not 0” or “one of 10, 15, 25”.`);
  if (!choices.length) throw new Error(`“${text}” leaves no numbers.`);
  if (many && (count < 1 || count > 40)) throw new Error(`“${text}” should have from 1 to 40 numbers.`);
  if (different && new Set(choices).size < count) throw new Error(`“${text}” doesn't have ${count} different numbers.`);
  return { choices, count, different: Boolean(different) };
}

const known = new Map();
/** One value, or a list, that follows a rule. `r` is randomFrom's numbers. */
export function draw(text, r) {
  if (!known.has(text)) known.set(text, readRule(text));
  const { choices, count, different } = known.get(text);
  if (!count) return r.pick(choices);
  return different ? r.shuffle([...new Set(choices)]).slice(0, count) : range(1, count).map(() => r.pick(choices));
}
/** A value for every letter: { a: 3, b: [1, 2] }. */
export const drawAll = (numbers, r) => Object.fromEntries(Object.entries(numbers).map(([letter, rule]) => [letter, draw(rule, r)]));
