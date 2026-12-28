// Where a student's work is saved: in this browser, under the username they typed. No DOM, unit tested.
// Only problems that were solved are saved, and the report (report.html) is made from them.
export const KEY = 'sw2-students';
const LAST = 'sw2-last-student';

/** A username as it is shown: letters, numbers, spaces, and . _ - only. '' if nothing is left. */
export const cleanName = (text) => String(text ?? '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24).trim();
/** Maple12 and maple12 are the same student. */
export const nameKey = (name) => `@${cleanName(name).toLowerCase()}`;

function load(storage) {
  try {
    const all = JSON.parse(storage.getItem(KEY));
    return all && typeof all === 'object' && !Array.isArray(all) ? all : {};
  } catch { return {}; }
}
/** The problems saved for a username. */
export const problemsOf = (name, storage = globalThis.localStorage) => checkProblems(load(storage)[nameKey(name)]?.problems);
/** The username typed last in this browser. */
export function lastName(storage = globalThis.localStorage) {
  try { return cleanName(storage.getItem(LAST)); } catch { return ''; }
}
/** Saves a problem, in place of the same one from before. Returns whether it could be saved. */
export function saveProblem(name, problem, storage = globalThis.localStorage) {
  const all = load(storage);
  const key = nameKey(name);
  const problems = (all[key]?.problems ?? []).filter((p) => p.id !== problem.id);
  all[key] = { name: all[key]?.name ?? cleanName(name), problems: [...problems, problem] };
  try { storage.setItem(KEY, JSON.stringify(all)); return true; } catch { return false; }
}
export function rememberName(name, storage = globalThis.localStorage) {
  try { storage.setItem(LAST, cleanName(name)); } catch { /* private mode */ }
}

const text = (v, most = 200) => (typeof v === 'string' ? v.slice(0, most) : '');
const list = (v) => (Array.isArray(v) ? v : []);
const count = (v) => (Number.isInteger(v) && v >= 0 ? v : 0);
const ITEM_TEXT = ['line', 'did', 'ask', 'rate', 'op', 'type', 'skill'];
/** Saved problems, with anything that doesn't belong left out. */
export function checkProblems(problems) {
  return list(problems).filter((p) => p && typeof p === 'object' && text(p.id) && !Number.isNaN(Date.parse(p.at))).map((p) => ({
    ...Object.fromEntries(['id', 'at', 'problem', 'answer', 'numbers', 'level', 'method', 'solution'].map((key) => [key, text(p[key])])),
    mode: p.mode === 'end' ? 'end' : 'step', kinds: list(p.kinds).map((k) => text(k)), neg: p.neg === true, literal: p.literal === true,
    items: list(p.items).filter((q) => q && ['algebra', 'number'].includes(q.side)).map((q) => ({
      side: q.side, step: count(q.step), hints: count(q.hints), neg: q.neg === true, factor: q.factor === true, full: q.full === true,
      misses: list(q.misses).filter((m) => m && typeof m === 'object').map((m) => ({ type: text(m.type), did: text(m.did) })),
      points: [0, 0.5, 1].includes(q.points) ? q.points : 0,
      ...Object.fromEntries(ITEM_TEXT.map((key) => [key, text(q[key])])),
    })),
  }));
}
