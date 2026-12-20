// Module 2, Compare: for a − b, pick how the first number compares with the second, and the sign
// of the answer. Both must be right for the point.
import { compareSymbol, differenceSign } from '../../../js/lib/math.js';
import { show, term } from '../lib/format.js';
import { $ } from '../shared/dom.js';
import { SYMBOL_WORDS, COMPARE_REASONS, SIGN_REASONS } from '../shared/steps.js';
import { createPractice } from '../shared/practice.js';
import { basicRange, subtractionWithin } from '../shared/problems.js';
import { createLineView } from '../shared/line-view.js';

const range = basicRange();
const line = createLineView($('number-line'), document.querySelector('.nl-wrap'));
const SIGN_WORDS = { positive: 'positive', negative: 'negative', zero: 'neither positive nor negative (zero)' };
let problem;
const picks = { compare: null, sign: null };

// Picking a choice marks it; another pick in the same group replaces it.
for (const group of ['compare', 'sign']) {
  $(`${group}-choices`).addEventListener('click', (event) => {
    const button = event.target.closest('.nl-choice');
    if (!button || practice.isAnswered()) return;
    picks[group] = button.dataset.value;
    for (const other of $(`${group}-choices`).querySelectorAll('.nl-choice')) {
      other.classList.toggle('is-picked', other === button);
      other.setAttribute('aria-pressed', String(other === button));
    }
    if (group === 'compare') {
      $('cmp-box').textContent = button.dataset.value;
      $('cmp-box').classList.add('filled-pick');
    }
  });
}

const practice = createPractice({
  scoreId: 'compare',
  start() {
    problem = subtractionWithin(range, problem);
    picks.compare = null;
    picks.sign = null;
    $('num-a').textContent = term(problem.a);
    $('num-b').textContent = term(problem.b);
    $('cmp-a').textContent = show(problem.a);
    $('cmp-b').textContent = show(problem.b);
    $('cmp-box').textContent = '';
    $('cmp-box').className = 'nl-blank';
    for (const button of document.querySelectorAll('.nl-choice')) {
      button.disabled = false;
      button.className = button.className.replace(/\s*(is-picked|chosen|wrong)/g, '');
      button.setAttribute('aria-pressed', 'false');
    }
    line.draw(problem.a, problem.b);
  },
  check() {
    if (!picks.compare || !picks.sign) {
      practice.hint(!picks.compare ? 'Pick <, = or > first.' : 'Pick the sign of the answer too.');
      return null;
    }
    const symbol = compareSymbol(problem.a, problem.b);
    const sign = differenceSign(problem.a, problem.b);
    const compareRight = picks.compare === symbol;
    const signRight = picks.sign === sign;
    return {
      right: compareRight && signRight,
      answer: `${show(problem.a)} ${symbol} ${show(problem.b)}, and the answer is ${SIGN_WORDS[sign]}`,
      explain: `${COMPARE_REASONS[symbol]} ${SIGN_REASONS[sign]}`,
      symbol, sign,
    };
  },
  reveal({ symbol, sign }) {
    // The right choices turn green; a wrong pick is crossed out.
    for (const [group, right] of [['compare', symbol], ['sign', sign]]) {
      for (const button of $(`${group}-choices`).querySelectorAll('.nl-choice')) {
        button.disabled = true;
        button.classList.remove('is-picked');
        if (button.dataset.value === right) button.classList.add('chosen');
        else if (button.dataset.value === picks[group]) button.classList.add('wrong');
      }
    }
    $('cmp-box').textContent = symbol;
    $('cmp-box').className = 'nl-blank filled';
    $('cmp-box').setAttribute('aria-label', SYMBOL_WORDS[symbol]);
    line.draw(problem.a, problem.b, { bar: true });
  },
});
practice.next();
