// Turns the student's work (../../showing-work/js/work.js) into rows for the chalkboard
// (../../equation-steps-v4/js/board/chalkboard.js). No DOM here, so the tests can run it in Node.
//
// A step is a heading, the line it starts from, what is written under both sides, and what is left.
// A row is { key, kind, part, ... }. A row keeps its key while it says the same thing, so the page can tell
// which rows are new and have the chalk write only those. A row with live has boxes in it.
import { MINUS, factorOf, hasLetter, htmlStyle, isOne, isZero, makeTerm, rat, sideText, termBody, termText, topAndBottom } from '../../js/lib/terms.js';
import { FR, V, canDropSigns, signsDropped } from '../../equation-steps-v4/js/steps.js';
import { SIDES, columns, opNote, resultCells } from '../../showing-work/js/work.js';
import { VERDICTS } from '../../equation-steps-v4/js/equations.js';
import { allPlaced, canType, groupSpots, isPrime, matches, minusFor, leftOf, mostBoxes, pairOrder, pairSpots, scratchWork, size, splitSoFar, stageOf, withOne } from './build.js';
import { canceled } from './cancels.js';
import { sideWork, v4Step } from './match.js';
import { MOVES, amounts, isSum } from './steps.js';
import { sumBoxes } from './sums.js';
import { summaryFor, verdictSummary } from './coach.js';

const SIGN = { '+': '+', '-': MINUS, '*': '\u00d7', '/': '' }; // a division is written as a fraction, so its bar says it
const sideName = (s) => (s === 'L' ? 'left' : 'right');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const HTML = htmlStyle(V, FR);
/** A term as HTML. Only numbers, letters and signs go in, never what was typed. */
export const termHtml = (t, first = true) => termText(t, first, HTML);
export const sideHtml = (terms) => sideText(terms, HTML);

// The boxes to type in. prefix is a sign that is already there; suffix is what comes after. drop: a dragged
// number can go in it too. from: where what was typed is kept.
function box(w, id, label, { prefix = '', suffix = '', required = false, drop = false, hidden = false, from = w.vals, cls = '' } = {}) {
  const bad = w.bad.includes(id);
  // The answer boxes wait while a number is being split.
  if (!id.includes(':') && w.phase === 'result' && (stageOf(w)?.extra || stageOf(w)?.splitting)) return `<span class="sw-slot">${prefix && `<span class="sw-sign">${prefix}</span>`}<span class="sw-box sw-still${cls}">${esc(from[id])}</span>${suffix && `<span>${suffix}</span>`}</span>`;
  return `<span class="sw-slot"${hidden ? ' hidden' : ''}>${prefix && `<span class="sw-sign">${prefix}</span>`}`
    + `<input class="sw-box${cls}" type="text" id="sw-${id}" data-slot="${id}"${drop ? ` data-spot="${id}"` : ''} value="${esc(from[id.replace(/^\w:/, '')])}" aria-label="${esc(label)}"${bad ? ' aria-invalid="true"' : ''}`
    + `${required ? ' data-required' : ''} maxlength="12" autocomplete="off" autocapitalize="off" spellcheck="false">${suffix && `<span>${suffix}</span>`}</span>`;
}

// One side of a row. The rows of a step with the same group line up in columns (page.js sizes them).
const col = (i, html, cls = '') => `<span class="sw-col${cls}" data-col="${i}" style="grid-column:${i + 1}">${html}</span>`;
const across = (html, cls = '') => `<span class="sw-col sw-all${cls}">${html}</span>`;
const side = (group, html, cls = '') => `<span class="es-expr sw-side${cls}" data-cols="${group}">${html}</span>`;

const signed = (t) => (t.v.p < 0 ? MINUS : '+') + termHtml(size(t));
const BIG = (top, den) => `<span class="es-frac es-bigfrac"><span>${top}</span><span>${den}</span></span>`;

// A piece that can be picked up, and a spot that one can be put in. drag.js moves them.
const tile = (id, html, label, extra = '') => `<button type="button" class="sw-tile" data-token="${id}"${extra} aria-pressed="false" aria-label="${esc(label)}">${html}</button>`;
function spot(stage, id, label) {
  const t = stage.tokens[stage.spots[id]];
  return `<button type="button" class="sw-spot${t ? ' sw-full' : ''}" data-spot="${id}" aria-label="${esc(t ? `${termText(t)}. Press to take it out` : `Empty spot: ${label}`)}">${t ? signed(t) : ''}</button>`;
}

const plainSide = (terms) => `<span class="es-expr">${sideHtml(terms)}</span>`;

const slash = (html) => `<span class="v4-slash">${html}</span>`;
const ring = (kind, html, extra = '') => `<span class="v4-c" ${kind}${extra}>${html}</span>`;

// The number in front of parentheses, ringed with its sign, and arrows to each term it multiplies.
// one: a box for a 1 that isn't written yet. drag: the number and each term can be picked up.
function groupHtml(t, i, id, { one = '', drag = '' } = {}) {
  const f = factorOf(t);
  const sign = f.v.p < 0 ? MINUS : i ? '+' : '';
  const ids = t.items.map((u, j) => `${id}-${j}`);
  const inner = t.items.map((u, j) => {
    const text = termHtml(u, j === 0);
    return `${j ? ' ' : ''}<span id="${ids[j]}">${drag ? tile(`${drag}_${j}`, text, termText(u)) : text}</span>`;
  }).join('');
  if (one) return `${sign}${one}(${inner})`;
  const front = sign + (isOne(size(f)) ? '1' : termHtml(size(f)));
  return `${ring('data-ring="m"', drag ? tile(`${drag}f`, front, `${termText(f)}, outside the parentheses`) : front, ` data-arrows="${ids.join(' ')}"`)}(${inner})`;
}

// A term whose numbers can be brought down: the whole term to add or subtract it, or the number next to the variable.
function bringHtml(w, line, s, i, first) {
  const t = line[s][i];
  const can = amounts(w, s, i);
  const id = s + i;
  const text = termHtml(t, first);
  if (w.hidden === id) return `${MINUS}${box(w, `h:${id}`, `The number in front of ${w.v}`, { required: true, cls: ' sw-small', from: { [id]: w.vals[`h:${id}`] } })}${termHtml(size(t))}`;
  if (!Object.keys(can).length) return text;
  if (isSum(w.move)) return tile(id, text, termText(t));
  const [top, bottom] = topAndBottom(t);
  const minus = t.v.p < 0 ? (first ? MINUS : `${MINUS} `) : first ? '' : '+ ';
  let up;
  let sign = minus;
  if (can[id]) {
    if (!top.k.includes(w.v)) {
      const all = tile(id, (isOne(bottom) ? minus : '') + termHtml(size(top)), termText(top));
      return isOne(bottom) ? all : `${minus}${FR(all, can[`${id}d`] ? tile(`${id}d`, termHtml(bottom), `${termText(bottom)}, the bottom of the fraction`) : termHtml(bottom))}`;
    }
    // The letters after the number, which stay where they are.
    const rest = termHtml(makeTerm(w.v, rat(1)));
    const front = size(can[id]);
    const number = isOne(front) ? (line.one === id ? '1' : '') : termHtml(front);
    sign = isOne(bottom) ? '' : minus;
    up = tile(id, (isOne(bottom) ? minus : '') + number, `${termText(can[id])}, next to ${w.v}`) + (can[id].k === 'n' && top.k !== w.v ? termHtml(makeTerm(top.k, rat(1))) : rest);
  } else up = termHtml(size(top));
  if (isOne(bottom)) return `${sign}${up}`;
  return `${sign}${can[`${id}d`] ? FR(up, tile(`${id}d`, termHtml(bottom), `${termText(bottom)}, the bottom of the fraction`)) : FR(up, termHtml(bottom))}`;
}

const cutTile = (id, html, label) => tile(id, html, label, ` data-spot="${id}"`);
// The pairs that add to 0: { t, u } say how the term and what is under it are drawn.
function cutPair(line, s, i, half, html, label, live) {
  const stage = line.build?.stages.find((q) => q.pairs);
  const pair = stage?.pairs.find((p) => p.s === s && p.i === i);
  if (pair ? pair.cut : !live && canceled(line).some((c) => c.side === s && c.i === i)) return slash(html);
  return live ? cutTile(`${s}${i}${half}`, html, label) : html;
}

// 12(x/4 + 3) or (3x + 24)/3: what a side is multiplied by goes in front of all of it, and what it is divided by
// goes under all of it.
function wholeSide(w, line, s, { placing, stage }) {
  const times = (line.op?.move ?? w.move) === '*';
  const by = line.op?.cells[s][0]?.t;
  const amount = placing ? box(w, `${s}0`, `${times ? 'Multiply' : 'Divide'} the ${sideName(s)} side by`, { drop: true, required: true })
    : stage?.kind === 'spread' ? tile(`${s}by`, termHtml(by), termText(by)) : by ? termHtml(by) : '';
  const own = line[s].map((t, i) => (placing ? bringHtml(w, line, s, i, i === 0) : line.one === s + i ? `${MINUS}1${termHtml(size(t))}` : termHtml(t, i === 0))).join(' ');
  if (!times) return `<span class="es-expr">${BIG(`<span class="sw-together">${own}</span>`, amount)}</span>`;
  const tall = line[s].some((t) => t.v.q > 1 && !t.v.d) ? ' sw-tall' : '';
  return `<span class="es-expr"><span class="v4-mult">${amount}</span><span class="sw-paren${tall}">(</span>${own}<span class="sw-paren${tall}">)</span></span>`;
}
// 3x/3 + 24/3: every term over what both sides are divided by.
function eachOver(line, s, stage) {
  const by = line.op.cells[s][0].t;
  return `<span class="es-expr">${line[s].map((t, i) => {
    if (isZero(t) && line[s].length > 1) return '';
    const minus = t.v.p < 0;
    return `<span class="sw-part">${i ? ` ${minus ? MINUS : '+'} ` : minus ? MINUS : ''}${BIG(termBody(size(t), HTML), stage ? spot(stage, s + i, `under ${termText(t)}`) : termHtml(by))}</span>`;
  }).join('')}</span>`;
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
      return col(i, groupHtml(t, i, `sw${n}${id}`, { one, drag: stage?.kind === 'pairs' ? id : '' }));
    }
    const text = termHtml(t, i === 0);
    if (state.placing) return col(i, bringHtml(w, line, s, i, i === 0));
    if (move === 'combine' && t.k !== 'g') {
      const own = i ? signed(t) : text;
      return col(i, ring(hasLetter(t.k, w.v) ? 'data-ring="x"' : 'data-box="n"', stage?.kind === 'groups' && !isZero(t) ? tile(id, own, termText(t)) : own));
    }
    if (isSum(op?.move)) return col(i, isZero(t) ? text : cutPair(line, s, i, 't', text, termText(t), Boolean(stage?.pairs)));
    return col(i, line.one === id ? `${MINUS}1${termHtml(size(t))}` : text);
  }).join('');
  return side(`${n}${s}`, html);
}

function underSide(w, line, s, n, state) {
  if (state.placing) {
    const boxes = sumBoxes(w, s);
    const crowded = SIDES.reduce((sum, q) => sum + sumBoxes(w, q).length, 0) > 4;
    // With both kinds, each amount's sign can be switched.
    const signOf = (kind, t) => (w.what === 'both' ? `<button type="button" class="sw-flip" data-flip="${kind}" aria-label="${w.signs[kind] === '+' ? 'Plus' : 'Minus'}, for the ${kind === 'x' ? 'variable term' : 'constant'}${t ? ` under ${termText(t)}` : ''}. Press to switch it">${SIGN[w.signs[kind]]}</button>` : SIGN[w.signs[kind]]);
    return side(`${n}${s}`, boxes.map(({ id, i, t, kind, hidden }) => (
      col(i, box(w, id, `${t ? `Under ${termText(t)}` : 'At the end'}, ${sideName(s)} side`, { prefix: signOf(kind, t), drop: true, hidden })))).join(''), crowded ? ' sw-crowded' : '');
  }
  const { op } = line;
  const at = {};
  for (const { i, t } of op.cells[s]) (at[i] ??= []).push(cutPair(line, s, i, 'u', signed(t), termText(t), Boolean(state.stage?.pairs)));
  return side(`${n}${s}`, Object.entries(at).map(([i, list]) => col(Number(i), list.join(' '))).join(''));
}

// ---- The in-between lines ----

// Joins the terms of a line, each { minus, html } or { html, plus } for one that keeps its own sign.
const joinTerms = (terms) => terms.map(({ minus, html }, i) => `<span class="sw-part">${i ? (minus ? ` ${MINUS} ` : ' + ') : minus ? MINUS : ''}${html}</span>`).join('');
const under = (html, res) => `<span class="v4-prod"><span class="sw-together">${html}</span><span class="v4-res">${res}</span></span>`;
const alone = (t) => ({ minus: t.v.p < 0, html: `<span class="v4-same">${termHtml(size(t))}</span>` });

// What goes under a product or a group: a box, or what was typed.
function answerHtml(w, line, s, id, after, label) {
  if (!after) return box(w, id, label, { required: true });
  const cells = resultCells(line, s);
  const t = after.length === cells.length ? after[cells.findIndex((c) => c.id === id)] : makeTerm('n', rat(0));
  return `<span class="${isZero(t) ? '' : t.v.p < 0 ? 'v4-neg' : 'v4-pos'}">${isZero(t) ? '0' : signed(t)}</span>`;
}
// (−10)(+x) + (−10)(−24), with a spot for each piece, and then what each pair makes under it.
function pairsSide(w, line, s, after) {
  const stage = line.build.stages.find((q) => q.kind === 'pairs');
  const full = allPlaced(stage);
  return `<span class="es-expr">${joinTerms(line[s].flatMap((t, i) => {
    const group = stage.groups.find((g) => g.s === s && g.i === i);
    if (!group) return [alone(t)];
    const order = pairOrder(stage, group);
    return pairSpots(group).map((ids, p) => {
      const text = ids.map((id, q) => `(${full ? signed(stage.tokens[stage.spots[id]]) : spot(stage, id, `pair ${p + 1}, ${q ? 'second' : 'first'} number`)})`).join('');
      const what = ids.map((id) => termText(stage.tokens[stage.spots[id]] ?? t)).join(' times ');
      return { html: under(text, full ? answerHtml(w, line, s, `${s}${i}_${order[p]}`, after, `${what}, ${sideName(s)} side`) : '') };
    });
  }))}</span>`;
}
// The terms of a side in v4's order when like terms are put together: { t, group }, the variable's terms first.
function inOrder(line, s, v) {
  const { groups } = line.build.stages.find((q) => q.kind === 'groups');
  const list = line[s].flatMap((t, i) => {
    const group = groups.find((g) => g.s === s && g.idx.includes(i));
    return group && group.idx[0] !== i ? [] : [{ t, group }];
  });
  return [...list.filter(({ t }) => hasLetter(t.k, v)), ...list.filter(({ t }) => !hasLetter(t.k, v))];
}
// (+8x + −3x) + (−5 + +12): every term goes in with its sign.
function groupsSide(w, line, s, live) {
  const stage = line.build.stages.find((q) => q.kind === 'groups');
  return `<span class="es-expr">${joinTerms(inOrder(line, s, w.v).map(({ t, group }) => {
    if (!group) return alone(t);
    return { html: `<span class="sw-together">(${groupSpots(group).map((id, p) => (live ? spot(stage, id, `like term ${p + 1}`) : signed(stage.tokens[stage.spots[id]]))).join(' + ')})</span>` };
  }))}</span>`;
}
// (8x − 3x) + (−5 + 12): the same line without the signs it doesn't need, and what each group makes under it.
function sumsSide(w, line, s, after) {
  const stage = line.build.stages.find((q) => q.kind === 'groups');
  return `<span class="es-expr">${joinTerms(inOrder(line, s, w.v).map(({ t, group }) => {
    if (!group) return alone(t);
    const terms = groupSpots(group).map((id) => stage.tokens[stage.spots[id]]);
    const kinds = stage.groups.filter((g) => g.s === s).map((g) => ({ g, k: line[s][g.idx[0]].k }));
    const own = kinds.find((q) => q.k === terms[0].k).g; // the boxes go by the first term of a kind
    return { html: under(`(${signsDropped(terms)})`, answerHtml(w, line, s, s + own.idx[0], after, `${sideText(terms)}, ${sideName(s)} side`)) };
  }))}</span>`;
}
// As on the v4 board, the line with every sign is left out when no + sign would go away.
const everySign = (line) => line.build.stages[0].groups.some((g) => canDropSigns(g.idx.map((i) => line[g.s][i])));

// Every term over what both sides are divided by, or next to what they are multiplied by.
function denSide(line, s, stage = null) {
  const by = line.op.cells[s][0]?.t;
  if (!by) return plainSide(line[s]);
  // −x over −1 is written −1x over −1.
  const one = (t, i) => (line.one === s + i || (t.k !== 'n' && t.v.p === -1 && t.v.q === 1 && by.v.p === -1) ? '1' : '') + termBody(size(t), HTML);
  if (line.op.move === '/') return `<span class="es-expr">${BIG(line[s].map((t, i) => (i ? ` ${t.v.p < 0 ? MINUS : '+'} ` : t.v.p < 0 ? MINUS : '') + one(t, i)).join(''), termHtml(by))}</span>`;
  // As on the v4 board: 6 · 2/3 for a fraction, and (+6)(−5) for the rest.
  return `<span class="es-expr">${line[s].map((t, i) => {
    const id = s + i;
    if (isZero(t) && line[s].length > 1) return '';
    const dotted = t.v.q > 1 && !t.v.d && t.k !== 'g' && by.v.p > 0 && by.v.q === 1;
    const front = stage ? spot(stage, id, `in front of ${termText(t)}`) : `<span class="v4-mult">${dotted ? termHtml(by) : `(${by.v.q > 1 ? termHtml(by) : signed(by)})`}</span>`;
    const letters = t.k === 'n' || t.k === 'g' ? '' : termHtml(makeTerm(t.k, rat(1)));
    if (dotted) return `<span class="sw-part">${i ? ` ${t.v.p < 0 ? MINUS : '+'} ` : t.v.p < 0 ? MINUS : ''}${front}\u00b7${FR(Math.abs(t.v.p), t.v.q)}${letters}</span>`;
    return `<span class="sw-part">${i ? ' + ' : ''}${stage ? `(${front})` : front}(${line.one === id ? `${MINUS}1${termHtml(size(t))}` : t.k === 'g' ? termHtml(t) : signed(withOne(t, by))})</span>`;
  }).join('')}</span>`;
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
  return tile(id, html, how, ` data-spot="${id}"${match ? ' data-match' : splits ? ' data-split' : ''}`);
}
// The boxes for a number being split. Another one shows, with its dot, until they multiply to the number.
function splitHtml(w, stage) {
  const { n } = stage.splitting;
  const { open } = splitSoFar(stage);
  return `<span class="sw-split">${Array.from({ length: mostBoxes(n) }, (_, k) => box(w, `b:f${k}`, `Number ${k + 1} that multiplies to ${n}`, { prefix: k ? '\u00b7' : '', required: true, hidden: k >= open, from: stage.vals, cls: ' sw-small' })).join('')}</span>`;
}
// 30/6 as 5 · 6 over 6, or 12 · 1/4: a fraction's numbers to split and to cross out, the same everywhere one is worked
// out. i is where the term is on its side.
function cutHtml(w, c, stage, i = 0) {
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
    const part = (of, more = '') => {
      const plain = c[of === 'by' ? 'by' : 'front'].v.q === 1 && !(of === 't' && c.by.v.q > 1);
      return (plain ? list('tops', of) : FR(`<span class="sw-together">${list('tops', of)}</span>`, `<span class="sw-together">${list('bottoms', of)}</span>`)) + more;
    };
    const minus = (c.front.v.p < 0) !== (c.by.v.p < 0);
    return `<span class="sw-part">${i ? (minus ? ` ${MINUS} ` : ' + ') : minus ? MINUS : ''}${part('by')}\u00b7${part('t', letters)}</span>`;
  }
  let sign = '';
  if (c.asksSign) {
    const bad = w.bad.includes(`b:${id}s`);
    const now = { '+': '+', '-': MINUS }[c.sign] ?? '\u00b1';
    sign = stage?.kind === 'sign' ? `<button type="button" class="sw-spot sw-signspot" data-sign="${id}"${bad ? ' aria-invalid="true"' : ''} aria-label="The sign: ${{ '+': 'plus', '-': 'minus' }[c.sign] ?? 'not chosen'}. Press to change it">${now}</button>` : c.sign === '-' ? MINUS : '';
  }
  // 3x is 3 · x, so the 3 can be crossed out by itself.
  const top = [list('tops'), letters].filter(Boolean).join(cutting || !c.whole ? ' \u00b7 ' : '');
  return `<span class="sw-part">${i ? (sign === MINUS ? ' ' : ' + ') : ''}${sign}${BIG(`<span class="sw-together">${top}</span>`, list('bottoms'))}</span>`;
}
function workSide(w, line, s, stage) {
  const { op } = line;
  const by = op.cells[s][0].t;
  const { cells } = line.build.stages.find((q) => !q.extra && (q.kind === 'cut' || q.kind === 'sign'));
  return `<span class="es-expr">${line[s].map((t, i) => {
    if (isZero(t) && line[s].length > 1) return '';
    const c = cells.find((q) => q.id === s + i);
    if (c) return cutHtml(w, c, stage, i);
    const made = op.move === '/' ? `${t.v.p < 0 ? MINUS : ''}${BIG(termBody(size(t), HTML), termHtml(by))}` : `<span class="v4-mult">(${signed(by)})</span>(${t.k === 'g' ? termHtml(t) : signed(t)})`;
    return `<span class="sw-part">${i ? ' + ' : ''}${made}</span>`;
  }).join('')}</span>`;
}
// Unlike fractions written over one denominator, before they are added.
function commonSide(w, line, s, stage, done) {
  const work = line.build.stages.find((q) => q.kind === 'common').work.filter((q) => q.s === s);
  const { vals } = line.build.stages.find((q) => q.kind === 'common');
  return `<span class="es-expr">${work.map(({ id, terms }) => {
    const minus = (t, p) => (p ? (t.v.p < 0 ? ` ${MINUS} ` : ' + ') : t.v.p < 0 ? MINUS : '');
    const from = terms.map((t, p) => minus(t, p) + termBody({ k: 'n', v: size(t).v }, HTML)).join('');
    const to = terms.map((t, p) => {
      const part = (d, label) => (done ? esc(vals[`${id}${p}${d}`]) : box(w, `b:${id}${p}${d}`, `${label} of ${termText({ k: 'n', v: size(t).v })}`, { required: true, from: stage.vals, cls: ' sw-small' }));
      return minus(t, p) + FR(part('n', 'New top'), part('d', 'New bottom'));
    }).join('');
    return `<span class="sw-together">${from} = ${to}</span>`;
  }).join('<br>')}</span>`;
}

const isX = (t, v) => t.k === v && t.v.p === t.v.q;
// What is left, with boxes where the student types it, or as it was typed.
function resultSide(w, line, s, n, after) {
  const cells = resultCells(line, s);
  // A side that came out as nothing but zeros, or whose parentheses were opened, has its own terms.
  if (after && after.length !== cells.length) return side(`${n}${s}`, across(sideHtml(after)));
  if (after && line.op.move === '/') return plainSide(after.map((t) => (isX(t, w.v) ? { ...t, one: true } : t))); // 1x, and then x
  if (after && !isSum(line.op.move)) return plainSide(after); // closed up, with no gap where a term was
  const at = {};
  cells.forEach((c, j) => {
    let html;
    if (after) html = termHtml(after[j], j === 0);
    else if (!c.ask) html = termHtml(c.term, j === 0);
    else {
      const from = c.factor ? 'What is in front of the parentheses' : `What is left${line[s][c.i] && line[s][c.i].k !== 'g' ? ` of ${termText(line[s][c.i])}` : ''}`;
      html = box(w, c.id, `${from}, ${sideName(s)} side${minusFor(line, c.id) ? ', after the minus' : ''}`, { required: true, prefix: minusFor(line, c.id) ? MINUS : '', suffix: c.factor ? `(${sideHtml(c.factor.items)})` : '' });
    }
    (at[c.i] ??= []).push(`<span>${html}</span>`);
  });
  return side(`${n}${s}`, Object.entries(at).map(([i, list]) => col(Number(i), list.join(' '), list.length > 1 ? ' sw-many' : '')).join(''));
}

// −14 − 2 = −16, small, as v4 writes its side work: a term with what was put under it, and what they make. Fractions
// that were written over the same denominator show that too.
function scratchSide(w, line, s, after) {
  const common = line.build?.stages.find((q) => q.kind === 'common');
  return `<span class="es-expr">${scratchWork(line).filter((q) => q.s === s).map(({ id, terms }) => {
    const over = common?.work.find((q) => q.id === id) ? ` = ${terms.map((t, p) => `${p ? (t.v.p < 0 ? ` ${MINUS} ` : ' + ') : t.v.p < 0 ? MINUS : ''}${FR(esc(common.vals[`${id}${p}n`]), esc(common.vals[`${id}${p}d`]))}${t.k === 'n' ? '' : termHtml(makeTerm(t.k, rat(1)))}`).join('')}` : '';
    const answer = answerHtml(w, line, s, id, after, `What ${sideText(terms)} makes, ${sideName(s)} side`);
    return `<span class="sw-together">${sideHtml(terms)}${over} = ${answer}</span>`;
  }).join('<br>')}</span>`;
}

// The rows between a move and what is left. Returns whether what is left is typed in one of them.
function buildRows(w, line, stage, full, add) {
  const { build, op } = line;
  const both = (html) => ({ l: html('L'), r: html('R') });
  const has = (kind) => build?.stages.some((q) => q.kind === kind && !q.extra);
  const done = Boolean(full);
  if (has('pairs') && stage?.kind !== 'one') {
    add(done ? 'prod' : 'prod-live', { kind: 'eq', prod: true, live: !done, ...both((s) => pairsSide(w, line, s, full?.[s])) });
    return true;
  }
  if (has('groups')) {
    const live = stage?.kind === 'groups';
    if (live || everySign(line)) add(live ? 'signs-live' : 'signs', { kind: 'eq', prod: true, live, ...both((s) => groupsSide(w, line, s, live)) });
    if (!live) add(done ? 'prod' : 'prod-live', { kind: 'eq', prod: true, live: !done, ...both((s) => sumsSide(w, line, s, stage ? null : full?.[s])) });
  }
  if (op.move === '/' || op.move === '*') {
    const spread = stage?.kind === 'spread' ? stage : null;
    // A long line goes on two rows on a phone.
    const prod = op.move === '*' && line.L.length + line.R.length > 3;
    // With one term on each side, 4(x/4) = 4(7) above it says the same.
    const long = line.L.length + line.R.length > 2;
    if (op.move === '/') {
      add(spread ? 'den-live' : 'den', { kind: 'eq', live: Boolean(spread), ...both((s) => (spread ? wholeSide(w, line, s, { stage }) : denSide(line, s))) });
      if (long && op.cells.L[0] && op.cells.R[0]) add(spread ? 'over-live' : 'over', { kind: 'eq', prod: line.L.length + line.R.length > 3, live: Boolean(spread), ...both((s) => eachOver(line, s, spread)) });
    } else if (long) add(spread ? 'den-live' : 'den', { kind: 'eq', prod, live: Boolean(spread), ...both((s) => denSide(line, s, spread)) });
    // Left out when the student typed what is left without crossing anything out.
    const live = Boolean(stage && !stage.extra);
    const skipped = !live && !has('sign') && build?.stages.every((q) => q.extra || q.kind !== 'cut' || !q.log.length);
    if ((has('cut') || has('sign')) && !spread && !skipped) add(live ? `work-live:${stage.kind}` : 'work', { kind: 'eq', prod, live, ...both((s) => workSide(w, line, s, stage)) });
  }
  if (isSum(op.move) && !stage?.pairs && stage?.kind !== 'common' && scratchWork(line).length) {
    add(done ? 'scratch' : 'scratch-live', { kind: 'eq', side: true, live: !done, ...both((s) => scratchSide(w, line, s, full?.[s])) });
    return true;
  }
  if (has('common') && !stage?.pairs && stage?.kind !== 'groups') {
    const live = stage?.kind === 'common';
    add(live ? 'common-live' : 'common', { kind: 'eq', side: true, live, ...both((s) => commonSide(w, line, s, stage, !live)) });
  }
  return has('groups') || stage?.kind === 'one';
}

const ACTIVE = { ...Object.fromEntries(MOVES.map((m) => [m.id, m.label])), '+': 'Add to both sides', '-': 'Subtract from both sides', '*': 'Multiply both sides', '/': 'Divide both sides', '+-': 'Add and subtract on both sides' };

// Both a constant and a variable term at once: "Add 24 and subtract x on both sides".
function sumTitle({ op }) {
  const [l, r] = SIDES.map((s) => [...op.cells[s]].sort((a, b) => a.i - b.i).map(({ t }) => t));
  if (!isSum(op.move) || l.length !== 2 || r.length !== 2 || op.cells.L.some(({ t }) => !r.some((q) => termText(q) === termText(t)))) return null;
  const words = l.map((t) => `${t.v.p < 0 ? 'subtract' : 'add'} ${termText(size(t))}`).join(' and ');
  return `${words[0].toUpperCase()}${words.slice(1)} on both sides`;
}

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
    const spreading = stage?.kind === 'spread';
    const own = active || line.issue ? null : v4Step(line, w.v); // the same step on the v4 board
    add(`head:${isSum(move) ? '+-' : move}`, {
      kind: 'head', no: n + 1, live: active, marked: Boolean(issue),
      title: own ? own.title : active || !line.op.cells ? ACTIVE[state.placing && w.what === 'both' && w.signs.n !== w.signs.x ? '+-' : move] : sumTitle(line) ?? opNote(line.op),
      tries: line.tries ?? 0, hinted: Boolean(line.hinted), graded: !active && w.mode === 'step',
      summary: active ? '' : own?.summary ?? summaryFor(line),
    });
    const whole = ['*', '/'].includes(move) && !(active && w.hidden);
    if (whole && (state.placing || move === '*')) {
      const live = state.placing || spreading;
      add('whole', { kind: 'eq', prod: line.L.length + line.R.length > 3, live, bad: issue?.stage === 'place', l: wholeSide(w, line, 'L', state), r: wholeSide(w, line, 'R', state) });
    } else if (!whole) add('start', { kind: 'eq', live: state.placing || ['one', 'pairs', 'groups'].includes(stage?.kind) || Boolean(stage?.pairs), arrows: move === 'distribute' && stage?.kind !== 'one', l: startSide(w, line, 'L', n, state), r: startSide(w, line, 'R', n, state) });
    const full = next && (next.full ?? next);
    if (isSum(move) && (!state.placing || w.what)) {
      add(state.placing ? 'under-live' : 'under', { kind: 'op', live: state.placing || Boolean(stage?.pairs), bad: issue?.stage === 'place', l: underSide(w, line, 'L', n, state), r: underSide(w, line, 'R', n, state) });
    }
    // The side work v4 writes: the LCD, a sign rule, or a fraction times a whole number.
    const work = sideWork(own);
    const addWork = () => work && !(line.op && scratchWork(line).length) && !line.build?.stages.some((q) => q.kind === 'common')
      && add('side', work.wide ? { kind: 'wide', html: work.wide } : { kind: 'eq', side: true, l: `<span class="es-expr">${work.l}</span>`, r: `<span class="es-expr">${work.r}</span>` });
    if (own?.id === 'clear') addWork();
    const extras = () => line.build?.stages.forEach((q, k) => {
      if (!q.extra) return;
      const [c] = q.cells;
      const html = `<span class="es-expr">${cutHtml(w, c, stage === q ? q : null)}</span>`;
      add(stage === q ? `simple-live:${k}` : `simple:${k}`, { kind: 'eq', side: true, live: stage === q, l: c.s === 'L' ? html : '', r: c.s === 'R' ? html : '' });
    });
    const typedAbove = !state.placing && buildRows(w, line, stage, next?.raw ?? full, add);
    if (typedAbove || next) extras();
    if (active && w.phase === 'result' && (!stage || stage.extra || canType(stage) || (stage.kind === 'cut' && stage.splitting)) && !typedAbove) add('result-live', { kind: 'eq', live: true, l: resultSide(w, line, 'L', n), r: resultSide(w, line, 'R', n) });
    if (!typedAbove && !next) extras();
    if (own?.id !== 'clear') addWork();
    if (next) {
      add('result', { kind: 'eq', answer: Boolean(next.answer), bad: issue?.stage === 'result', l: resultSide(w, line, 'L', n, full.L), r: resultSide(w, line, 'R', n, full.R) });
      if (next.full || (move === '/' && [...full.L, ...full.R].some((t) => isX(t, w.v)))) add('tidy', { kind: 'eq', answer: Boolean(next.answer), l: plainSide(next.L), r: plainSide(next.R) });
      const auto = w.lines[n + 2];
      if (auto?.auto) add('auto', { kind: 'eq', answer: Boolean(auto.answer), l: plainSide(auto.L), r: plainSide(auto.R) });
    }
  });
  const { verdict, issue } = w.lines[last];
  if (verdict) {
    part++;
    const right = w.phase === 'solved';
    rows.push({ key: `verdict-head:${verdict}`, part, kind: 'head', no: 0, title: 'How many solutions?', summary: right ? verdictSummary(w) : '', marked: w.marked === last && Boolean(issue), plain: true });
    rows.push({ key: `verdict:${verdict}`, part, kind: 'verdict', html: VERDICTS[verdict] });
  } else if (w.phase === 'solved' && check) {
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
