// The Configurations page's settings, saved in the browser under one key. They are kept apart
// from the original number line tool's settings, so changing one never changes the other.

export const SETTINGS_KEY = 'is-settings';

export const SIZES = [5, 10, 15, 20];
export const PROBLEM_TYPES = ['positive-positive', 'positive-negative', 'negative-positive', 'negative-negative'];
export const PAREN_MODES = ['negatives', 'all', 'none'];
export const SESSION_LENGTHS = [0, 10, 20];
export const WORD_LEVELS = ['easy', 'medium', 'hard'];

export const DEFAULTS = Object.freeze({
  // Module 5, Full problem: the same settings, with the same defaults, as the original tool.
  full: {
    numberSize: 20,
    problemTypes: [...PROBLEM_TYPES],
    parens: 'negatives',
    pieceMode: 'show',
    steps: { compare: true, sign: true, sum: true },
    autoFill: true,
    sessionLength: 0,
    // Show each step only once the one before it is right (progressive disclosure).
    progressive: true,
  },
  // Modules 1 to 4: both numbers and the answer stay within this.
  basicRange: 20,
  // Module 6: which word problem levels appear.
  wordLevels: [...WORD_LEVELS],
});

const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
const pickList = (value, allowed, fallback) => {
  const kept = Array.isArray(value) ? allowed.filter((item) => value.includes(item)) : [];
  return kept.length ? kept : [...fallback];
};

/** Saved settings with anything missing or unknown replaced by its default. */
export function cleanSettings(saved) {
  const s = saved && typeof saved === 'object' ? saved : {};
  const f = s.full && typeof s.full === 'object' ? s.full : {};
  const d = DEFAULTS.full;
  const steps = f.steps && typeof f.steps === 'object' ? f.steps : {};
  return {
    full: {
      numberSize: pick(f.numberSize, SIZES, d.numberSize),
      problemTypes: pickList(f.problemTypes, PROBLEM_TYPES, d.problemTypes),
      parens: pick(f.parens, PAREN_MODES, d.parens),
      pieceMode: pick(f.pieceMode, ['show', 'type'], d.pieceMode),
      steps: { compare: steps.compare !== false, sign: steps.sign !== false, sum: steps.sum !== false },
      autoFill: f.autoFill !== false,
      sessionLength: pick(f.sessionLength, SESSION_LENGTHS, d.sessionLength),
      progressive: f.progressive !== false,
    },
    basicRange: pick(s.basicRange, SIZES, DEFAULTS.basicRange),
    wordLevels: pickList(s.wordLevels, WORD_LEVELS, DEFAULTS.wordLevels),
  };
}

export function loadSettings(storage = globalThis.localStorage) {
  try {
    return cleanSettings(JSON.parse(storage.getItem(SETTINGS_KEY)));
  } catch {
    return cleanSettings(null);
  }
}

export function saveSettings(settings, storage = globalThis.localStorage) {
  const clean = cleanSettings(settings);
  storage.setItem(SETTINGS_KEY, JSON.stringify(clean));
  return clean;
}
