// Turns the work (work.js) into rows for the chalkboard. No DOM, unit tested.
//
// A row is { key, part, kind, l, r, live }: what goes left and right of its = sign. A row keeps its key from when it is first
// shown, so going on writes only what is new. live rows have something to tap or to type in.
import { deriveTerms, writeTerm } from '../../calculus-steps/js/functions.js';
import { compose, inU } from './chain.js';
import { PIECE, calcValue, checkSlope, combined, isDone, isOne, leadNeedsParens, piecesOf, powerOf, ruleOf, startOf, stepOf, sumText, termText, tidied } from './work.js';
import { noteFor, titleOf } from './coach.js';

const MINUS = '−';
const X = '<i class="es-var">x</i>';
const num = (n) => (n < 0 ? MINUS + Math.abs(n) : String(n));
const signed = (n) => `(${n < 0 ? MINUS : '+'}${Math.abs(n)})`;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
const up = (n) => `<sup>${num(n)}</sup>`;
const FR = (top, bottom) => `<span class="es-frac"><span>${top}</span><span>${bottom}</span></span>`;
const BIG = (top, bottom) => `<span class="es-frac es-bigfrac"><span>${top}</span><span>${bottom}</span></span>`;
const slash = (html) => `<span class="v4-slash">${html}</span>`;

/** A term without its sign, as HTML. */
export const bodyHtml = (t) => (t.neg ? `${Math.abs(t.k) === 1 ? '' : Math.abs(t.k)}${X}${up(t.fs[0].p)}` : writeTerm(t).html);
const termHtml = (t) => (t.k < 0 ? MINUS : '') + bodyHtml(t);
/** Plain math as HTML, for titles and what Delta's notes repeat: a real x. */
export const math = (text) => esc(text).replace(/(?<![a-z&#])[xu](?![a-z])/g, (v) => (v === 'x' ? X : '<i>u</i>'));

// Parts with the signs between them. A part is { neg, html }, or { html, box } for one whose sign is typed in that box: the +
// before it goes away for a negative (page.js does that as it is typed).
export const isMinus = (text) => /^\s*[-−]/.test(text ?? '');
const join = (parts) => parts.map(({ neg, html, minus, box }, i) => `<span class="sw-part">${i ? (box ? `<span class="sw-join${minus ? ' sw-later' : ''}" data-join="${box}">+</span> ` : neg ? `${MINUS} ` : '+ ') : neg ? MINUS : ''}${html}</span>`).join(' ');
const plain = (t) => ({ neg: t.k < 0, html: bodyHtml(t) });
export const sumHtml = (terms) => (terms.length ? join(terms.map(plain)) : '0');
const paren = (html) => `(${html})`;
const over = (top, bottom) => (bottom ? BIG(top, `${paren(sumHtml(bottom))}<sup>2</sup>`) : top);

// One term of f′ before its numbers are multiplied: 3(4)x³, or 2(cos x). boxes are in the places that are typed.
function rawPart({ k, of, by }, i, { m, p, d, one } = {}) {
  const size = Math.abs(k);
  if (!by) return { html: d ?? '0' };
  if (powerOf({ fs: [of] }) !== null) {
    const exponent = p ? `<span class="swc-up">${p}</span>` : up(of.p - 1);
    const front = m ?? num(of.p);
    if (one) return { neg: k < 0, html: `${size === 1 ? '' : size}${k === 1 ? front : paren(front)}${paren(one)}` };
    return { neg: k < 0, html: `${size === 1 ? '' : size}${k === 1 && (m || of.p > 0 || !i) ? front : paren(front)}${X}${exponent}` };
  }
  const inside = d ?? termHtml(by);
  return { neg: k < 0, html: `${size === 1 ? '' : size}${k === 1 && !d && (by.k > 0 || !i) ? inside : paren(inside)}` };
}
const withU = (html) => inU(html.replaceAll(X, '<i class="es-var">u</i>'));
// A function with its inside. box(i) is what to write for the inside in its i-th place instead, and lead what is in front.
function around({ t, inner }, { box, lead, mark } = {}) {
  return compose(t, (i) => (box ? { text: '', html: box(i), raised: `<span class="swc-up">${box(i)}</span>` } : { text: '', html: sumHtml(inner) }), lead === undefined ? null : { text: lead, html: lead }, mark).html;
}
// f′(u) times u′, in the order the student put them.
function linkedHtml(e, outside = e.form === 'linked' ? withU(termHtml(e.t)) : around(e), by = sumHtml(e.by)) {
  const both = [outside, by].map((q) => `<span class="sw-part">${paren(q)}</span>`);
  return (e.swap ? both.reverse() : both).join('');
}
/** An expression as HTML, as it is before anything is done to it. */
export function exprHtml(e) {
  switch (e.form) {
    case 'prod': return [e.f, e.g].map((q) => `<span class="sw-part">${paren(sumHtml(q))}</span>`).join('');
    case 'quot': return BIG(sumHtml(e.f), sumHtml(e.g));
    case 'chain': return around(e);
    case 'linked': case 'comp': return linkedHtml(e);
    case 'front': { const html = sumHtml(e.lead); return around(e, { lead: leadNeedsParens(e) ? paren(html) : html }); }
    case 'raw': return join(e.terms.map((t, i) => rawPart(t, i)));
    case 'pairs': return over(e.pairs.map((p) => `<span class="sw-part">${p.map((q) => paren(sumHtml(q))).join('')}</span>`).join(e.bottom ? ` ${MINUS} ` : ' + '), e.bottom);
    case 'minus': return over(`${sumHtml(e.a)} ${MINUS} <span class="sw-part">${paren(sumHtml(e.b))}</span>`, e.bottom);
    default: return over(sumHtml(e.terms), e.bottom);
  }
}

// A group of like terms, its box in the next line and its work in the margin have one color.
const COLORS = ['sw-of-x', 'sw-of-n', 'swc-of-m'];
const RINGS = ['data-ring="x"', 'data-box="n"', 'data-ring="m"'];
const colorOf = (i) => COLORS[i % COLORS.length];
const tile = (pick, html, label, { on = false, cls = '' } = {}) => `<button type="button" class="sw-tile sw-pick ${cls}" data-pick="${pick}" aria-pressed="${on}" aria-label="${esc(label)}">${html}</button>`;

// A number in the line above that can be tapped to go in the box the student is on.
const give = (n) => `<button type="button" class="swc-give" data-give="${num(n)}" aria-label="Put ${num(n)} in the box">${num(n)}</button>`;
// A power of x with its numbers to tap. x is x¹ here, so there is an exponent to bring down.
const giveHtml = (t, power = true) => (t.fs.length === 1 && powerOf(t) !== null ? `${Math.abs(t.k) === 1 ? '' : give(Math.abs(t.k))}${X}<sup>${power ? give(t.fs[0].p) : num(t.fs[0].p)}</sup>` : bodyHtml(t));

/** The rows for the whole work. */
export function boardRows(w) {
  const rows = [];
  const { name } = w.problem;
  const whole = (d) => `<i>${name}</i>${d ? '′' : ''}(${X})`;
  const line = (part, id, l, r, more = {}) => rows.push({ key: `${part}:${id}`, part, kind: 'eq', l, r, ...more });
  w.steps.forEach((step, n) => stepRows(w, step, n + 1, rows, line, whole));
  const part = w.steps.length + 1;
  if (w.phase === 'pick') {
    rows.push({ key: `${part}:head`, part, kind: 'head', no: part, title: 'What would you do next?', live: true, note: '' });
    line(part, 'start', whole(w.expr.d), exprHtml(w.expr));
  } else if (isDone(w)) {
    rows.push({ key: `${part}:head`, part, kind: 'head', final: true, title: 'The derivative', note: '' });
    line(part, 'answer', whole(true), exprHtml(w.expr), { answer: true });
    checkRows(w, part + 1, rows, name);
  }
  return rows;
}

function stepRows(w, step, part, rows, line, whole) {
  const { from, stages } = step;
  const now = step === stepOf(w);
  const at = now ? step.at : stages.length;
  const head = { key: `${part}:head`, part, kind: 'head', no: part, title: titleOf(step), step, live: now, note: now ? '' : math(noteFor(step)), margin: '' };
  rows.push(head);
  // The boxes of a stage: open ones to type in, or what was typed as plain chalk.
  const boxIn = (stage) => {
    const live = now && stages[at] === stage;
    return (id, label, cls = 'swc-wide', own = '') => {
      const box = stage.boxes.find((b) => b.id === id);
      if (!live) return `<span class="sw-box sw-set ${own}"><span>${box.type === 'num' ? num(box.want) : box.want.length ? termHtml(box.want[0]) : '0'}</span></span>`;
      const bad = w.bad.includes(id) ? ' aria-invalid="true"' : '';
      return `<span class="sw-slot"><input class="sw-box ${cls} ${own}" type="text" id="swc-${id}" data-slot="${id}" data-type="${box.type}" value="${esc(w.vals[id])}" aria-label="${esc(label)}"${bad} maxlength="${box.type === 'num' ? 6 : 28}" autocomplete="off" autocapitalize="off" spellcheck="false"></span>`;
    };
  };
  // A box with its own sign, as a part of a line.
  const typed = (stage, id, label, own = '') => {
    const live = now && stages[at] === stage;
    const box = stage.boxes.find((b) => b.id === id);
    if (live) return { html: boxIn(stage)(id, label, 'swc-wide', own), box: id, minus: isMinus(w.vals[id]) };
    const [t] = box.want;
    return t ? { neg: t.k < 0, html: `<span class="sw-box sw-set ${own}"><span>${bodyHtml(t)}</span></span>` } : { html: `<span class="sw-box sw-set ${own}"><span>${step.to?.terms?.length ? slash('0') : '0'}</span></span>` };
  };
  const start = (html, live = false) => line(part, 'start', whole(from.d), html, { live });
  const shows = (i) => at >= i;
  const open = (i) => now && at === i;

  switch (step.move) {
    case 'terms': {
      const [rules, bring] = stages;
      start(join(from.terms.map((t, i) => {
        const found = at > 0 || rules.done.includes(i);
        const on = open(0) && rules.at === i;
        const body = bodyHtml(t);
        const html = on ? `<span class="v4-c" data-ring="x">${body}</span>` : open(0) && !found ? tile(i, body, termText(t)) : open(1) ? giveHtml(t) : body;
        return { neg: t.k < 0, html: `<span class="swc-tagged"><span>${html}</span><small>${found ? ruleOf(t).label : on ? 'Which rule?' : '\u00a0'}</small></span>` };
      })), open(0));
      if (!shows(1)) break;
      const box = boxIn(bring);
      line(part, 'bring', whole(true), join(from.terms.map((t, i) => {
        const has = (id) => bring.boxes.some((b) => b.id === id);
        const text = termText(t);
        const places = open(1) ? {
          m: has(`m${i}`) && box(`m${i}`, `What comes down in front, for ${text}`, 'swc-n'), p: has(`p${i}`) && box(`p${i}`, `The new exponent, for ${text}`, 'swc-n'),
          d: has(`d${i}`) && box(`d${i}`, t.fs.length ? `The derivative of ${termText({ ...t, k: 1 })}` : `The derivative of ${text}`, t.fs.length ? 'swc-wide' : 'swc-n'),
        } : {};
        const by = t.fs.length ? bring.boxes.find((b) => b.id === `d${i}`)?.want[0] ?? { k: t.fs[0].p, fs: [] } : null;
        const clean = Object.fromEntries(Object.entries(places).filter(([, v]) => v));
        const made = rawPart({ k: t.k, of: t.fs[0], by }, i, clean);
        // A 0 that is dropped right away is crossed out here.
        return !by && step.to?.form === 'sum' ? { html: slash(made.html) } : made;
      })), { live: open(1) });
      break;
    }
    case 'product': case 'quotient': {
      start(exprHtml(from));
      const [pieces, build] = stages;
      const all = piecesOf(from);
      const piece = (id, html) => (open(1) ? tile(id, html, `${PIECE[id]}, which is ${sumText(all[id])}`) : html);
      for (const id of ['f', 'g']) {
        const big = id.toUpperCase();
        line(part, id, `<i>${id}</i>`, piece(id, sumHtml(from[id])), { live: open(1) });
        line(part, big, `<i>${id}</i>′`, open(0) ? join(from[id].map((t, i) => typed(pieces, `${id}${i}`, `The derivative of ${termText(t)}`))) : piece(big, sumHtml(all[big])), { live: now });
      }
      if (!shows(1)) break;
      const spot = (i) => {
        const q = build.slots[i];
        return paren(q ? sumHtml(all[q]) : `<span class="sw-spot${i === build.slots.length ? ' swc-next' : ''}" role="img" aria-label="${i === build.slots.length ? 'The next piece goes here' : 'An empty place'}"></span>`);
      };
      const two = (i) => `<span class="sw-part">${spot(i)}${spot(i + 1)}</span>`;
      const top = `${two(0)} ${step.move === 'quotient' ? MINUS : '+'} ${two(2)}`;
      line(part, 'build', whole(true), step.move === 'quotient' ? BIG(top, `${spot(4)}<sup>2</sup>`) : top, { live: open(1) });
      break;
    }
    case 'chain': {
      const [, first, links, build] = stages;
      if (open(0)) {
        const mark = (id, html) => tile(id, html, id === 'p' ? `The exponent, ${html}` : 'The outside function');
        const { k } = from.t;
        const lead = Math.abs(k) === 1 ? undefined : (k < 0 ? MINUS : '') + tile('k', Math.abs(k), `${Math.abs(k)}, in front`);
        start(`<span class="swc-apart">${around(from, { box: () => tile('u', sumHtml(from.inner), sumText(from.inner)), lead, mark })}</span>`, true);
        break;
      }
      start(exprHtml(from));
      const all = { u: sumHtml(from.inner), o: withU(termHtml(from.t)), O: withU(termHtml(deriveTerms([from.t])[0])), U: sumHtml(deriveTerms(from.inner)) };
      const names = { u: '<i>u</i>', o: '<i>f</i>(<i>u</i>)', O: '<i>f</i>′(<i>u</i>)', U: '<i>u</i>′' };
      const piece = (id) => (open(3) ? tile(id, all[id], PIECE[id]) : all[id]);
      line(part, 'u', names.u, piece('u'), { live: open(3) });
      line(part, 'o', names.o, open(1) ? boxIn(first)('o', 'The outside, written with u') : piece('o'), { live: now });
      if (!shows(2)) break;
      line(part, 'O', names.O, open(2) ? boxIn(links)('O', 'The derivative of the outside, written with u') : piece('O'), { live: now });
      line(part, 'U', names.U, open(2) ? join(from.inner.map((t, i) => typed(links, `U${i}`, `The derivative of ${termText(t)}`))) : piece('U'), { live: now });
      if (!shows(3)) break;
      const spot = (i) => paren(build.slots[i] ? all[build.slots[i]] : `<span class="sw-spot${i === build.slots.length ? ' swc-next' : ''}" role="img" aria-label="${i === build.slots.length ? 'The next piece goes here' : 'An empty place'}"></span>`);
      line(part, 'build', whole(true), `<span class="sw-part">${spot(0)}${spot(1)}</span>`, { live: open(3) });
      break;
    }
    case 'back': {
      start(now ? linkedHtml(from, undefined, tile('U', sumHtml(from.by), `The derivative of the inside, ${sumText(from.by)}`)) : exprHtml(from), now);
      line(part, 'u', '<i>u</i>', now ? tile('u', sumHtml(from.inner), `u, which is ${sumText(from.inner)}`) : sumHtml(from.inner), { live: now });
      line(part, 'back', whole(true), now ? linkedHtml(from, around(from, { box: () => '<span class="sw-spot swc-next" role="img" aria-label="The inside goes here"></span>' })) : exprHtml(step.to), { live: now });
      break;
    }
    case 'combine': {
      const [like, sums] = stages;
      const body = join(from.terms.map((t, i) => {
        const g = like.groups.findIndex((q) => q.includes(i));
        const found = at > 0 ? g >= 0 : like.found.includes(g);
        const on = open(0) && like.picked.includes(i);
        const html = open(0) && !found ? tile(i, bodyHtml(t), termText(t), { on, cls: 'sw-like' }) : bodyHtml(t);
        return { neg: t.k < 0, html: found || on ? `<span class="v4-c" ${RINGS[g % 3]}>${html}</span>` : html };
      }));
      start(`<span class="swc-roomy">${over(body, from.bottom)}</span>`, open(0));
      if (!shows(1)) break;
      line(part, 'sums', whole(from.d), over(join(combined(from.terms, like.groups).map(({ t, group }) => (group < 0 ? plain(t) : typed(sums, `s${group}`, `What ${sumText(like.groups[group].map((i) => from.terms[i]))} makes`, colorOf(group))))), from.bottom), { live: open(1) });
      break;
    }
    case 'numbers': {
      const stage = stages.at(-1);
      if (from.form === 'comp') {
        start(exprHtml(from));
        const lead = join(from.by.map((t, i) => typed(stage, `n${i}`, `What goes in front for ${termText(t)}`)));
        line(part, 'numbers', whole(true), around(from, { lead: `<span class="${now ? 'swc-lead' : ''}">${leadNeedsParens(from) ? paren(lead) : lead}</span>` }), { live: now });
        break;
      }
      // The 0 is dropped, and an x⁰ turns into the 1 in the next line.
      start(join(from.terms.map((t, i) => { const p = rawPart(t, i); return t.by ? p : { ...p, html: slash(p.html) }; })));
      const ones = stages.length > 1 ? stages[0] : null;
      if (ones) {
        line(part, 'ones', whole(true), join(from.terms.flatMap((t, i) => (t.by ? [rawPart(t, i, isOne(t) ? { one: open(0) ? boxIn(ones)(`o${i}`, 'What x to the 0 is', 'swc-n') : '1' } : {})] : []))), { live: open(0) });
        if (!shows(1)) break;
      }
      line(part, 'numbers', whole(true), join(from.terms.flatMap((t, i) => {
        if (!t.by) return [];
        return [stage.boxes.some((b) => b.id === `n${i}`) ? typed(stage, `n${i}`, `What term ${i + 1} makes`) : plain(tidied(t))];
      })), { live: now });
      break;
    }
    case 'expand': {
      const [stage] = stages;
      const pairs = from.form === 'prod' ? [[from.f, from.g]] : from.pairs;
      start(exprHtml(from));
      const parts = (make) => pairs.map(([a, b], q) => a.flatMap((s, i) => b.map((t, j) => make(s, t, `x${q}_${i}_${j}`))));
      // What is taken away stays together in parentheses, unless it is only one positive term.
      const put = ([a, b = []], [l, r]) => over(from.bottom ? `${join(a)} ${MINUS} ${l}${join(b)}${r}` : join([...a, ...b]), from.bottom);
      const mark = (t) => `(${t.k < 0 ? MINUS : '+'}${bodyHtml(t)})`;
      if (pairs.some(([a, b]) => a.length * b.length > 1)) line(part, 'pairs', '', put(parts((s, t) => ({ html: mark(s) + mark(t) })), ['[', ']']));
      const bare = !now && step.to.form === 'sum';
      line(part, 'expand', whole(from.d), put(parts((s, t, id) => typed(stage, id, `${termText(s)} times ${termText(t)}`)), bare ? ['', ''] : ['(', ')']), { live: now });
      break;
    }
    case 'minus': {
      const [stage] = stages;
      start(exprHtml(from));
      const signed = (t, i) => {
        const id = `b${i}`;
        const value = w.vals[id] ?? '';
        return `<span class="sw-part"><button type="button" class="swc-sign" data-slot="${id}" data-sign value="${value}" aria-label="The sign of ${termText({ ...t, k: Math.abs(t.k) })}: ${{ '+': 'plus', [MINUS]: 'minus' }[value] ?? 'not picked yet'}"${w.bad.includes(id) ? ' aria-invalid="true"' : ''}>${value || '±'}</button> ${bodyHtml(t)}</span>`;
      };
      line(part, 'minus', whole(true), over(now ? `${join(from.a.map(plain))} ${from.b.map(signed).join(' ')}` : sumHtml(step.to.terms), from.bottom), { live: now });
      break;
    }
    default: {
      const [stage] = stages;
      const box = boxIn(stage);
      const fill = now && step.move === 'positive';
      start(fill ? join(from.terms.map((t) => (t.neg ? { neg: t.k < 0, html: giveHtml(t, false) } : plain(t)))) : exprHtml(from));
      line(part, 'write', whole(from.d), join(from.terms.map((t, i) => {
        const text = termText(t);
        if (stage.boxes.some((b) => b.id === `e${i}`)) return { neg: t.k < 0, html: `${Math.abs(t.k) === 1 ? '' : Math.abs(t.k)}${X}<span class="swc-up">${box(`e${i}`, `The exponent that makes ${text}`, 'swc-n')}</span>` };
        if (stage.boxes.some((b) => b.id === `t${i}`)) {
          return { neg: t.k < 0, html: now ? BIG(box(`t${i}`, `The top of ${text} as a fraction`, 'swc-n'), box(`b${i}`, `The bottom of ${text} as a fraction`, 'swc-n')) : FR(num(Math.abs(t.k)), X + (t.fs[0].p === -1 ? '' : up(-t.fs[0].p))) };
        }
        return plain(t);
      })), { live: now });
    }
  }
  if (step.move === 'rewrite' && !now) rows.at(-1).r = exprHtml({ ...step.to });
  head.margin = marginHtml(w, step, at, now);
}

/** "Show your work": the arithmetic behind the boxes. Each answer is the number in front in the step, and typing one fills in the other. */
function marginHtml(w, step, at, now) {
  const sheets = step.stages.slice(0, at + 1).flatMap((stage, i) => (stage.boxes ?? []).flatMap((b, q) => (b.work ?? []).map(({ part, calc, sign, want }) => {
    const live = now && i === at;
    const base = b.v ? '<i class="es-var">u</i>' : X;
    const sum = calc.map((n, k) => (k && n < 0 ? paren(num(n)) : num(n))).join(` ${sign} `);
    // Work on an exponent is written up where the exponent goes: x⁴⁻¹ = x³.
    const up = part === 'p';
    const ask = up ? `${base}<sup>${sum}</sup>` : sign === 'x⁰' ? (want === 1 ? `${base}<sup>0</sup>` : `${num(want)}${base}<sup>0</sup> = ${num(want)} · 1`) : sign === '·' && calc.some((n) => n < 0) ? calc.map(signed).join('') : sum;
    const value = live ? `<input class="sw-box swc-n" type="text" id="c:${b.id}:${part}" data-calc="${b.id}" data-part="${part}" value="${esc(calcValue(b, w.vals, part))}" aria-label="What ${up ? 'the new exponent is: ' : ''}${ask.replace(/<[^>]*>/g, '')}${up ? '' : ' makes'}" maxlength="8" autocomplete="off" spellcheck="false">` : `<span class="sw-made">${num(want)}</span>`;
    return `<p class="sw-mrow sw-sheet ${b.how === '+' ? colorOf(q) : 'sw-of-n'}" data-sheet="${b.id}">${ask} = ${up ? `${base}${live ? `<span class="swc-up">${value}</span>` : `<sup>${value}</sup>`}` : value}</p>`;
  })));
  return sheets.length ? `<p class="sw-mtitle">${now ? 'Show your work' : 'Your work'}</p>${sheets.join('')}` : '';
}

// The slope of the original function close to one x, next to what the answer says it is.
function checkRows(w, part, rows, name) {
  const found = checkSlope(w);
  if (!found) return;
  const { x, wide, up: change, slope, answer } = found;
  const F = `<i>${name}</i>`;
  const words = (id, html) => rows.push({ key: `${part}:${id}`, part, kind: 'words', html });
  const places = Math.abs(answer) < 1 ? 3 : 2;
  const show = (n, most) => num(Number(n.toFixed(most)));
  rows.push({ key: `${part}:head`, part, kind: 'head', check: true, title: `Check: the slope at x = ${num(x)}`, note: `The derivative is the slope. Measured on ${startOf(w.problem).form === 'sum' ? 'the original function' : 'the original problem'} over a tiny step, it comes out the same.` });
  words('change', `From ${X} = ${show(x - wide, 4)} to ${X} = ${show(x + wide, 4)}, ${F}(${X}) changes by ${show(change, 7)}`);
  words('slope', `Slope: ${show(change, 7)} ÷ ${2 * wide} ≈ ${show(slope, places)}`);
  words('answer', `${F}′(${num(x)}) = ${exprHtml(w.expr).replaceAll(X, `(${num(x)})`)} ${Number.isInteger(Number(answer.toFixed(6))) ? '=' : '≈'} ${show(answer, places)} <span class="es-tick" aria-label="checks">✓</span>`);
}

/** How many rows at the start are already on the board. */
export function sameRows(before, after) {
  let n = 0;
  while (n < before.length && n < after.length && before[n].key === after[n].key) n++;
  return n;
}
