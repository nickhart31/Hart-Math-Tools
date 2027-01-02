// Math Meet Practice. The address picks the screen, so the browser's Back button works:
//   #/                            pick by meet or by topic
//   #/meet/2021-10                a paper's rounds, then /matrices or /team for a whole round
//   #/new/matrices/4/b4821        a new problem like the real ones, by its code (see generate/index.js)
//   #/question/2025-10/matrices/4 one real question
//   #/review                      for the teacher, with a password: the questions that differ from their PDF
//   #/recipes                     for the teacher, with the same password: the recipes for new problems, then /matrices
//   #/topic/matrices              a topic from every paper, then /4 for its 4 point questions
//   #/topic/state-relay           the State Meets' individual, relay or team questions, then /B for seat B (or /4 for 4 points)
//   #/topic/team                  the Team Rounds by meet, then /2 for Meet 2's by category, then /2/matrices/4
import {
  MEETS, STATE_KINDS, meetName, meetPapers, meetTopics, kindRounds, stateQuestions, paperById, paperName, topicById, roundsOf, roundQuestions, paperQuestions, questionName, topicQuestions,
  teamQuestions, teamCategories, pickQuestion,
} from './lib/library.js';
import { cleanProgress, markSolved, countSolved } from './lib/progress.js';
import { cleanRounds, checkQuestion, roundKey, roundState, scoredRound, meetScore } from './lib/rounds.js';
import { cleanReviews } from './lib/review.js';
import { cleanNew, markSeen, makeProblem } from './generate/index.js';
import { makerPanel, newScreen } from './new.js';
import { lockScreen, reviewScreen } from './review.js';
import { recipesScreen } from './recipes.js';
import { cleanDrafts } from './lib/drafts.js';
import { roundScreen, calculatorTag } from './round.js';
import {
  el, fitMath, heading, lede, tagList, solution, answerInput, answerLabel, helpFor, questionBody, ownMessage,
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

/** The new problems this student has seen. */
const newStore = {
  ...cleanNew(load('mm-new')),
  add(problem) {
    Object.assign(this, markSeen(this, problem));
    save('mm-new', { last: this.last, seen: this.seen });
  },
};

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

/** The teacher's changes to the recipes, not in the app yet. */
const draftStore = {
  drafts: cleanDrafts(load('mm-recipes')),
  save(drafts) {
    this.drafts = drafts;
    save('mm-recipes', drafts);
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

/** Cards under a title that opens and closes. */
const group = (key, title, cards) => el('details', {
  class: 'mm-group',
  open: open.has(key),
  ontoggle: (event) => (event.target.open ? open.add(key) : open.delete(key)),
}, el('summary', {}, title), grid(...cards));

/** A section with its cards in named groups that open and close: [[name, cards]]. */
const groups = (title, about, list) => el('section', { class: 'mm-section' },
  el('h2', {}, title), el('p', { class: 'mm-section-about' }, about),
  ...list.map(([name, cards]) => group(`${title}, ${name}`, el('h3', {}, name), cards)));

const topicCard = (topic) => solvedCard(`#/topic/${topic.id}`, topic.name, topic.about, cardQuestions(topic));
/** The questions of a topic's card: a topic of Meets 1 to 5, or a kind of State question. */
const cardQuestions = (topic) => (topic.kind ? stateQuestions(topic.kind) : topicQuestions(topic.id));
const teamName = (meet) => `Meet ${meet} Team Round`;
const teamCard = (meet) => solvedCard(`#/topic/team/${meet}`, teamName(meet), topicById('team').about, teamQuestions(meet));

/** A meet's card on the first screen: its scores so far. */
function paperCard(p) {
  const meet = meetScore(p, rounds);
  const extra = [['Relay', meet.relay], ['Team', meet.team]].filter(([, part]) => part?.complete);
  let mark = meet.complete ? `✓ Individual: ${meet.score} of ${meet.outOf}`
    : `${meet.submitted} of ${meet.rounds.length} individual rounds submitted`;
  for (const [name, part] of extra) mark += `, ${name}: ${part.score} of ${part.outOf}`;
  return card(`#/meet/${p.id}`, paperName(p),
    `${roundsOf(p).length} rounds, ${paperQuestions(p).length} questions`, mark, meet.complete);
}

/** A meet's papers, newest first. */
const newestFirst = (meet) => meetPapers(meet).filter((p) => !p.topicOnly).sort((a, b) => b.id.localeCompare(a.id));

function homeScreen() {
  return [
    heading('Math Meet Practice'),
    lede('Try questions from real math meets, or make new ones like them.'),
    makerPanel(newStore),
    groups('By meet', 'Work through one meet, round by round.', MEETS.map((m) => [meetName(m), newestFirst(m).map(paperCard)])),
    groups('By topic', 'Work on one topic, with questions from every year.',
      MEETS.map((m) => [meetName(m), m === 'State' ? STATE_KINDS.map(topicCard) : [...meetTopics(m).map(topicCard), teamCard(m)]])),
    el('p', { class: 'mm-teacher' }, el('a', { href: '#/review' }, 'Question review'), ' and ', el('a', { href: '#/recipes' }, 'problem recipes'), ' (for teachers)'),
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

/** A meet's score of one kind, or how far along it is. */
const scoreBox = (kind, { complete, score, outOf, rounds: all, submitted, soFar }) => el('div', {},
  el('p', { class: 'mm-score-label' }, `${kind} score`),
  el('p', { class: 'mm-score-number' }, complete ? `${score} of ${outOf}` : 'Not finished yet'),
  el('p', {}, all.length === 1 ? 'From the Team Round' : complete ? `From all ${all.length} ${kind.toLowerCase()} rounds`
    : `${submitted} of ${all.length} rounds submitted${submitted ? `, ${score} of ${soFar} points so far` : ''}`));

const KINDS = [['Individual', 'individual'], ['Relay', 'relay'], ['Team', 'team']];

function paperScreen(paper) {
  const meet = meetScore(paper, rounds);
  const cards = (list) => list.map((r) => roundCard(paper, scoredRound(paper, r, rounds)));
  return [
    heading(paperName(paper)),
    lede('Pick a round.'),
    el('section', { class: 'panel mm-score mm-scores', 'aria-label': 'Meet scores' },
      ...KINDS.map(([name, kind]) => [name, kind === 'individual' ? meet : meet[kind]]).filter(([, part]) => part).map(([name, part]) => scoreBox(name, part))),
    ...(paper.meet === 'State' ? KINDS.filter(([, kind]) => kindRounds(paper, kind).length).map(([name, kind]) => section(`${name} rounds`, '', ...cards(kindRounds(paper, kind))))
      : [grid(...cards(roundsOf(paper)))]),
  ];
}

const LEVEL = { 3: 'A warm-up', 4: 'A step harder', 5: 'The toughest' };
const TEAM_LEVEL = { ...LEVEL, 4: 'A warm-up', 6: 'A step harder', 8: 'The toughest' };
const isSeat = (level) => typeof level === 'string';
const levelName = (level) => (isSeat(level) ? `Seat ${level}` : `${level} points`);
const levelAbout = (level, state) => (isSeat(level) ? (level === 'A' ? 'Starts the relay' : 'Uses the number from the seat before')
  : (state ? TEAM_LEVEL : LEVEL)[level]);

/** The point values or seats that some questions have, in order. */
const levels = (questions) => [...new Set(questions.map((q) => q.level))].sort();

/** A card for each point value or seat that has questions. */
const pointCards = (base, questions) => levels(questions).map((level) => solvedCard(`${base}/${level}`, levelName(level),
  levelAbout(level, questions.some((q) => q.level > 5)), questions.filter((q) => q.level === level)));

function pointsScreen(name, base, questions) {
  return [
    heading(name),
    lede(questions[0].kind === 'relay' ? 'Which seat do you want to practice?' : 'How many points do you want to go for?'),
    grid(...pointCards(base, questions)),
  ];
}

const teamsScreen = (name) => [heading(name), lede('Pick a meet.'), grid(...MEETS.filter((m) => m !== 'State').map(teamCard))];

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

/** A question with its answer box and solution. `onRight(helped)` runs when it is solved. */
function questionPanel(question, onRight) {
  let helped = false;

  const input = answerInput('answer');
  const feedback = el('p', { class: 'mm-feedback', role: 'status' });
  const help = helpFor(question.answer);

  const form = el('form', {
    class: 'mm-answer',
    onsubmit: (event) => {
      event.preventDefault();
      const result = checkQuestion(question, input.value);
      feedback.className = `mm-feedback ${result}`;
      if (result === 'right') {
        onRight(helped);
        feedback.textContent = question.kind === 'relay' ? '✓ Correct! That is the number to pass.' : `✓ Correct! That's worth ${question.points} points.`;
      } else {
        feedback.textContent = { unreadable: `I can't read that. ${help}`, own: ownMessage(question) }[result] ?? MESSAGE[result];
        input.focus();
      }
    },
  },
  el('label', { for: 'answer' }, answerLabel(question)),
  el('div', { class: 'mm-answer-row' }, input, el('button', { type: 'submit' }, 'Check')),
  el('p', { id: 'answer-help', class: 'mm-help' }, help));

  return el('div', { class: 'panel' }, ...questionBody(question), form, feedback, solution(question, () => { helped = true; }));
}

/**
 * One question. `others` are the questions New question moves between, `name` its topic, and
 * `next` the link at the bottom: { href, text }.
 */
function questionScreen({ question, others, name, next }) {
  const links = el('div', { class: 'mm-actions mm-next' });
  if (others.length > 1) {
    const other = others[(others.findIndex((q) => q.id === question.id) + 1) % others.length];
    links.append(el('button', { type: 'button', class: 'secondary', onclick: () => {
      show(questionScreen({ question: other, others, name, next }));
      focusTop();
    } }, 'New question'));
  }
  links.append(el('a', { href: next.href }, next.text));

  const state = question.paper.meet === 'State';
  const from = question.team ? `Team Round, ${question.paper.date}, question ${question.key}` : question.paper.date;
  const about = state ? [topicById(question.category)?.name, questionName(question)].filter(Boolean) : [name, from];
  return [
    heading(question.kind === 'relay' ? `Seat ${question.key} question` : `${question.points} point question`),
    tagList(...about, ...calculatorTag(question)),
    questionPanel(question, (helped) => solved(question, helped)),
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

/** The link after a question: more points or the next seat, or back to the topic. */
function nextLink(base, name, level, questions, back = base) {
  const next = levels(questions).find((p) => p > level);
  return next ? { href: `${base}/${next}`, text: isSeat(next) ? `Go to the seat ${next} question →` : `Go to the ${next} point question →` } : { href: back, text: `Back to ${name}` };
}

/** The screen for an address, as { trail, nodes }; trail is the [address, name] links above it. */
function screenFor([kind, id, ...rest]) {
  const trail = [['#/', 'All meets and topics']];
  if (kind === 'review') return { trail: [...trail, ['', 'Question review']], nodes: unlocked ? [reviewScreen(reviewStore, fitMath)] : lockScreen('Question review', unlock) };
  if (kind === 'recipes') return { trail: [...trail, ['', 'Problem recipes']], nodes: unlocked ? recipesScreen(id, draftStore, fitMath) : lockScreen('Problem recipes', unlock) };
  const problem = kind === 'new' && makeProblem(id, Number(rest[0]), rest[1] ?? '');
  if (problem) {
    newStore.add(problem);
    return { trail: [...trail, ['', `New problem: ${topicById(id).name}, ${levelName(problem.points)}`]], nodes: newScreen(problem, newStore, questionPanel) };
  }
  const [realRound, realKey] = rest;
  const real = kind === 'question' && paperById(id)?.rounds[realRound] && roundQuestions(paperById(id), realRound).find((q) => String(q.key) === realKey);
  if (real) {
    const name = topicById(realRound)?.name ?? questionName(real);
    return {
      trail: [...trail, [`#/meet/${id}`, paperName(real.paper)], ['', `${name}, ${levelName(real.level)}`]],
      nodes: questionScreen({ question: real, others: [real], name, next: { href: `#/meet/${id}/${realRound}`, text: 'See its whole round' } }),
    };
  }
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
    const meet = MEETS.find((m) => m !== 'State' && String(m) === rest[0]);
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
  const questions = cardQuestions(topic);
  const level = levels(questions).find((l) => String(l) === rest[0]);
  const others = questions.filter((q) => q.level === level);
  if (!others.length) return { trail, nodes: pointsScreen(topic.name, base, questions) };
  trail.push(['', levelName(level)]);
  const next = nextLink(base, topic.name, level, questions);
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
