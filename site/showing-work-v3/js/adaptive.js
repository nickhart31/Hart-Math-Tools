// Adaptive: one equation after another that get harder while the student gets them right. No DOM, unit tested.
// adaptive-page.js has the buttons, and page.js asks it for the next equation.
//
// RUNGS is a ladder from one-step equations with whole numbers up to long ones, with fractions and decimals near the top.
// To find out what a student knows, it skips a rung after each equation that is right the first time, until one isn't.
import { makeEquation } from './make.js';
import { nameKey } from './store.js';
import { hasNegative } from './record.js';

export const NUMBERS = [
  { id: 'whole', label: 'Whole numbers' }, { id: 'integers', label: 'Integers' }, { id: 'fractions', label: 'Fractions' }, { id: 'decimals', label: 'Decimals' },
];
const isLost = (q) => q.misses.length > 0 || q.hints > 0;
const SAID = { 'one-step': 'one step', 'two-step': 'two steps', distribute: 'distributing', 'like-terms': 'like terms', 'both-sides': 'variables on both sides' };
const rung = (numbers, level, ...kinds) => ({ numbers, level, kinds });
const PLUS = { one: ['add', 'subtract'] };
const TIMES = { one: ['multiply', 'divide'] };
export const RUNGS = [
  { ...rung('whole', 'a', 'one-step'), solveBy: PLUS },
  { ...rung('whole', 'a', 'one-step'), solveBy: TIMES },
  { ...rung('integers', 'a', 'one-step'), solveBy: PLUS },
  { ...rung('integers', 'b', 'one-step'), solveBy: TIMES },
  rung('whole', 'a', 'two-step'),
  rung('integers', 'a', 'two-step'),
  rung('whole', 'a', 'like-terms'),
  rung('integers', 'a', 'like-terms'),
  rung('whole', 'a', 'distribute'),
  rung('integers', 'a', 'distribute'),
  rung('whole', 'a', 'both-sides'),
  rung('integers', 'a', 'both-sides'),
  rung('integers', 'a', 'distribute', 'like-terms'),
  rung('whole', 'b', 'distribute', 'both-sides'),
  rung('integers', 'b', 'distribute', 'both-sides'),
  rung('integers', 'b', 'distribute', 'like-terms', 'both-sides'),
  rung('fractions', 'a', 'one-step'),
  rung('decimals', 'a', 'one-step'),
  rung('fractions', 'a', 'two-step'),
  rung('decimals', 'a', 'two-step'),
  rung('decimals', 'a', 'like-terms'),
  rung('fractions', 'a', 'both-sides'),
  rung('decimals', 'a', 'both-sides'),
  rung('integers', 'c', 'distribute', 'like-terms', 'both-sides'),
  rung('fractions', 'b', 'distribute', 'both-sides'),
];
/** The rungs with the types of numbers that are picked. */
export const ladder = (numbers) => RUNGS.filter((r) => numbers.includes(r.numbers));
/** "Two steps, whole numbers". */
export function rungName({ kinds, numbers }) {
  const text = kinds.map((k) => SAID[k]).join(' + ');
  return `${text[0].toUpperCase()}${text.slice(1)}, ${NUMBERS.find((n) => n.id === numbers).label.toLowerCase()}`;
}

/** Where a student is: at is the place in RUNGS, and finding is whether it is still looking for the right level. */
export const newClimb = (numbers = NUMBERS.map((n) => n.id)) => toLadder({ at: 0, finding: true, skips: 0, numbers });
/** Something saved, with anything wrong put back to the start. */
export function checkClimb(saved) {
  const numbers = NUMBERS.map((n) => n.id).filter((id) => Array.isArray(saved?.numbers) && saved.numbers.includes(id));
  const start = newClimb(numbers.length ? numbers : undefined);
  if (!Number.isInteger(saved?.at) || !RUNGS[saved.at]) return start;
  return toLadder({ ...start, at: saved.at, finding: saved.finding !== false });
}
/** The same place, or the nearest one below it, or else above it, with a type of number that is picked. */
function toLadder(climb) {
  const on = RUNGS.map((_, i) => i).filter((i) => climb.numbers.includes(RUNGS[i].numbers));
  return { ...climb, at: on.findLast((i) => i <= climb.at) ?? on[0] };
}
/** Up (1, 2) or down (-1) the ladder, as far as it goes. */
export function move(climb, by) {
  const on = RUNGS.map((_, i) => i).filter((i) => climb.numbers.includes(RUNGS[i].numbers));
  const now = on.indexOf(climb.at);
  return { ...climb, at: on[Math.max(0, Math.min(on.length - 1, now + by))], skips: 0 };
}
/** { no, of, name }: the level as the student sees it. */
export function levelOf(climb) {
  const on = ladder(climb.numbers);
  return { no: on.indexOf(RUNGS[climb.at]) + 1, of: on.length, name: rungName(RUNGS[climb.at]) };
}
export const pickNumbers = (climb, numbers) => (numbers.length ? toLadder({ ...climb, numbers, skips: 0 }) : climb);

/** After a problem is solved: { climb, change, said }. change is where it went: 1 up, 0 the same, -1 down. */
export function afterSolved(climb, { items }) {
  const lost = items.filter(isLost).length;
  const to = (by, more) => move({ ...climb, ...more }, by);
  let next = climb;
  if (!lost) next = to(climb.finding ? 2 : 1);
  else if (lost === 1) next = { ...to(0), finding: false };
  else next = to(lost * 2 > items.length || lost > 2 ? -1 : 0, { finding: false });
  const change = Math.sign(next.at - climb.at);
  const said = change > 0 ? 'Right the first time! The next one is harder.'
    : change < 0 ? 'The next one is a little easier, to build back up.'
      : !lost ? 'Right the first time! You are at the top level.' : 'Good work. Here comes another one like it.';
  return { climb: next, change, said };
}
/** Skipping is free. After two in a row, the next one is easier. */
export function afterSkip(climb) {
  const skips = climb.skips + 1;
  if (skips < 2) return { climb: { ...climb, skips }, said: 'Skipped. Here is another one like it.' };
  const next = { ...move(climb, -1), finding: false };
  return { climb: next, said: next.at < climb.at ? 'Skipped. This one is a little easier.' : 'Skipped. Here is another one.' };
}

/** An equation for where the student is, never the same as avoid. */
export function equationFor(climb, rng = Math.random, avoid = '') {
  const { numbers, kinds, level, solveBy } = RUNGS[climb.at];
  const make = () => makeEquation({
    kinds, level, solveBy, numbers: [numbers === 'whole' ? 'integers' : numbers], answers: 'integers', negatives: numbers === 'whole' || !climb.numbers.includes('integers') ? 'off' : 'on',
  }, rng, avoid);
  // The integer levels are for practice with negatives, so nearly every equation there has one.
  let eq = make();
  for (let i = 0; numbers === 'integers' && !hasNegative(eq) && i < 12; i++) eq = make();
  return eq;
}

// ---- Keeping the level ----

const KEY = 'sw2-adaptive';
const read = (storage) => { try { const all = JSON.parse(storage.getItem(KEY)); return all && typeof all === 'object' ? all : {}; } catch { return {}; } };
/** The level a username got to. Without a username it starts over. */
export const loadClimb = (name, storage = globalThis.localStorage) => checkClimb(name ? read(storage)[nameKey(name)] : null);
export function saveClimb(name, { at, finding, numbers }, storage = globalThis.localStorage) {
  if (!name) return;
  try { storage.setItem(KEY, JSON.stringify({ ...read(storage), [nameKey(name)]: { at, finding, numbers } })); } catch { /* private mode */ }
}
