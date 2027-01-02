// Math Meet Practice. The address picks the screen, so the browser's Back button works:
//   #/                            pick by meet or by topic
//   #/meet/2021-10                a paper's rounds, then /matrices or /team for a whole round
//   #/review                      for the teacher, with a password: the questions that differ from their PDF
//   #/topic/matrices              a topic from every paper, then /4 for its 4 point questions
//   #/topic/team                  the Team Rounds by meet, then /2 for Meet 2's by category, then /2/matrices/4
import { checkAnswer } from './lib/answers.js';
import {
  MEETS, POINTS, meetPapers, meetTopics, paperById, paperName, topicById, roundsOf, roundQuestions, paperQuestions, topicQuestions,
  teamQuestions, teamCategories, pickQuestion,
} from './lib/library.js';
import { cleanProgress, markSolved, countSolved } from './lib/progress.js';
import { cleanRounds, roundKey, roundState, scoredRound, meetScore } from './lib/rounds.js';
import { cleanReviews } from './lib/review.js';
import { lockScreen, reviewScreen } from './review.js';
import { roundScreen } from './round.js';
import {
  el, mathText, fitMath, figure, heading, lede, tagList, solution, answerInput, helpFor,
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

/** Is the review screen unlocked? It stays so until this tab is closed. */
let unlocked = false;
try {
  unlocked = sessionStorage.getItem('mm-review-open') === 'yes';
} catch {
  // Private browsing: it asks each time the page loads.
}

function unlock() {
  unlocked = true;
  try {
    sessionStorage.setItem('mm-review-open', 'yes');
  } catch {
    // As above.
  }
  route(true);
}

/** The teacher's choices on the review screen. */
const reviewStore = {
  reviews: cleanReviews(load('mm-review')),
  save(reviews) {
    this.reviews = reviews;
    save('mm-review', reviews);
  },
};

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
  el('h2', {}, title), ...(about ? [el('p', { class: 'mm-section-about' }, about)] : []), grid(...cards));

/** The groups that are open on the first screen, so that they still are after the Back button. */
const open = new Set();

/** Cards under a title that opens and closes, maybe with one more such title at the end: [name, cards]. */
const group = (key, title, cards, inner) => el('details', {
  class: 'mm-group',
  open: open.has(key),
  ontoggle: (event) => (event.target.open ? open.add(key) : open.delete(key)),
}, el('summary', {}, title), grid(...cards), ...(inner ? [group(`${key}, ${inner[0]}`, el('h4', {}, inner[0]), inner[1])] : []));

/** A section with its cards in named groups that open and close: [[name, cards, inner group]]. */
const groups = (title, about, list) => el('section', { class: 'mm-section' },
  el('h2', {}, title), el('p', { class: 'mm-section-about' }, about),
  ...list.map(([name, cards, inner]) => group(`${title}, ${name}`, el('h3', {}, name), cards, inner)));

const topicCard = (topic) => solvedCard(`#/topic/${topic.id}`, topic.name, topic.about, topicQuestions(topic.id));
const teamName = (meet) => `Meet ${meet} Team Round`;
const teamCard = (meet) => solvedCard(`#/topic/team/${meet}`, teamName(meet), topicById('team').about, teamQuestions(meet));

/** A meet's card on the first screen: its scores so far. */
function paperCard(p) {
  const meet = meetScore(p, rounds);
  const team = meet.team && meet.team.score !== null;
  let mark = meet.complete ? `✓ Individual: ${meet.score} of ${meet.outOf}`
    : `${meet.submitted} of ${meet.rounds.length} individual rounds submitted`;
  if (team) mark += `, Team: ${meet.team.score} of ${meet.team.outOf}`;
  return card(`#/meet/${p.id}`, paperName(p),
    `${roundsOf(p).length} rounds, ${paperQuestions(p).length} questions`, mark, meet.complete);
}

const paperYear = (paper) => paper?.id.slice(0, 4);

function homeScreen() {
  return [
    heading('Math Meet Practice'),
    lede('Try questions from real math meets. Pick a meet, or pick a topic.'),
    groups('By meet', 'Work through one meet, round by round.', MEETS.map((m) => {
      const papers = meetPapers(m).filter((p) => !p.topicOnly);
      const older = papers.filter((p) => p.older);
      const name = `${paperYear(older[0])} to ${paperYear(older.at(-1))}`;
      return [`Meet ${m}`, papers.filter((p) => !p.older).map(paperCard), older.length ? [name, older.map(paperCard)] : null];
    })),
    groups('By topic', 'Work on one topic, with questions from every year.',
      MEETS.map((m) => [`Meet ${m}`, [...meetTopics(m).map(topicCard), teamCard(m)]])),
    el('p', { class: 'mm-teacher' }, el('a', { href: '#/review' }, 'Question review (for teachers)')),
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

const scoreBox = (name, done, score, outOf, about) => el('div', {},
  el('p', { class: 'mm-score-label' }, name),
  el('p', { class: 'mm-score-number' }, done ? `${score} of ${outOf}` : 'Not finished yet'),
  el('p', {}, about));

function paperScreen(paper) {
  const meet = meetScore(paper, rounds);
  const all = meet.rounds.length;
  return [
    heading(paperName(paper)),
    lede('Pick a round.'),
    el('section', { class: 'panel mm-score mm-scores', 'aria-label': 'Meet scores' },
      scoreBox('Individual score', meet.complete, meet.score, meet.outOf, meet.complete ? `From all ${all} individual rounds`
        : `${meet.submitted} of ${all} rounds submitted${meet.submitted ? `, ${meet.score} of ${meet.soFar} points so far` : ''}`),
      ...(meet.team ? [scoreBox('Team score', meet.team.score !== null, meet.team.score, meet.team.outOf, 'From the Team Round')] : [])),
    grid(...roundsOf(paper).map((r) => roundCard(paper, scoredRound(paper, r, rounds)))),
  ];
}

const LEVEL = { 3: 'A warm-up', 4: 'A step harder', 5: 'The toughest' };

/** A card for each point value that has questions. */
const pointCards = (base, questions) => POINTS.map((p) => [p, questions.filter((q) => q.points === p)])
  .filter(([, some]) => some.length)
  .map(([p, some]) => solvedCard(`${base}/${p}`, `${p} points`, LEVEL[p], some));

function pointsScreen(name, base, questions) {
  return [
    heading(name),
    lede('How many points do you want to go for?'),
    grid(...pointCards(base, questions)),
  ];
}

const teamsScreen = (name) => [heading(name), lede('Pick a meet.'), grid(...MEETS.map(teamCard))];

function teamTopicScreen(meet, base) {
  return [
    heading(teamName(meet)),
    lede(`Questions from every Meet ${meet} Team Round. Pick a category and how many points to go for.`),
    ...teamCategories(meet).map(({ topic, questions }) => section(topic.name, '', ...pointCards(`${base}/${topic.id}`, questions))),
  ];
}

const MESSAGE = {
  empty: 'Type an answer first.',
  partial: 'That is part of the answer. Find the other value too, and type both.',
  form: 'That is equal, but not in the form the question asks for. Read its last line again.',
  close: 'Very close. Type the exact fraction, or round to more decimal places.',
  wrong: 'Not quite. Check your work and try again, or open the solution.',
};

/**
 * One question. `others` are the questions New question moves between, `name` its topic, and
 * `next` the link at the bottom: { href, text }.
 */
function questionScreen({ question, others, name, next }) {
  let helped = false;

  const input = answerInput('answer');
  const feedback = el('p', { class: 'mm-feedback', role: 'status' });
  const help = helpFor(question.answer);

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

  const from = question.team ? `Team Round, ${question.paper.date}, question ${question.key}` : question.paper.date;
  return [
    heading(`${question.points} point question`),
    tagList(name, from, question.calculators ? 'Calculator allowed' : 'No calculator'),
    el('div', { class: 'panel' }, mathText(question.text, { class: 'mm-question' }), ...figure(question.figure), form, feedback,
      solution(question, () => { helped = true; })),
    links,
  ];
}

function show(nodes) {
  screen.replaceChildren(...nodes);
  fitMath(screen);
  document.fonts?.ready.then(() => fitMath(screen)); // the math fonts may still be loading, and are wider
}

function focusTop() {
  window.scrollTo(0, 0);
  screen.querySelector('h1').focus({ preventScroll: true });
}

/** The link after a question: more points, or back to the topic. */
function nextLink(base, name, points, questions, back = base) {
  const next = POINTS.find((p) => p > points && questions.some((q) => q.points === p));
  return next ? { href: `${base}/${next}`, text: `Go to the ${next} point question →` } : { href: back, text: `Back to ${name}` };
}

/** The screen for an address, as { trail, nodes }; trail is the [address, name] links above it. */
function screenFor([kind, id, ...rest]) {
  const trail = [['#/', 'All meets and topics']];
  if (kind === 'review') return { trail: [...trail, ['', 'Question review']], nodes: unlocked ? [reviewScreen(reviewStore, fitMath)] : lockScreen(unlock) };
  const paper = kind === 'meet' && paperById(id);
  const topic = kind === 'topic' && topicById(id);
  if (!paper && !topic) return { trail, nodes: homeScreen() };

  const base = `#/${kind}/${id}`;
  if (paper) {
    trail.push([base, paperName(paper)]);
    const round = roundsOf(paper).find((r) => r.id === rest[0]);
    if (!round) return { trail, nodes: paperScreen(paper) };
    trail.push([`${base}/${round.id}`, round.name]);
    const questions = roundQuestions(paper, round.id);
    const redraw = () => route(true);
    return { trail, nodes: roundScreen({ paper, paperTitle: paperName(paper), round, questions, store, redraw }) };
  }

  if (id === 'team') {
    const meet = MEETS.find((m) => String(m) === rest[0]);
    if (!meet) return { trail: [...trail, [base, topic.name]], nodes: teamsScreen(topic.name) };
    const home = `${base}/${meet}`;
    trail.push([home, teamName(meet)]);
    const group = teamCategories(meet).find((g) => g.topic.id === rest[1]);
    const worth = Number(rest[2]);
    const some = group?.questions.filter((q) => q.points === worth) ?? [];
    if (!some.length) return { trail, nodes: teamTopicScreen(meet, home) };
    trail.push(['', `${group.topic.name}, ${worth} points`]);
    const after = nextLink(`${home}/${group.topic.id}`, teamName(meet), worth, group.questions, home);
    return { trail, nodes: questionScreen({ question: pickQuestion(some, progress), others: some, name: group.topic.name, next: after }) };
  }
  trail.push([base, topic.name]);
  const questions = topicQuestions(id);
  const points = Number(rest[0]);
  const others = questions.filter((q) => q.points === points);
  if (!others.length) return { trail, nodes: pointsScreen(topic.name, base, questions) };
  trail.push(['', `${points} points`]);
  const next = nextLink(base, topic.name, points, questions);
  return { trail, nodes: questionScreen({ question: pickQuestion(others, progress), others, name: topic.name, next }) };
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
