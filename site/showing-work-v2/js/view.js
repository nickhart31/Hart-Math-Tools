// Turns the student's work (../../showing-work/js/work.js) into rows for the chalkboard
// (../../equation-steps-v4/js/board/chalkboard.js). No DOM here, so the tests can run it in Node.
//
// A step is a heading, the line it starts from, what is written under both sides, and what is left.
// A row is { key, kind, part, ... }. A row keeps its key while it says the same thing, so the page can tell
// which rows are new and have the chalk write only those. A row with live has boxes in it.
import { MINUS, factorOf, hasLetter, htmlStyle, isOne, isZero, makeTerm, rat, sideText, termBody, termText, timesTerm, topAndBottom } from '../../js/lib/terms.js';
import { FR, V, canDropSigns, signsDropped } from '../../equation-steps-v4/js/steps.js';
import { columns, current, opNote, resultCells } from '../../showing-work/js/work.js';
import { answering, carriedOver, flipCell, helpOf, isPrime, isWorked, matches, leftOf, mostBoxes, productCell, scratchWork, size, splitSoFar, stageOf, withOne } from './build.js';
import { canceled } from './cancels.js';
import { sideWork, v4Step } from './match.js';
import { isFull, isPair, joined, openLines, plainSum, sumText } from './margin.js';
import { ENDINGS, MOVES, amounts, choosing, isSum, live, needsTap, opposite, sheetsOf } from './steps.js';
import { canClear, doneText, pairText, sumBoxes, termAt } from './sums.js';
import { summaryFor, verdictSummary } from './coach.js';

const sideName = (s) => (s === 'L' ? 'left' : 'right');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const HTML = htmlStyle(V, FR);
/** A term as HTML. Only numbers, letters and signs go in, never what was typed. */
export const termHtml = (t, first = true) => termText(t, first, HTML);
export const sideHtml = (terms) => sideText(terms, HTML);

// The boxes to type in. prefix is a sign that is already there; suffix is what comes after. from: where what was typed
// is kept.
function box(w, id, label, { prefix = '', suffix = '', required = false, hidden = false, from = w.vals, cls = '' } = {}) {
  const bad = w.bad.includes(id);
  // The answer boxes wait while a number is being split.
  if (!id.includes(':') && w.phase === 'result' && (stageOf(w)?.extra || stageOf(w)?.splitting)) return `<span class="sw-slot">${prefix && `<span class="sw-sign">${prefix}</span>`}<span class="sw-box sw-still${cls}">${esc(from[id])}</span>${suffix && `<span>${suffix}</span>`}</span>`;
  return `<span class="sw-slot"${hidden ? ' hidden' : ''}>${prefix && `<span class="sw-sign">${prefix}</span>`}`
    + `<input class="sw-box${cls}" type="text" id="sw-${id}" data-slot="${id}" value="${esc(from[id.replace(/^\w:/, '')])}" aria-label="${esc(label)}"${bad ? ' aria-invalid="true"' : ''}`
    + `${required ? ' data-required' : ''} maxlength="12" autocomplete="off" autocapitalize="off" spellcheck="false">${suffix && `<span>${suffix}</span>`}</span>`;
}

// One side of a row. The rows of a step with the same group line up in columns (page.js sizes them).
const col = (i, html, cls = '') => `<span class="sw-col${cls}" data-col="${i}" style="grid-column:${i + 1}">${html}</span>`;
const across = (html, cls = '') => `<span class="sw-col sw-all${cls}">${html}</span>`;
const side = (group, html, cls = '') => `<span class="es-expr sw-side${cls}" data-cols="${group}">${html}</span>`;

// A box once it is finished: plain chalk that takes up the same room, so nothing around it moves.
const settled = (html, cls = '') => `<span class="sw-box sw-set${cls}"><span>${html}</span></span>`;

const signed = (t) => (t.v.p < 0 ? MINUS : '+') + termHtml(size(t));
const BIG = (top, den) => `<span class="es-frac es-bigfrac"><span>${top}</span><span>${den}</span></span>`;

// A number that cancels with another: tap one, and then the other. cross.js does the tapping.
const tile = (id, html, label, extra = '') => `<button type="button" class="sw-tile" data-token="${id}"${extra} aria-pressed="false" aria-label="${esc(label)}">${html}</button>`;

// A number written in its place, as in (−2)(+6).
const filledSpot = (html, cls = '') => `<span class="sw-spot sw-full${cls}">${html}</span>`;

const plainSide = (terms) => `<span class="es-expr">${sideHtml(terms)}</span>`;

const slash = (html) => `<span class="v4-slash">${html}</span>`;
const ring = (kind, html, extra = '') => `<span class="v4-c" ${kind}${extra}>${html}</span>`;

// The number in front of parentheses, ringed with its sign, and arrows to each term it multiplies.
// one: a box for a 1 that isn't written yet. pick: what is still to be tapped is a button, and only what is in done has
// its circle or arrow.
const pickHtml = (id, html, label, on = false) => `<button type="button" class="sw-tile sw-pick" data-pick="${id}" aria-pressed="${on}" aria-label="${esc(label)}">${html}</button>`;
// A term to tap as a like term: plain chalk, and its circle or box shows that it is picked.
const likeHtml = (id, html, t, s, on = false) => pickHtml(id, html, `${termText(t)}, ${sideName(s)} side`, on).replace('sw-pick', 'sw-pick sw-like');
function groupHtml(t, i, id, { one = '', pick = '', done = null } = {}) {
  const f = factorOf(t);
  const sign = f.v.p < 0 ? MINUS : i ? '+' : '';
  const ids = t.items.map((u, j) => `${id}-${j}`);
  const inner = t.items.map((u, j) => {
    const text = termHtml(u, j === 0);
    return `${j ? ' ' : ''}<span id="${ids[j]}">${pick && !done.includes(`${pick}_${j}`) ? pickHtml(`${pick}_${j}`, text, `${termText(u)}, inside the parentheses`) : text}</span>`;
  }).join('');
  if (one) return `${sign}${one}(${inner})`;
  // A 1 is still hidden while the boxes for one are being filled in.
  const front = sign + (isOne(size(f)) && (!done || pick) ? '1' : isOne(size(f)) ? '' : termHtml(size(f)));
  if (done && !done.includes(`${pick}f`)) return `${pick ? pickHtml(`${pick}f`, front, `${termText(f)}, outside the parentheses`) : front}(${inner})`;
  const reached = pick ? ids.filter((_, j) => done.includes(`${pick}_${j}`)) : ids;
  return `${ring('data-ring="m"', front, ` data-arrows="${reached.join(' ')}"`)}(${inner})`;
}

// A term before something is done to both sides: it is a button until the student has tapped the one to work on, which
// is circled.
const circled = (t, w, html) => ring(`data-ring="${hasLetter(t.k, w.v) ? 'x' : 'n'}"`, html);
function clearHtml(w, line, s, i) {
  const id = s + i;
  const text = termHtml(line[s][i], i === 0);
  if (w.tap === id) return circled(line[s][i], w, text);
  return !w.tap && canClear(w).includes(id) ? pickHtml(id, text, `${termText(line[s][i])}, ${sideName(s)} side`) : text;
}
// The same to multiply or divide, where it is a number that is tapped: the one next to the variable, or the bottom of a
// fraction.
function numberHtml(w, line, s, i, first) {
  const t = line[s][i];
  const can = amounts(w, s, i);
  const id = s + i;
  const text = termHtml(t, first);
  if (w.hidden === id) return `${MINUS}${box(w, `h:${id}`, `The number in front of ${w.v}`, { required: true, cls: ' sw-small', from: { [id]: w.vals[`h:${id}`] } })}${termHtml(size(t))}`;
  const open = needsTap(w);
  const piece = (at, html, label) => (w.tap === at ? ring('data-ring="m"', html) : open && can[at] ? pickHtml(at, html, label) : html);
  if (!Object.keys(can).length) return text;
  const [top, bottom] = topAndBottom(t);
  const minus = t.v.p < 0 ? (first ? MINUS : `${MINUS} `) : first ? '' : '+ ';
  const under = () => piece(`${id}d`, termHtml(bottom), `${termText(bottom)}, the bottom of the fraction`);
  let up;
  let sign = minus;
  if (can[id]) {
    if (!top.k.includes(w.v)) {
      const all = piece(id, (isOne(bottom) ? minus : '') + termHtml(size(top)), termText(top));
      return isOne(bottom) ? all : `${minus}${FR(all, under())}`;
    }
    // The letters after the number, which stay where they are.
    const rest = termHtml(makeTerm(w.v, rat(1)));
    const front = size(can[id]);
    const number = isOne(front) ? (line.one === id ? '1' : '') : termHtml(front);
    sign = isOne(bottom) ? '' : minus;
    up = piece(id, (isOne(bottom) ? minus : '') + number, `${termText(can[id])}, next to ${w.v}`) + (can[id].k === 'n' && top.k !== w.v ? termHtml(makeTerm(top.k, rat(1))) : rest);
  } else up = termHtml(size(top));
  return `${sign}${isOne(bottom) ? up : FR(up, under())}`;
}

// The pairs that add to 0: { t, u } say how the term and what is under it are drawn.
function cutPair(line, s, i, half, html, label, live) {
  const stage = line.build?.stages.find((q) => q.pairs);
  const pair = stage?.pairs.find((p) => p.s === s && p.i === i);
  if (pair ? pair.cut : !live && canceled(line).some((c) => c.side === s && c.i === i)) return slash(html);
  return live ? tile(`${s}${i}${half}`, html, label) : html;
}

// 12(x/4 + 3) or (3x + 24)/3: what a side is multiplied by goes in front of all of it, and what it is divided by
// goes under all of it. There is room for that before its box opens.
function wholeSide(w, line, s, { placing }) {
  const times = (line.op?.move ?? w.move) === '*';
  const by = line.op?.cells[s][0]?.t;
  const wait = placing && needsTap(w);
  const cls = times ? ' sw-end' : '';
  const number = wait ? settled('', cls) : placing ? box(w, `${s}0`, `${times ? 'Multiply' : 'Divide'} the ${sideName(s)} side by`, { required: true, cls }) : by ? settled(termHtml(by), cls) : '';
  const own = line[s].map((t, i) => (placing ? numberHtml(w, line, s, i, i === 0) : line.one === s + i ? `${MINUS}1${termHtml(size(t))}` : termHtml(t, i === 0))).join(' ');
  if (!times) return `<span class="es-expr${wait ? ' sw-wait' : ''}">${BIG(`<span class="sw-together">${own}</span>`, number)}</span>`;
  const tall = `${line[s].some((t) => t.v.q > 1 && !t.v.d) ? ' sw-tall' : ''}${wait ? ' sw-later' : ''}`;
  return `<span class="es-expr"><span class="v4-mult">${number}</span><span class="sw-paren${tall}">(</span>${own}<span class="sw-paren${tall}">)</span></span>`;
}
// What every term is multiplied or divided by: a box, or what was typed in it.
const spreadBox = (w, stage, id, by, label) => (stage ? box(w, `b:${id}`, label, { required: true, from: stage.vals, cls: ' sw-each' }) : settled(by, ' sw-each'));
// The terms of a side that something is done to: all of them, without a 0 beside others.
const termsOf = (line, s) => line[s].map((t, i) => ({ t, id: s + i })).filter(({ t }) => !isZero(t) || line[s].length < 2);
// 3x/3 + 24/3: every term over what both sides are divided by.
function eachOver(w, line, s, n, stage) {
  const by = line.op.cells[s][0].t;
  return spaced(n, s, termsOf(line, s).map(({ t, id }, j) => ({
    join: t.v.p < 0 ? MINUS : '+',
    html: BIG(`<span class="${ofTerm(t, w.v)}">${termHtml(j ? size(t) : t)}</span>`, spreadBox(w, stage, id, termHtml(by), `Under ${termText(t)}, ${sideName(s)} side`)),
  })));
}

function startSide(w, line, s, n, state) {
  const { op } = line;
  const move = op?.move ?? w.move;
  const { stage } = state;
  const html = line[s].map((t, i) => {
    const id = s + i;
    if (move === 'distribute' && t.k === 'g') {
      const one = stage?.kind === 'one' && stage.groups.some((g) => g.s === s && g.i === i)
        ? box(w, `b:${id}`, 'The number in front of the parentheses', { required: true, cls: ' sw-small', from: stage.vals }) : '';
      return col(i, groupHtml(t, i, `sw${n}${id}`, { one, pick: stage?.kind === 'share' ? id : '', done: stage?.kind === 'share' ? stage.done : stage?.kind === 'one' ? [] : null }));
    }
    const text = termHtml(t, i === 0);
    if (stage?.kind === 'share' && !isZero(t)) return col(i, pickHtml(id, text, `${termText(t)}, ${sideName(s)} side`));
    if (state.placing) return col(i, clearHtml(w, line, s, i));
    if (move === 'combine' && t.k !== 'g') {
      // Circled or boxed as soon as it is tapped.
      const like = stage?.kind === 'like' ? stage : null;
      const on = Boolean(like?.picked.includes(id));
      const groups = like ? like.found.map((q) => like.groups[q]) : (op?.groups ?? []).map(({ side: at, idx }) => ({ s: at, idx }));
      if (on || groups.some((g) => g.s === s && g.idx.includes(i))) {
        return col(i, ring(hasLetter(t.k, w.v) ? 'data-ring="x"' : 'data-box="n"', on ? likeHtml(id, text, t, s, true) : text));
      }
    }
    if (stage?.kind === 'like' && !isZero(t)) return col(i, likeHtml(id, text, t, s));
    if (isSum(op?.move)) return col(i, isZero(t) ? text : cutPair(line, s, i, 't', text, termText(t), Boolean(stage?.pairs)));
    return col(i, line.one === id ? `${MINUS}1${termHtml(size(t))}` : text);
  }).join('');
  return side(`${n}${s}`, html, move === 'combine' ? ' sw-roomy' : '');
}

// What is added under a side. It hangs away from the = sign, so a wide one doesn't push the terms apart (page.js makes room).
const hang = (n, s, cells) => side(`${n}${s}`, cells, ` sw-hang${s === 'L' ? ' sw-hang-l' : ''}`);
function underSide(w, line, s, n, state) {
  if (state.placing) {
    const open = sumBoxes(w, s);
    if (!open.length) return '';
    return (open.length > 1 ? (cells) => side(`${n}${s}`, cells) : (cells) => hang(n, s, cells))(open.map(({ id, i, t, hidden }) => {
      // The opposite that is right already is written in chalk.
      if (id === w.tap && w.zero && w.mode === 'step') return col(i, `<span class="sw-hold">${doneText(opposite(w), w.move, (q) => termHtml(q))}</span>`);
      return col(i, box(w, id, `${id === w.tap ? (w.move === '-' ? `What to subtract from ${termText(t)}` : `The opposite of ${termText(t)}`) : t ? `Under ${termText(t)}` : 'At the end'}, ${sideName(s)} side`, { prefix: w.move === '-' ? MINUS : '+', required: !hidden, hidden }));
    }).join(''));
  }
  return hang(n, s, line.op.cells[s].map(({ i, t }) => col(i, `<span class="sw-hold">${cutPair(line, s, i, 'u', doneText(t, line.op.move, (q) => termHtml(q)), doneText(t, line.op.move), Boolean(state.stage?.pairs))}</span>`)).join(''));
}

// ---- The in-between lines ----

// Joins the terms of a line, each { minus, html } or { html, plus } for one that keeps its own sign.
const joinTerms = (terms) => terms.map(({ minus, html }, i) => `<span class="sw-part">${i ? (minus ? ` ${MINUS} ` : ' + ') : minus ? MINUS : ''}${html}</span>`).join('');
const alone = (t) => ({ minus: t.v.p < 0, html: `<span class="v4-same">${termHtml(size(t))}</span>` });

// The terms of a side in v4's order when like terms are put together: { t, group }, the variable's terms first.
function inOrder(line, s, v) {
  const { groups } = line.build.stages.find((q) => q.kind === 'like');
  const list = line[s].flatMap((t, i) => {
    const group = groups.find((g) => g.s === s && g.idx.includes(i));
    return group && group.idx[0] !== i ? [] : [{ t, group }];
  });
  return [...list.filter(({ t }) => hasLetter(t.k, v)), ...list.filter(({ t }) => !hasLetter(t.k, v))];
}
// (+8x + −3x) + (−5 + +12): every term goes in with its sign.
function groupsSide(w, line, s) {
  return `<span class="es-expr">${joinTerms(inOrder(line, s, w.v).map(({ t, group }) => {
    if (!group) return alone(t);
    return { html: `<span class="sw-together">(${group.idx.map((i) => filledSpot(signed(line[s][i]))).join(' + ')})</span>` };
  }))}</span>`;
}
// A group of like terms, its box in the next line and its work in the margin are one color: blue for the variable's
// terms, as their circles are, and orange for the rest, as their boxes are.
const ofKind = (k, v) => (hasLetter(k, v) ? 'sw-of-x' : 'sw-of-n');
// A term that is multiplied or divided, in that color. Parentheses stay closed, so they have none.
const ofTerm = (t, v) => (t.k === 'g' ? '' : `sw-term ${ofKind(t.k, v)}`);
// The terms of a side in columns, with the signs between them in columns of their own.
const spaced = (n, s, terms) => side(`${n}${s}u`, terms.map(({ join, html }, i) => (i ? col(2 * i - 1, join) : '') + col(2 * i, html)).join(''), ' sw-under');
// (8x − 3x) + (−5 + 12): the same line without the signs it doesn't need.
function sumsSide(w, line, s, n) {
  return spaced(n, s, inOrder(line, s, w.v).map(({ t, group }, i) => {
    if (!group) return { join: t.v.p < 0 ? MINUS : '+', html: termHtml(i ? size(t) : t) };
    return { join: '+', html: `<span class="v4-prod ${ofKind(t.k, w.v)}"><span class="sw-together">(${signsDropped(group.idx.map((q) => line[s][q]))})</span></span>` };
  }));
}
// (−10)(+x) + (−10)(−24): what each term inside is multiplied by, next to it.
function pairsSide(w, line, s, n) {
  return spaced(n, s, opened(line, s).map(({ t, f, u }, i) => (f
    ? { join: '+', html: `<span class="v4-prod ${ofKind(timesTerm(f, u).k, w.v)}"><span class="sw-together">${[f, withOne(u, f)].map((q) => `(${filledSpot(signed(q))})`).join('')}</span></span>` }
    : { join: t.v.p < 0 ? MINUS : '+', html: termHtml(i ? size(t) : t) })));
}
// −10x + 240, or x + 8: the next line, with a box right under each thing that was multiplied or divided, or what was typed there.
function nextSide(w, line, s, n, after) {
  return spaced(n, s, resultCells(line, s).map((c, i) => {
    // 1x is written, and then x.
    const t = after ? (line.op.move === '/' && isX(after[i], w.v) ? { ...after[i], one: true } : after[i]) : c.term;
    if (!c.ask) return { join: t.v.p < 0 ? MINUS : '+', html: termHtml(i ? size(t) : t) };
    const kind = ofKind(c.term.k, w.v);
    if (after) return { join: t.v.p < 0 ? MINUS : '+', html: settled(`<span class="${kind}">${termHtml(i ? size(t) : t)}</span>`) };
    const from = line[s][c.i];
    const label = from.k === 'g' && !c.factor ? `${termText(factorOf(from))} times ${termText(from.items[c.id.split('_')[1]])}` : c.factor ? 'What is in front of the parentheses' : `What is left of ${termText(from)}`;
    return { join: i ? joinHtml(w, c.id) : '', html: box(w, c.id, `${label}, ${sideName(s)} side`, { required: true, cls: ` ${kind}`, suffix: c.factor ? `(${sideHtml(c.factor.items)})` : '' }) };
  }));
}
// The terms of a side once its parentheses are opened: { t }, or { f, u } for a number and the term it multiplies.
const opened = (line, s) => line[s].flatMap((t, i) => (t.k === 'g' ? t.items.map((u) => ({ f: factorOf(t), u })) : isZero(t) && line[s].length > 1 ? [] : [{ t }]));
// The + in front of a box, unless it is the first of its side. It goes away for a negative (page.js does that as it is typed).
const joinHtml = (w, id) => `<span class="sw-join${isMinus(w.vals[id]) ? ' sw-later' : ''}" data-join="${id}">+</span>`;
// 5x + 7: the next line, with a box under each group, or what was typed there. The + in front of a box goes away for a
// negative, so it reads 2x − 7 and not 2x + −7 (page.js does that as it is typed).
function combinedSide(w, line, s, n, after) {
  const cells = resultCells(line, s);
  return spaced(n, s, inOrder(line, s, w.v).map(({ t, group }, i) => {
    const id = s + line[s].indexOf(t);
    if (!group) return { join: t.v.p < 0 ? MINUS : '+', html: termHtml(i ? size(t) : t) };
    const kind = ofKind(t.k, w.v);
    if (!after) {
      const terms = group.idx.map((q) => line[s][q]);
      return { join: joinHtml(w, id), html: box(w, id, `${sideText(terms)}, ${sideName(s)} side`, { required: true, cls: ` ${kind}` }) };
    }
    const u = after[cells.findIndex((c) => c.id === id)];
    return { join: u.v.p < 0 ? MINUS : '+', html: settled(`<span class="${kind}">${isZero(u) ? '0' : termHtml(i ? size(u) : u)}</span>`) };
  }));
}
export const isMinus = (text) => /^\s*[-\u2212]/.test(text ?? '');
// As on the v4 board, the line with every sign is left out when no + sign would go away.
const everySign = (line) => line.build.stages.find((q) => q.kind === 'like').groups.some((g) => canDropSigns(g.idx.map((i) => line[g.s][i])));

// Every term over what both sides are divided by, or next to what they are multiplied by.
function denSide(w, line, s, n, stage = null) {
  const by = line.op.cells[s][0]?.t;
  if (!by) return plainSide(line[s]);
  // −x over −1 is written −1x over −1.
  const one = (t, i) => (line.one === s + i || (t.k !== 'n' && t.v.p === -1 && t.v.q === 1 && by.v.p === -1) ? '1' : '') + termBody(size(t), HTML);
  if (line.op.move === '/') return `<span class="es-expr">${BIG(`<span class="sw-together">${line[s].map((t, i) => (i ? ` ${t.v.p < 0 ? MINUS : '+'} ` : t.v.p < 0 ? MINUS : '') + one(t, i)).join('')}</span>`, settled(termHtml(by)))}</span>`;
  // As on the v4 board: 6 · 2/3 for a fraction, and (+6)(−5) for the rest.
  return spaced(n, s, termsOf(line, s).map(({ t, id }, j) => {
    const dotted = t.v.q > 1 && !t.v.d && t.k !== 'g' && by.v.p > 0 && by.v.q === 1;
    const front = `<span class="v4-mult">${spreadBox(w, stage, id, dotted || by.v.q > 1 ? termHtml(by) : signed(by), `In front of ${termText(t)}, ${sideName(s)} side`)}</span>`;
    const letters = t.k === 'n' || t.k === 'g' ? '' : termHtml(makeTerm(t.k, rat(1)));
    const own = (html) => `<span class="${ofTerm(t, w.v)}">${html}</span>`;
    if (dotted) return { join: t.v.p < 0 ? MINUS : '+', html: `<span class="sw-together">${!j && t.v.p < 0 ? MINUS : ''}${front}\u00b7${own(FR(Math.abs(t.v.p), t.v.q) + letters)}</span>` };
    return { join: '+', html: `<span class="sw-together">(${front})(${own(line.one === id ? `${MINUS}1${termHtml(size(t))}` : t.k === 'g' ? termHtml(t) : signed(withOne(t, by)))})</span>` };
  }));
}

// A number on the top or the bottom, crossed out once it has been: what is left of it goes beside it, small.
function factorHtml(c, f, id, live, down) {
  const text = f.label ? termBody(size(f.label), HTML, true) : String(f.n);
  const words = f.label ? termText(f.label) : `${leftOf(f)}, on the ${down ? 'bottom' : 'top'}`;
  const sign = f.label && f.label.v.p < 0 ? MINUS : '';
  const html = f.to === undefined ? sign + text : `<span class="v4-cancel${down ? ' v4-down' : ''}" data-one="${f.to}">${sign}${text}</span>`;
  if (!live || f.to === 1 || (f.n === 1 && !f.label)) return html;
  const match = matches(c, f);
  const splits = c.splits && !match && f.to === undefined && !isPrime(f.n);
  const how = splits ? `${words}. Press to split it` : `${words}${match ? ', matches one across the line' : ''}`;
  return tile(id, html, how, match ? ' data-match' : splits ? ' data-split' : '');
}
// The boxes for a number being split. Another one shows, with its dot, until they multiply to the number.
function splitHtml(w, stage) {
  const { n } = stage.splitting;
  const { open } = splitSoFar(stage);
  return `<span class="sw-split">${Array.from({ length: mostBoxes(n) }, (_, k) => box(w, `b:f${k}`, `Number ${k + 1} that multiplies to ${n}`, { prefix: k ? '\u00b7' : '', required: true, hidden: k >= open, from: stage.vals, cls: ' sw-small' })).join('')}</span>`;
}
// 30/6 as 5 · 6 over 6, or 12/1 · 1/4: a fraction's numbers to split and to cross out, the same everywhere one is worked
// out. Every number keeps its own sign, and minus is one in front of the whole fraction.
function cutHtml(w, c, stage) {
  const { id } = c;
  const cutting = stage?.kind === 'cut' && stage.cells.includes(c);
  const letters = c.rest.k === 'n' ? '' : c.rest.k === 'g' ? `(${sideHtml(c.rest.items)})` : termHtml(c.rest);
  // One number is split at a time, and nothing is crossed out until it is.
  const list = (at, of) => c[at].flatMap((f, q) => {
    if (of && f.of !== of) return [];
    const spotId = `${id}${at[0]}${q}`;
    return [cutting && stage.splitting?.id === spotId ? splitHtml(w, stage) : factorHtml(c, f, spotId, cutting && !stage.splitting, at === 'bottoms')];
  }).join(' \u00b7 ');
  if (c.times) {
    // A whole number is written over 1, so it is plain what is on the top: 12/1 \u00b7 3/16.
    const part = (of, more = '', top = list('tops', of)) => FR(`<span class="sw-together">${top}</span>`, `<span class="sw-together">${list('bottoms', of)}</span>`) + more;
    // The letters of what is divided stay on its top, as in 2x/3 \u00b7 1/4.
    if (c.flipped) return `<span class="sw-part">${c.by.v.p < 0 ? MINUS : ''}${part('by', '', letters && Math.abs(c.by.v.p) === 1 ? letters : list('tops', 'by') + (letters && `<span class="sw-letters">${letters}</span>`))} \u00b7 ${c.front.v.p < 0 ? `(${MINUS}${part('t')})` : part('t')}</span>`;
    return `<span class="sw-part">${c.by.v.p < 0 ? MINUS : ''}${part('by')} \u00b7 ${c.front.v.p < 0 ? `(${MINUS}${part('t', letters)})` : part('t', letters)}</span>`;
  }
  // 3x is 3 · x, so the 3 can be crossed out by itself.
  const top = [list('tops'), letters].filter(Boolean).join(' \u00b7 ');
  const minus = (t) => (t?.v.p < 0 ? `<span class="sw-sign">${MINUS}</span>` : '');
  return `<span class="sw-part">${c.minus ? MINUS : ''}${BIG(`<span class="sw-together">${minus(c.front)}${top}</span>`, minus(c.by) + list('bottoms'))}</span>`;
}
// 12 \u00b7 3/16, as it is in the step.
const factorOnly = (t) => (t.v.q > 1 && !t.v.d && t.k !== 'n' && t.k !== 'g' ? `${t.v.p < 0 ? MINUS : ''}${FR(Math.abs(t.v.p), t.v.q)}${termHtml(makeTerm(t.k, rat(1)))}` : termHtml(t));
const timesHtml = (a, b) => `${termHtml(a.t)} \u00b7 ${b.t.v.p < 0 ? `(${factorOnly(b.t)})` : factorOnly(b.t)}`;
const isX = (t, v) => t.k === v && t.v.p === t.v.q;
// What is left, with boxes where the student types it, or as it was typed.
function resultSide(w, line, s, n, after) {
  const cells = resultCells(line, s);
  if (line.op.move === 'combine') return combinedSide(w, line, s, n, after);
  // A side that came out as nothing but zeros, or whose parentheses were opened, has its own terms.
  if (after && after.length !== cells.length) return side(`${n}${s}`, across(sideHtml(after)));
  if (!isSum(line.op.move)) return nextSide(w, line, s, n, after);
  // Under both sides, what makes 0 and what has nothing above it are written already.
  const known = carriedOver(line);
  const at = {};
  cells.forEach((c, j) => {
    const kind = c.term ? ofKind(c.term.k, w.v) : '';
    let html;
    if (after && c.ask && !(c.id in known)) {
      // Next to the = or its sign, so there is no gap there once the box is gone.
      const cls = s === 'L' && cells.length === 1 ? ' sw-end' : s === 'R' || j ? ' sw-start' : '';
      const t = after[j];
      const text = settled(`<span class="${kind}">${termHtml(j ? size(t) : t)}</span>`, cls);
      html = j ? `<span class="sw-join">${t.v.p < 0 ? MINUS : '+'}</span>${text}` : text;
    } else if (after) html = termHtml(after[j], j === 0);
    else if (!c.ask || c.id in known) html = termHtml(c.term, j === 0);
    else html = (j ? joinHtml(w, c.id) : '') + box(w, c.id, `What is left${line[s][c.i] ? ` of ${termText(line[s][c.i])}` : ''}, ${sideName(s)} side`, { required: true, cls: ` ${kind}` });
    (at[c.i] ??= []).push(`<span>${html}</span>`);
  });
  return side(`${n}${s}`, Object.entries(at).map(([i, list]) => col(Number(i), list.join(' '), list.length > 1 ? ' sw-many' : '')).join(''), ` sw-out sw-out-${s.toLowerCase()}`);
}

// −65 + 65 = 0, or 24 − 24 = 0.
const zeroHtml = (terms, move) => `<span class="sw-zero">${inBits(pairText(terms, move, (q) => termHtml(q)), plainSum({ how: move, terms }, terms.map((t) => ({ t, text: termText(t) })), ({ t }) => termHtml(size(t))))} <span class="sw-bit">= 0 <span class="es-tick" aria-label="yes">✓</span></span></span>`;

// ---- In the margin ----

// A sum, and the same one without its parentheses after it: 2 + (\u22123) = 2 \u2212 3. Each part goes on a line of its own when
// there is no room beside the one before it.
const inBits = (says, same) => `<span class="sw-bit">${says}</span>${same && ` <span class="sw-bit">= ${same}</span>`}`;

const madeHtml = ({ t, text }) => {
  const [, sign, n, d] = /^(\u2212?)(\d+)\/(\d+)([a-z]*)$/i.exec(text) ?? [];
  return d ? `${sign}${FR(n, d)}${t.k === 'n' ? '' : termHtml(makeTerm(t.k, rat(1)))}` : termHtml(t);
};
// 5/6 \u2212 1/2, and under it = 5/6 \u2212 3/6: fractions written over the same bottom. part gives the top or the bottom of one.
const overHtml = (sheet, part) => {
  const body = ({ t }) => termHtml(size(t));
  const same = sheet.how ? plainSum(sheet, sheet.terms, body) : '';
  return `<p class="sw-mrow">${inBits(joined(sheet, sheet.terms, body), same)}</p><p class="sw-mrow">= ${joined(same ? { how: '' } : sheet, sheet.terms, ({ t }, i) => `${FR(part(`n${i}`), part(`d${i}`))}${t.k === 'n' ? '' : termHtml(makeTerm(t.k, rat(1)))}`)}</p>`;
};
// A number as it was written, without its sign.
const madeSize = ({ t, text }) => madeHtml({ t: size(t), text: text.replace(/^[-\u2212]/, '') });
const madeIn = (v) => (sheet, q) => `<span class="sw-made ${ofKind(sheet.k, v)}">${madeHtml(q)}</span>`;
const BOXES = { a: 'First number', b: 'Second number', c: 'What they make', r: 'What is left once it is simplified' };
const simplified = (line, id) => (line.build?.stages ?? []).filter((q) => q.extra && q.cells[0].id === id);
// The line that ends a sheet: \u22126 + (\u221224) = \u221230. Right under fractions with the same bottom it is only = 2/6. An answer
// that can be simplified has a second one after it, 30/6 = 5, with its numbers to split and cross out under that. answer and
// simple are boxes, or what was typed there.
function lastHtml(w, own, sheet, { a, b }, answer, simple = '') {
  const stage = stageOf(w);
  const cuts = simplified(own, sheet.id);
  // What is multiplied or divided, with its numbers to split and cross out if they are a fraction.
  const splits = own.build?.stages.find((q) => !q.extra && q.cells?.some(({ id }) => id === sheet.id))?.cells.find(({ id }) => id === sheet.id);
  const cell = splits ?? (sheet.how === '*' ? productCell(sheet.id, sheet.id[0], a.t, b.t) : sheet.how === '/' ? flipCell(sheet.id, sheet.id[0], a.t, b.t) : null);
  const plain = ({ t }) => termHtml(t);
  // It stays as it is, and what is split and crossed out is a copy after it: 24/3 = 8 \u00b7 3 over 3, and 5/6 \u00f7 2/3 = 5/6 \u00b7 3/2.
  // A copy that nothing was done to isn't kept once the step is done.
  const copy = cell?.flipped || (splits && (w.lines.at(-1) === own || isWorked(own, splits)));
  const says = copy ? (sheet.how === '*' ? timesHtml(a, b) : cell.flipped ? sumText(sheet, a, b, plain) : BIG(plain(a), plain(b))) : cell ? cutHtml(w, cell, stage) : sheet.how === '/' ? BIG(plain(a), plain(b)) : sumText(sheet, a, b, sheet.how === '*' ? plain : madeHtml);
  const same = copy ? cutHtml(w, cell, stage) : plainSum(sheet, [a, b], madeSize);
  const rows = cuts.map((q) => `= ${cutHtml(w, q.cells[0], stage === q ? q : null)}`);
  const help = helpOf(own, sheet.id);
  // Work that wasn't needed isn't kept once the step is done.
  const under = help && (stage || w.lines.at(-1) === own || isWorked(own, help)) ? `<p class="sw-mrow">= ${cutHtml(w, help, stage)}</p>` : '';
  const more = `<span class="sw-more">${simple && `= ${simple}`}</span>`; // goes on a line of its own when there is no room
  if (!cuts.includes(stage)) rows.push(`= ${answer}`);
  if (!(isPair(sheet) && sheet.lines[0].over)) rows.splice(0, 1, ...(cuts.length ? [inBits(says, same), rows[0]] : [rows[0]]));
  const first = !(isPair(sheet) && sheet.lines[0].over) && !cuts.length ? `${inBits(says, same)} ` : '';
  return `${rows.map((html, i) => `<p class="sw-mrow">${i === rows.length - 1 ? `${first}<span class="sw-bit">${html}</span>${more}` : html}</p>`).join('')}<div class="sw-help">${under}</div>`;
}
/** The open lines of a sheet: the numbers left to tap, and the boxes. On the last line the two numbers are written already. */
export function sheetLines(w, sheet, own = current(w)) {
  const stage = stageOf(w);
  const waits = stage && (stage.extra || stage.splitting); // while a fraction is worked on
  return openLines(sheet, w).map(({ line, last, pool, at, a, b }, i) => {
    const id = `${sheet.id}:${i}`;
    const box = (key, label = BOXES[key], cls = '') => (waits ? `<span class="sw-box sw-still${cls}">${esc(line[key])}</span>` : `<input class="sw-box${cls}" type="text" data-work="${id}${key}" value="${esc(line[key])}" aria-label="${label}"${(w.offs ?? []).some((q) => q.id === sheet.id && q.i === i && q.key === key) ? ' aria-invalid="true"' : ''} maxlength="12" autocomplete="off" autocapitalize="off" spellcheck="false">`);
    if (line.over) return overHtml(sheet, (key) => box(key, `New ${key[0] === 'n' ? 'top' : 'bottom'} of ${termText({ k: 'n', v: size(sheet.terms[key.slice(1)].t).v })}`, ' sw-small'));
    if (last) return lastHtml(w, own, sheet, { a, b }, box('c'), line.f ? box('r') : '');
    const tiles = pool.map((n, k) => `<button type="button" class="sw-tile" data-num="${id}:${k}" aria-pressed="${at.a === k || at.b === k}" aria-label="${esc(n.text)}">${madeHtml(n)}</button>`).join('');
    const same = a && b ? plainSum(sheet, [a, b], madeSize) : '';
    return `<p class="sw-mask">${i && !sheet.lines[i - 1].over ? 'Now add:' : 'Tap two to add:'} <span class="sw-mtiles">${tiles}</span></p><p class="sw-mrow"><span class="sw-bit">${box('a')} + ${box('b')}</span> <span class="sw-bit sw-same">${same && `= ${same}`}</span> <span class="sw-bit">= ${box('c')}</span></p>`;
  });
}
/** The work in the margin beside a step: boxes to type in, or once the step is done, the lines that were written. */
function marginHtml(w, line, active, { placing }, lcd) {
  const sheets = active ? sheetsOf(w) : (line.margin ?? []).filter((q) => isFull(q, w));
  // The pair that makes 0 was worked out under the term, so it is written here with nothing left to type.
  const zeros = placing ? (w.zero && w.mode === 'step' ? [[termAt(w, w.tap), opposite(w)]] : []) : line.op && isSum(line.op.move) ? scratchWork(line).filter((q) => q.given).map((q) => q.terms) : [];
  if (!sheets.length && !zeros.length && !lcd) return '';
  const made = madeIn(w.v);
  const zero = zeros.map((terms) => `<div class="sw-sheet"><p class="sw-mrow">${zeroHtml(terms, line.op?.move ?? w.move)}</p></div>`).join('');
  return `<p class="sw-mtitle">${active ? 'Show your work' : 'Your work'}</p>${lcd ? `<div class="sw-sheet"><p class="sw-mlcd">${lcd}</p></div>` : ''}${zero}${sheets.map((q) => {
    const rows = active ? sheetLines(w, q).map((html, i) => `<div class="sw-mline" data-line="${q.id}:${i}">${html}</div>`)
      : openLines(q, w).map(({ line: own, last, a, b, c, r }) => own.over ? overHtml(q, (key) => esc(own[key]))
        : last ? lastHtml(w, line, q, { a, b }, ...(r ? [madeHtml(c), made(q, r)] : [made(q, c)])) : `<p class="sw-mrow">${inBits(sumText(q, a, b, madeHtml), plainSum(q, [a, b], madeSize))} <span class="sw-bit">= ${madeHtml(c)}</span></p>`);
    // A longer group is named, so it is plain which work goes with which. A pair names itself.
    const name = isPair(q) || sheets.length < 2 ? '' : `<p class="sw-mfor">${signsDropped(q.terms.map(({ t }) => t))}</p>`;
    return `<div class="sw-sheet ${ofKind(q.k, w.v)}" data-sheet="${q.id}">${name}${rows.join('')}</div>`;
  }).join('')}`;
}

// The next line, only for its width: the board makes room for it from the start of the step, so what is there
// doesn't move over when it is written.
function roomFor(w, line, stage) {
  const next = { one: pairsSide, share: pairsSide, like: groupsSide }[stage?.kind];
  if (!next) return null;
  return { l: next(w, line, 'L', 'room'), r: next(w, line, 'R', 'room') };
}

// The rows between a move and what is left.
function buildRows(w, line, n, stage, add) {
  const { build, op } = line;
  const both = (html) => ({ l: html('L'), r: html('R') });
  const has = (kind) => build?.stages.some((q) => q.kind === kind && !q.extra);
  if (has('share') && !['one', 'share'].includes(stage?.kind)) {
    add('prod', { kind: 'eq', prod: true, ...both((s) => pairsSide(w, line, s, n)) });
  }
  if (stage?.kind === 'like') return;
  if (has('like')) {
    if (everySign(line)) add('signs', { kind: 'eq', prod: true, ...both((s) => groupsSide(w, line, s)) });
    add('groups', { kind: 'eq', prod: true, ...both((s) => sumsSide(w, line, s, n)) });
  }
  if (op.move !== '/' && op.move !== '*') return;
  const spread = stage?.kind === 'spread' ? stage : null;
  const count = line.L.length + line.R.length;
  if (op.move === '/') add('whole', { kind: 'eq', ...both((s) => denSide(w, line, s, n)) });
  // With one term on each side, 4(x/4) = 4(7) above it says the same. A long line goes on two rows on a phone.
  if (count > 2 && op.cells.L[0] && op.cells.R[0]) add('each', { kind: 'eq', prod: count > 3, live: Boolean(spread), ...both((s) => (op.move === '/' ? eachOver : denSide)(w, line, s, n, spread)) });
}

const ACTIVE = Object.fromEntries(MOVES.map((m) => [m.id, m.label]));

/**
 * Every row of the board. check: the lines that put the answer back in the problem, from the v4 solver,
 * shown once it is solved.
 */
export function boardRows(w, check = null) {
  const rows = [];
  const last = w.lines.length - 1;
  let part = 0;
  w.lines.forEach((line, n) => {
    const active = n === last && ['place', 'result'].includes(w.phase);
    if (line.auto || !(line.op || active)) return;
    part = n + 1;
    const stage = active ? stageOf(w) : null;
    const state = { stage, placing: active && w.phase === 'place' };
    const issue = n === w.marked ? line.issue : null;
    const move = line.op?.move ?? w.move;
    const add = (name, row) => rows.push({ key: `${n}:${name}`, part, ...row });
    const next = w.lines[n + 1];
    const own = active || line.issue ? null : v4Step(line, w.v); // the same step on the v4 board
    // The multiples v4 lists for the number that clears every fraction, as soon as both sides are multiplied by it.
    const clear = own ?? (active && w.phase === 'result' && !line.issue ? v4Step(line, w.v) : null);
    const lcd = clear?.id === 'clear' ? sideWork(clear)?.wide : '';
    add(`head:${isSum(move) ? '+-' : move}`, {
      kind: 'head', no: n + 1, live: active, marked: Boolean(issue),
      title: active || !line.op.cells ? own?.title ?? ACTIVE[move] : own && !isSum(move) ? own.title : opNote(line.op),
      tries: line.tries ?? 0, hinted: Boolean(line.hinted), graded: !active && w.mode === 'step',
      margin: marginHtml(w, line, active, state, lcd),
      summary: active ? '' : (!isSum(move) && own?.summary) || summaryFor(line),
    });
    const whole = ['*', '/'].includes(move) && !(active && w.hidden);
    if (whole && (state.placing || move === '*')) {
      add('whole', { kind: 'eq', prod: move === '*' && line.L.length + line.R.length > 3, live: state.placing, bad: issue?.stage === 'place', l: wholeSide(w, line, 'L', state), r: wholeSide(w, line, 'R', state) });
    } else if (!whole) add('start', { kind: 'eq', live: state.placing || ['one', 'share', 'like'].includes(stage?.kind) || Boolean(stage?.pairs), arrows: move === 'distribute', room: roomFor(w, line, stage), l: startSide(w, line, 'L', n, state), r: startSide(w, line, 'R', n, state) });
    const full = next && (next.full ?? next);
    if (isSum(move) && (!state.placing || w.tap)) {
      add('under', { kind: 'op', live: state.placing || Boolean(stage?.pairs), bad: issue?.stage === 'place', l: underSide(w, line, 'L', n, state), r: underSide(w, line, 'R', n, state) });
    }
    if (!state.placing) buildRows(w, line, n, stage, add);
    if (active && w.phase === 'result' && answering(w)) add('result', { kind: 'eq', live: true, l: resultSide(w, line, 'L', n), r: resultSide(w, line, 'R', n) });
    if (next) {
      const was = move === 'combine' ? next.raw ?? full : full; // in the order it was typed
      add('result', { kind: 'eq', bad: issue?.stage === 'result', l: resultSide(w, line, 'L', n, was.L), r: resultSide(w, line, 'R', n, was.R) });
      if (next.full || (move === '/' && [...full.L, ...full.R].some((t) => isX(t, w.v)))) add('tidy', { kind: 'eq', l: plainSide(next.L), r: plainSide(next.R) });
      // x + 0 = 7 is written once more without the 0, as the end of the step.
      const [l, r] = [live(next.L), live(next.R)];
      if (w.lines[n + 2]?.auto && l.length + r.length < next.L.length + next.R.length) add('auto', { kind: 'eq', l: plainSide(l), r: plainSide(r) });
    }
  });
  // The final step. The answer is written again by itself, but the student says it when there isn't exactly one.
  const { verdict, issue, note = '', L, R } = w.lines[last];
  const solved = w.phase === 'solved';
  const end = (row) => rows.push({ key: 'final-head', part, kind: 'head', no: 0, title: 'Final answer', final: true, ...row });
  if (verdict) {
    part++;
    end({ summary: solved ? verdictSummary(w) : '', marked: w.marked === last && Boolean(issue), plain: true });
    rows.push({ key: `verdict:${verdict}`, part, kind: 'verdict', html: ENDINGS[verdict] });
  } else if (choosing(w)) {
    part++;
    end({ live: true });
    rows.push({ key: 'final-ask', part, kind: 'verdict', ask: true, html: 'How many solutions?' });
  } else if (solved) {
    part++;
    end({ summary: /^Same as/.test(note) ? `${note}.` : '' });
    rows.push({ key: 'final', part, kind: 'eq', answer: true, l: plainSide(L), r: plainSide(R) });
  }
  if (solved && !verdict && check) {
    part++;
    rows.push({ key: 'check-head', part, kind: 'head', no: 0, title: 'Check', summary: check.summary, check: true });
    check.lines.forEach((ln, i) => rows.push({ key: `check:${i}`, part, kind: 'check', l: `<span class="es-expr">${ln.l}</span>`, r: `<span class="es-expr">${ln.r}</span>`, done: ln.done }));
  }
  return rows;
}

/** How many rows at the start of two lists are the same, so the chalk doesn't write them again. */
export function sameRows(before, after) {
  let n = 0;
  while (n < before.length && n < after.length && before[n].key === after[n].key) n++;
  return n;
}
