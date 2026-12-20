// Module 4, Combine sign and distance: given the answer's sign and the distance between the
// numbers, write the answer to a − b.
import { differenceSign } from '../../../js/lib/math.js';
import { show, term, parseAnswer } from '../lib/format.js';
import { $ } from '../shared/dom.js';
import { markTyped } from '../shared/steps.js';
import { wireSignFlip } from '../shared/answer-box.js';
import { createPractice } from '../shared/practice.js';
import { basicRange, subtractionWithin } from '../shared/problems.js';
import { createLineView } from '../shared/line-view.js';

const range = basicRange();
const line = createLineView($('number-line'), document.querySelector('.nl-wrap'));
const input = $('answer');
const SIGN_TEXT = { positive: 'Positive', negative: 'Negative', zero: 'Neither (zero)' };
let problem;
wireSignFlip($('flip-sign'), input);

const practice = createPractice({
  scoreId: 'sign-distance',
  start() {
    problem = subtractionWithin(range, problem);
    for (const id of ['num-a', 'ans-a']) $(id).textContent = term(problem.a);
    for (const id of ['num-b', 'ans-b']) $(id).textContent = term(problem.b);
    const sign = differenceSign(problem.a, problem.b);
    $('given-sign').textContent = SIGN_TEXT[sign];
    $('given-sign').className = `is-given-value is-${sign}`;
    $('given-distance').textContent = String(Math.abs(problem.difference));
    input.value = '';
    input.disabled = false;
    input.className = '';
    $('flip-sign').disabled = false;
    // The bar shows both facts: its colour is the sign and its length is the distance.
    line.draw(problem.a, problem.b, { bar: true });
    input.focus();
  },
  check() {
    const value = parseAnswer(input.value);
    if (value === null) {
      practice.hint('Type a whole number (use − or ± for a negative), then press Check.');
      input.focus();
      return null;
    }
    markTyped(input, problem.difference);
    input.disabled = true;
    $('flip-sign').disabled = true;
    const d = Math.abs(problem.difference);
    const sign = differenceSign(problem.a, problem.b);
    return {
      right: value === problem.difference,
      answer: show(problem.difference),
      explain: sign === 'zero' ? 'The numbers are equal, so the answer is 0.'
        : `A ${sign} answer with a distance of ${d} is ${show(problem.difference)}.`,
    };
  },
});
practice.next();
