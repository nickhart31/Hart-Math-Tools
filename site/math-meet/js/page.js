// Math Meet Practice. The address picks the screen, so the browser's Back button works:
//   #/                            pick by meet or by topic
//   #/meet/2021-10                a paper's rounds, then /matrices for a whole round, or /team and /team/7
//   #/topic/matrices              a topic from every paper, then /4 for its 4 point questions
import { checkAnswer } from './lib/answers.js';
import {
  PAPERS, TOPICS, POINTS, paperById, paperName, topicById, roundsOf, roundQuestions, paperQuestions, topicQuestions,
  individualRounds, pickQuestion,
} from './lib/library.js';
import { cleanProgress, markSolved, countSolved } from './lib/progress.js';
import { cleanRounds, roundKey, roundState, meetScore } from './lib/rounds.js';
import { roundScreen } from './round.js';
import {
  el, mathText, fitMath, figure, heading, lede, tagList, solution, answerInput, HELP,
} from './view.js';

const screen = document.getElementById('screen');
const crumbs = document.getElementById('crumbs');

function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private browsing: nothing is kept between visits.
  }
}

let progress = cleanProgress(load('mm-progress'));
let rounds = cleanRounds(load('mm-rounds'));

function solved(question, helped) {
  progress = markSolved(progress, question.id, helped);
  save('mm-progress', progress);
}

/** What a round's screen may read and change; setting `rounds` saves them. */
const store = {
  get rounds() { return rounds; },
  set rounds(value) {
    rounds = value;
    save('mm-rounds', rounds);
  },
  solved,
};

const solvedMark = (done, total) => (total === 1
  ? (done ? '✓ Solved' : 'Not solved yet')
  : `${done} of ${total} solved`);

function card(href, title, about, mark, done) {
  return el('li', {}, el('a', { class: 'tool-card', href },
    el('h3', {}, title),
    el('p', {}, about),
    el('p', { class: done ? 'mm-mark done' : 'mm-mark' }, mark)));
}

/** A card that counts how many of its questions are solved. */
function solvedCard(href, title, about, questions) {
  const done = countSolved(progress, questions);
  return card(href, title, about, solvedMark(done, questions.length), done === questions.length);
}

const grid = (...cards) => el('ul', { class: 'tool-grid mm-grid' }, ...cards);

const section = (title, about, ...cards) => el('section', { class: 'mm-section' },
  el('h2', {}, title), el('p', { class: 'mm-section-about' }, about), grid(...cards));

function homeScreen() {
  return [
    heading('Math Meet Practice'),
    lede('Try questions from real math meets. Pick a meet, or pick a topic.'),
    section('By meet', 'Work through one meet, round by round.', ...PAPERS.map((p) => {
      const meet = meetScore(p, rounds);
      const mark = meet.complete ? `✓ Score: ${meet.score} of ${meet.outOf}`
        : `${meet.submitted} of ${meet.rounds.length} rounds submitted`;
      return card(`#/meet/${p.id}`, paperName(p),
        `${roundsOf(p).length} rounds, ${paperQuestions(p).length} questions`, mark, meet.complete);
    })),
    section('By topic', 'Work on one topic, with questions from every meet.', ...TOPICS.map((t) =>
      solvedCard(`#/topic/${t.id}`, t.name, t.about, topicQuestions(t.id)))),
  ];
}

/** A round's card on its meet's screen: its score, or how far along it is. */
function roundCard(paper, round) {
  const { draft, again } = roundState(rounds, roundKey(paper, round.id));
  const started = Object.keys(draft).length;
  const total = roundQuestions(paper, round.id).length;
  let mark = started ? `${started} of ${total} answers submitted` : 'Not started yet';
  if (round.score !== null) mark = `✓ ${round.score} of ${round.outOf} points${again ? ', trying again' : ''}`;
  return card(`#/meet/${paper.id}/${round.id}`, round.name, round.about, mark, round.score !== null);
}

function paperScreen(paper) {
  const meet = meetScore(paper, rounds);
  const all = meet.rounds.length;
  const team = roundsOf(paper).filter((r) => !meet.rounds.some((one) => one.id === r.id));
  return [
    heading(paperName(paper)),
    lede('Pick a round.'),
    el('section', { class: 'panel mm-score', 'aria-label': 'Meet score' },
      el('p', { class: 'mm-score-label' }, 'Meet score'),
      el('p', { class: 'mm-score-number' }, meet.complete ? `${meet.score} of ${meet.outOf}` : 'Not finished yet'),
      el('p', {}, meet.complete ? `From all ${all} individual rounds.`
        : `${meet.submitted} of ${all} individual rounds submitted${meet.submitted ? `, with ${meet.score} of ${meet.soFar} points so far` : ''}.`
          + ` Submit all ${all} to get your meet score.`)),
    grid(...meet.rounds.map((r) => roundCard(paper, r)),
      ...team.map((r) => solvedCard(`#/meet/${paper.id}/${r.id}`, r.name, `${r.about}. Not part of the meet score.`, roundQuestions(paper, r.id)))),
  ];
}

const LEVEL = { 3: 'A warm-up', 4: 'A step harder', 5: 'The toughest' };

function pointsScreen(name, base, questions) {
  return [
    heading(name),
    lede('How many points do you want to go for?'),
    grid(...POINTS.map((p) => [p, questions.filter((q) => q.points === p)])
      .filter(([, some]) => some.length)
      .map(([p, some]) => solvedCard(`${base}/${p}`, `${p} points`, LEVEL[p], some))),
  ];
}

function teamScreen(base, questions) {
  return [
    heading('Team Round'),
    lede('Pick a question.'),
    grid(...questions.map((q) => solvedCard(`${base}/${q.key}`, `Question ${q.key}`, `${q.points} points`, [q]))),
  ];
}

const MESSAGE = {
  empty: 'Type an answer first.',
  partial: 'That is part of the answer. Find the other value too, and type both.',
  close: 'Very close. Type the exact fraction, or round to more decimal places.',
  wrong: 'Not quite. Check your work and try again, or open the solution.',
};

/**
 * One question. `others` are the questions New question moves between, `name` its topic or round, and
 * `next` the link at the bottom: { href, text }.
 */
function questionScreen({ question, others, name, next }) {
  let helped = false;

  const input = answerInput('answer');
  const feedback = el('p', { class: 'mm-feedback', role: 'status' });
  const help = HELP[question.answer.type];

  const form = el('form', {
    class: 'mm-answer',
    onsubmit: (event) => {
      event.preventDefault();
      const result = checkAnswer(question.answer, input.value);
      feedback.className = `mm-feedback ${result}`;
      if (result === 'right') {
        solved(question, helped);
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
    tagList(...tags),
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
  if (paper && individualRounds(paper).includes(place)) {
    const redraw = () => route(true);
    return {
      trail,
      nodes: roundScreen({
        paper, paperTitle: paperName(paper), round: place, questions: roundQuestions(paper, place.id), store, redraw,
      }),
    };
  }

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
