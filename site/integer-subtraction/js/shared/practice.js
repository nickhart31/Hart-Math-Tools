// The practice loop every short module shares: a numbered problem, a Check button, feedback that
// shows the correct answer after a wrong one, a Next button, and the scores. Each problem gets one
// check: right earns 1 point, wrong earns 0, and the correct answer is shown.
//
// The page needs: #problem-count, #answer-form (submitting it checks), #check, #next, #feedback,
// #session-score, #module-score and #module-status.
import { formatScore } from '../../../js/lib/math.js';
import { loadProgress, entry, percentOf, statusOf, STATUS_LABELS } from '../lib/progress.js';
import { $ } from './dom.js';
import { setFeedback } from './steps.js';
import { createScorer } from './scoring.js';

/**
 * start(): set up a new problem.
 * check(): read the student's answer. Return null when it isn't complete (after calling hint()),
 *   else { right, answer, explain }: `answer` is the correct answer as text, `explain` why.
 * reveal(result): optional, show the right answer on the page after a check.
 */
export function createPractice({ scoreId, start, check, reveal = () => {} }) {
  const scorer = createScorer(scoreId);
  const feedback = $('feedback');
  let number = 0;
  let answered = false;
  const session = { done: 0, right: 0 };

  function showScores() {
    $('session-score').textContent = `${session.right} / ${session.done}`;
    const totals = entry(loadProgress(), scoreId);
    const percent = percentOf(totals);
    $('module-score').textContent = percent === null ? '—'
      : `${Math.round(percent)}% (${formatScore(totals.points)} of ${totals.count})`;
    const status = statusOf(totals);
    $('module-status').textContent = STATUS_LABELS[status];
    $('module-status').className = `is-status is-${status}`;
  }

  function next() {
    number += 1;
    answered = false;
    scorer.next();
    $('problem-count').textContent = `#${number}`;
    $('problem-count').setAttribute('aria-label', `Problem ${number}`);
    $('check').disabled = false;
    $('next').disabled = true;
    $('answer-form').classList.remove('is-done', 'is-right', 'is-wrong');
    setFeedback(feedback, '');
    start();
    showScores();
  }

  $('answer-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (answered) return;
    const result = check();
    if (!result) return;
    answered = true;
    scorer.checked(result.right);
    session.done += 1;
    if (result.right) session.right += 1;
    const explain = result.explain ? ` ${result.explain}` : '';
    setFeedback(feedback, result.right
      ? `Correct!${explain}`
      : `Not quite. The correct answer is ${result.answer}.${explain}`, result.right ? 'correct' : 'try');
    $('check').disabled = true;
    $('next').disabled = false;
    $('answer-form').classList.add('is-done', result.right ? 'is-right' : 'is-wrong');
    reveal(result);
    showScores();
    $('next').focus();
  });

  $('next').addEventListener('click', next);
  // Once a problem is checked, Enter moves on from anywhere on the page.
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || !answered) return;
    if (event.target.closest?.('button, a, summary')) return;
    event.preventDefault();
    next();
  });

  return {
    next,
    isAnswered: () => answered,
    /** A note when the answer isn't complete yet. */
    hint: (text) => setFeedback(feedback, text, 'try'),
  };
}
