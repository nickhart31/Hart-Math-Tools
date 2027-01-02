// A meet's round: all its questions on one screen, such as three, or nine in the Team Round. Each answer is submitted on its own,
// then the round is submitted, and only then does it show the score, the right answers and the solutions.
import { checkAnswer, answerText } from './lib/answers.js';
import { topicById } from './lib/library.js';
import {
  roundKey, roundState, setAnswer, submitRound, startAgain, keepScore, gradeRound, meetScore,
} from './lib/rounds.js';
import {
  el, heading, lede, tagList, solution, answerInput, answerLabel, helpFor, questionBody, ownMessage,
} from './view.js';

const today = () => {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
};

const list = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

const button = (text, onclick, secondary = true) =>
  el('button', { type: 'button', class: secondary ? 'secondary' : '', onclick }, text);

const title = (q) => ({ team: `Question ${q.key}, ${q.points} points`, relay: `Seat ${q.key}`, individual: `${q.points} points` }[q.kind]);

const questionPanel = (q, ...rest) => el('section', { class: 'panel mm-round-question', 'aria-labelledby': `q-${q.key}` },
  el('h2', { id: `q-${q.key}` }, title(q)), ...questionBody(q), ...rest);

/** Whether a calculator is allowed, when the paper says so. */
export const calculatorTag = ({ calculators }) => (calculators === undefined ? [] : [calculators ? 'Calculator allowed' : 'No calculator']);

/** One question while the round is open: a box and Submit, or the submitted answer and Change. */
function openQuestion(q, key, store, onChange) {
  const box = el('div', { class: 'mm-answer' });
  const id = `answer-${q.key}`;

  function draw(typed = '', focus = false) {
    const saved = roundState(store.rounds, key).draft[q.key];
    if (saved !== undefined) {
      const undo = button('Change answer', () => {
        store.rounds = setAnswer(store.rounds, key, q.key, null);
        draw(saved, true);
        onChange();
      });
      box.replaceChildren(el('p', { class: 'mm-submitted', role: 'status' }, 'Submitted: ', el('strong', {}, saved)), undo);
      if (focus) undo.focus();
      return;
    }
    const input = answerInput(id);
    input.value = typed;
    const feedback = el('p', { class: 'mm-feedback', role: 'status' });
    box.replaceChildren(el('form', {
      onsubmit: (event) => {
        event.preventDefault();
        const result = checkAnswer(q.answer, input.value);
        if (result === 'empty' || result === 'unreadable') {
          feedback.textContent = result === 'empty' ? 'Type an answer first.' : `I can't read that. ${helpFor(q.answer)}`;
          input.focus();
          return;
        }
        store.rounds = setAnswer(store.rounds, key, q.key, input.value.trim());
        draw('', true);
        onChange();
      },
    },
    el('label', { for: id }, answerLabel(q)),
    el('div', { class: 'mm-answer-row' }, input, el('button', { type: 'submit', class: 'secondary' }, 'Submit')),
    el('p', { id: `${id}-help`, class: 'mm-help' }, helpFor(q.answer)), feedback));
    if (focus) input.focus();
  }
  draw();
  return questionPanel(q, box);
}

function openRound({ paper, round, questions, store, redraw }) {
  const key = roundKey(paper, round.id);
  const { again } = roundState(store.rounds, key);
  const count = el('p', { class: 'mm-count', role: 'status' });
  const actions = el('div', { class: 'mm-actions' });
  const submitted = () => roundState(store.rounds, key).draft;

  function finish() {
    const { draft } = roundState(store.rounds, key);
    store.rounds = submitRound(store.rounds, key, today());
    const { marks } = gradeRound(questions, draft);
    questions.filter((q) => marks[q.key].earned).forEach((q) => store.solved(q, again));
    redraw();
  }

  function drawActions() {
    const missing = questions.filter((q) => submitted()[q.key] === undefined);
    count.textContent = `${questions.length - missing.length} of ${questions.length} answers submitted`;
    const submit = button('Submit round', () => {
      if (!missing.length) {
        finish();
        return;
      }
      const one = missing.length === 1;
      const { kind } = missing[0];
      const names = list(missing.map((q) => (kind === 'individual' ? `${q.points} point` : q.key)));
      const which = kind === 'individual' ? `The ${names} question${one ? '' : 's'}` : `${kind === 'team' ? 'Question' : 'Seat'}${one ? '' : 's'} ${names}`;
      count.textContent = `${which} ${one ? 'has' : 'have'} no submitted answer. ${one ? 'It' : 'They'} will score 0.`;
      const back = button('Keep working', () => { drawActions(); actions.firstChild.focus(); });
      actions.replaceChildren(back, button('Submit round anyway', finish, false));
      back.focus();
    }, false);
    actions.replaceChildren(submit);
    if (again) actions.append(button('Keep my last score', () => { store.rounds = keepScore(store.rounds, key); redraw(); }));
  }
  drawActions();

  return [
    heading(round.name),
    lede(questions[0].kind === 'relay' ? 'Solve your seat\'s question, then use its rule to find the number you pass back. The next seat uses that number. '
      + 'Submit an answer for each seat, then submit the round to see your score.'
      : 'Submit an answer to each question, then submit the round to see your score. Give exact answers, or round decimals to 4 places.'),
    tagList(paper.date, ...calculatorTag(questions[0])),
    ...questions.map((q) => openQuestion(q, key, store, drawActions)),
    el('section', { class: 'panel mm-round-end', 'aria-label': 'Submit the round' }, count, actions),
  ];
}

const VERDICT = {
  right: '✓ Correct',
  empty: '✗ No answer',
  close: '✗ Very close, but rounded too much',
  form: '✗ Equal, but not in the form asked for',
  partial: '✗ Only part of the answer',
};

function markedQuestion(q, mark) {
  const right = mark.result === 'right';
  const points = q.kind === 'relay' ? '' : `: ${mark.earned} of ${q.points} points`;
  const verdict = mark.result === 'own' ? `✗ ${ownMessage(q)}` : VERDICT[mark.result] || '✗ Not correct';
  return questionPanel(q,
    el('p', { class: `mm-feedback ${right ? 'right' : 'wrong'}` }, `${verdict}${points}`),
    el('p', { class: 'mm-answers' }, 'Your answer: ', el('strong', {}, mark.typed || 'none'),
      ...(right ? [] : [el('br'), 'Correct answer: ', el('strong', {}, answerText(q.answer))])),
    ...(q.category && q.paper.meet === 'State' ? [el('p', { class: 'mm-answers' }, 'Topic: ', topicById(q.category).name)] : []),
    solution(q, () => {}));
}

function markedRound({ paper, paperTitle, round, questions, store, redraw }) {
  const key = roundKey(paper, round.id);
  const { score, outOf, marks } = gradeRound(questions, roundState(store.rounds, key).done.answers);
  const meet = meetScore(paper, store.rounds);
  const { kind } = questions[0];
  const mine = kind === 'individual' ? meet : meet[kind];
  const next = [...mine.rounds, ...meet.rounds, ...(paper.meet === 'State' ? [meet.relay, meet.team].flatMap((part) => part?.rounds ?? []) : [])].find((r) => r.score === null);
  const meetLink = `#/meet/${paper.id}`;
  const many = mine.rounds.length;
  let about = `${mine.submitted} of ${many} ${kind} rounds submitted. Submit them all to get your ${kind} score.`;
  if (many === 1 && kind === 'team') about = `This is your team score for ${paperTitle}. It is separate from your individual score.`;
  else if (mine.complete) about = `All ${many} ${kind} rounds are in. Your ${kind} score for ${paperTitle} is ${mine.score} of ${mine.outOf}.`;

  return [
    heading(round.name),
    el('section', { class: 'panel mm-score', 'aria-label': 'Your score' },
      el('p', { class: 'mm-score-label' }, many === 1 && kind === 'team' ? 'Team score' : 'Round score'),
      el('p', { class: 'mm-score-number' }, `${score} of ${outOf}`),
      el('p', {}, about),
      el('div', { class: 'mm-actions' },
        next ? el('a', { href: `${meetLink}/${next.id}` }, `Next round: ${next.name} →`) : el('a', { href: meetLink }, 'See your meet scores →'),
        button('Try this round again', () => { store.rounds = startAgain(store.rounds, key); redraw(); }))),
    ...questions.map((q) => markedQuestion(q, marks[q.key])),
  ];
}

/** The round, open or marked. `store` holds the saved rounds, and `redraw` draws this screen again. */
export function roundScreen(props) {
  const { done, again } = roundState(props.store.rounds, roundKey(props.paper, props.round.id));
  return done && !again ? markedRound(props) : openRound(props);
}
