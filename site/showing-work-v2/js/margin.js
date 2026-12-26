// The "Show your work" space in the margin beside a step, for the arithmetic behind the algebra. The student adds two
// numbers at a time, in any order, and the last answer goes into its box in the step. It is always optional.
// No DOM here, so the tests can run it in Node. steps.js says which steps have it, view.js draws it, and page.js
// handles the typing.
//
// A sheet is the work for one box of the step: { id, k, terms, rows, cur }.
//   id     the box its answer goes in, such as R1
//   k      what the terms count: 'n' for numbers, 'x' for x terms
//   terms  what is added: { t, text } each, where text is how it is written on the board (3/6 stays 3/6)
//   rows   the lines that are done: { a, b, c } of those, and n, which says what order they were done in
//   cur    what is typed in the open line: { a, b, c } as text
// With only two terms there is nothing to choose, so the line is written already and only what they make is typed.
import { MINUS, add, clean, isZero, makeTerm, minusTerm, rat, readings, sameTerm, termText } from '../../js/lib/terms.js';

const EMPTY = { a: '', b: '', c: '' };
export const KEYS = Object.keys(EMPTY);
/** A sheet to add up terms that are alike. texts: how each one is written, when that isn't how it is usually written. */
export function sumSheet(id, terms, texts = []) {
  const sheet = { id, k: terms[0].k, terms: terms.map((t, i) => ({ t, text: texts[i] ?? termText(t) })), rows: [] };
  sheet.cur = fresh(sheet);
  return sheet;
}
export const isPair = (sheet) => sheet.terms.length === 2;
const fresh = (sheet) => (isPair(sheet) ? { a: sheet.terms[0].text, b: sheet.terms[1].text, c: '' } : { ...EMPTY });

const has = (text) => Boolean(String(text ?? '').trim());
export const started = (sheet) => (isPair(sheet) ? !sheet.rows.length && has(sheet.cur.c) : KEYS.some((key) => has(sheet.cur[key])));
const sum = (sheet, a, b) => makeTerm(sheet.k, add(a.v, b.v));

/** What is still to be added: the numbers that no line has used, and what the lines made. */
export function left(sheet) {
  const pool = [...sheet.terms];
  for (const { a, b, c } of sheet.rows) {
    const at = Math.min(...[a, b].map((q) => take(pool, q.t)));
    pool.splice(at, 0, c);
  }
  return pool;
}
function take(pool, t) {
  const at = pool.findIndex((q) => sameTerm(q.t, t));
  if (at >= 0) pool.splice(at, 1);
  return at;
}
export const isDone = (sheet) => left(sheet).length === 1;
export const answerOf = (sheet) => termText(left(sheet)[0].t);

// Reads what was typed. For x terms, the numbers in front of them can be added without writing the x.
function read(sheet, text, w) {
  const all = readings(clean(text), w.letters, w.v);
  const t = all.find((q) => q.k === sheet.k) ?? all[0];
  if (!t) return null;
  return t.k === 'n' && sheet.k !== 'n' && !isZero(t) ? { t: { k: sheet.k, v: t.v }, short: true } : { t, short: false };
}

/** Which of the numbers left are in the open line: { a, b }, as places in left(sheet). */
export function chosen(sheet, w) {
  const pool = left(sheet);
  const at = {};
  for (const key of ['a', 'b']) {
    const t = has(sheet.cur[key]) && read(sheet, sheet.cur[key], w)?.t;
    const n = t ? pool.findIndex((q, i) => i !== at.a && sameTerm(q.t, t)) : -1;
    if (n >= 0) at[key] = n;
  }
  return at;
}
/** Puts a number that is left in the open line, or takes it out again. */
export function tapNumber(sheet, n, w) {
  const at = chosen(sheet, w);
  const on = Object.keys(at).find((key) => at[key] === n);
  if (on) { sheet.cur[on] = ''; return; }
  sheet.cur[has(sheet.cur.a) ? 'b' : 'a'] = left(sheet)[n].text;
}

const list = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
/**
 * Two of the numbers as a sum: 13 + 2, or 15 + (\u221280). A pair is written as it is in the step, with 9x \u2212 7x when that is
 * more than 0. write turns { t, text } into text or HTML.
 */
export function sumText(sheet, a, b, write = (q) => q.text) {
  if (b.t.v.p >= 0) return `${write(a)} + ${write(b)}`;
  if (!isPair(sheet) || add(a.t.v, b.t.v).p <= 0) return `${write(a)} + (${write(b)})`;
  return `${write(a)} ${MINUS} ${write({ t: minusTerm(b.t), text: b.text.replace(/^[-\u2212]/, '') })}`;
}

/**
 * Checks the open line. Returns { msg: '' } and starts the next line if it works, or { msg, key }: what is wrong, and
 * which box it is in. Only a line that is checked as it is typed is told that its answer is off.
 */
export function checkLine(sheet, w) {
  const { cur } = sheet;
  const wrong = (key, msg) => ({ msg, key });
  const pool = left(sheet);
  const what = sheet.k === 'n' ? 'numbers' : 'terms';
  if (!has(cur.a) && !has(cur.b)) return wrong('a', `Pick two ${what} to add: tap them, or type them in.`);
  const got = {};
  for (const key of ['a', 'b']) {
    if (!has(cur[key])) return wrong(key, 'What are you adding to it? Tap it, or type it in.');
    got[key] = read(sheet, cur[key], w);
    if (!got[key]) return wrong(key, `I can\u2019t read \u201c${cur[key].trim()}\u201d. Type one of the ${what} that are left.`);
    const { t } = got[key];
    const at = pool.findIndex((q, i) => i !== got.a?.at && sameTerm(q.t, t));
    if (at >= 0) { got[key].at = at; continue; }
    const other = pool.find((q) => sameTerm(q.t, minusTerm(t)));
    if (key === 'b' && sameTerm(t, got.a.t)) return wrong(key, `There is only one ${termText(t)} left to add.`);
    if (other) return wrong(key, `The sign goes with it: that one is ${other.text}, not ${termText(t)}.`);
    return wrong(key, `${termText(t)} isn\u2019t one of the ${what} left. You still have ${list(pool.map((q) => q.text))} to add.`);
  }
  const [a, b] = [pool[got.a.at], pool[got.b.at]];
  const says = sumText(sheet, a, b);
  if (!has(cur.c)) return wrong('c', `What does ${says} make?`);
  const c = read(sheet, cur.c, w);
  if (!c) return wrong('c', `I can\u2019t read \u201c${cur.c.trim()}\u201d. Type what ${says} makes.`);
  const short = got.a.short && got.b.short;
  const letter = termText({ k: sheet.k, v: rat(1) });
  const made = sum(sheet, a.t, b.t);
  if (w.mode === 'step') {
    if (!sameTerm(c.t, made)) {
      const signs = Math.sign(a.t.v.p) === Math.sign(b.t.v.p);
      return wrong('c', `${says} doesn\u2019t make ${termText(c.t)}. ${signs ? 'Both have the same sign, so add them and keep the sign.' : 'They have different signs, so find how far apart they are, and keep the sign of the one that is further from 0.'}`);
    }
    if (c.short && !short) return wrong('c', `${says} is still made of ${letter} terms, so ${letter} goes with the ${termText(c.t).replace(letter, '')} too.`);
  }
  const written = (t, text) => ({ t, text: /^[-\u2212]?\d+\/\d+$/.test(text.trim()) ? text.trim().replace('-', MINUS) : termText(t) });
  sheet.rows.push({ a, b, c: written(c.t, cur.c) });
  sheet.cur = fresh(sheet);
  return { msg: '' };
}

/** Takes back the open line, or opens the last line that was done again. Returns false if there is nothing to take back. */
export function takeBack(sheet) {
  if (started(sheet)) { sheet.cur = fresh(sheet); return true; }
  const row = sheet.rows.pop();
  if (!row) return false;
  sheet.cur = { a: row.a.text, b: row.b.text, c: row.c.text };
  return true;
}
