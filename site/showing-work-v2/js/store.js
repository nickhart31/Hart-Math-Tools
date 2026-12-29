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
  return put(KEY, JSON.stringify(all), storage);
}

// ---- The boards, to look back at ----
// A board has a key of its own, with when its problem was solved, so the oldest come first in order. Only the newest
// are kept: that leaves room for the scores, and for the other tools on this site, which share it.
const BOARD = 'sw2-board ';
export const MOST_BOARDS = 500;
const boardKey = ({ at, id }) => `${BOARD}${at} ${id}`;
const boardKeys = (storage) => Array.from({ length: storage.length }, (_, i) => storage.key(i)).filter((key) => key?.startsWith(BOARD)).sort();
/** Saves something, and makes room for it by dropping the oldest boards when the browser has none left. */
function put(key, value, storage) {
  for (;;) {
    try { storage.setItem(key, value); return true; } catch {
      try {
        const old = boardKeys(storage).filter((k) => k !== key).slice(0, 10);
        if (!old.length) return false;
        for (const k of old) storage.removeItem(k);
      } catch { return false; }
    }
  }
}
/** Saves the board of a problem that was solved (boardOf in look.js). */
export function saveBoard(problem, board, storage = globalThis.localStorage) {
  if (!put(boardKey(problem), JSON.stringify(board), storage)) return false;
  for (const key of boardKeys(storage).slice(0, -MOST_BOARDS)) storage.removeItem(key);
  return true;
}
/** The board of a saved problem, or null when it isn't there any more, or never was. */
export function loadBoard(problem, storage = globalThis.localStorage) {
  try { return JSON.parse(storage.getItem(boardKey(problem))); } catch { return null; }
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
