// Module 3, Find the distance: how many steps apart the two numbers are on the number line.
import { show, parseAnswer } from '../lib/format.js';
import { $ } from '../shared/dom.js';
import { markTyped } from '../shared/steps.js';
import { createPractice } from '../shared/practice.js';
import { basicRange, subtractionWithin } from '../shared/problems.js';
import { createLineView } from '../shared/line-view.js';

const range = basicRange();
const line = createLineView($('number-line'), document.querySelector('.nl-wrap'));
const input = $('answer');
let problem;
const distance = () => Math.abs(problem.a - problem.b);

const practice = createPractice({
  scoreId: 'distance',
  start() {
    problem = subtractionWithin(range, problem);
    $('dist-a').textContent = show(problem.a);
    $('dist-b').textContent = show(problem.b);
    input.value = '';
    input.disabled = false;
    input.className = '';
    line.draw(problem.a, problem.b);
    input.focus();
  },
  check() {
    const value = parseAnswer(input.value);
    if (value === null || value < 0) {
      practice.hint('Type the distance as a whole number. A distance is never negative.');
      input.focus();
      return null;
    }
    const d = distance();
    markTyped(input, d);
    input.disabled = true;
    const across = problem.a < 0 !== problem.b < 0;
    return {
      right: value === d,
      answer: String(d),
      explain: d === 0 ? 'Both numbers are the same, so the distance is 0.'
        : across
          ? `${show(problem.a)} is ${Math.abs(problem.a)} from 0 and ${show(problem.b)} is ${Math.abs(problem.b)} from 0, on opposite sides of 0: ${Math.abs(problem.a)} + ${Math.abs(problem.b)} = ${d}.`
          : `From ${show(Math.min(problem.a, problem.b))} to ${show(Math.max(problem.a, problem.b))} is ${d} step${d === 1 ? '' : 's'}.`,
    };
  },
  reveal: () => line.draw(problem.a, problem.b, { bar: true }),
});
practice.next();
