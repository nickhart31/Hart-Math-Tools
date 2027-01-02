// A student's rounds: the answers they submitted, and the scores of rounds and meets. No DOM.
// Saved as { "2021-10/matrices": { draft, done, again } }:
//   draft  answers submitted one by one, before the round is: { 3: '-11/5', 5: '-14/3' } by question key
//          (its points, its number in a Team Round, or its seat in a relay)
//   done   the submitted round: { answers, at }, with `at` the day (2026-12-22), or null
//   again  true while they redo a submitted round; `done` keeps its score until they submit again
// Scores are worked out from the answers each time, never saved.
import { checkAnswer } from './answers.js';
import { kindRounds, roundQuestions } from './library.js';

const EMPTY = { draft: {}, done: null, again: false };
const isObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const answersOnly = (saved) => (isObject(saved)
  ? Object.fromEntries(Object.entries(saved).filter(([, v]) => typeof v === 'string'))
  : {});

export function cleanRounds(saved) {
  if (!isObject(saved)) return {};
  return Object.fromEntries(Object.entries(saved).filter(([, v]) => isObject(v)).map(([key, v]) => {
    const done = isObject(v.done) ? { answers: answersOnly(v.done.answers), at: String(v.done.at ?? '') } : null;
    return [key, { draft: answersOnly(v.draft), done, again: Boolean(done && v.again) }];
  }));
}

export const roundKey = (paper, roundId) => `${paper.id}/${roundId}`;
export const roundState = (rounds, key) => rounds[key] || EMPTY;
const change = (rounds, key, changes) => ({ ...rounds, [key]: { ...roundState(rounds, key), ...changes } });

/** Submits one question's answer, or takes it back when `text` is null. */
export function setAnswer(rounds, key, question, text) {
  const { [question]: old, ...rest } = roundState(rounds, key).draft;
  return change(rounds, key, { draft: text === null ? rest : { ...rest, [question]: text } });
}

export const submitRound = (rounds, key, at) =>
  change(rounds, key, { draft: {}, done: { answers: roundState(rounds, key).draft, at }, again: false });

export const startAgain = (rounds, key) => change(rounds, key, { draft: {}, again: true });
export const keepScore = (rounds, key) => change(rounds, key, { draft: {}, again: false });

/** Checks a question's answer. 'own' is for a relay: right for the question, but not yet the number to pass back. */
export function checkQuestion(question, typed) {
  const result = checkAnswer(question.answer, typed);
  return question.own && result !== 'right' && checkAnswer(question.own, typed) === 'right' ? 'own' : result;
}

/** Marks a round: { score, outOf, marks }, with marks[key] = { typed, result, earned }. */
export function gradeRound(questions, answers) {
  const marks = {};
  let score = 0;
  let outOf = 0;
  for (const q of questions) {
    const typed = answers[q.key] ?? '';
    const result = checkQuestion(q, typed);
    const earned = result === 'right' ? q.points : 0;
    marks[q.key] = { typed, result, earned };
    score += earned;
    outOf += q.points;
  }
  return { score, outOf, marks };
}

/** A round with its score (null until it is submitted) and the points it is out of. */
export function scoredRound(paper, round, saved) {
  const { done } = roundState(saved, roundKey(paper, round.id));
  const { score, outOf } = gradeRound(roundQuestions(paper, round.id), done?.answers ?? {});
  return { ...round, score: done ? score : null, outOf };
}

const sum = (list, field) => list.reduce((total, r) => total + r[field], 0);

/**
 * The score of a meet's rounds of one kind: `rounds` lists each one with its score, `outOf` is for all of them,
 * `soFar` for the submitted ones, and `complete` is true once all are submitted. Undefined if the paper has none.
 */
function kindScore(paper, kind, saved) {
  const rounds = kindRounds(paper, kind).map((round) => scoredRound(paper, round, saved));
  const submitted = rounds.filter((r) => r.score !== null);
  return rounds.length ? {
    rounds,
    submitted: submitted.length,
    complete: submitted.length === rounds.length,
    score: sum(submitted, 'score'),
    soFar: sum(submitted, 'outOf'),
    outOf: sum(rounds, 'outOf'),
  } : undefined;
}

/** A meet's scores, never added together: its individual score, with `team` and `relay` for the rounds of those kinds. */
export const meetScore = (paper, saved) => ({
  ...kindScore(paper, 'individual', saved), team: kindScore(paper, 'team', saved), relay: kindScore(paper, 'relay', saved),
});
