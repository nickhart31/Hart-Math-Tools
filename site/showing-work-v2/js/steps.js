// What v2 adds to the rules of Showing Work (../../showing-work/js/work.js, shared with the first
// version). No DOM here, so the tests can run it in Node.
//
// Every step works the same way: tap the term to work on, then type what it makes. Between a move and what is left
// are the lines v4 Equation Steps writes there (build.js). Any fraction on the way can be worked out with the factor
// boxes, and never has to be.
//
// Once a line is right, a 0 that is left in it is dropped, as on the v4 board: x + 0 = 5 is written, then
// x = 5. The line keeps what was written in `full`.
import { MINUS, add, clean, factorOf, hasLetter, isOne, isZero, makeTerm, minusTerm, overTerm, readings, sameTerm, term, termText, timesTerm, topAndBottom } from '../../js/lib/terms.js';
import { VERDICTS } from '../../equation-steps-v4/js/equations.js';
import { solvedState } from '../../equation-steps-v4/js/steps.js';
import { SIDES, chooseMove, conclude, columns, current, fix, resultCells, review, setMode, setValue, submit, undo } from '../../showing-work/js/work.js';
import { askSheet, checkSheet, isFull, isSimplifying, openLines, sumSheet, takeBack, tapNumber, totalOf, typeIn } from './margin.js';
import { canClear, doneText, filled, pairText, sumBoxes, termAt } from './sums.js';
import {
  allCut, allFound, allShared, answering, anyMatch, canReduce, canType, carriedOver, checkPicked, checkTyped, closeHelp, crossOut, finishSplit, helpOf, isCut, isPrime, leftOf, likeGroups, makeBuild, matches, nextStage, numberAt, openHelp, openTyped, pick, readFraction, scratchWork, share, sharing, stageOf, splitSoFar, startSplit, stillCancels, unbuild, withOne,
} from './build.js';

/** A side without the zeros added to it. A side that is only 0 stays 0. */
export function live(terms) {
  const kept = terms.filter((t) => !isZero(t));
  return kept.length ? kept : terms.slice(0, 1);
}

function dropZeros(line) {
  if (!SIDES.some((s) => live(line[s]).length < line[s].length)) return;
  line.full = { L: line.L, R: line.R };
  for (const s of SIDES) line[s] = live(line[s]);
}

const tell = (w, msg, tone = '') => { w.msg = msg; w.tone = tone; };

const PROMPTS = {
  one: 'What number is hiding in front of the parentheses?',
  cut: 'Cross out what cancels: tap one, then its match.',
};
const LEFT = {
  distribute: 'What does each pair make?', combine: 'What does each group make?', '*': 'What does each one make?', '/': 'What does each one make?', '+': 'Work out each one. What does it make?', '-': 'Work out each one. What does it make?',
};
// Dividing starts with plain numbers, and the student decides how far to break each one down.
function askCut(stage) {
  if (stage.splitting) {
    const { n } = stage.splitting;
    const { numbers, made, off } = splitSoFar(stage);
    if (off || made === 1 || (made === n && numbers.length < 2)) return `What numbers multiply to make ${n}?`;
    return made === n ? `${numbers.join(' \u00b7 ')} makes ${n}.` : `${numbers.join(' \u00b7 ')} times what makes ${n}?`;
  }
  if (stage.added && !stage.log.length) return 'That can be simplified. Type what it makes, or tap a number to split it and cross out.';
  if (canType(stage) && !stage.log.length) return stage.cells.some((c) => c.splits) ? 'Type what is left, or tap numbers to split them and cross out.' : 'Type what is left, or cross out what cancels.';
  if (!stage.cells.some((c) => c.splits)) return PROMPTS.cut;
  const open = stage.cells.some((c) => c.splits && [...c.tops, ...c.bottoms].some((f) => !f.label && f.to === undefined && !isPrime(f.n) && !matches(c, f)));
  if (anyMatch(stage)) return open ? 'Cross out numbers that match, or tap a number to split it.' : 'Something matches. Tap it on the top, then on the bottom, to cross it out.';
  return stage.log.length ? 'Nothing matches yet. Tap a number to split it.' : 'Tap a number to split it into numbers that multiply.';
}
function askLike({ picked, found }) {
  if (picked.length) return 'Tap every term that is like it, then press Next.';
  return found.length ? 'There are more like terms. Tap the next group.' : 'Tap the like terms on the same side.';
}
function askShare(line, stage) {
  const now = sharing(stage);
  if (!now) return stage.done.length ? 'Now tap the number in front of the other parentheses.' : 'Which number multiplies the parentheses? Tap it.';
  const f = termText(factorOf(line[now.s][now.i]));
  return stage.done.at(-1).endsWith('f') ? `Now tap each term that ${f} multiplies.` : `What else does ${f} multiply?`;
}
const askSpread = ({ op }) => (op.move === '/' ? `Every term gets divided by ${termText(op.cells.L[0].t)}. Type it under each one.` : `Every term gets multiplied by ${termText(op.cells.L[0].t)}. Type it in front of each one.`);
/** What to do now, in the in-between work or after it. */
function prompt(w) {
  const stage = stageOf(w);
  const line = current(w);
  const ask = { share: () => askShare(line, stage), like: () => askLike(stage), spread: () => askSpread(line), cut: () => (stage.pairs ? PROMPTS.cut : askCut(stage)) }[stage?.kind];
  const work = scratchWork(line);
  const left = sheetsOf(w).map((q) => q.lines.at(-1)).find((q) => q.cut && !String(q.r).trim());
  tell(w, !stage && left ? `What is left of ${left.f.minus ? MINUS : ''}${left.f.n}/${left.f.d}? Type it in the box after it.` : ask ? ask() : stage ? PROMPTS[stage.kind] : work.length && work.every((q) => q.given) ? 'Nothing else to work out here.' : LEFT[line.op.move] ?? 'What is left?');
  openMargin(w);
}
// ---- The work in the margin (margin.js) ----

// Every group of like terms has a space to add it up in, and so does each term that something was added to or subtracted
// from. So does each pair that is multiplied or divided.
function openMargin(w) {
  const line = current(w);
  if (!answering(w) || line.margin) return;
  if (line.op.move === 'combine') line.margin = line.op.groups.map(({ side: s, idx }) => sumSheet(s + idx[0], idx.map((i) => line[s][i])));
  else if (isSum(line.op.move)) line.margin = scratchWork(line).filter((q) => !q.given).map((q) => sumSheet(q.id, q.terms, line.op.move));
  else if (line.op.move === 'distribute') {
    line.margin = SIDES.flatMap((s) => line[s].flatMap((t, i) => (t.k === 'g' ? t.items.map((u, j) => askSheet(`${s}${i}_${j}`, '*', factorOf(t), withOne(u, factorOf(t)))) : [])));
  } else {
    line.margin = SIDES.flatMap((s) => resultCells(line, s).filter((c) => c.ask).map((c) => {
      const { move, cells } = line.op;
      const by = cells[s][0].t;
      const t = c.factor ? factorOf(c.factor) : line[s][c.i];
      if (move === '*') return askSheet(c.id, '*', by, withOne(t, by));
      return askSheet(c.id, '/', line.one === c.id || (by.v.p === -1 && by.k === 'n') ? withOne(t, by) : t, by);
    }));
  }
}
export const sheetsOf = (w) => (answering(w) ? current(w).margin ?? [] : []);
const typedFor = (w, sheet) => String(w.vals[sheet.id] ?? '').trim();
/** Whether the work of a sheet still has something to fill in, and its box in the step is empty. */
export const isWaiting = (w, sheet) => !isFull(sheet, w) && !typedFor(w, sheet);
// Does something in the margin. The answer of the last line goes in its box in the step at once, right or wrong.
function work(w, sheet, change) {
  const before = totalOf(sheet, w);
  change();
  offerHelp(w, sheet);
  const after = totalOf(sheet, w);
  w.offs = (w.offs ?? []).filter((q) => q.id !== sheet.id);
  if (after !== before) setValue(w, sheet.id, after);
  // When the last line opens, it takes an answer that is in the step already.
  else if (!after && typedFor(w, sheet)) typeAnswer(w, sheet.id, w.vals[sheet.id]);
}
// The last line of a sheet, or undefined until it is open.
const lastOf = (w, id) => { const now = openLines(sheetsOf(w).find((q) => q.id === id) ?? { lines: [], terms: [] }, w).at(-1); return now?.last ? now.line : undefined; };
// An answer that can be simplified, such as 30/6, gets a box after it, with its numbers to split and cross out under it.
// A whole number, or a fraction that is as simple as it gets, goes in the step as it is.
function offerHelp(w, sheet) {
  const line = sheet.lines.at(-1);
  const now = openLines(sheet, w).at(-1);
  const f = now.last && now.c ? readFraction(line.c) : null;
  const helps = Boolean(f) && canReduce(f) && !openTiles(w, sheet.id, f);
  const same = helps && line.f?.n === f.n && line.f.d === f.d;
  if (!helps && !line.f) return;
  if (!same) {
    closeHelp(current(w), sheet.id);
    Object.assign(line, { f: null, r: '', rn: 0, cut: false });
  }
  if (helps) {
    line.f = f;
    openHelp(current(w), sheet.id, f);
    line.cut = isCut(helpOf(current(w), sheet.id));
  }
  if (!same) prompt(w);
}
/** Types in line i of a sheet: key is a or b for the numbers that are added, c for what they make, and r for that simplified. */
export const typeWork = (w, sheet, i, key, text) => work(w, sheet, () => typeIn(sheet, i, key, text, w));
/** Taps number n of those left in line i. */
export const tapWork = (w, sheet, i, n) => work(w, sheet, () => tapNumber(sheet, i, n, w));
/** Types in a box of the step. When the last line in the margin is open it asks the same thing, so it says the same. */
export function typeAnswer(w, id, text) {
  setValue(w, id, text);
  const sheet = sheetsOf(w).find((q) => q.id === id);
  if (!sheet) return;
  w.offs = (w.offs ?? []).filter((q) => q.id !== id);
  const line = lastOf(w, id);
  if (!line) return;
  typeIn(sheet, sheet.lines.length - 1, isSimplifying(line) ? 'r' : 'c', text, w);
  offerHelp(w, sheet);
}
// Checks the margin with the step, all of it at once. What is wrong goes in w.offs, and is marked there and in the step.
// Work that was left unfinished doesn't matter when the answer was typed straight into the step.
function checkMargin(w) {
  const sheets = sheetsOf(w);
  const skipped = (q) => typedFor(w, q) && !isFull(q, w);
  w.offs = sheets.filter((q) => !skipped(q)).flatMap((q) => checkSheet(q, w).map((off) => ({ id: q.id, ...off })));
  if (!w.offs.length) return true;
  const wrong = w.offs.filter((q) => !q.slip);
  const bad = w.mode !== 'step' ? [] : SIDES.flatMap((s) => resultCells(current(w), s))
    .filter((c) => c.ask && clean(w.vals[c.id]) && !readings(clean(w.vals[c.id]), w.letters, w.v).some((t) => sameTerm(t, c.term)));
  w.bad = bad.map((c) => c.id);
  w.slip = !wrong.length && !bad.length;
  const [first] = wrong.length ? wrong : w.offs;
  const more = new Set([...wrong.map((q) => q.id), ...w.bad]).size - 1; // groups
  const later = wrong.some((q) => q.id === first.id && q.i > first.i);
  tell(w, `${first.msg}${later ? ' Then look at the line under it.' : ''}${more > 0 ? ` The other marked ${more > 1 ? 'answers need' : 'answer needs'} another look too.` : ''}`, 'err');
  return false;
}
// Takes back the last thing done in the margin. Returns false if there is nothing.
function eraseLine(w) {
  const [last] = sheetsOf(w).flatMap((sheet) => sheet.lines.map((line, i) => ({ sheet, i, n: Math.max(line.n, line.rn ?? 0) }))).sort((a, b) => b.n - a.n);
  if (!last?.n) return false;
  let did = false;
  work(w, last.sheet, () => { did = takeBack(last.sheet, last.i, w); });
  return did;
}

function startBuild(w) {
  const line = current(w);
  const build = makeBuild(line);
  if (build) line.build = build;
  prompt(w);
}

function tidy(w, move) {
  const line = current(w);
  // The variable's term first, as v4 writes a line of combined terms. The line keeps the order it was typed in.
  if (move === 'combine') {
    line.raw = { L: line.L, R: line.R };
    const x = (t) => t.k !== 'g' && hasLetter(t.k, w.v);
    for (const s of SIDES) line[s] = [...line[s].filter(x), ...line[s].filter((t) => !x(t))];
  }
  dropZeros(line);
}

/** The moves of this version. */
export const MOVES = [
  { id: 'distribute', label: 'Distribute', badge: '( )' },
  { id: 'combine', label: 'Combine like terms', badge: '\u2261' },
  { id: '+', label: 'Add to both sides', badge: '+' },
  { id: '-', label: 'Subtract from both sides', badge: MINUS },
  { id: '*', label: 'Multiply both sides', badge: '\u00d7' },
  { id: '/', label: 'Divide both sides', badge: '\u00f7' },
];
/** What the student can say in the final step when the variable is gone, as { verdict: label }. Being by itself says it already, so then there is nothing to pick. */
export const ENDINGS = { one: 'One solution', ...VERDICTS };
/** Whether the variable is gone, and the final step waits for the student to say how many solutions there are. */
export function choosing(w) {
  const line = current(w);
  return w.phase === 'pick' && !line.verdict && solvedState(line, w.v) === 'gone' && !likeGroups(line).length;
}
/** The student says how many solutions there are. */
export function endWith(w, verdict) {
  if (!choosing(w)) return;
  conclude(w, verdict);
  if (w.mode === 'end') tell(w, `${ENDINGS[verdict]}. Check your work when you\u2019re ready.`);
}
export const isSum = (m) => m === '+' || m === '-';
const OTHER = { '*': '/', '/': '*' };
/** What Delta offers instead of multiplying or dividing when that doesn't help, as buttons: { id, label, badge }. */
export const swapsOf = (w) => (w.phase === 'place' && w.swap ? [OTHER[w.move]] : [])
  .map((id) => ({ id, badge: { '*': '\u00d7', '/': '\u00f7' }[id], label: `${id === '*' ? 'Multiply' : 'Divide'} by ${typedIn(w, 'L')} instead` }));

/** Picks a move for the current line. */
export function startMove(w, move) {
  for (const key of ['build', 'tapped', 'zero', 'one']) delete current(w)[key];
  w.slip = w.warned = false;
  chooseMove(w, move);
  Object.assign(w, { hidden: null, tap: '', zero: false, swap: false, praise: '' });
  if (w.tone === 'err') return;
  if (move === '*' || move === '/') {
    // −x = 5: the student writes in the 1 first, and then has something to divide by.
    const line = current(w);
    const s = SIDES.find((q) => line[q].length === 1 && line[q][0].k === w.v && line[q][0].v.p === -1 && line[q][0].v.q === 1);
    if (s) w.hidden = `${s}0`;
  }
  if (w.phase === 'place') askPlace(w);
  if (move === 'combine') {
    w.picked = likeGroups(current(w)).flatMap(({ s, idx }) => idx.map((i) => s + i));
    submit(w);
  }
  if (w.phase === 'result') startBuild(w);
}

/** Multiplies instead of dividing, or the other way around. */
export function swapMove(w, move) {
  if (w.phase !== 'place' || isSum(w.move)) return;
  Object.assign(w, { move, warned: false, bad: [] });
  askPlace(w);
}
const typedIn = (w, s) => Object.entries(w.vals).find(([id, v]) => id[0] === s && !id.includes(':') && String(v).trim())?.[1];
/** Says what to do next, after something under the sides changed. */
export function askPlace(w) {
  w.swap = false;
  if (isSum(w.move)) { askSum(w); return; }
  const [l, r] = SIDES.map((s) => typedIn(w, s));
  const amount = l ?? r;
  const verb = w.move === '*' ? 'multiply' : 'divide';
  if (w.hidden) tell(w, `What number is hiding in front of ${w.v}?`);
  else if (needsTap(w)) tell(w, `Which number do you want to clear from ${w.v}? Tap it.`);
  else if (!amount) tell(w, `${w.tap ? `You\u2019re clearing ${termText(amountOf(w, w.tap))}. ` : ''}What do you ${verb} both sides by?`);
  else if (!l || !r) tell(w, `Now type ${amount} ${w.move === '*' ? 'in front of' : 'under'} the ${l ? 'right' : 'left'} side too.`);
  else tell(w, l.trim() === r.trim() ? 'Both sides have it. Press Next.' : 'Both sides need the same number.');
}
const otherSide = (w) => (w.tap[0] === 'L' ? 'R' : 'L');
const nameOf = (s) => (s === 'L' ? 'left' : 'right');
function askSum(w) {
  if (!w.tap) tell(w, 'Which term do you want to turn into 0? Tap it.');
  else if (!w.zero) tell(w, askZero(w));
  else if (!typedIn(w, otherSide(w))) tell(w, w.move === '-' ? `Now subtract ${termText(termAt(w, w.tap))} from the ${nameOf(otherSide(w))} side too.` : `Now add ${plus(opposite(w))} to the ${nameOf(otherSide(w))} side too.`);
  else tell(w, 'Press Next when both sides have it.');
}
/** What goes in the box under the term that was tapped, as a question. */
export const askZero = (w) => (w.move === '-' ? `What do you subtract from ${termText(termAt(w, w.tap))} to get 0?` : `What\u2019s the opposite of ${termText(termAt(w, w.tap))}?`);
const plus = (t) => (t.v.p < 0 ? '' : '+') + termText(t);
/** The opposite of the term that was tapped. */
export const opposite = (w) => minusTerm(termAt(w, w.tap));
/** What to type to turn it into 0: its opposite to add, or the term itself to subtract. */
export const amountFor = (w) => (w.move === '-' ? termAt(w, w.tap) : opposite(w));
// What each side needs, with its sign: +65 or \u2212 24.
const needed = (w) => (w.move === '-' ? doneText(opposite(w), '-') : plus(opposite(w)));

/**
 * What can be tapped in a term before both sides are multiplied or divided: { id: term }. It is any number, with its
 * sign, or the bottom of a fraction (L0d).
 */
export function amounts(w, s, i) {
  const t = columns(current(w)[s], w.literal)[i];
  if (!t || t.k === 'g' || isZero(t) || w.hidden) return {};
  const out = {};
  const [top, bottom] = topAndBottom(t);
  if (top.k.includes(w.v)) {
    const front = { v: top.v, k: top.k.replace(w.v, '') || 'n' };
    if (!isOne(front)) out[s + i] = front;
  } else if (!isOne(top)) out[s + i] = top;
  if (!isOne(bottom)) out[`${s + i}d`] = bottom;
  return out;
}
const amountOf = (w, id) => amounts(w, id[0], Number(id.slice(1).replace('d', '')))[id];
// The numbers worth clearing: the ones on a term with the variable, and the bottom of any fraction when multiplying.
const targets = (w) => SIDES.flatMap((s) => current(w)[s].flatMap((t, i) => Object.keys(amounts(w, s, i)).filter((id) => hasLetter(t.k.split('/')[0], w.v) || (w.move === '*' && id.endsWith('d')))));
/** Whether a number has to be tapped before the boxes open. With only parentheses to clear, there is nothing to tap. */
export const needsTap = (w) => w.phase === 'place' && !w.hidden && !w.tap && (isSum(w.move) || targets(w).length > 0);

// Taps the term to turn into 0, or the number to clear. Returns '' or why not.
function tapFirst(w, id) {
  if (!isSum(w.move) && !targets(w).includes(id)) {
    if (!amountOf(w, id)) return 'Tap a number that is next to a letter, or under a fraction bar.'; // from a line that is being erased
    const t = termText(amountOf(w, id));
    return w.move === '*' ? `${t} isn\u2019t next to ${w.v} or under a fraction bar. Which number do you want to clear?` : `${t} isn\u2019t next to ${w.v}. Which number is touching ${w.v}?`;
  }
  if (isSum(w.move) && !canClear(w).includes(id)) return 'That can\u2019t be turned into 0 yet.';
  w.tap = id;
  askPlace(w);
  return '';
}

/** Crosses out two that cancel, by their ids. Returns '' if they do, or why not, for Delta to say. */
export function cross(w, one, two) {
  w.slip = false;
  const stage = stageOf(w);
  if (stage?.kind !== 'cut') return 'Those don\u2019t cancel.';
  const why = crossOut(stage, one, two);
  if (why) return why;
  // An answer that could be simpler makes way for what is left.
  const { c } = stage.pairs ? {} : numberAt(stage, one);
  if (c?.of) {
    const sheet = sheetsOf(w).find((q) => q.id === c.of);
    const line = sheet.lines.at(-1);
    work(w, sheet, () => { if (canReduce(readFraction(line.r) ?? { n: 1, d: 1 })) Object.assign(line, { r: '', rn: 0 }); });
  }
  if (c && !stage.extra && current(w).simple?.[c.id]) {
    delete current(w).simple[c.id];
    if (canReduce(readFraction(w.vals[c.id]) ?? { n: 1, d: 1 })) typeAnswer(w, c.id, '');
  }
  stamp(w, stage);
  if (allCut(stage)) {
    if (stage.extra) {
      // What is left goes in the box in place of the fraction.
      const [{ id }] = stage.cells;
      (current(w).simple ??= {})[id] = true;
      typeAnswer(w, id, '');
    }
    nextStage(w);
  }
  prompt(w);
  return '';
}
// Says when a fraction was changed last, so Undo knows whether that was after something was typed.
function stamp(w, stage) { (stage.when ??= []).push(w.typed = (w.typed ?? 0) + 1); }
/** Whether tapping a number splits it. One that matches is picked up to cross out, and can be split from there. */
export function tapSplits(w, id) {
  const at = numberAt(stageOf(w), id);
  return Boolean(at && at.c.splits && !at.f.label && at.f.to === undefined && !matches(at.c, at.f));
}
/** Whether a number that was picked up could be split instead: the number, or 0. */
export function couldSplit(w, id) {
  const { f } = numberAt(stageOf(w), id) ?? {};
  return f && !f.label && f.to === undefined && f.n > 3 ? f.n : 0;
}
/**
 * The student can work out any fraction with the factor boxes, and never has to. These are the buttons for that,
 * as { id, kind, label, badge }: opening the boxes for a fraction that was typed, saying that a fraction is simplified, and typing what is left without crossing out.
 */
export function simplifyChoices(w) {
  if (w.phase !== 'result') return [];
  const stage = stageOf(w);
  if (stage && !canType(stage)) {
    if (!stage.extra || stage.splitting) return [];
    return [...(stage.typed ? [{ id: 'simple', label: 'It\u2019s already simplified', badge: '\u2713' }] : []), { id: 'type', label: 'Type what\u2019s left instead', badge: '\u270e' }];
  }
  const line = current(w);
  return SIDES.flatMap((s) => resultCells(line, s).filter((c) => c.ask && !line.simple?.[c.id]).flatMap(({ id }) => {
    const f = readFraction(w.vals[id]);
    // In the margin it is offered under where it was typed.
    return f && canReduce(f) && !lastOf(w, id) ? [{ id: 'open', kind: id, label: `Simplify ${f.n}/${f.d}`, badge: '\u00f7' }] : [];
  }));
}
/** Opens the factor boxes for one answer box. */
export function openSimplify(w, id) {
  const line = current(w);
  const f = readFraction(w.vals[id]);
  openTyped(line, id, f, w.vals[id]);
  w.bad = [];
  prompt(w);
}
/** The student says a fraction is simplified. Returns '' or why it isn't. */
export function saySimple(w) {
  const stage = stageOf(w);
  const left = stillCancels(stage);
  if (left) return `Not yet. Something goes into both ${left.a} and ${left.b}. Split one of them, and look for a match.`;
  (current(w).simple ??= {})[stage.cells[0].id] = true;
  nextStage(w);
  prompt(w);
  return '';
}
/** Goes on to typing what is left, without crossing everything out. */
export function typeInstead(w) {
  const stage = stageOf(w);
  if (stage.extra) (current(w).simple ??= {})[stage.cells[0].id] = true;
  nextStage(w);
  prompt(w);
}
// What was typed, with what is written there already.
const allVals = (w) => ({ ...w.vals, ...carriedOver(current(w)) });
// The numbers to split and cross out for a fraction that was typed, when they are in the margin already: 18/12 for 18 \u00f7 12.
function openTiles(w, id, f) {
  const stage = stageOf(w);
  const c = canType(stage) && stage.cells.find((q) => q.id === id && !q.times);
  const made = (list) => list.reduce((n, q) => n * leftOf(q), 1);
  return Boolean(c) && made(c.tops) === f.n && made(c.bottoms) === f.d;
}
// A right answer that isn't simplified, such as 18/12, is offered the factor boxes once.
function offerSimplify(w) {
  const line = current(w);
  if (w.mode !== 'step') return false;
  const cells = SIDES.flatMap((s) => resultCells(line, s)).filter((c) => c.ask);
  const vals = allVals(w);
  const right = cells.every((c) => c.term && readings(vals[c.id] ?? '', w.letters, w.v).some((q) => sameTerm(q, c.term)));
  const c = right && cells.find(({ id }) => { const f = readFraction(w.vals[id]); return f && canReduce(f) && !line.simple?.[id]; });
  if (!c) return false;
  const f = readFraction(w.vals[c.id]);
  if (lastOf(w, c.id)) (line.simple ??= {})[c.id] = true; else openSimplify(w, c.id);
  tell(w, `${f.n}/${f.d} is right. Can it be simpler? Tap a number to split it, and cross out what matches.`);
  return true;
}

/** Opens the boxes to split a number. Returns '' or why not. */
export function split(w, id) {
  const why = startSplit(stageOf(w), id);
  if (!why) { w.bad = []; prompt(w); }
  return why;
}
/** Asks for what is still missing from a split, as it is typed. */
export function askSplit(w) { prompt(w); }

/** Taps a term: the one to work on, what is distributed, or a like term. Returns '' or why it doesn't go. */
export function pickTerm(w, id) {
  if (w.phase === 'place') return tapFirst(w, id);
  const stage = stageOf(w);
  const why = (stage.kind === 'share' ? share : pick)(current(w), stage, id);
  if (stage.kind === 'share' && allShared(stage)) nextStage(w);
  if (!why) prompt(w);
  return why;
}

const NOT_YET = { share: 'Tap the number in front, and then each term it multiplies.', cut: 'Something still cancels. Tap a number on the top, then its match on the bottom.' };
// Checks the in-between work.
function submitStage(w, stage) {
  if (stage.kind === 'like') {
    const { msg, slip = false } = checkPicked(current(w), stage);
    w.slip = slip;
    if (msg) return tell(w, msg, 'err');
    if (allFound(stage)) nextStage(w);
    return prompt(w);
  }
  if (!stage.vals) {
    w.slip = true;
    return tell(w, stage.pairs?.length ? 'A pair still cancels. Tap one, then the one above or below it.' : NOT_YET[stage.kind], 'err');
  }
  const { splitting } = stage;
  const { msg, ids = [], slip = false } = splitting ? finishSplit(stage) : checkTyped(stage, w);
  w.slip = slip;
  w.bad = ids.map((id) => `b:${id}`);
  if (msg) return tell(w, msg, 'err');
  if (splitting) stamp(w, stage); else nextStage(w);
  return prompt(w);
}

// Multiplying 6x by 6 keeps the sides equal, but doesn't leave 1x. The student hears why once, and can still do it.
function missed(w) {
  const line = current(w);
  const { op } = line;
  const all = SIDES.flatMap((s) => line[s].map((t) => ({ t, by: op.cells[s][0].t }))).filter(({ t }) => t.k !== 'g');
  const groups = SIDES.flatMap((s) => line[s].filter((t) => t.k === 'g').map((t) => ({ t: { k: t.m ?? 'n', v: t.v }, by: op.cells[s][0].t })));
  const x = all.find(({ t }) => t.k.split('/')[0].includes(w.v));
  if (op.move === '*') {
    const fewer = ({ t, by }) => { const [a, b] = [t, timesTerm(t, by)].map((q) => topAndBottom(q)[1]); return termText(a) !== termText(b); };
    if ([...all, ...groups].some(fewer) || !x) return '';
    const after = timesTerm(x.t, x.by);
    if (after.k === w.v && isOne({ k: 'n', v: after.v })) return '';
    const bottom = topAndBottom(x.t)[1];
    if (!isOne(bottom)) return { why: `${termText(x.t)} times ${termText(x.by)} is ${termText(after)}, so the fraction wouldn\u2019t go away. What could you multiply by to cancel the ${termText(bottom)}?` };
  } else if (!x || groups.length || isOne({ ...overTerm(x.t, x.by), k: overTerm(x.t, x.by).k === w.v ? 'n' : 'no' }) || all.some(({ t, by }) => t !== x.t && t.k.includes(w.v) && overTerm(t, by).k === w.v && isOne({ k: 'n', v: overTerm(t, by).v }))) return '';
  const after = { ...(op.move === '*' ? timesTerm : overTerm)(x.t, x.by) };
  // The other operation is offered when it leaves x by itself.
  const other = (op.move === '*' ? overTerm : timesTerm)(x.t, x.by);
  const swap = other.k === w.v && isOne({ k: 'n', v: other.v });
  return { swap, why: `${termText(x.t)} ${op.move === '*' ? 'times' : 'divided by'} ${termText(x.by)} is ${termText(after)}, so ${w.v} wouldn\u2019t be left with a 1 in front. What would undo what is next to ${w.v}?` };
}
function warn(w) {
  if (w.warned || w.mode !== 'step') return false;
  const { why, swap = false } = missed(w) || {};
  if (!why) return false;
  retype(w);
  Object.assign(w, { warned: true, slip: true, swap });
  tell(w, `The sides would still be equal, but ${why} Change it, or press Next to keep it.`, 'err');
  return true;
}

// Checks what turns the term that was tapped into 0, before it goes on the other side.
function submitZero(w) {
  const t = termAt(w, w.tap);
  const text = String(w.vals[w.tap] ?? '').trim();
  const minus = w.move === '-';
  const no = (msg, slip = false) => { w.slip = slip; w.bad = [w.tap]; tell(w, msg, 'err'); };
  if (!text) return no(minus ? `Type what you subtract from ${termText(t)} in the box.` : `Type the opposite of ${termText(t)} in the box.`, true);
  const read = readings(clean(text), w.letters, w.v);
  if (!read.length) return no(`I can\u2019t read \u201c${text}\u201d. Type one term, such as ${termText(minusTerm(term(t.k, 5)))}.`, true);
  if (w.mode === 'step' && !read.some((q) => sameTerm(q, amountFor(w)))) {
    const [q] = read;
    if (isZero(q)) return no(minus ? `Subtracting 0 leaves ${termText(t)} as it is. What do you take away from it to get 0?` : `Adding 0 leaves ${termText(t)} as it is. What do you add to it to make 0?`);
    if (q.k !== t.k) return no(`${termText(q)} and ${termText(t)} are not like terms, so they can\u2019t make 0. ${minus ? 'What you subtract' : `The opposite of ${termText(t)}`} has the same letters, or none if it has none.`);
    const by = minus ? minusTerm(q) : q;
    const why = sameTerm(by, t) ? (minus ? 'Watch the sign: to get 0, take away exactly what is there.' : 'The opposite is on the other side of 0.')
      : minus ? 'To get 0, take away exactly what is there.' : 'Opposites are the same distance from 0, on different sides.';
    return no(`${pairText([t, by], w.move)} makes ${termText(makeTerm(t.k, add(t.v, by.v)))}, not 0. ${why}`);
  }
  Object.assign(w, { zero: true, bad: [] });
  if (w.mode === 'step') {
    const by = opposite(w);
    const same = minus ? (t.v.p < 0 ? ` Subtracting ${termText(t)} is the same as adding ${termText(by)}.` : '') : by.v.p < 0 ? ` Adding ${termText(by)} is the same as subtracting ${termText(t)}.` : '';
    w.praise = `${minus ? 'Yes, taking away what is there leaves 0.' : 'Yes, opposites add to 0.'}${same} Now do the same to the other side, to keep it balanced.`;
  }
  return askPlace(w);
}

// Why a number can't be what both sides are multiplied or divided by.
function explainBy(w, typed) {
  const [l, r] = SIDES.map((s) => String(typed[`${s}0`] ?? '').trim());
  if (/^Using 0/.test(w.msg)) w.msg = `Multiplying by 0 would turn both sides into 0, and ${w.v} would be gone. Use any other number.`;
  else if (/divide by 0/.test(w.msg)) w.msg = 'You can\u2019t divide by 0: splitting something into 0 equal groups doesn\u2019t make sense. Use any other number.';
  else if (/don\u2019t match/.test(w.msg)) w.msg = `The left side is ${w.move === '*' ? 'multiplied' : 'divided'} by ${l} and the right side by ${r}, so they wouldn\u2019t stay equal. Use the same number on both sides.`;
}

/** Checks what is being worked on. Returns whether a step was finished. */
export function submitStep(w) {
  w.slip = false;
  w.praise = '';
  const stage = stageOf(w);
  const open = canType(stage);
  if (stage && !open) { submitStage(w, stage); return false; }
  if (open && !Object.values(w.vals).some((v) => String(v).trim())) {
    w.slip = true;
    tell(w, 'Type what is left in the boxes, or tap a number to split it.', 'err');
    return false;
  }
  if (!checkMargin(w)) return false;
  if (w.phase === 'place' && w.hidden) {
    const text = String(w.vals[`h:${w.hidden}`] ?? '').trim().replace(/\u2212/g, '-');
    w.slip = !text;
    w.bad = [`h:${w.hidden}`];
    if (text !== '1' && text !== '-1') { tell(w, text ? `Nothing is written there, but something is still multiplying ${w.v}. What number times ${w.v} is still ${w.v}?` : 'Fill in every box.', 'err'); return false; }
    current(w).one = w.hidden; // written as −1x from here on
    Object.assign(w, { hidden: null, bad: [], vals: {} });
    askPlace(w);
    return false;
  }
  if (needsTap(w)) {
    w.slip = true;
    tell(w, isSum(w.move) ? 'Tap the term you want to turn into 0 first.' : 'Tap the number you want to clear first.', 'err');
    return false;
  }
  const sum = w.phase === 'place' && isSum(w.move);
  if (sum && !w.zero) { submitZero(w); return false; }
  if (sum && w.mode === 'step' && !typedIn(w, otherSide(w))) {
    w.slip = true;
    w.bad = sumBoxes(w, otherSide(w)).filter((b) => !b.hidden).slice(0, 1).map((b) => b.id);
    tell(w, `The ${nameOf(otherSide(w))} side needs ${needed(w)} too, or the sides stop being equal.`, 'err');
    return false;
  }
  if (w.phase === 'result' && offerSimplify(w)) return false;
  const before = w.lines.length;
  const line = current(w);
  const { phase } = w;
  const typed = { ...w.vals };
  if (phase === 'result') w.vals = allVals(w);
  // Subtracting \u221265: the rules would read the first \u2212 as the one that is written in front of the box already.
  const minus = sum && w.move === '-';
  if (minus) w.vals = Object.fromEntries(Object.entries(w.vals).map(([id, v]) => [id, /^\s*[-\u2212]/.test(v) ? `-${String(v).trim()}` : v]));
  submit(w);
  if (phase === 'result' && w.phase === 'result') w.vals = typed;
  if (minus && w.phase === 'result') line.vals.place = typed;
  else if (minus) {
    w.vals = typed;
    w.msg = w.msg.replace(/\u201c[-\u2212](?=[-\u2212])/, '\u201c');
  }
  if (phase === 'place' && w.phase === 'result') {
    line.tapped = { tap: w.tap, zero: w.zero };
    if (sum && w.mode === 'step') line.zero = true;
  }
  // The rules don't know which side was right already.
  if (sum && w.tone === 'err' && /don\u2019t match/.test(w.msg)) {
    w.bad = w.bad.filter((id) => id !== w.tap);
    w.msg = `${needed(w)} went on the ${nameOf(w.tap[0])} side, so the ${nameOf(otherSide(w))} side needs ${needed(w)} too.`;
  }
  if (w.tone === 'err' && !sum && phase === 'place') explainBy(w, typed);
  if (w.tone === 'err') { w.slip = /^(Type what you want|Fill in every box|I can\u2019t read|Click at least)/.test(w.msg); return false; }
  if (phase !== 'result' && w.phase === 'result') {
    if (current(w).op.cells && !sum && warn(w)) return false;
    startBuild(w);
  }
  if (w.lines.length === before) return false;
  if (w.phase === 'pick') tidy(w, line.op.move);
  return true;
}

/** Whether going back takes back part of a step, not all of it. */
export const canRetype = (w) => (w.phase === 'place' && Boolean(lastPut(w) || w.tap))
  || (w.phase === 'result' && Boolean(current(w).vals?.place || current(w).build?.at || ['log', 'picked', 'found', 'done'].some((key) => stageOf(w)?.[key]?.length) || stageOf(w)?.splitting));
const lastPut = (w) => Object.keys(w.vals).filter((id) => !id.includes(':') && filled(w, id)).at(-1);

// Back to what was typed under both sides.
function retype(w) {
  const line = current(w);
  Object.assign(w, { move: line.op.move, vals: { ...line.vals.place }, bad: [], phase: 'place', tone: '', swap: false, ...line.tapped });
  w.msg = 'Change what you put there, then go on.';
  for (const key of ['op', 'vals', 'issue', 'build', 'tapped', 'zero']) delete line[key];
}
// Takes back the last thing done to both sides: what was typed, or the tap that opened the boxes.
function unplace(w) {
  const last = lastPut(w);
  if (isSum(w.move) && w.zero && last === w.tap) w.zero = false;
  else if (last) delete w.vals[last];
  else w.tap = '';
  Object.assign(w, { bad: [], warned: false });
  askPlace(w);
}

/** Goes back: one piece or part of the in-between work, to under both sides, to the moves, or to before the last step. */
export function stepBack(w) {
  w.slip = false;
  w.offs = [];
  // Work on a fraction is taken back before what was typed before it, and so are the boxes that are open for one.
  const latest = w.phase === 'result' ? current(w).build?.stages.at(-1) : null;
  const typed = Math.max(0, ...sheetsOf(w).flatMap((q) => q.lines.map((line) => Math.max(line.n, line.rn ?? 0))));
  const onFraction = Boolean(latest && !latest.pairs && (stageOf(w)?.splitting || latest.when?.at(-1) > typed || (latest.extra && (stageOf(w) || !typedFor(w, latest.cells[0])))));
  if (!onFraction && eraseLine(w)) { w.bad = []; prompt(w); return; }
  if (w.phase === 'result') {
    const { build } = current(w);
    if (latest?.extra && !stageOf(w)) delete current(w).simple;
    if (unbuild(w)) {
      latest.when?.pop();
      for (const sheet of sheetsOf(w)) {
        const { f } = sheet.lines.at(-1);
        if (f) work(w, sheet, () => {});
      }
      if (!answering(w)) { delete current(w).margin; w.vals = {}; }
      // Closing the factor boxes leaves the fraction as it was typed.
      else if (latest.extra && !build.stages.includes(latest) && !typedFor(w, latest.cells[0])) typeAnswer(w, latest.cells[0].id, latest.typed);
      w.bad = [];
      prompt(w);
      return;
    }
    delete current(w).margin;
  }
  if (w.phase === 'result' && current(w).vals?.place) { retype(w); return; }
  if (w.phase === 'place' && canRetype(w)) { unplace(w); return; }
  undo(w);
  for (const key of ['build', 'tapped', 'zero', 'one']) delete current(w)[key];
}

/** Goes back to the step marked wrong. */
export function fixStep(w) {
  fix(w);
  const line = current(w);
  Object.assign(w, { hidden: null, tap: '', zero: false, swap: false, praise: '', ...line.tapped });
  if (w.phase !== 'result') for (const key of ['build', 'tapped', 'zero']) delete line[key];
  openMargin(w);
  // The work is still there, and what is wrong in it is marked.
  w.offs = sheetsOf(w).flatMap((q) => checkSheet(q, { ...w, mode: 'step' }).map((off) => ({ id: q.id, ...off })).filter((off) => !off.slip));
}

export { review, setMode };

/** How the finished steps went: { steps, first, hints }. first: how many were right the first time. */
export function tally(w) {
  const done = w.lines.filter((q) => q.op);
  return { steps: done.length, first: done.filter((q) => !q.tries && !q.hinted).length, hints: done.filter((q) => q.hinted).length };
}
