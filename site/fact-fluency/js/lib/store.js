// Fact Fluency's settings and scores, saved in the browser. The keys are apart from the other
// tools', so nothing here changes them.
import { OP_IDS } from './facts.js';

export const SETTINGS_KEY = 'ff-settings';
export const SCORES_KEY = 'ff-scores';

export const FACTOR_MAXES = [12, 25];
export const MISSING_MODES = ['off', 'some', 'all'];

export const DEFAULTS = Object.freeze({
  negatives: false, // false: positive numbers only; true: either number may be negative
  factorMax: 12, // × and ÷ use factors from 1 to this
  missing: 'off', // hide a number in the problem: 'off', 'some' (about half) or 'all'
});

/** Saved settings with anything missing or unknown replaced by its default. */
export function cleanSettings(saved) {
  const s = saved && typeof saved === 'object' ? saved : {};
  return {
    negatives: s.negatives === true,
    factorMax: FACTOR_MAXES.includes(s.factorMax) ? s.factorMax : DEFAULTS.factorMax,
    missing: MISSING_MODES.includes(s.missing) ? s.missing : DEFAULTS.missing,
  };
}

function read(key, storage) {
  try {
    return JSON.parse(storage.getItem(key));
  } catch {
    return null;
  }
}

export const loadSettings = (storage = globalThis.localStorage) => cleanSettings(read(SETTINGS_KEY, storage));

export function saveSettings(settings, storage = globalThis.localStorage) {
  const clean = cleanSettings(settings);
  storage.setItem(SETTINGS_KEY, JSON.stringify(clean));
  return clean;
}

const count = (n) => (Number.isInteger(n) && n > 0 ? n : 0);

/** Scores for each operation: { add: { done, right }, ... }. */
export function cleanScores(saved) {
  const s = saved && typeof saved === 'object' ? saved : {};
  return Object.fromEntries(OP_IDS.map((op) => {
    const done = count(s[op]?.done);
    return [op, { done, right: Math.min(count(s[op]?.right), done) }];
  }));
}

export const loadScores = (storage = globalThis.localStorage) => cleanScores(read(SCORES_KEY, storage));

/** Count one checked problem for `op`, and save. */
export function recordAnswer(op, right, storage = globalThis.localStorage) {
  const scores = loadScores(storage);
  scores[op].done += 1;
  if (right) scores[op].right += 1;
  storage.setItem(SCORES_KEY, JSON.stringify(scores));
  return scores;
}

/** Clear the scores of the operations given (all of them by default). */
export function resetScores(ops = OP_IDS, storage = globalThis.localStorage) {
  const scores = loadScores(storage);
  for (const op of ops) scores[op] = { done: 0, right: 0 };
  storage.setItem(SCORES_KEY, JSON.stringify(scores));
  return scores;
}

/** The total of the operations given. */
export function totalOf(scores, ops = OP_IDS) {
  return ops.reduce((t, op) => ({ done: t.done + scores[op].done, right: t.right + scores[op].right }), { done: 0, right: 0 });
}

/**
 * Accuracy as a whole percent, or null before any problem. It shows 100 only when every answer is
 * right, and 0 only when none is.
 */
export function accuracy({ done, right }) {
  if (!done) return null;
  if (right === done) return 100;
  if (right === 0) return 0;
  return Math.min(99, Math.max(1, Math.round((right / done) * 100)));
}
