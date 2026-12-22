// Which questions are solved: { [question id]: 'solved' | 'helped' }. No DOM.
// "helped" means the solution was open before the right answer was typed.
export function cleanProgress(saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
  return Object.fromEntries(Object.entries(saved).filter(([, v]) => v === 'solved' || v === 'helped'));
}

/** Records a right answer. Solving it on your own is never taken back. */
export function markSolved(progress, id, helped) {
  if (progress[id] === 'solved') return progress;
  return { ...progress, [id]: helped ? 'helped' : 'solved' };
}

export const countSolved = (progress, questions) => questions.filter((q) => progress[q.id]).length;
