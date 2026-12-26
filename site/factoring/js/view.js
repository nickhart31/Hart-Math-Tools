// Turns the work into rows for the chalkboard. No DOM, unit tested.
//
// A row has a key that stays the same from when it is first shown, so going on writes only what is new.
import { linearText, multiply, num, openPrimes, pairsOf, polyText, primesOf, readLinear, readNumber } from './factor.js';
import { noteFor, titleOf } from './coach.js';

const X = '<i class="es-var">x</i>';
/** Plain math as board HTML: a real x, and a raised 2. */
export const math = (text) => String(text).replace(/x/g, X).replace(/²/g, '<sup>2</sup>');
const inside = (n) => (n < 0 ? `(${num(n)})` : String(n));
const around = (outer, html) => (outer > 1 ? `${outer}(${html})` : html);
const sign = (n) => (n < 0 ? '−' : '+');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`);

/** What was typed, written the way it goes on the board. */
function chalked(text, plus) {
  const n = readNumber(text);
  if (n !== null) return plus ? `${sign(n)} ${Math.abs(n)}` : num(n);
  const f = readLinear(text);
  return f ? math(linearText(f)) : esc(text);
}

/** The rows for the whole work. */
export function boardRows(work) {
  const rows = [];
  work.steps.forEach((step, i) => {
    const part = i + 1;
    const live = !step.done;
    const vals = live ? work.vals : step.vals;
    const add = (id, html, more = {}) => rows.push({ key: `${part}:${id}`, part, kind: 'line', html, ...more });
    // A box to type in, which turns into chalk on the same line.
    const box = (id, label, { cls = '', plus = false, hidden = false, open = live } = {}) => {
      if (!open) return `<span class="sw-box sw-set ${cls}"><span>${chalked(vals[id], plus)}</span></span>`;
      const bad = work.bad.includes(id) ? ' aria-invalid="true"' : '';
      return `<span class="sw-slot"${hidden ? ' hidden' : ''}><input class="sw-box ${cls}" type="text" data-slot="${id}" value="${esc(vals[id])}" aria-label="${label}"${bad} maxlength="9" autocomplete="off" autocapitalize="off" spellcheck="false"></span>`;
    };
    rows.push({ key: `${part}:head`, part, kind: 'head', no: part, title: math(titleOf(step)), step, live, note: live ? '' : math(noteFor({ ...step, inside: work.steps[i + 1]?.group?.inside }, work.answer)) });
    const { a, b, c } = step.poly;
    const whole = around(step.outer, math(polyText(step.poly)));
    // The two clues stay in sight while the student looks for the pair.
    const goal = () => {
      add('poly', whole);
      add('goal', `Find two numbers that <b class="fa-times">multiply to ${num(step.product)}</b>${a === 1 ? '' : ' (a\u00a0·\u00a0c)'} and <b class="fa-plus">add to ${num(b)}</b>`, { words: true });
    };
    switch (step.kind) {
      case 'common':
        add('poly', whole);
        add('g', step.none ? 'Common factor: none' : `Common factor: ${box('g', 'The common factor', { open: live && !step.g })}`, { live: live && !step.g });
        if (step.g) {
          const term = (k, unit, label) => (step.poly[k] ? `${k === 'a' ? '' : ` ${sign(step.poly[k])} `}${box(k, label, { cls: 'fa-n' })}${unit}` : '');
          const left = `${term('a', math('x²'), 'The number in front of x squared')}${term('b', X, 'The number in front of x')}${term('c', '', 'The last number')}`;
          add('left', `${step.outer > 1 ? `${step.outer} · ` : ''}${step.g}(${left})`, { live });
        }
        break;
      case 'product':
        add('poly', whole);
        add('ac', `a · c = ${a} · ${inside(c)} = ${box('ac', 'a times c')}`, { live });
        break;
      case 'primes': {
        goal();
        const open = openPrimes(vals, step.product);
        const boxes = primesOf(step.product).map((_, k) => `<span class="fa-prime"${k < open ? '' : ' hidden'}>${k ? ' · ' : ''}${box(`p${k}`, `Prime factor ${k + 1}`, { cls: 'fa-n' })}</span>`).join('');
        add('primes', `${Math.abs(step.product)} = ${boxes}`, { live });
        break;
      }
      case 'pairs': {
        if (work.steps[i - 1]?.kind !== 'primes') goal();
        const row = (times, plus) => `<span class="fa-pair"><span>${times}</span><span>${plus}</span></span>`;
        add('names', row(`<b class="fa-times">multiply to ${num(step.product)}</b>`, `<b class="fa-plus">add to ${num(b)}</b>`), { words: true });
        step.found.forEach(([m, n], k) => {
          const html = row(`${num(m)} · ${inside(n)} = ${num(step.product)}`, `${num(m)} + ${inside(n)} = <b>${num(m + n)}</b>`);
          add(`pair${k}`, live ? `<button type="button" class="fa-pick" data-pair="${k}" aria-label="${num(m)} and ${num(n)}, which add to ${num(m + n)}">${html}</button>`
            : `<span class="fa-pick${k === step.chosen ? ' fa-boxed' : ''}">${html}</span>`, { live });
        });
        if (live && step.found.length < pairsOf(step.product).length) {
          add('new', row(`${box('m', 'First number', { cls: 'fa-n' })} · ${box('n', 'Second number', { cls: 'fa-n' })}`, `sum ${box('s', 'Their sum', { cls: 'fa-n' })}`), { live, words: true });
        }
        break;
      }
      case 'split':
        add('poly', whole);
        add('split', around(step.outer, `${math(polyText({ a, b: 0, c: 0 }))} ${box('m', 'The first number, with its sign', { cls: 'fa-n', plus: true })}${X} ${box('n', 'The second number, with its sign', { cls: 'fa-n', plus: true })}${X} ${sign(c)} ${Math.abs(c)}`), { live });
        break;
      case 'group': {
        const [m, n] = step.pair;
        const outer = (html) => (step.outer > 1 ? `${step.outer}[${html}]` : html);
        add('groups', outer(`(${math(polyText({ a, b: m, c: 0 }))}) + (${math(polyText({ a: 0, b: n, c }))})`));
        add('out', outer(`${box('o1', 'What comes out of the first group', { cls: 'fa-n' })}(${box('i1', 'What is left of the first group', { cls: 'fa-wide' })}) ${box('o2', 'What comes out of the second group, with its sign', { cls: 'fa-n', plus: true })}(${box('i2', 'What is left of the second group', { cls: 'fa-wide' })})`), { live });
        break;
      }
      default: {
        const k = step.outer > 1 ? box('k', 'What goes in front', { cls: 'fa-n' }) : '';
        const factor = (id, which) => (a === 1 ? `(${X} ${box(id, `The number in the ${which} factor, with its sign`, { cls: 'fa-n', plus: true })})` : `(${box(id, `The ${which} factor`, { cls: 'fa-wide' })})`);
        add('answer', `<span class="${work.done ? 'fa-boxed' : ''}">${k}${factor('f1', 'first')}${factor('f2', 'second')}</span>`, { live });
      }
    }
  });
  if (work.done) rows.push(...checkRows(work));
  return rows;
}

// The factors multiplied back, once the problem is finished.
function checkRows(work) {
  const part = work.steps.length + 1;
  const [f, g] = work.answer;
  const product = multiply(f, g);
  const four = [[f.x * g.x, 'x²'], [f.x * g.n, 'x'], [f.n * g.x, 'x'], [f.n * g.n, '']]
    .map(([n, unit], i) => `${i ? ` ${sign(n)} ` : ''}${Math.abs(n) === 1 && unit ? '' : Math.abs(n)}${math(unit)}`).join('');
  const line = (id, html) => ({ key: `${part}:${id}`, part, kind: 'line', html });
  const tick = ' <span class="es-tick" aria-label="checks">✓</span>';
  const rows = [
    { key: `${part}:head`, part, kind: 'head', check: true, title: 'Check: multiply it back', note: 'Multiply each term in the first factor by each term in the second.' },
    line('four', `(${math(linearText(f))})(${math(linearText(g))}) = ${four}`),
    line('three', `= ${math(polyText(product))}${work.outer > 1 ? '' : tick}`),
  ];
  if (work.outer > 1) rows.push(line('outer', `${work.outer}(${math(polyText(product))}) = ${math(polyText(work.poly))}${tick}`));
  return rows;
}

/** How many rows at the start are already on the board. */
export function sameRows(before, after) {
  let n = 0;
  while (n < before.length && n < after.length && before[n].key === after[n].key) n++;
  return n;
}
