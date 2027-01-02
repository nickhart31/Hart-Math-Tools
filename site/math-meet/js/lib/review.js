// The teacher's choices on questions that differ from their PDF. No DOM.
// A question to look at has a `review` in its paper's file:
//   kind  'answer' (the answer or what counts as right is different) or 'wording'
//   pdf   what the PDF says      app  what the app says now      why  the reason
// Choices are saved as { [question id]: { choice, note, why } }. `choice` is 'confirm', 'deny' or '' (only a
// note so far). `why` is the reason that was on the screen: if it changes, the question needs a new choice.
import { MEETS, PAPERS, paperQuestions, questionName } from './library.js';
import { examples, newName, writtenProblems } from '../generate/index.js';

const CHOICES = ['confirm', 'deny', ''];

export const KINDS = [
  { id: 'answer', name: 'Different answer' },
  { id: 'wording', name: 'Different wording' },
];

/** Every question with a `review`, different answers first. */
export function flaggedQuestions(papers = PAPERS) {
  const flagged = papers.flatMap(paperQuestions).filter((q) => q.review);
  return KINDS.flatMap(({ id }) => flagged.filter((q) => q.review.kind === id));
}

/**
 * The new problems (see ../generate/), for the same screen: every one written by hand, and one example of each
 * kind the app makes. Their `why` is their own words, so a changed problem needs a new choice.
 */
export const newQuestions = () => [['written', writtenProblems()], ['made', examples()]]
  .flatMap(([kind, list]) => list.map((q) => ({ ...q, review: { kind, why: q.text } })));

/** The groups on the review screen: [id, name, questions]. */
export const reviewGroups = () => {
  const fresh = newQuestions();
  return [
    ['real', 'From real meets', flaggedQuestions()],
    ['written', 'New, written by Claude', fresh.filter((q) => q.review.kind === 'written')],
    ['made', 'New, made by the app', fresh.filter((q) => q.review.kind === 'made')],
  ];
};
/** The meet a question is from, or for a new problem, the meet it is for. */
export const reviewMeet = (question) => (question.real ?? question).paper.meet;

/**
 * The questions to show for a group and a meet, 'all' for either, and how many of those are waiting under each choice
 * when the other one stays as it is: { questions, groups: [[id, name, left]], meets: [[meet, left]] }.
 */
export function pickReviews(groups, reviews, group, meet) {
  const everything = ['all', 'Everything', groups.flatMap(([, , list]) => list)];
  const all = [everything, ...groups];
  const inMeet = (list, m) => (m === 'all' ? list : list.filter((q) => String(reviewMeet(q)) === String(m)));
  const left = (list) => list.filter((q) => !reviewOf(reviews, q).choice).length;
  const [, , list] = all.find(([id]) => id === group);
  return {
    questions: inMeet(list, meet),
    groups: all.map(([id, name, each]) => [id, name, left(inMeet(each, meet))]),
    meets: ['all', ...MEETS].map((m) => [m, left(inMeet(list, m))]),
  };
}

export const reviewName = (question) => (question.kind === 'new' ? newName(question) : questionName(question));

export function cleanReviews(saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
  return Object.fromEntries(Object.entries(saved).filter(([, v]) => v && CHOICES.includes(v.choice)
    && typeof v.note === 'string' && typeof v.why === 'string'));
}

/** What is saved for a question now: { choice, note }. */
export function reviewOf(reviews, question) {
  const saved = Object.hasOwn(reviews, question.id) ? reviews[question.id] : null;
  return saved && saved.why === question.review.why ? { choice: saved.choice, note: saved.note } : { choice: '', note: '' };
}

/** Changes a question's choice or note, such as { choice: 'deny' }. */
export const setReview = (reviews, question, change) => ({
  ...reviews, [question.id]: { ...reviewOf(reviews, question), ...change, why: question.review.why },
});

/** The choices as text to send, one question on each line. */
export function reviewText(reviews, questions) {
  const decided = questions.map((q) => ({ q, ...reviewOf(reviews, q) })).filter(({ choice }) => choice);
  return ['Math Meet Practice review', ...decided.map(({ q, choice, note }) => {
    const words = note.trim().replace(/\s+/g, ' ');
    return `${choice.toUpperCase()} ${q.id} (${reviewName(q)})${words ? `. Note: ${words}` : ''}`;
  })].join('\n');
}
