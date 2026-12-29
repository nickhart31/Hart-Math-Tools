// Crossing out: tap (or press Enter on) a number, and then the one it cancels with. It knows nothing about equations: a
// number is anything with data-token.

/**
 * onTap(token) may use a tap for something else, and returns whether it did. onPair(one, two) crosses out two numbers.
 * onHold(token) runs when one is picked up, or put down ('').
 */
export function createCross({ board, onPair, onHold = () => {}, onTap = () => false }) {
  let held = '';
  function hold(token) {
    held = token;
    for (const el of board.querySelectorAll('[data-token]')) el.setAttribute('aria-pressed', String(el.dataset.token === held));
    onHold(token);
  }
  board.addEventListener('click', (e) => {
    const token = e.target.closest('[data-token]')?.dataset.token;
    if (!token) return;
    if (held && held !== token) {
      const one = held;
      hold('');
      onPair(one, token);
    } else if (held || !onTap(token)) hold(held ? '' : token);
  });
  board.addEventListener('keydown', (e) => { if (e.key === 'Escape' && held) hold(''); });
  return {
    get held() { return held; },
    /** Puts down what was picked up: the board has been drawn again. */
    drop() { held = ''; },
  };
}
