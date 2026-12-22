// Math Meet Practice. The address picks the screen, so the browser's Back button works:
//   #/                            pick by meet or by topic
//   #/meet/2021-10                a paper's rounds, then /matrices or /team, then a question: /matrices/4, /team/7
//   #/topic/matrices              a topic from every paper, then /4 for its 4 point questions
import { checkAnswer } from './lib/answers.js';
import {
  PAPERS, TOPICS, POINTS, paperById, paperName, topicById, roundsOf, roundQuestions, paperQuestions, topicQuestions,
  pickQuestion,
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
    el('h3', {}, title),
    el('p', {}, about),
    el('p', { class: done === questions.length ? 'mm-mark done' : 'mm-mark' }, solvedMark(done, questions.length))));
}

const heading = (text) => el('h1', { tabindex: '-1' }, text);
const lede = (text) => el('p', { class: 'lede' }, text);
const grid = (...cards) => el('ul', { class: 'tool-grid mm-grid' }, ...cards);

const section = (title, about, ...cards) => el('section', { class: 'mm-section' },
  el('h2', {}, title), el('p', { class: 'mm-section-about' }, about), grid(...cards));

function homeScreen() {
  return [
    heading('Math Meet Practice'),
    lede('Try questions from real math meets. Pick a meet, or pick a topic.'),
    section('By meet', 'Work through one meet, round by round.', ...PAPERS.map((p) => {
      const questions = paperQuestions(p);
      return card(`#/meet/${p.id}`, paperName(p), `${roundsOf(p).length} rounds, ${questions.length} questions`, questions);
    })),
    section('By topic', 'Work on one topic, with questions from every meet.', ...TOPICS.map((t) =>
      card(`#/topic/${t.id}`, t.name, t.about, topicQuestions(t.id)))),
  ];
}

function paperScreen(paper) {
  return [
    heading(paperName(paper)),
    lede('Pick a round.'),
    grid(...roundsOf(paper).map((r) => card(`#/meet/${paper.id}/${r.id}`, r.name, r.about, roundQuestions(paper, r.id)))),
  ];
}

const LEVEL = { 3: 'A warm-up', 4: 'A step harder', 5: 'The toughest' };

function pointsScreen(name, base, questions) {
  return [
    heading(name),
    lede('How many points do you want to go for?'),
    grid(...POINTS.map((p) => [p, questions.filter((q) => q.points === p)])
      .filter(([, some]) => some.length)
      .map(([p, some]) => card(`${base}/${p}`, `${p} points`, LEVEL[p], some))),
  ];
}

function teamScreen(base, questions) {
  return [
    heading('Team Round'),
    lede('Pick a question.'),
    grid(...questions.map((q) => card(`${base}/${q.key}`, `Question ${q.key}`, `${q.points} points`, [q]))),
  ];
}

const HELP = {
  number: 'You can type a whole number, a decimal like 3.5, or a fraction like 7/2 or 3 1/2.',
  letter: 'Type one letter.',
  pair: 'Type an ordered pair like (3, 5).',
  values: 'If there is more than one value, type them all, like 3 or 7/2.',
  interval: 'Type it like 3 < x < 5. For ≤, type <=.',
};

const MESSAGE = {
  empty: 'Type an answer first.',
  partial: 'That is part of the answer. Find the other value too, and type both.',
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

/**
 * One question. `others` are the questions New question moves between, `name` its topic or round, and
 * `next` the link at the bottom: { href, text }.
 */
function questionScreen({ question, others, name, next }) {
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
        feedback.textContent = `✓ Correct! That's worth ${question.points} points.`;
      } else {
        feedback.textContent = result === 'unreadable' ? `I can't read that. ${help}` : MESSAGE[result];
        input.focus();
      }
    },
  },
  el('label', { for: 'answer' }, 'Your answer'),
  el('div', { class: 'mm-answer-row' }, input, el('button', { type: 'submit' }, 'Check')),
  el('p', { id: 'answer-help', class: 'mm-help' }, help));

  const links = el('div', { class: 'mm-actions mm-next' });
  if (others.length > 1) {
    const other = others[(others.findIndex((q) => q.id === question.id) + 1) % others.length];
    links.append(el('button', { type: 'button', class: 'secondary', onclick: () => {
      show(questionScreen({ question: other, others, name, next }));
      focusTop();
    } }, 'New question'));
  }
  links.append(el('a', { href: next.href }, next.text));

  const tags = [name, question.paper.date, question.calculators ? 'Calculator allowed' : 'No calculator'];
  if (question.team) tags.splice(1, 0, `${question.points} points`);
  return [
    heading(question.team ? `Question ${question.key}` : `${question.points} point question`),
    el('p', { class: 'mm-tags' }, ...tags.map((tag) => el('span', {}, tag))),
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

/** The link after a question: the next one in the round or topic, or back to the list. */
function nextLink(base, name, key, keys, team) {
  const next = keys.find((k) => k > key);
  if (!next) return { href: base, text: `Back to ${name}` };
  return { href: `${base}/${next}`, text: team ? `Go to question ${next} →` : `Go to the ${next} point question →` };
}

/** The screen for an address, as { trail, nodes }; trail is the [address, name] links above it. */
function screenFor([kind, id, ...rest]) {
  const trail = [['#/', 'All meets and topics']];
  const paper = kind === 'meet' && paperById(id);
  const topic = kind === 'topic' && topicById(id);
  if (!paper && !topic) return { trail, nodes: homeScreen() };

  let base = `#/${kind}/${id}`;
  let place = topic;
  if (paper) {
    trail.push([base, paperName(paper)]);
    const roundId = rest.shift();
    place = roundsOf(paper).find((r) => r.id === roundId);
    if (!place) return { trail, nodes: paperScreen(paper) };
    base += `/${roundId}`;
  }
  trail.push([base, place.name]);

  const questions = paper ? roundQuestions(paper, place.id) : topicQuestions(place.id);
  const { team } = questions[0];
  const key = Number(rest[0]);
  const others = questions.filter((q) => q.key === key);
  if (!others.length) {
    return { trail, nodes: team ? teamScreen(base, questions) : pointsScreen(place.name, base, questions) };
  }
  trail.push(['', team ? `Question ${key}` : `${key} points`]);
  const next = nextLink(base, place.name, key, questions.map((q) => q.key).sort((a, b) => a - b), team);
  return { trail, nodes: questionScreen({ question: pickQuestion(others, progress), others, name: place.name, next }) };
}

function route(moveFocus) {
  const { trail, nodes } = screenFor(window.location.hash.split('/').slice(1));
  show(nodes);
  crumbs.hidden = trail.length === 1;
  crumbs.replaceChildren(...trail.map(([href, text], i) => (i === trail.length - 1
    ? el('span', { 'aria-current': 'page' }, text)
    : el('a', { href }, text))));
  if (moveFocus) focusTop();
}

window.addEventListener('hashchange', () => route(true));
route(false);
