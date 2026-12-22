// Math Meet Practice. The address picks the screen: #/1 is Meet 1, #/1/star-operations a category,
// #/1/star-operations/4 its 4 point question, so the browser's Back button works.
import { checkAnswer } from './lib/answers.js';
import {
  MEETS, POINTS, meetByNumber, questionsFor, categoryQuestions, meetQuestions, pickQuestion,
} from './lib/library.js';
import { FIGURES } from './figures.js';
import { cleanProgress, markSolved, countSolved } from './lib/progress.js';

const KEY = 'mm-progress';
const screen = document.getElementById('screen');
const crumbs = document.getElementById('crumbs');

function load() {
  try {
    return cleanProgress(JSON.parse(localStorage.getItem(KEY)));
  } catch {
    return {};
  }
}

let progress = load();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Private browsing: nothing is kept between visits.
  }
}

/** el('p', { class: 'x', onclick: fn }, 'text', child) */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else if (typeof value === 'boolean') node.toggleAttribute(name, value);
    else node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
}

/** Text with $inline$ math, $$display$$ math and **bold**. */
function mathText(text, props) {
  const box = el('div', props);
  text.split(/(\$\$[^$]+\$\$|\$[^$]+\$|\*\*[^*$]+\*\*)/).forEach((part) => {
    if (part.startsWith('**')) {
      box.append(el('strong', {}, part.slice(2, -2)));
      return;
    }
    if (!part.startsWith('$')) {
      box.append(part);
      return;
    }
    const display = part.startsWith('$$');
    const source = part.replace(/^\$+|\$+$/g, '');
    const span = el('span', { class: display ? 'mm-display' : 'mm-inline' });
    if (window.katex) window.katex.render(source, span, { displayMode: display, throwOnError: false });
    else span.textContent = source;
    box.append(span);
  });
  return box;
}

/** Shrinks math lines that are wider than the screen, a little; past that they scroll. */
function fitMath(root) {
  root.querySelectorAll('.mm-display').forEach((line) => {
    if (line.scrollWidth <= line.clientWidth) return;
    const size = parseFloat(getComputedStyle(line).fontSize);
    line.style.fontSize = `${size * Math.max(0.65, (line.clientWidth / line.scrollWidth) * 0.98)}px`;
  });
}

/** A diagram from figures.js, as a list to spread (empty when there is none). */
function figure(name) {
  if (!name) return [];
  const box = el('div', { class: 'mm-figure' });
  box.innerHTML = FIGURES[name]();
  return [box];
}

const solvedMark = (done, total) => (total === 1
  ? (done ? '✓ Solved' : 'Not solved yet')
  : `${done} of ${total} solved`);

function card(href, title, about, questions) {
  const done = countSolved(progress, questions);
  return el('li', {}, el('a', { class: 'tool-card', href },
    el('h2', {}, title),
    el('p', {}, about),
    el('p', { class: done === questions.length ? 'mm-mark done' : 'mm-mark' }, solvedMark(done, questions.length))));
}

const heading = (text) => el('h1', { tabindex: '-1' }, text);
const lede = (text) => el('p', { class: 'lede' }, text);
const grid = (...cards) => el('ul', { class: 'tool-grid mm-grid' }, ...cards);

function meetsScreen() {
  return [
    heading('Math Meet Practice'),
    lede('Try questions from real math meets. Pick a meet to start.'),
    grid(...MEETS.map((m) => card(`#/${m.number}`, `Meet ${m.number}`,
      m.categories.map((c) => c.name).join(', '), meetQuestions(m)))),
  ];
}

function meetScreen(meet) {
  return [
    heading(`Meet ${meet.number}`),
    lede('Pick a category.'),
    grid(...meet.categories.map((c) =>
      card(`#/${meet.number}/${c.id}`, c.name, c.about, categoryQuestions(meet.number, c.id)))),
  ];
}

const LEVEL = { 3: 'A warm-up', 4: 'A step harder', 5: 'The toughest' };

function categoryScreen(meet, category) {
  return [
    heading(category.name),
    lede('How many points do you want to go for?'),
    grid(...POINTS.map((p) => [p, questionsFor(meet.number, category.id, p)])
      .filter(([, questions]) => questions.length)
      .map(([p, questions]) => card(`#/${meet.number}/${category.id}/${p}`, `${p} points`, LEVEL[p], questions))),
  ];
}

const HELP = {
  number: 'You can type a whole number, a decimal like 3.5, or a fraction like 7/2 or 3 1/2.',
  letter: 'Type one letter.',
  pair: 'Type an ordered pair like (3, 5).',
  interval: 'Type it like 3 < x < 5. For ≤, type <=.',
};

const MESSAGE = {
  empty: 'Type an answer first.',
  close: 'Very close. Type the exact fraction, or round to more decimal places.',
  wrong: 'Not quite. Check your work and try again, or open the solution.',
};

function solution(question, onOpen) {
  const { steps } = question;
  let shown = 0;
  const list = el('ol', { class: 'mm-steps' });
  const next = el('button', { type: 'button', class: 'secondary', onclick: () => reveal(1) }, 'Show solution');
  const all = el('button', { type: 'button', class: 'secondary', hidden: true, onclick: () => reveal(steps.length) }, 'Show all steps');

  function reveal(count) {
    if (!shown) onOpen();
    const first = shown;
    shown = Math.min(steps.length, shown + count);
    steps.slice(first, shown).forEach((step) => {
      list.append(el('li', { tabindex: '-1' }, el('h3', {}, step.title), mathText(step.body), ...figure(step.figure)));
    });
    fitMath(list);
    next.textContent = `Next step (${shown} of ${steps.length} shown)`;
    next.hidden = shown === steps.length;
    all.hidden = next.hidden;
    list.children[first].focus({ preventScroll: true });
    list.children[first].scrollIntoView({ block: 'nearest' });
  }
  return el('section', { class: 'mm-solution', 'aria-label': 'Solution' }, list, el('div', { class: 'mm-actions' }, next, all));
}

function questionScreen(meet, category, points, picked) {
  const questions = questionsFor(meet.number, category.id, points);
  const question = picked || pickQuestion(questions, progress);
  let helped = false;

  const input = el('input', {
    id: 'answer', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-describedby': 'answer-help',
  });
  const feedback = el('p', { class: 'mm-feedback', role: 'status' });
  const help = HELP[question.answer.type];

  const form = el('form', {
    class: 'mm-answer',
    onsubmit: (event) => {
      event.preventDefault();
      const result = checkAnswer(question.answer, input.value);
      feedback.className = `mm-feedback ${result}`;
      if (result === 'right') {
        progress = markSolved(progress, question.id, helped);
        save();
        feedback.textContent = `✓ Correct! That's worth ${points} points.`;
      } else {
        feedback.textContent = result === 'unreadable' ? `I can't read that. ${help}` : MESSAGE[result];
        input.focus();
      }
    },
  },
  el('label', { for: 'answer' }, 'Your answer'),
  el('div', { class: 'mm-answer-row' }, input, el('button', { type: 'submit' }, 'Check')),
  el('p', { id: 'answer-help', class: 'mm-help' }, help));

  const nextPoints = POINTS.find((p) => p > points && questionsFor(meet.number, category.id, p).length);
  const base = `#/${meet.number}/${category.id}`;
  const links = el('div', { class: 'mm-actions mm-next' });
  if (questions.length > 1) {
    const other = questions[(questions.indexOf(questions.find((q) => q.id === question.id)) + 1) % questions.length];
    links.append(el('button', { type: 'button', class: 'secondary', onclick: () => {
      show(questionScreen(meet, category, points, other));
      focusTop();
    } }, 'New question'));
  }
  links.append(nextPoints
    ? el('a', { href: `${base}/${nextPoints}` }, `Go to the ${nextPoints} point question →`)
    : el('a', { href: base }, `Back to ${category.name}`));

  return [
    heading(`${points} point question`),
    el('p', { class: 'mm-tags' },
      el('span', {}, category.name), el('span', {}, question.date),
      el('span', {}, question.calculators ? 'Calculator allowed' : 'No calculator')),
    el('div', { class: 'panel' }, mathText(question.text, { class: 'mm-question' }), ...figure(question.figure), form, feedback,
      solution(question, () => { helped = true; })),
    links,
  ];
}

function show(nodes) {
  screen.replaceChildren(...nodes);
  fitMath(screen);
}

function focusTop() {
  window.scrollTo(0, 0);
  screen.querySelector('h1').focus({ preventScroll: true });
}

function route(moveFocus) {
  const [, number, categoryId, points] = window.location.hash.split('/');
  const meet = meetByNumber(Number(number));
  const category = meet?.categories.find((c) => c.id === categoryId);
  const worth = POINTS.find((p) => p === Number(points));
  const trail = [['#/', 'Meets']];
  let nodes;
  if (!meet) nodes = meetsScreen();
  else {
    trail.push([`#/${meet.number}`, `Meet ${meet.number}`]);
    if (!category) nodes = meetScreen(meet);
    else {
      trail.push([`#/${meet.number}/${category.id}`, category.name]);
      if (!worth || !questionsFor(meet.number, category.id, worth).length) nodes = categoryScreen(meet, category);
      else {
        trail.push(['', `${worth} points`]);
        nodes = questionScreen(meet, category, worth);
      }
    }
  }
  show(nodes);
  crumbs.hidden = trail.length === 1;
  crumbs.replaceChildren(...trail.map(([href, text], i) => (i === trail.length - 1
    ? el('span', { 'aria-current': 'page' }, text)
    : el('a', { href }, text))));
  if (moveFocus) focusTop();
}

window.addEventListener('hashchange', () => route(true));
route(false);
