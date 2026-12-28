// The "Show your work" space in the margin beside a step, for the arithmetic behind the algebra. The student adds two
// numbers at a time, in any order, and the last answer is copied into its box in the step as it is typed. It is always
// optional, and nothing in it is checked until the step is.
// No DOM here, so the tests can run it in Node. steps.js says which steps have it, view.js draws it, and page.js
// handles the typing.
//
// A sheet is the work for one box of the step: { id, k, how, terms, lines }.
//   id     the box its answer goes in, such as R1
//   k      what the terms count: 'n' for numbers, 'x' for x terms
//   how    '+' or '-' for what was done to both sides, which is written that way: 6 + (\u221224), or 6 \u2212 24. '*' when the two
//          are multiplied, (\u221210)(\u221224), and '/' when they are divided, 30/6
//   terms  what is worked with: { t, text } each, where text is how it is written on the board (3/6 stays 3/6)
//   lines  one for each time two are added: { a, b, c } as they were typed, or picked in the case of a and b. link says
//          which number a and b came from, so they follow it when it changes. sum is what c was typed for, and n says
//          when the line was last changed. An answer that can be simplified, such as 30/6, has f, and a box after it: r is
//          what it was simplified to, rn says when that was typed, and cut that something in it was crossed out.
// A line opens once the one before it is filled in, right or wrong. On the last line only two numbers are left, so they
// are written already and only what they make is typed. With two terms, that is the only line.
// Fractions with different bottoms have a line before those (over), where each one is written over the same bottom: n0 and
// d0 are the top and the bottom of the first.
import { MINUS, add, clean, isZero, makeTerm, minusTerm, overTerm, rat, readings, sameTerm, termText, timesTerm } from '../../js/lib/terms.js';

const SPOTS = ['a', 'b'];
// Fractions to add that don't have the same bottom: they need writing over one.
const unlike = (terms) => !terms.some((t) => t.v.d || t.k.includes('/')) && new Set(terms.map((t) => t.v.q)).size > 1;
/** A sheet to add up terms that are alike. */
export function sumSheet(id, terms, how = '') {
  return {
    id, k: terms[0].k, how,
    terms: terms.map((t) => ({ t, text: termText(t) })),
    lines: [...(unlike(terms) ? [{ over: true, n: 0 }] : []), ...terms.slice(1).map(() => ({ a: '', b: '', c: '', link: {}, sum: '', n: 0 }))],
  };
}
/** A sheet with one thing to work out: what two terms make when they are multiplied or divided. */
export function askSheet(id, how, a, b) {
  const terms = [a, b].map((t) => ({ t, text: termText(t) }));
  return { id, k: MAKES[how](a, b).k, how, terms, lines: [{ a: '', b: '', c: '', link: {}, sum: '', n: 0 }] };
}
const MAKES = { '*': timesTerm, '/': overTerm };
export const isPair = (sheet) => sheet.terms.length === 2;
const has = (text) => Boolean(String(text ?? '').trim());
const partsOf = (sheet) => sheet.terms.flatMap((_, i) => [`n${i}`, `d${i}`]);
export const touched = (sheet) => sheet.lines.some((line) => (line.over ? partsOf(sheet) : ['a', 'b', 'c']).some((key) => has(line[key])));

// Reads what was typed. For x terms, the numbers in front of them can be added without writing the x.
function read(sheet, text, w) {
  const all = readings(clean(text), w.letters, w.v);
  const t = all.find((q) => q.k === sheet.k) ?? all[0];
  if (!t) return null;
  return !MAKES[sheet.how] && t.k === 'n' && sheet.k !== 'n' && !isZero(t) ? { t: { k: sheet.k, v: t.v }, short: true } : { t, short: false };
}
// A fraction stays as it was typed, but 8/1 is written 8.
const written = (t, text) => ({ t, text: /^[-\u2212]?\d+\/(?!0*1$)\d+$/.test(text.trim()) ? text.trim().replace('-', MINUS) : termText(t) });
// The fractions of a sheet as they were written over the same bottom, or null until every box has a number.
function rewritten(sheet, line) {
  const whole = (key) => (/^\d{1,6}$/.test(String(line[key] ?? '').trim()) ? Number(line[key]) : NaN);
  const out = sheet.terms.map(({ t }, i) => {
    const [n, d] = [whole(`n${i}`), whole(`d${i}`)];
    const minus = t.v.p < 0;
    return n >= 0 && d > 0 ? { t: makeTerm(t.k, rat(minus ? -n : n, d)), text: `${minus ? MINUS : ''}${n}/${d}${t.k === 'n' ? '' : termText({ k: t.k, v: rat(1) })}` } : null;
  });
  return out.every(Boolean) ? out : null;
}

/**
 * The lines that are open: { line, last, pool, at, a, b, c } each. pool is what is left to add ({ t, text, from }), at says
 * where a and b are in it, and a, b and c are { t, text }, or undefined when they are missing or don't fit. The line for
 * fractions is only { line, over, pool }, where over is what they were written as.
 */
export function openLines(sheet, w) {
  const out = [];
  let pool = sheet.terms.map((q, i) => ({ ...q, from: `t${i}` }));
  for (const [i, line] of sheet.lines.entries()) {
    if (line.over) {
      const over = rewritten(sheet, line);
      out.push({ line, over, pool });
      if (!over) break;
      pool = over.map((q, n) => ({ ...q, from: `t${n}` }));
      continue;
    }
    const last = i === sheet.lines.length - 1;
    const at = last ? { a: 0, b: 1 } : {};
    if (!last) {
      for (const key of SPOTS) {
        if (!has(line[key])) continue;
        const free = (test) => pool.findIndex((q, n) => n !== at.a && test(q));
        const linked = line.link[key] ? free((q) => q.from === line.link[key]) : -1;
        const typed = linked < 0 && read(sheet, line[key], w);
        const n = linked >= 0 ? linked : typed ? free((q) => sameTerm(q.t, typed.t)) : -1;
        if (n >= 0) at[key] = n;
      }
    }
    const [a, b] = SPOTS.map((key) => pool[at[key]]);
    const [c, r] = ['c', 'r'].map((key) => {
      const got = has(line[key]) ? read(sheet, line[key], w) : null;
      return got && { ...written(got.t, line[key]), short: got.short };
    });
    out.push({ line, last, pool, at, a, b, c, r });
    if (!a || !b || !c) break;
    const rest = pool.filter((_, n) => n !== at.a && n !== at.b);
    rest.splice(Math.min(at.a, at.b), 0, { t: c.t, text: c.text, from: `l${i}` });
    pool = rest;
  }
  return out;
}
/** What is typed as the answer of the whole sheet, or '' while its last line isn't open. */
export function totalOf(sheet, w) {
  const { last, line } = openLines(sheet, w).at(-1);
  return !last ? '' : has(line.r) || isSimplifying(line) ? line.r : line.c;
}
/** Whether the second box has what the answer is now, so the first one doesn't count by itself any more. */
export const isSimplifying = (line) => Boolean(line.f && (line.cut || line.rn));
export const isFull = (sheet, w) => { const { last, line, c, r } = openLines(sheet, w).at(-1); return Boolean(last && c && (r || !isSimplifying(line))); };

const sumOf = ({ a, b }) => (a && b ? `${a.text}|${b.text}` : '');
/** After a change: numbers that came from a line follow it, and an answer that was typed for other numbers goes away. */
function settle(sheet, w) {
  for (let i = 0; i < sheet.lines.length; i++) {
    const now = openLines(sheet, w)[i];
    if (!now) return;
    if (now.line.over) continue;
    for (const key of now.last ? [] : SPOTS) {
      const from = now[key]?.from;
      if (from && from === now.line.link[key] && (sheet.lines[0].over || !sameTerm(read(sheet, now.line[key], w).t, now[key].t))) now.line[key] = now[key].text;
    }
    if (has(now.line.c) && now.line.sum !== sumOf(now)) now.line.c = '';
  }
}
/** Types in a line: key is a, b, c or r, or a top or bottom such as n0. */
export function typeIn(sheet, i, key, text, w) {
  const line = sheet.lines[i];
  line[key] = text;
  w.typed = (w.typed ?? 0) + 1;
  if (key === 'r') { line.rn = w.typed; return; }
  line.n = w.typed;
  if (line.over) { settle(sheet, w); return; }
  if (key !== 'c') delete line.link[key];
  const now = openLines(sheet, w)[i];
  if (!now) return;
  if (key === 'c') line.sum = sumOf(now);
  else if (now[key]) line.link[key] = now[key].from;
  // An answer that was there before its two numbers were belongs to them.
  if (key !== 'c' && !line.sum) line.sum = sumOf(now);
  settle(sheet, w);
}
/** Puts a number that is left in a line, or takes it out again. */
export function tapNumber(sheet, i, n, w) {
  const line = sheet.lines[i];
  const { pool, at } = openLines(sheet, w)[i];
  const on = SPOTS.find((key) => at[key] === n);
  const key = on ?? (has(line.a) ? 'b' : 'a');
  typeIn(sheet, i, key, on ? '' : pool[n].text, w);
  if (!on) line.link[key] = pool[n].from; // of two numbers that are the same, the one that was tapped
}
/** Takes back a line: its answer, and after that the numbers in it. Returns false if there was nothing. */
export function takeBack(sheet, i, w) {
  const line = sheet.lines[i];
  const { n } = line;
  if (line.over) {
    const parts = partsOf(sheet).filter((key) => has(line[key]));
    for (const key of parts) line[key] = '';
    line.n = 0;
    return parts.length > 0;
  }
  if (line.rn) { Object.assign(line, { r: '', rn: 0 }); return true; }
  if (has(line.c)) typeIn(sheet, i, 'c', '', w);
  else if (has(line.a) || has(line.b)) Object.assign(line, { a: '', b: '', link: {}, sum: '' });
  else return false;
  line.n = has(line.a) || has(line.b) ? n : 0;
  return true;
}

const list = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
/**
 * Terms in a row, as in 1/2 \u2212 1/3. Under both sides it is written as it was done: 6 + (\u221224), or 6 \u2212 (\u221224). body
 * writes one without its sign.
 */
export function joined(sheet, items, body) {
  return items.map((q, i) => {
    const minus = q.t.v.p < 0;
    if (!i) return `${minus ? MINUS : ''}${body(q, i)}`;
    if (sheet.how === '+' && minus) return ` + (${MINUS}${body(q, i)})`;
    if (sheet.how === '-' && !minus) return ` ${MINUS} (${MINUS}${body(q, i)})`;
    return ` ${minus ? MINUS : '+'} ${body(q, i)}`;
  }).join('');
}
/**
 * Two of the numbers as a sum: 13 + 2, or 15 + (\u221280). A pair is written as it is in the step, with 9x \u2212 7x when that is
 * more than 0. write turns { t, text } into text or HTML.
 */
export function sumText(sheet, a, b, write = (q) => q.text) {
  if (sheet.how === '/') return `${write(a)} \u00f7 ${b.t.v.p < 0 ? `(${write(b)})` : write(b)}`;
  if (sheet.how === '*') return [a, b].map((q) => `(${q.t.v.p < 0 ? '' : '+'}${write(q)})`).join('');
  const size = (q) => (q.t.v.p < 0 ? write({ t: minusTerm(q.t), text: q.text.replace(/^[-\u2212]/, '') }) : write(q));
  if (sheet.how) return joined(sheet, [a, b], size);
  if (b.t.v.p >= 0) return `${write(a)} + ${write(b)}`;
  if (!isPair(sheet) || add(a.t.v, b.t.v).p <= 0) return `${write(a)} + (${write(b)})`;
  return `${write(a)} ${MINUS} ${size(b)}`;
}
/**
 * The same sum without the parentheses: 19/6 + 11/6 for 19/6 \u2212 (\u221211/6), and 2 \u2212 3 for 2 + (\u22123). '' if it is
 * written that way already, or isn't a sum. body writes a term without its sign.
 */
export function plainSum(sheet, items, body) {
  return !MAKES[sheet.how] && sumText(sheet, ...items).includes('(') ? joined({ how: '' }, items, body) : '';
}
export const makes = (sheet, { a, b }) => (MAKES[sheet.how] ? MAKES[sheet.how](a.t, b.t) : makeTerm(sheet.k, add(a.t.v, b.t.v)));

// The same for the line where fractions are written over the same bottom.
function overOff(sheet, line, w) {
  const off = (key, msg, slip = false) => ({ key, msg, slip });
  const text = (key) => String(line[key] ?? '').trim();
  for (const key of partsOf(sheet)) if (!/^\d{1,6}$/.test(text(key))) return off(key, text(key) ? `I can\u2019t read \u201c${text(key)}\u201d. Type a whole number.` : 'Write each fraction over the same bottom number first.', true);
  const parts = sheet.terms.map((q, i) => ({ v: q.t.v, n: Number(text(`n${i}`)), d: Number(text(`d${i}`)) }));
  const zero = parts.findIndex((q) => !q.d);
  if (zero >= 0) return off(`d${zero}`, 'The bottom of a fraction can\u2019t be 0.');
  if (w.mode !== 'step') return null;
  const odd = parts.findIndex((q) => q.d !== parts[0].d);
  if (odd >= 0) return off(`d${odd}`, 'The bottoms have to match before the tops can be added.');
  const wrong = parts.findIndex(({ v, n, d }) => n * v.q !== Math.abs(v.p) * d);
  if (wrong < 0) return null;
  return off(`n${wrong}`, `That changes the size of ${termText({ k: 'n', v: rat(Math.abs(parts[wrong].v.p), parts[wrong].v.q) })}. Multiply its top by the same number as its bottom.`);
}
// Why an answer isn't what two terms make when they are multiplied or divided, or ''.
function askOff(sheet, { a, b, c }) {
  const [want, got] = [makes(sheet, { a, b }), c.t];
  const letters = (t) => (t.k === 'n' ? '' : termText(makeTerm(t.k, rat(1))));
  const same = (p, q) => sameTerm({ k: 'n', v: p.v }, { k: 'n', v: q.v });
  if (sameTerm(want, got)) return '';
  const over = sheet.how === '/';
  if (want.k !== got.k) {
    if (!letters(want)) return over && letters(a.t) ? `The ${letters(a.t)} cancels.` : `There is no letter there to ${over ? 'divide' : 'multiply'}.`;
    return over ? `The ${letters(want)} is still there, so it goes in the answer.` : `The ${letters(want)} is multiplied too, so it goes in the answer.`;
  }
  if (same(minusTerm(want), got)) return `Look at the signs: ${want.v.p < 0 ? 'different signs make a negative' : 'the same signs make a positive'}.`;
  if (!over) return 'Multiply the numbers, and then look at the signs.';
  if (a.t.v.q > 1 || b.t.v.q > 1) return `Dividing by ${b.text} is the same as multiplying by ${termText(overTerm({ k: 'n', v: rat(1) }, b.t))}. Multiply the tops, and then the bottoms.`;
  const [top, bottom] = [a, b].map((q) => (q.t.v.q === 1 ? Math.abs(q.t.v.p) : 0));
  return `${top && bottom && top % bottom === 0 ? `How many times does ${bottom} go into ${top}? You can also` : 'You can'} tap a number to split it, and cross out what matches.`;
}
// What is wrong with an open line, as { key, msg, slip }, or null. slip: it isn't finished, or can't be read, so it isn't
// a wrong answer. Only work that is checked at each step is told that an answer is off.
function lineOff(sheet, now, w) {
  const { line, last, pool, at } = now;
  const off = (key, msg, slip = true) => ({ key, msg, slip });
  if (line.over) return overOff(sheet, line, w);
  const what = sheet.k === 'n' ? 'numbers' : 'terms';
  if (!last) {
    if (!has(line.a) && !has(line.b)) return off('a', `Pick two ${what} to add: tap them, or type them in.`);
    for (const key of SPOTS) {
      if (!has(line[key])) return off(key, 'What are you adding to it? Tap it, or type it in.');
      if (now[key]) continue;
      const got = read(sheet, line[key], w);
      if (!got) return off(key, `I can\u2019t read \u201c${line[key].trim()}\u201d. Type one of the ${what} that are left.`);
      const { t } = got;
      const other = pool.find((q) => sameTerm(q.t, minusTerm(t)));
      if (key === 'b' && now.a && sameTerm(t, pool[at.a].t)) return off(key, `There is only one ${termText(t)} left to add.`);
      if (other) return off(key, `The sign goes with it: that one is ${other.text}, not ${termText(t)}.`);
      return off(key, `${termText(t)} isn\u2019t one of the ${what} left. You still have ${list(pool.map((q) => q.text))} to add.`);
    }
  }
  const says = sumText(sheet, now.a, now.b);
  if (!has(line.c)) return off('c', `What does ${says} make?`);
  if (!now.c) return off('c', `I can\u2019t read \u201c${line.c.trim()}\u201d. Type what ${says} makes.`);
  if (w.mode !== 'step') return null;
  const [a, b] = [now.a.t, now.b.t];
  if (MAKES[sheet.how]) {
    const why = askOff(sheet, now);
    return why ? off('c', `${says} doesn\u2019t make ${now.c.text}. ${why}`, false) : null;
  }
  if (!sameTerm(now.c.t, makes(sheet, now))) {
    const signs = Math.sign(a.v.p) === Math.sign(b.v.p);
    return off('c', `${says} doesn\u2019t make ${termText(now.c.t)}. ${signs ? 'Both have the same sign, so add them and keep the sign.' : 'They have different signs, so find how far apart they are, and keep the sign of the one that is further from 0.'}`, false);
  }
  const letter = termText({ k: sheet.k, v: rat(1) });
  const short = !last && SPOTS.every((key) => read(sheet, line[key], w)?.short);
  if (now.c.short && !short) return off('c', `${says} is still made of ${letter} terms, so ${letter} goes with the ${termText(now.c.t).replace(letter, '')} too.`);
  return null;
}
// The same for what a fraction was simplified to.
function simpleOff(sheet, { line, last, c, r }, w) {
  const off = (msg, slip = true) => ({ key: 'r', msg, slip });
  if (!last || !c || !isSimplifying(line)) return null;
  if (!has(line.r)) return off(`What is left of ${c.text}?`);
  if (!r) return off(`I can\u2019t read \u201c${line.r.trim()}\u201d. Type what is left of ${c.text}.`);
  if (w.mode !== 'step') return null;
  if (!sameTerm(r.t, c.t)) return off(`${c.text} doesn\u2019t simplify to ${r.text}. Divide the top and the bottom by the same number, and keep the sign.`, false);
  const letter = termText({ k: sheet.k, v: rat(1) });
  return r.short && !c.short ? off(`${c.text} still has ${letter} in it, so ${letter} goes with the ${r.text} too.`) : null;
}
/** Everything wrong in a sheet, at most one thing in a line: { i, key, msg, slip } each. */
export function checkSheet(sheet, w) {
  return openLines(sheet, w).flatMap((now, i) => { const off = lineOff(sheet, now, w) ?? simpleOff(sheet, now, w); return off ? [{ i, ...off }] : []; });
}
