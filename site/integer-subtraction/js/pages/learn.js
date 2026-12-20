// Module 0, Learn: the lesson (number line, distance, sign, worked examples, vocabulary), then a
// vocabulary quiz. The quiz needs 100% to pass, and each attempt starts fresh.
import { compareSymbol, differenceSign } from '../../../js/lib/math.js';
import { show, term } from '../lib/format.js';
import { VOCABULARY, vocabularyQuiz } from '../lib/vocabulary.js';
import { updateProgress, loadProgress, recordQuiz, quizOf } from '../lib/progress.js';
import { $, make } from '../shared/dom.js';
import { SYMBOL_WORDS } from '../shared/steps.js';
import { createLineView } from '../shared/line-view.js';
import { HEIGHT, makeRangeView, drawAxis, drawPoint } from '../shared/number-line.js';

const lineIn = (id) => [$(id), $(id).parentElement];

// Part 1: a line from −6 to 6 with 4 and its opposite, −4.
const introSvg = $('line-intro');
function drawIntro() {
  const wrap = introSvg.parentElement;
  const view = makeRangeView(-6, 6, Math.max(280, Math.round(wrap.clientWidth)), [-4, 4]);
  introSvg.setAttribute('viewBox', `0 0 ${view.width} ${HEIGHT}`);
  introSvg.querySelector('title').textContent = 'Number line from −6 to 6, with −4 and 4 marked: opposites, each 4 steps from 0.';
  introSvg.replaceChildren(introSvg.querySelector('title'), drawAxis(view),
    drawPoint(view, -4, 'point-a', 0, '4 steps left of 0', 4), drawPoint(view, 4, 'point-b', 1, '4 steps right of 0', -4));
}
new ResizeObserver(drawIntro).observe(introSvg.parentElement);

// Part 2: 7 − 3 with its bar.
createLineView(...lineIn('line-distance')).draw(7, 3, { bar: true });

// Part 4: worked examples, one at a time.
const EXAMPLES = [[9, 4], [4, 9], [-2, -6], [-6, 3], [5, -2], [-3, -3]];
const exampleLine = createLineView(...lineIn('line-example'));
let example = 0;
const SIGN_TEXT = {
  positive: (a, b) => `${show(a)} is larger than ${show(b)}, so we have enough: the answer is positive.`,
  negative: (a, b) => `${show(a)} is smaller than ${show(b)}, so we come up short: the answer is negative.`,
  zero: () => 'The numbers are equal, so nothing is left over or missing: the answer is 0, neither positive nor negative.',
};
function showExample() {
  const [a, b] = EXAMPLES[example];
  const d = Math.abs(a - b);
  $('example-count').textContent = `Example ${example + 1} of ${EXAMPLES.length}`;
  $('ex-a').textContent = term(a);
  $('ex-b').textContent = term(b);
  exampleLine.draw(a, b, { bar: true });
  const symbol = compareSymbol(a, b);
  const sign = differenceSign(a, b);
  const across = a !== b && (a < 0) !== (b < 0);
  $('example-steps').replaceChildren(
    make('li', {}, make('strong', {}, 'Compare: '), `${show(a)} ${symbol} ${show(b)}. ${show(a)} is ${SYMBOL_WORDS[symbol]} ${show(b)}.`),
    make('li', {}, make('strong', {}, 'Sign: '), SIGN_TEXT[sign](a, b)),
    make('li', {}, make('strong', {}, 'Distance: '), d === 0 ? 'They are on the same spot, so the distance is 0.'
      : across ? `${show(a)} and ${show(b)} are on opposite sides of 0: ${Math.abs(a)} + ${Math.abs(b)} = ${d} steps apart.`
        : `${show(a)} and ${show(b)} are ${d} step${d === 1 ? '' : 's'} apart.`),
    make('li', { class: 'is-step-answer' }, make('strong', {}, 'Answer: '), `${term(a)} − ${term(b)} = ${show(a - b)}`),
  );
  $('prev-example').disabled = example === 0;
  $('next-example').disabled = example === EXAMPLES.length - 1;
}
$('prev-example').addEventListener('click', () => { example = Math.max(0, example - 1); showExample(); });
$('next-example').addEventListener('click', () => { example = Math.min(EXAMPLES.length - 1, example + 1); showExample(); });
showExample();

// Part 5: the vocabulary list.
$('vocab').replaceChildren(...VOCABULARY.map((w) => make('div', { class: 'is-vocab-item' },
  make('dt', {}, w.term), make('dd', {}, w.definition))));

// The quiz. Every question must be answered before checking; the score is only this attempt's.
let quiz = [];
const picks = [];
function newQuiz() {
  quiz = vocabularyQuiz(6);
  picks.length = 0;
  $('questions').replaceChildren(...quiz.map((q, i) => {
    const name = `q${i}`;
    return make('li', { class: 'is-quiz-q', id: `question-${i}` },
      make('p', { class: 'is-quiz-prompt' }, q.kind === 'word' ? `Which word means: “${q.prompt}”` : `What does “${q.prompt}” mean?`),
      make('div', { class: 'is-quiz-options', role: 'radiogroup', 'aria-label': `Question ${i + 1}` },
        ...q.options.map((text, k) => make('label', { class: 'is-quiz-option' },
          make('input', { type: 'radio', name, value: String(k) }), make('span', {}, text)))),
      make('p', { class: 'is-quiz-note', id: `note-${i}` }));
  }));
  $('check-quiz').hidden = false;
  $('retry').hidden = true;
  $('quiz-result').textContent = '';
  $('quiz-result').className = 'dot-feedback';
}
$('questions').addEventListener('change', (event) => {
  const [, i] = event.target.name.match(/^q(\d+)$/) ?? [];
  if (i !== undefined) picks[Number(i)] = Number(event.target.value);
});

function showStatus() {
  const q = quizOf(loadProgress(), 'learn');
  $('quiz-status').textContent = !q.attempts ? 'No attempts yet.'
    : `Attempts: ${q.attempts}. Last score: ${q.last}%. ${q.passed ? 'Passed ✓' : 'Not passed yet.'}`;
}

$('quiz-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const missing = quiz.findIndex((_, i) => picks[i] === undefined);
  if (missing !== -1) {
    $('quiz-result').textContent = `Answer question ${missing + 1} first.`;
    $('quiz-result').className = 'dot-feedback try';
    $(`question-${missing}`).querySelector('input').focus();
    return;
  }
  let right = 0;
  quiz.forEach((q, i) => {
    const ok = picks[i] === q.index;
    if (ok) right += 1;
    const item = $(`question-${i}`);
    item.classList.add(ok ? 'is-right' : 'is-wrong');
    for (const [k, label] of [...item.querySelectorAll('.is-quiz-option')].entries()) {
      label.querySelector('input').disabled = true;
      if (k === q.index) label.classList.add('is-correct-option');
      else if (k === picks[i]) label.classList.add('is-wrong-option');
    }
    $(`note-${i}`).textContent = ok ? '✓ Correct' : `✗ The correct answer is “${q.options[q.index]}”.`;
  });
  const percent = Math.round((100 * right) / quiz.length);
  updateProgress((data) => recordQuiz(data, 'learn', percent));
  const passed = percent === 100;
  $('quiz-result').textContent = passed
    ? `${right} of ${quiz.length}: 100%. You passed!`
    : `${right} of ${quiz.length}: ${percent}%. You need 100% to pass. Look over the vocabulary and try a new quiz.`;
  $('quiz-result').className = `dot-feedback ${passed ? 'correct' : 'try'}`;
  $('check-quiz').hidden = true;
  $('retry').hidden = false;
  $('retry').focus();
  showStatus();
});
$('retry').addEventListener('click', () => { newQuiz(); $('quiz-title').focus(); });

newQuiz();
showStatus();
