// Hundreds of made-up problems under the username Rufus, to see the reports with a lot of work in them. rufus.html puts them
// in this browser and takes them out again. Nothing saved for anyone else is changed. No DOM, unit tested.
import { RUNGS } from './adaptive.js';
import { makeEquation } from './make.js';
import { hasNegative } from './record.js';
import { problemFrom, seeded } from './sample.js';
import { pointsFor, simplified } from './score.js';
import { KEY, nameKey } from './store.js';

export const NAME = 'Rufus';
export const COUNT = 420;
const DAYS = 16 * 7;
const ID = 'rufus-sample-'; // how the made-up problems are told from any that are solved as Rufus
const LAST = 'sw2-last-student';
const WAS = 'sw3-before-rufus'; // the username that was there before
const LEVELS = 'sw2-adaptive';

/** What to practice: mostly up the same ladder as Adaptive, with a look back now and then, and the rarer kinds mixed in. */
function choicesFor(far, i, rng) {
  const both = { kinds: ['distribute', 'both-sides'], level: 'b', numbers: ['integers'], negatives: 'on', answers: 'integers' };
  if (i % 14 === 9) return { ...both, solutions: ['none', 'all'] };
  if (i % 21 === 16) return { ...both, kinds: [['one-step'], ['two-step'], ['both-sides']][Math.floor(rng() * 3)], level: 'a', variables: 'literal' };
  const top = (RUNGS.length - 1) * Math.min(1, 0.12 + far);
  const at = Math.round(rng() < 0.45 ? rng() * top : top * (0.75 + 0.25 * rng()));
  const { numbers, kinds, level, solveBy } = RUNGS[at];
  return { kinds, level, solveBy, numbers: [numbers === 'whole' ? 'integers' : numbers], negatives: numbers === 'whole' ? 'off' : 'on', answers: 'integers' };
}
const HARD = { integers: 0.3, decimals: 0.38, fractions: 0.55 };

/** A fraction that was simplified, for a division such as 30 \u00f7 6, in the shape record.js gives it. */
function simplifying(item, chance, rng) {
  const [, a, b] = /^\u2212?(\d+) \u00f7 \(?\u2212?(\d+)\)?$/.exec(item.ask) ?? [];
  const [, n, d = '1'] = /^\u2212?(\d+)(?:\/(\d+))?$/.exec(item.did) ?? [];
  if (!a || !n || Number(b) === Number(d)) return null;
  const minus = item.did.startsWith('\u2212');
  const [from, to] = [[a, b], [n, d]].map(([p, q]) => ({ minus, n: Number(p), d: Number(q) }));
  const { ask, factor, full } = simplified(from, to);
  const misses = rng() < chance ? [{ type: 'Divided only the numerator or only the denominator', did: `${minus ? '\u2212' : ''}${n}/${b}` }] : [];
  return { side: 'number', step: item.step, line: item.line, ask, did: item.did, op: 'simplify', type: 'fractions', skill: '', neg: minus, factor, full, misses, hints: 0, rate: '', points: pointsFor(misses.length, 0) };
}
const ENDS = { none: 'No solution', all: 'Infinitely many solutions' };

/** About four months of work that ends on the day of `now`, oldest first. Mistakes get fewer along the way. */
export function makeRufus(now = new Date(), count = COUNT) {
  const rng = seeded(74);
  const days = Array.from({ length: DAYS }, (_, i) => DAYS - 1 - i).filter((d) => !d || rng() < (d % 7 < 2 ? 0.25 : 0.68));
  const out = [];
  for (let i = 0; i < count; i++) {
    const far = i / Math.max(1, count - 1);
    const eq = makeEquation(choicesFor(far, i, rng), rng, out.at(-1)?.problem);
    const day = days[Math.min(days.length - 1, Math.floor((i / count) * days.length))];
    const when = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day, 15, 0, i * 40);
    const at = new Date(Math.min(when, now - (count - i) * 1000)); // never later than now
    const chance = HARD[eq.numbers] * (1.35 - 1.05 * far);
    const p = problemFrom(eq, `${ID}${i}`, at.toISOString(), chance, rng);
    p.items = p.items.flatMap((q) => {
      const more = q.op === 'divide' && rng() < 0.5 ? simplifying(q, chance * 0.6, rng) : null;
      return more ? [q, more] : [q];
    });
    if (eq.solution !== 'one') {
      const { left, right } = eq.steps.findLast((s) => s.left && s.right);
      const misses = rng() < chance ? [{ type: 'How many solutions', did: ENDS[eq.solution === 'none' ? 'all' : 'none'] }] : [];
      p.items.push({ side: 'algebra', step: Math.max(0, ...p.items.map((q) => q.step)) + 1, line: `${left.text} = ${right.text}`, did: ENDS[eq.solution], misses, hints: 0, points: pointsFor(misses.length, 0) });
    }
    // Some of the later work was checked only at the end, and that isn't hinted along the way.
    if (far > 0.3 && i % 7 === 3) p.mode = 'end';
    out.push({ ...p, neg: hasNegative(eq) });
  }
  return out;
}

const isMade = (p) => String(p?.id).startsWith(ID);
/** Everything that is saved for every username, or an error when it can't be read, so it is never written over. */
function everyone(storage) {
  const all = JSON.parse(storage.getItem(KEY) ?? '{}');
  if (!all || typeof all !== 'object' || Array.isArray(all)) throw new Error('The saved work can\u2019t be read.');
  return all;
}
/** How many made-up problems are saved. */
export function rufusCount(storage = globalThis.localStorage) {
  try { return (everyone(storage)[nameKey(NAME)]?.problems ?? []).filter(isMade).length; } catch { return 0; }
}
/** Saves the made-up problems, in place of the ones from before. It throws, with nothing changed, when there is no room. */
export function addRufus(now = new Date(), storage = globalThis.localStorage) {
  const all = everyone(storage);
  const key = nameKey(NAME);
  const own = (all[key]?.problems ?? []).filter((p) => !isMade(p));
  all[key] = { name: all[key]?.name ?? NAME, problems: [...makeRufus(now), ...own].sort((a, b) => Date.parse(a.at) - Date.parse(b.at)) };
  storage.setItem(KEY, JSON.stringify(all));
  const last = storage.getItem(LAST) ?? '';
  if (nameKey(last) !== key) { storage.setItem(WAS, last); storage.setItem(LAST, NAME); }
}
/** Takes the made-up problems out. Anything that was really solved as Rufus stays. */
export function removeRufus(storage = globalThis.localStorage) {
  const all = everyone(storage);
  const key = nameKey(NAME);
  const own = (all[key]?.problems ?? []).filter((p) => !isMade(p));
  if (own.length) all[key].problems = own; else delete all[key];
  storage.setItem(KEY, JSON.stringify(all));
  if (!own.length) {
    try {
      const levels = JSON.parse(storage.getItem(LEVELS));
      if (levels?.[key]) { delete levels[key]; storage.setItem(LEVELS, JSON.stringify(levels)); }
    } catch { /* not ours to fix */ }
    if (nameKey(storage.getItem(LAST)) === key) {
      const was = storage.getItem(WAS);
      if (was) storage.setItem(LAST, was); else storage.removeItem(LAST);
    }
  }
  storage.removeItem(WAS);
}
