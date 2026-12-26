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

// A box once it is finished: plain chalk that takes up the same room, so nothing around it moves.
const settled = (html, cls = '') => `<span class="sw-box sw-set${cls}"><span>${html}</span></span>`;

const signed = (t) => (t.v.p < 0 ? MINUS : '+') + termHtml(size(t));
const BIG = (top, den) => `<span class="es-frac es-bigfrac"><span>${top}</span><span>${den}</span></span>`;

// A piece that can be picked up, and a spot that one can be put in. drag.js moves them.
const tile = (id, html, label, extra = '') => `<button type="button" class="sw-tile" data-token="${id}"${extra} aria-pressed="false" aria-label="${esc(label)}">${html}</button>`;
const amount = (t, plain) => (plain ? termHtml(t) : signed(t)); // plain: no + on it, as on the bottom of a fraction
function spot(stage, id, label, plain = false) {
  const t = stage.tokens[stage.spots[id]];
  return `<button type="button" class="sw-spot${t ? ' sw-full' : ''}" data-spot="${id}" aria-label="${esc(t ? `${termText(t)}. Press to take it out` : `Empty spot: ${label}`)}">${t ? amount(t, plain) : ''}</button>`;
}

// A spot once it is finished, which takes up the same room.
const filledSpot = (html, cls = '') => `<span class="sw-spot sw-full${cls}">${html}</span>`;

const plainSide = (terms) => `<span class="es-expr">${sideHtml(terms)}</span>`;

const slash = (html) => `<span class="v4-slash">${html}</span>`;
const ring = (kind, html, extra = '') => `<span class="v4-c" ${kind}${extra}>${html}</span>`;

// The number in front of parentheses, ringed with its sign, and arrows to each term it multiplies.
// one: a box for a 1 that isn't written yet. drag: the number and each term can be picked up. pick: what is still to be
// tapped is a button, and only what is in done has its circle or arrow.
const pickHtml = (id, html, label, on = false) => `<button type="button" class="sw-tile sw-pick" data-pick="${id}" aria-pressed="${on}" aria-label="${esc(label)}">${html}</button>`;
function groupHtml(t, i, id, { one = '', drag = '', pick = '', done = null } = {}) {
  const f = factorOf(t);
  const sign = f.v.p < 0 ? MINUS : i ? '+' : '';
  const ids = t.items.map((u, j) => `${id}-${j}`);
  const inner = t.items.map((u, j) => {
    const text = termHtml(u, j === 0);
    return `${j ? ' ' : ''}<span id="${ids[j]}">${drag ? tile(`${drag}_${j}`, text, termText(u)) : pick && !done.includes(`${pick}_${j}`) ? pickHtml(`${pick}_${j}`, text, `${termText(u)}, inside the parentheses`) : text}</span>`;
  }).join('');
  if (one) return `${sign}${one}(${inner})`;
  // A 1 is still hidden while the boxes for one are being filled in.
  const front = sign + (isOne(size(f)) && (!done || pick) ? '1' : isOne(size(f)) ? '' : termHtml(size(f)));
  if (done && !done.includes(`${pick}f`)) return `${pick ? pickHtml(`${pick}f`, front, `${termText(f)}, outside the parentheses`) : front}(${inner})`;
  const reached = pick ? ids.filter((_, j) => done.includes(`${pick}_${j}`)) : ids;
  return `${ring('data-ring="m"', drag ? tile(`${drag}f`, front, `${termText(f)}, outside the parentheses`) : front, ` data-arrows="${reached.join(' ')}"`)}(${inner})`;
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
  const number = placing ? box(w, `${s}0`, `${times ? 'Multiply' : 'Divide'} the ${sideName(s)} side by`, { drop: true, required: true, cls: times ? ' sw-end' : '' })
    : by ? settled(stage?.kind === 'spread' ? tile(`${s}by`, termHtml(by), termText(by)) : termHtml(by), times ? ' sw-end' : '') : '';
  const own = line[s].map((t, i) => (placing ? bringHtml(w, line, s, i, i === 0) : line.one === s + i ? `${MINUS}1${termHtml(size(t))}` : termHtml(t, i === 0))).join(' ');
  if (!times) return `<span class="es-expr">${BIG(`<span class="sw-together">${own}</span>`, number)}</span>`;
  const tall = line[s].some((t) => t.v.q > 1 && !t.v.d) ? ' sw-tall' : '';
  return `<span class="es-expr"><span class="v4-mult">${number}</span><span class="sw-paren${tall}">(</span>${own}<span class="sw-paren${tall}">)</span></span>`;
}
// 3x/3 + 24/3: every term over what both sides are divided by.
function eachOver(line, s, stage) {
  const by = line.op.cells[s][0].t;
  return `<span class="es-expr">${line[s].map((t, i) => {
    if (isZero(t) && line[s].length > 1) return '';
    const minus = t.v.p < 0;
    return `<span class="sw-part">${i ? ` ${minus ? MINUS : '+'} ` : minus ? MINUS : ''}${BIG(termBody(size(t), HTML), stage ? spot(stage, s + i, `under ${termText(t)}`, true) : filledSpot(termHtml(by)))}</span>`;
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
      return col(i, groupHtml(t, i, `sw${n}${id}`, { one, drag: stage?.kind === 'pairs' ? id : '', pick: stage?.kind === 'share' ? id : '', done: stage?.kind === 'share' ? stage.done : stage?.kind === 'one' ? [] : null }));
    }
    const text = termHtml(t, i === 0);
    if (stage?.kind === 'share' && !isZero(t)) return col(i, pickHtml(id, text, `${termText(t)}, ${sideName(s)} side`));
    if (state.placing) return col(i, bringHtml(w, line, s, i, i === 0));
    if (move === 'combine' && t.k !== 'g') {
      // Ringed once the student has found its group.
      const like = stage?.kind === 'like' ? stage : null;
      const groups = like ? like.found.map((q) => like.groups[q]) : (op?.groups ?? []).map(({ side: at, idx }) => ({ s: at, idx }));
      if (groups.some((g) => g.s === s && g.idx.includes(i))) return col(i, ring(hasLetter(t.k, w.v) ? 'data-ring="x"' : 'data-box="n"', stage?.kind === 'groups' ? tile(id, text, termText(t)) : text));
    }
    if (stage?.kind === 'like' && !isZero(t)) return col(i, pickHtml(id, text, `${termText(t)}, ${sideName(s)} side`, stage.picked.includes(id)));
    if (isSum(op?.move)) return col(i, isZero(t) ? text : cutPair(line, s, i, 't', text, termText(t), Boolean(stage?.pairs)));
    return col(i, line.one === id ? `${MINUS}1${termHtml(size(t))}` : text);
  }).join('');
  return side(`${n}${s}`, html, move === 'combine' ? ' sw-roomy' : '');
}

function underSide(w, line, s, n, state) {
  if (state.placing) {
    const boxes = sumBoxes(w, s);
    const crowded = SIDES.reduce((sum, q) => sum + sumBoxes(w, q).filter((b) => !b.hidden).length, 0) > 4;
    // With both kinds, each amount's sign can be switched.
    const signOf = (kind, t) => (w.what === 'both' ? `<button type="button" class="sw-flip" data-flip="${kind}" aria-label="${w.signs[kind] === '+' ? 'Plus' : 'Minus'}, for the ${kind === 'x' ? 'variable term' : 'constant'}${t ? ` under ${termText(t)}` : ''}. Press to switch it">${SIGN[w.signs[kind]]}</button>` : SIGN[w.signs[kind]]);
    return side(`${n}${s}`, boxes.map(({ id, i, t, kind, hidden }) => (
      col(i, box(w, id, `${t ? `Under ${termText(t)}` : 'At the end'}, ${sideName(s)} side`, { prefix: signOf(kind, t), drop: true, hidden })))).join(''), crowded ? ' sw-crowded' : '');
  }
  const { op } = line;
  const at = {};
  for (const { i, t } of op.cells[s]) (at[i] ??= []).push(`<span class="sw-hold${op.cells[s].length > 1 ? ' sw-flips' : ''}">${cutPair(line, s, i, 'u', signed(t), termText(t), Boolean(state.stage?.pairs))}</span>`);
  return side(`${n}${s}`, Object.entries(at).map(([i, list]) => col(Number(i), list.join(' '))).join(''));
}

// ---- The in-between lines ----

// Joins the terms of a line, each { minus, html } or { html, plus } for one that keeps its own sign.
const joinTerms = (terms) => terms.map(({ minus, html }, i) => `<span class="sw-part">${i ? (minus ? ` ${MINUS} ` : ' + ') : minus ? MINUS : ''}${html}</span>`).join('');
const under = (html, res) => `<span class="v4-prod"><span class="sw-together">${html}</span><span class="v4-res">${res}</span></span>`;
const alone = (t) => ({ minus: t.v.p < 0, html: `<span class="v4-same">${termHtml(size(t))}</span>` });

// What goes under a product or a group: a box, or what was typed.
function answerHtml(w, line, s, id, after, label, cls = '') {
  if (!after) return box(w, id, label, { required: true, cls });
  const cells = resultCells(line, s);
  const t = after.length === cells.length ? after[cells.findIndex((c) => c.id === id)] : makeTerm('n', rat(0));
  return settled(isZero(t) ? '0' : signed(t), `${cls}${isZero(t) ? '' : t.v.p < 0 ? ' v4-neg' : ' v4-pos'}`);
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
      const text = ids.map((id, q) => `(${full ? filledSpot(signed(stage.tokens[stage.spots[id]])) : spot(stage, id, `pair ${p + 1}, ${q ? 'second' : 'first'} number`)})`).join('');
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
    return { html: `<span class="sw-together">(${groupSpots(group).map((id, p) => (live ? spot(stage, id, `like term ${p + 1}`) : filledSpot(signed(stage.tokens[stage.spots[id]])))).join(' + ')})</span>` };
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
const everySign = (line) => line.build.stages.find((q) => q.kind === 'groups').groups.some((g) => canDropSigns(g.idx.map((i) => line[g.s][i])));

// Every term over what both sides are divided by, or next to what they are multiplied by.
function denSide(line, s, stage = null) {
  const by = line.op.cells[s][0]?.t;
  if (!by) return plainSide(line[s]);
  // −x over −1 is written −1x over −1.
  const one = (t, i) => (line.one === s + i || (t.k !== 'n' && t.v.p === -1 && t.v.q === 1 && by.v.p === -1) ? '1' : '') + termBody(size(t), HTML);
  if (line.op.move === '/') return `<span class="es-expr">${BIG(`<span class="sw-together">${line[s].map((t, i) => (i ? ` ${t.v.p < 0 ? MINUS : '+'} ` : t.v.p < 0 ? MINUS : '') + one(t, i)).join('')}</span>`, settled(termHtml(by)))}</span>`;
  // As on the v4 board: 6 · 2/3 for a fraction, and (+6)(−5) for the rest.
  return `<span class="es-expr">${line[s].map((t, i) => {
    const id = s + i;
    if (isZero(t) && line[s].length > 1) return '';
    const dotted = t.v.q > 1 && !t.v.d && t.k !== 'g' && by.v.p > 0 && by.v.q === 1;
    const front = stage ? spot(stage, id, `in front of ${termText(t)}`, dotted || by.v.q > 1) : filledSpot(amount(by, dotted || by.v.q > 1), ' v4-mult');
    const letters = t.k === 'n' || t.k === 'g' ? '' : termHtml(makeTerm(t.k, rat(1)));
    if (dotted) return `<span class="sw-part">${i ? ` ${t.v.p < 0 ? MINUS : '+'} ` : t.v.p < 0 ? MINUS : ''}${front}\u00b7${FR(Math.abs(t.v.p), t.v.q)}${letters}</span>`;
    return `<span class="sw-part">${i ? ' + ' : ''}(${front})(${line.one === id ? `${MINUS}1${termHtml(size(t))}` : t.k === 'g' ? termHtml(t) : signed(withOne(t, by))})</span>`;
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
    sign = stage?.kind === 'sign' ? `<button type="button" class="sw-spot sw-signspot" data-sign="${id}"${bad ? ' aria-invalid="true"' : ''} aria-label="The sign: ${{ '+': 'plus', '-': 'minus' }[c.sign] ?? 'not chosen'}. Press to change it">${now}</button>` : c.sign ? filledSpot(now, ' sw-signspot') : '';
  }
  // 3x is 3 · x, so the 3 can be crossed out by itself.
  const top = [list('tops'), letters].filter(Boolean).join(' \u00b7 ');
  return `<span class="sw-part">${i ? (sign ? ' ' : ' + ') : ''}${sign}${BIG(`<span class="sw-together">${top}</span>`, list('bottoms'))}</span>`;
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
// Unlike fractions written over one denominator, before they are added: = 8/12 x \u2212 3/12 x. stage: while they are typed.
function overCommon(w, line, { id, terms }, stage) {
  const { vals } = line.build.stages.find((q) => q.kind === 'common');
  return ` = ${terms.map((t, p) => {
    const part = (d, label) => (stage ? box(w, `b:${id}${p}${d}`, `${label} of ${termText({ k: 'n', v: size(t).v })}`, { required: true, from: stage.vals, cls: ' sw-small' }) : settled(esc(vals[`${id}${p}${d}`]), ' sw-small'));
    return `${p ? (t.v.p < 0 ? ` ${MINUS} ` : ' + ') : t.v.p < 0 ? MINUS : ''}${FR(part('n', 'New top'), part('d', 'New bottom'))}${t.k === 'n' ? '' : termHtml(makeTerm(t.k, rat(1)))}`;
  }).join('')}`;
}
function commonSide(w, line, s, stage) {
  const { work } = line.build.stages.find((q) => q.kind === 'common');
  return `<span class="es-expr">${work.filter((q) => q.s === s).map((q) => `<span class="sw-together">${sideHtml(q.terms)}${overCommon(w, line, q, stage)}</span>`).join('<br>')}</span>`;
}

const isX = (t, v) => t.k === v && t.v.p === t.v.q;
// What is left, with boxes where the student types it, or as it was typed.
// typed: whether it was typed in boxes on this row, which it then takes up the room of.
function resultSide(w, line, s, n, after, typed = false) {
  const cells = resultCells(line, s);
  // A side that came out as nothing but zeros, or whose parentheses were opened, has its own terms.
  if (after && after.length !== cells.length) return side(`${n}${s}`, across(sideHtml(after)));
  if (after && line.op.move === '/') after = after.map((t) => (isX(t, w.v) ? { ...t, one: true } : t)); // 1x, and then x
  if (after && !typed && !isSum(line.op.move)) return plainSide(after); // closed up, with no gap where a term was
  const at = {};
  cells.forEach((c, j) => {
    let html;
    // Next to the = or its sign, so there is no gap there once the box is gone.
    const minus = minusFor(line, c.id);
    const cls = c.factor || (s === 'L' && !minus && j === cells.length - 1) ? ' sw-end' : minus || (s === 'R' && j === 0) ? ' sw-start' : '';
    if (after && typed && c.ask && !c.factor) {
      const t = after[j];
      html = minus && t.v.p < 0 ? `<span class="sw-slot"><span class="sw-sign">${MINUS}</span>${settled(termHtml(size(t)), cls)}</span>` : settled(termHtml(t, j === 0), cls);
    } else if (after) html = termHtml(after[j], j === 0);
    else if (!c.ask) html = termHtml(c.term, j === 0);
    else {
      const from = c.factor ? 'What is in front of the parentheses' : `What is left${line[s][c.i] && line[s][c.i].k !== 'g' ? ` of ${termText(line[s][c.i])}` : ''}`;
      html = box(w, c.id, `${from}, ${sideName(s)} side${minus ? ', after the minus' : ''}`, { required: true, cls, prefix: minus ? MINUS : '', suffix: c.factor ? `(${sideHtml(c.factor.items)})` : '' });
    }
    (at[c.i] ??= []).push(`<span>${html}</span>`);
  });
  return side(`${n}${s}`, Object.entries(at).map(([i, list]) => col(Number(i), list.join(' '), list.length > 1 ? ' sw-many' : '')).join(''));
}

// −14 − 2 = −16, small, as v4 writes its side work: a term with what was put under it, and what they make. Fractions
// that were written over the same denominator show that too.
function scratchSide(w, line, s, after, stage) {
  const common = line.build?.stages.find((q) => q.kind === 'common');
  return `<span class="es-expr">${scratchWork(line).filter((q) => q.s === s).map((q) => {
    const over = common?.work.some(({ id }) => id === q.id) ? overCommon(w, line, q, stage) : '';
    // The room for the answer is there before its box is, so the box doesn't push anything along.
    const answer = stage ? `<span class="sw-later" aria-hidden="true"> = ${settled('')}</span>` : ` = ${answerHtml(w, line, s, q.id, after, `What ${sideText(q.terms)} makes, ${sideName(s)} side`, ' sw-start')}`;
    return `<span class="sw-together">${sideHtml(q.terms)}${over}${answer}</span>`;
  }).join('<br>')}</span>`;
}

// The next line, only for its width: the board makes room for it from the start of the step, so what is there
// doesn't move over when it is written.
function roomFor(w, line, stage) {
  const next = { one: ['pairs', pairsSide], share: ['pairs', pairsSide], like: ['groups', groupsSide] }[stage?.kind];
  if (!next) return null;
  const still = (html) => html.replace(/ (id|data-spot|data-slot|aria-label)="[^"]*"/g, '');
  return { l: still(next[1](w, line, 'L', next[0] === 'groups')), r: still(next[1](w, line, 'R', next[0] === 'groups')) };
}

// The rows between a move and what is left. Returns whether what is left is typed in one of them.
function buildRows(w, line, stage, full, add) {
  const { build, op } = line;
  const both = (html) => ({ l: html('L'), r: html('R') });
  const has = (kind) => build?.stages.some((q) => q.kind === kind && !q.extra);
  const done = Boolean(full);
  if (has('pairs') && !['one', 'share'].includes(stage?.kind)) {
    add('prod', { kind: 'eq', prod: true, live: !done, ...both((s) => pairsSide(w, line, s, full?.[s])) });
    return true;
  }
  if (stage?.kind === 'like') return true;
  if (has('groups')) {
    const live = stage?.kind === 'groups';
    if (live || everySign(line)) add(everySign(line) ? 'signs' : 'prod', { kind: 'eq', prod: true, live, ...both((s) => groupsSide(w, line, s, live)) });
    if (!live) add('prod', { kind: 'eq', prod: true, live: !done, ...both((s) => sumsSide(w, line, s, stage ? null : full?.[s])) });
  }
  if (op.move === '/' || op.move === '*') {
    const spread = stage?.kind === 'spread' ? stage : null;
    // A long line goes on two rows on a phone.
    const prod = op.move === '*' && line.L.length + line.R.length > 3;
    // With one term on each side, 4(x/4) = 4(7) above it says the same.
    const long = line.L.length + line.R.length > 2;
    if (op.move === '/') {
      add('whole', { kind: 'eq', live: Boolean(spread), ...both((s) => (spread ? wholeSide(w, line, s, { stage }) : denSide(line, s))) });
      if (long && op.cells.L[0] && op.cells.R[0]) add('over', { kind: 'eq', prod: line.L.length + line.R.length > 3, live: Boolean(spread), ...both((s) => eachOver(line, s, spread)) });
    } else if (long) add('den', { kind: 'eq', prod, live: Boolean(spread), ...both((s) => denSide(line, s, spread)) });
    const live = Boolean(stage && !stage.extra);
    if ((has('cut') || has('sign')) && !spread) add('work', { kind: 'eq', prod, live, ...both((s) => workSide(w, line, s, stage)) });
  }
  const common = stage?.kind === 'common' ? stage : null;
  if (isSum(op.move) && !stage?.pairs && scratchWork(line).length) {
    add('scratch', { kind: 'eq', side: true, live: !done, ...both((s) => scratchSide(w, line, s, full?.[s], common)) });
    return true;
  }
  if (has('common') && !stage?.pairs && stage?.kind !== 'groups') add('common', { kind: 'eq', side: true, live: Boolean(common), ...both((s) => commonSide(w, line, s, common)) });
  return has('groups') || ['one', 'share'].includes(stage?.kind);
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
      add('whole', { kind: 'eq', prod: move === '*' && line.L.length + line.R.length > 3, live, bad: issue?.stage === 'place', l: wholeSide(w, line, 'L', state), r: wholeSide(w, line, 'R', state) });
    } else if (!whole) add('start', { kind: 'eq', live: state.placing || ['one', 'share', 'pairs', 'like', 'groups'].includes(stage?.kind) || Boolean(stage?.pairs), arrows: move === 'distribute', room: roomFor(w, line, stage), l: startSide(w, line, 'L', n, state), r: startSide(w, line, 'R', n, state) });
    const full = next && (next.full ?? next);
    if (isSum(move) && (!state.placing || w.what)) {
      add('under', { kind: 'op', live: state.placing || Boolean(stage?.pairs), bad: issue?.stage === 'place', l: underSide(w, line, 'L', n, state), r: underSide(w, line, 'R', n, state) });
    }
    // The side work v4 writes: the LCD, a sign rule, or a fraction times a whole number.
    const same = own ?? (active && w.phase === 'result' && !line.issue ? v4Step(line, w.v) : null);
    const work = sideWork(same);
    const addWork = () => work && !(line.op && scratchWork(line).length) && !line.build?.stages.some((q) => q.kind === 'common')
      && add('side', work.wide ? { kind: 'wide', html: work.wide } : { kind: 'eq', side: true, l: `<span class="es-expr">${work.l}</span>`, r: `<span class="es-expr">${work.r}</span>` });
    if (same?.id === 'clear') addWork(); // the LCD, as soon as both sides are multiplied by it
    const extras = () => line.build?.stages.forEach((q, k) => {
      if (!q.extra) return;
      const [c] = q.cells;
      const html = `<span class="es-expr">${cutHtml(w, c, stage === q ? q : null)}</span>`;
      add(`simple:${k}`, { kind: 'eq', side: true, live: stage === q, l: c.s === 'L' ? html : '', r: c.s === 'R' ? html : '' });
    });
    const typedAbove = !state.placing && buildRows(w, line, stage, next?.raw ?? full, add);
    extras(); // before what is left, as it will be read
    if (active && w.phase === 'result' && (!stage || stage.extra || canType(stage) || (stage.kind === 'cut' && stage.splitting)) && !typedAbove) add('result', { kind: 'eq', live: true, l: resultSide(w, line, 'L', n), r: resultSide(w, line, 'R', n) });
    // Where the student did the fractions, that is the side work.
    if (typedAbove && own && own.id !== 'clear') addWork();
    if (next) {
      add('result', { kind: 'eq', answer: Boolean(next.answer), bad: issue?.stage === 'result', l: resultSide(w, line, 'L', n, full.L, !typedAbove), r: resultSide(w, line, 'R', n, full.R, !typedAbove) });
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
