// Module 7, Missing number: ☐ − b = c, a − ☐ = c, or a story where the start, end or change is
// missing (end − start = change). About one problem in three is a story. Numbers stay within the
// number range from Configurations.
import { show, term, parseAnswer } from '../lib/format.js';
import { missingNumberEquation } from '../lib/missing-number.js';
import { missingNumberStory } from '../lib/word-problems.js';
import { $, make } from '../shared/dom.js';
import { markTyped } from '../shared/steps.js';
import { wireSignFlip } from '../shared/answer-box.js';
import { createPractice } from '../shared/practice.js';
import { basicRange } from '../shared/problems.js';
import { HEIGHT, el, makeRangeView, drawAxis, drawPoint } from '../shared/number-line.js';

const range = basicRange();
let problem;
let input;
let count = 0;
const wrap = document.querySelector('#hint .nl-wrap');

// The equation with a box to type in where the missing number goes.
function showEquation([left, right, result]) {
  input = make('input', { id: 'answer', type: 'text', inputmode: 'text', maxlength: '4', placeholder: '?',
    'aria-label': 'The missing number' });
  const part = (text, cls) => (text === '☐' ? input : make('span', { class: cls }, text));
  $('equation').replaceChildren(part(left, 'num-a'), make('span', { class: 'op', 'aria-hidden': 'true' }, '−'),
    part(right, 'num-b'), make('span', { class: 'op', 'aria-hidden': 'true' }, '='), part(result, 'is-result'));
}

// The hint's number line: the whole range, with the number to start from marked.
function drawHintLine() {
  if (!problem.start && problem.start !== 0) { wrap.hidden = true; return; }
  wrap.hidden = false;
  const view = makeRangeView(-range, range, Math.max(280, Math.round(wrap.clientWidth)), [problem.start]);
  const svg = $('number-line');
  svg.setAttribute('viewBox', `0 0 ${view.width} ${HEIGHT}`);
  svg.querySelector('title').textContent = `Number line from ${show(-range)} to ${show(range)}, with ${show(problem.start)} marked.`;
  svg.replaceChildren(svg.querySelector('title'), drawAxis(view), drawPoint(view, problem.start, 'point-b', 1, 'start here', problem.start + 1));
}
new ResizeObserver(() => { if (!$('hint').hidden && problem) drawHintLine(); }).observe(document.querySelector('#hint'));
$('show-hint').addEventListener('click', () => {
  $('hint').hidden = false;
  $('show-hint').disabled = true;
  drawHintLine();
});

wireSignFlip($('flip-sign'), () => input);
const practice = createPractice({
  scoreId: 'missing-number',
  start() {
    count += 1;
    const story = count % 3 === 0; // every third problem is a story
    if (story) {
      const s = missingNumberStory(range, { avoid: problem?.setting });
      problem = { ...s, start: null,
        hint: `End − start = change. Write in the two numbers you know, then find the one in the box.` };
      $('story').textContent = s.story;
      $('question').textContent = s.question;
      $('question').hidden = false;
      $('eq-labels').hidden = false;
      showEquation(s.equation);
    } else {
      const e = missingNumberEquation(range, { previous: problem });
      // The hint line starts from b (☐ − b = c) or from a (a − ☐ = c).
      problem = { ...e, start: e.slot === 'first' ? e.b : e.a };
      $('story').textContent = 'Find the missing number.';
      $('question').hidden = true;
      $('eq-labels').hidden = true;
      showEquation(e.slot === 'first' ? ['☐', term(e.b), show(e.c)] : [term(e.a), '☐', show(e.c)]);
    }
    $('hint-text').textContent = problem.hint;
    $('hint').hidden = true;
    $('show-hint').disabled = false;
    $('flip-sign').disabled = false;
    input.focus();
  },
  check() {
    const value = parseAnswer(input.value);
    if (value === null) {
      practice.hint('Type a whole number in the box (use − or ± for a negative).');
      input.focus();
      return null;
    }
    markTyped(input, problem.answer);
    input.disabled = true;
    $('flip-sign').disabled = true;
    $('show-hint').disabled = true;
    return { right: value === problem.answer, answer: show(problem.answer), explain: problem.explain };
  },
});
practice.next();
