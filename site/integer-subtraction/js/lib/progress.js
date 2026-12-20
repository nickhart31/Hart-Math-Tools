// Saved progress for each module: how many problems were done and the points earned. The score
// counts every problem done in the module (until it is reset). A right answer earns 1 point on the
// first try, 1/2 on the second, 1/3 on the third, and so on; a problem never solved earns 0.
// Pure functions take the saved data; the load/save helpers read and write localStorage.

export const PROGRESS_KEY = 'is-progress';

// Status rules, shared by every module.
export const PROFICIENT = { above: 80, minProblems: 15 }; // over 80% with at least 15 problems
export const MASTER = { atLeast: 95, minProblems: 40 }; // at least 95% with at least 40 problems

export const STATUS_LABELS = {
  'not-started': 'Not started',
  'in-progress': 'In progress',
  proficient: 'Proficient ✓',
  master: 'Master',
  passed: 'Passed ✓',
  'not-passed': 'Not passed yet',
};

const empty = () => ({ count: 0, points: 0 });

/** A module's totals, { count, points }, from the saved data (zeros when it has none). */
export function entry(data, id) {
  const saved = data?.[id];
  if (!saved || !Number.isFinite(saved.count) || !Number.isFinite(saved.points)) return empty();
  return { count: Math.max(0, saved.count), points: Math.max(0, saved.points) };
}

/** The score as a percent of the problems done (unrounded), or null before any are done. */
export function percentOf({ count, points }) {
  return count ? (100 * points) / count : null;
}

/** 'not-started', 'in-progress', 'proficient' or 'master' for a module's totals. */
export function statusOf(totals) {
  const { count } = totals;
  if (!count) return 'not-started';
  const percent = percentOf(totals);
  if (count >= MASTER.minProblems && percent >= MASTER.atLeast) return 'master';
  if (count >= PROFICIENT.minProblems && percent > PROFICIENT.above) return 'proficient';
  return 'in-progress';
}

/** The data with one more problem counted for `id`, earning `points` (0 to 1) so far. */
export function addProblem(data, id, points = 0) {
  const now = entry(data, id);
  return { ...data, [id]: { count: now.count + 1, points: now.points + points } };
}

/** The data with `points` more for `id` (when a problem already counted is solved on a later try). */
export function addPoints(data, id, points) {
  const now = entry(data, id);
  return { ...data, [id]: { count: now.count, points: now.points + points } };
}

/** The data without the given ids. */
export function resetIds(data, ids) {
  const next = { ...data };
  for (const id of ids) delete next[id];
  return next;
}

export function loadProgress(storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(PROGRESS_KEY));
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
}

export function saveProgress(data, storage = globalThis.localStorage) {
  storage.setItem(PROGRESS_KEY, JSON.stringify(data));
}

/** Load, change and save in one step: `change` gets the data and returns the new data. */
export function updateProgress(change, storage = globalThis.localStorage) {
  const next = change(loadProgress(storage));
  saveProgress(next, storage);
  return next;
}

// Quizzes (the Learn module) need 100% to pass, and each attempt starts fresh: nothing adds up
// between attempts. What's saved is the number of attempts, the last attempt's percent, and
// whether any attempt passed.

/** The data with one more quiz attempt for `id` that scored `percent`. */
export function recordQuiz(data, id, percent) {
  const now = data?.[id] ?? {};
  const count = Number.isFinite(now.count) ? now.count : 0;
  return { ...data, [id]: { count: count + 1, points: 0, last: percent, passed: Boolean(now.passed) || percent === 100 } };
}

/** { attempts, last, passed } for a quiz. last is null before any attempt. */
export function quizOf(data, id) {
  const saved = data?.[id];
  const attempts = Number.isFinite(saved?.count) ? saved.count : 0;
  return { attempts, last: attempts && Number.isFinite(saved.last) ? saved.last : null, passed: Boolean(attempts && saved.passed) };
}

/** 'not-started', 'not-passed' or 'passed'. */
export function quizStatus(quiz) {
  if (!quiz.attempts) return 'not-started';
  return quiz.passed ? 'passed' : 'not-passed';
}
