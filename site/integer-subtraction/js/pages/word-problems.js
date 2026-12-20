// Module 6, Word problems: a situation, the answer to its subtraction, and what that answer means.
// Easy, medium and hard each keep their own score; Configurations picks which levels appear.
// Easy shows the subtraction; medium asks for it in words; hard asks a real question, adds a fact
// the question doesn't need, and asks which subtraction answers it.
import { show, term, parseAnswer } from '../lib/format.js';
import { loadSettings } from '../lib/settings.js';
import { wordProblem } from '../lib/word-problems.js';
import { loadProgress, entry, percentOf } from '../lib/progress.js';
import { $, make } from '../shared/dom.js';
import { markTyped } from '../shared/steps.js';
import { wireSignFlip } from '../shared/answer-box.js';
import { createPractice } from '../shared/practice.js';
import { createSliderLine } from '../shared/slider-line.js';
import { pictureFor } from '../shared/pictures.js';

const LEVEL_NAMES = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
const enabled = loadSettings().wordLevels;
const asked = new URLSearchParams(location.search).get('level');
const level = enabled.includes(asked) ? asked : enabled[0];
const input = $('answer');
let problem;
const picks = { expression: null, meaning: null };
wireSignFlip($('flip-sign'), input);
const line = createSliderLine($('number-line'), document.querySelector('#line-tool .nl-wrap'), $('pieces'));

// The number line shows a subtraction to work out: a − b on easy and medium, and on hard the
// subtraction the student picked in step 1 (so a wrong pick shows its own, different answer).
function showLine() {
  const wrap = document.querySelector('#line-tool .nl-wrap');
  let pair = [problem.a, problem.b];
  let tags = problem.tags;
  if (problem.expression) {
    pair = picks.expression === null ? null : problem.expression.pairs[picks.expression];
    if (pair && pair[0] !== problem.a) tags = [tags[1], tags[0]];
    if (pair && problem.a === problem.b) tags = problem.tags;
  }
  wrap.hidden = !pair;
  if (!pair) {
    line.clear();
    $('line-note').textContent = picks.expression === null
      ? 'Pick a subtraction in step 1 to see it on the number line.'
      : 'The number line works with a subtraction. Pick a subtraction to see it here.';
    return;
  }
  const [first, second] = pair;
  $('line-note').textContent = `The arrow goes from the first number to the second. Move the slider to split the bar, `
    + `then add the pieces to find the distance. A green bar means a positive answer and a red bar a negative one.`;
  line.draw({ a: first, b: second, scale: problem.scale, tags });
}

// The level switcher: one link per level that Configurations allows, with its score.
const data = loadProgress();
$('levels').replaceChildren(...enabled.map((id) => {
  const percent = percentOf(entry(data, `word-problems:${id}`));
  return make('a', { href: `?level=${id}`, class: `is-level-link${id === level ? ' is-current' : ''}`,
    ...(id === level ? { 'aria-current': 'page' } : {}) },
  LEVEL_NAMES[id], make('span', {}, percent === null ? 'Not started' : `${Math.round(percent)}%`));
}));
$('level-name').textContent = LEVEL_NAMES[level];
document.title = `Word problems (${LEVEL_NAMES[level]}) · Integer Subtraction · Hart Math Tools`;

// A list of choice buttons; picking one marks it until Check.
function choices(listId, group, options) {
  $(listId).replaceChildren(...options.map((text, i) =>
    make('button', { type: 'button', class: 'nl-choice word', 'data-index': String(i), 'aria-pressed': 'false' }, text)));
  $(listId).onclick = (event) => {
    const button = event.target.closest('.nl-choice');
    if (!button || practice.isAnswered()) return;
    picks[group] = Number(button.dataset.index);
    if (group === 'expression') showLine();
    for (const other of $(listId).children) {
      other.classList.toggle('is-picked', other === button);
      other.setAttribute('aria-pressed', String(other === button));
    }
  };
}

// After Check: the right choice turns green and a wrong pick is crossed out.
function revealChoices(listId, right, picked) {
  for (const button of $(listId).children) {
    const i = Number(button.dataset.index);
    button.disabled = true;
    button.classList.remove('is-picked');
    if (i === right) button.classList.add('chosen');
    else if (i === picked) button.classList.add('wrong');
  }
}

const practice = createPractice({
  scoreId: `word-problems:${level}`,
  start() {
    problem = wordProblem(level, { avoid: problem?.setting });
    picks.expression = null;
    picks.meaning = null;
    $('story').textContent = problem.story;
    $('picture').innerHTML = pictureFor(problem.setting);
    $('question').textContent = problem.question;
    $('expression').hidden = !problem.showExpression;
    $('expression').textContent = `${term(problem.a)} − ${term(problem.b)} =`;
    $('unit').textContent = problem.unit;
    const hard = Boolean(problem.expression);
    $('expression-step').hidden = !hard;
    if (hard) choices('expression-choices', 'expression', problem.expression.options);
    $('number-num').textContent = hard ? '2' : '1';
    $('meaning-num').textContent = hard ? '3' : '2';
    choices('meaning-choices', 'meaning', problem.meaning.options);
    showLine();
    input.value = '';
    input.disabled = false;
    input.className = '';
    $('flip-sign').disabled = false;
  },
  check() {
    const value = parseAnswer(input.value);
    if (problem.expression && picks.expression === null) {
      practice.hint('Pick the subtraction that answers the question.');
      return null;
    }
    if (value === null) {
      practice.hint('Type the answer as a whole number (use − or ± for a negative).');
      input.focus();
      return null;
    }
    if (picks.meaning === null) {
      practice.hint('Pick what the answer means.');
      return null;
    }
    markTyped(input, problem.answer);
    input.disabled = true;
    $('flip-sign').disabled = true;
    const right = value === problem.answer && picks.meaning === problem.meaning.index
      && (!problem.expression || picks.expression === problem.expression.index);
    return {
      right,
      answer: show(problem.answer),
      explain: problem.explain,
    };
  },
  reveal() {
    if (problem.expression) revealChoices('expression-choices', problem.expression.index, picks.expression);
    revealChoices('meaning-choices', problem.meaning.index, picks.meaning);
  },
});
practice.next();
