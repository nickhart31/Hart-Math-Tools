// Adding and subtracting on both sides: what kind of term the student is working with, and which boxes that
// opens. No DOM, unit tested.
//
// w.what is 'n' (a constant), 'x' (a term with the variable) or 'both'. w.signs has the sign of each kind,
// '+' or '-': the button's to start with, and with both, 24 can be added while x is subtracted.
import { hasLetter, isZero } from '../../js/lib/terms.js';
import { SIDES, columns, current } from '../../showing-work/js/work.js';

export const filled = (w, id) => Boolean(String(w.vals[id] ?? '').trim());
const kindOf = (w, t) => (hasLetter(t.k, w.v) ? 'x' : 'n');
const real = (t) => Boolean(t) && t.k !== 'g' && !isZero(t);

/** The kinds of term there are to add or subtract: 'n' and 'x'. */
export const kindsOn = (w) => ['n', 'x'].filter((kind) => SIDES.some((s) => current(w)[s].some((t) => real(t) && kindOf(w, t) === kind)));
export const chosen = (w) => (w.what === 'both' ? kindsOn(w) : w.what ? [w.what] : []);

/**
 * The boxes under a side: { id, i, t, kind, hidden }. There is one under every term of the kind chosen, and one at
 * the end (t is null) when the side has none of that kind. Once a term has something under it, the boxes under its
 * like terms are hidden, since an amount goes in once on each side.
 */
export function sumBoxes(w, s) {
  const line = current(w);
  const kinds = chosen(w);
  const cols = columns(line[s], w.literal);
  const missing = kinds.filter((kind) => !cols.some((t) => real(t) && kindOf(w, t) === kind));
  const boxes = cols.flatMap((t, i) => {
    if (t?.k === 'g') return [];
    if (real(t)) return kinds.includes(kindOf(w, t)) ? [{ id: s + i, i, t, kind: kindOf(w, t) }] : [];
    // The empty column. In a literal equation there can be constants of another kind, such as + b beside + c.
    const kind = missing[0] ?? (w.literal && kinds.includes('n') ? 'n' : '');
    return kind ? [{ id: s + i, i, t: null, kind }] : [];
  });
  return boxes.map((b) => ({ ...b, hidden: !filled(w, b.id) && boxes.some((q) => q.id !== b.id && b.t && q.t?.k === b.t.k && filled(w, q.id)) }));
}
export const allBoxes = (w) => SIDES.flatMap((s) => sumBoxes(w, s).map((b) => ({ ...b, s })));
/** What is under both sides so far, for each kind: { kind, amount, sign, L, R }. L and R say which sides have it. */
export function sumsSoFar(w) {
  const boxes = allBoxes(w).filter((b) => filled(w, b.id));
  return chosen(w).flatMap((kind) => {
    const own = boxes.filter((b) => b.kind === kind);
    return own.length ? [{ kind, amount: w.vals[own[0].id], sign: w.signs[kind] ?? '', L: own.some((b) => b.s === 'L'), R: own.some((b) => b.s === 'R') }] : [];
  });
}
