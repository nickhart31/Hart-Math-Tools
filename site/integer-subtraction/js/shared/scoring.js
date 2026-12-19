// Saves a module's score as the student works. Call `checked(right)` each time an answer to the
// current problem is checked, and `next()` when a new problem starts. The first check counts the
// problem; a right answer on try k adds 1/k points, so the saved score always matches the
// first-try, second-try... rule even if the page is closed part-way.
import { pointsForTry } from '../../../js/lib/math.js';
import { updateProgress, addProblem, addPoints } from '../lib/progress.js';

export function createScorer(scoreId) {
  let tries = 0;
  let solved = false;
  return {
    next() { tries = 0; solved = false; },
    checked(right) {
      if (solved) return;
      tries += 1;
      const points = right ? pointsForTry(tries) : 0;
      if (right) solved = true;
      updateProgress((data) => (tries === 1 ? addProblem(data, scoreId, points) : addPoints(data, scoreId, points)));
    },
  };
}
