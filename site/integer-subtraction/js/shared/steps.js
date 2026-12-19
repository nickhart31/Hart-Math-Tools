// The step cards: each one turns green with a ✓ when it's right and soft red with a ✗ after a
// wrong try, and has a note under it for hints and reasons.
import { $ } from './dom.js';

export function setStepState(id, state = '') {
  $(id).classList.toggle('is-right', state === 'right');
  $(id).classList.toggle('is-wrong', state === 'wrong');
}

/** A step's note: kind is '' (plain), 'correct' or 'try'. */
export function setNote(id, text, kind = '') {
  $(id).textContent = text;
  $(id).className = `nl-note ${kind}`.trim();
}

/** The big feedback line under a problem. */
export function setFeedback(node, text, kind = '') {
  node.textContent = text;
  node.className = `dot-feedback ${kind}`.trim();
}

/** Colour a typed box green when it matches `expected`, red when it doesn't, plain when empty. */
export function markTyped(input, expected) {
  const raw = input.value.trim();
  input.classList.toggle('right', raw !== '' && Number(raw) === expected);
  input.classList.toggle('wrong', raw !== '' && Number(raw) !== expected);
}

/** The words for the comparison symbols. */
export const SYMBOL_WORDS = { '<': 'less than', '=': 'equal to', '>': 'greater than' };

// Why each comparison and each sign is right, in the class's own words.
export const COMPARE_REASONS = {
  '<': 'Since the first number is farther left on the number line, it is smaller.',
  '>': 'Since the first number is farther right on the number line, it is larger.',
  '=': 'Since both numbers are on the same spot of the number line, they are equal.',
};
export const SIGN_REASONS = {
  positive: 'Since we have a larger number − a smaller number, the answer is positive.',
  negative: 'Since we have a smaller number − a larger number, the answer is negative.',
  zero: 'Since we have two numbers that are equal, the answer is neither positive nor negative.',
};
