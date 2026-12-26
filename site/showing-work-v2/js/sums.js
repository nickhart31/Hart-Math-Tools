// Adding the opposite to both sides, or subtracting a term from them: which box is open, and how it is written. No DOM, unit tested.
//
// w.tap is the term the student tapped to turn into 0, such as R1, and w.zero whether its opposite is under it, so
// that the other side has its turn.
import { MINUS, isZero, minusTerm, termText } from '../../js/lib/terms.js';
import { SIDES, columns, current } from '../../showing-work/js/work.js';

export const filled = (w, id) => Boolean(String(w.vals[id] ?? '').trim());
const real = (t) => Boolean(t) && t.k !== 'g' && !isZero(t);
const sideOf = (w, s) => columns(current(w)[s], w.literal);

/** The terms of the line that can be turned into 0, as ids: L0, R1. */
export const canClear = (w) => SIDES.flatMap((s) => sideOf(w, s).flatMap((t, i) => (real(t) ? [s + i] : [])));
/** The term with an id, or undefined. */
export const termAt = (w, id) => sideOf(w, id[0])[Number(id.slice(1))];

const signedBy = (sign, t, write) => (t.v.p < 0 ? `${sign} (${write(t)})` : `${sign} ${write(t)}`);
/**
 * What is done to a side, with its sign. Adding: + 65, or + (\u22126) for a negative one. Subtracting (move is '-'):
 * \u2212 6, or \u2212 (\u221265). t is always what it adds, so subtracting 6 has \u22126. write turns a term into text or HTML.
 */
export const doneText = (t, move = '+', write = termText) => (move === '-' ? signedBy(MINUS, minusTerm(t), write) : signedBy('+', t, write));
/** A term and what is done to it: \u221265 + 65, or 24 \u2212 24. */
export const pairText = ([t, by], move = '+', write = termText) => `${write(t)} ${doneText(by, move, write)}`;

/**
 * The boxes under a side: { id, i, t, hidden }. The first one is under the term that was tapped. Once its opposite is
 * there, the other side has a box under each like term, or at the end (t is null) when it has none. After one of
 * them has something in it, the rest are hidden, since it goes in once.
 */
export function sumBoxes(w, s) {
  if (!w.tap) return [];
  const t = termAt(w, w.tap);
  if (w.tap[0] === s) return [{ id: w.tap, i: Number(w.tap.slice(1)), t, hidden: false }];
  if (!w.zero) return [];
  const cols = sideOf(w, s);
  const like = cols.flatMap((q, i) => (real(q) && q.k === t.k ? [{ id: s + i, i, t: q }] : []));
  const boxes = like.length ? like : cols.flatMap((q, i) => (!q || isZero(q) ? [{ id: s + i, i, t: null }] : [])).slice(0, 1);
  return boxes.map((b) => ({ ...b, hidden: !filled(w, b.id) && boxes.some((q) => q.id !== b.id && filled(w, q.id)) }));
}
export const allBoxes = (w) => SIDES.flatMap((s) => sumBoxes(w, s).map((b) => ({ ...b, s })));
