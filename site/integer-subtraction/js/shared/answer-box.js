// The answer box: a typed whole number with a ± button, since phone number pads often have no
// minus key.
import { show, parseAnswer } from '../lib/format.js';

export { parseAnswer };

/** Make `button` flip the sign of the number in `input` (an input, or a function giving the current one). */
export function wireSignFlip(button, target) {
  button.addEventListener('click', () => {
    const input = typeof target === 'function' ? target() : target;
    const raw = input.value.trim();
    input.value = /^[-−]/.test(raw) ? raw.slice(1) : `−${raw.replace(/^\+/, '')}`;
    input.focus();
  });
}

/** What to say after a wrong answer: the right answer, for every module. */
export const correctAnswerText = (n) => `The correct answer is ${show(n)}.`;
