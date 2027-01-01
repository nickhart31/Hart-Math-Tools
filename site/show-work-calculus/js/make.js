// The problems: Calculus Steps makes them (../../calculus-steps/js/derivatives.js), except for the chain rule (chain.js), and
// these are the settings. No DOM, unit tested.
import { DERIVATIVE_TYPES, LEVELS, makeDerivative } from '../../calculus-steps/js/derivatives.js';
import { FUNCTION_TYPES } from '../../calculus-steps/js/functions.js';
import { makeChain } from './chain.js';
import { checkSlope, exprText, startOf } from './work.js';

export { LEVELS };
export const FUNCTIONS = FUNCTION_TYPES;
const EG = { power: '3x⁴ − 5x + 7', basic: '4x³ + 2 sin x', product: '(x² + 1)(3x − 2)', quotient: '(2x + 1)/(x − 3)', chain: '(3x² + 1)⁴' };
export const TYPES = [...DERIVATIVE_TYPES, { id: 'chain', label: 'Chain rule' }].map((t) => ({ ...t, label: t.id === 'basic' ? 'Different functions, term by term' : t.label, eg: EG[t.id] }));

const some = (list, all, start) => {
  const kept = all.map((q) => q.id).filter((id) => Array.isArray(list) && list.includes(id));
  return kept.length ? kept : start;
};
/** The saved settings for the problems, with anything that doesn't belong left out. */
export const readChoices = (s = {}) => ({
  types: some(s?.types, TYPES, ['power']),
  level: LEVELS.some((l) => l.id === s?.level) ? s.level : 'easy',
  functions: some(s?.functions, FUNCTIONS, ['x']),
});
/** Whether the kinds of function matter: power rule problems have only powers of x. */
export const usesFunctions = ({ types }) => types.some((t) => t !== 'power');

// A chain rule problem that has a number where the slope can be measured at the end.
function chainProblem(level, functions, rng, avoid) {
  for (let tries = 0; tries < 500; tries++) {
    const problem = { type: 'chain', level, functions, name: 'h', f: null, g: null, ...makeChain(level, functions, rng) };
    problem.text = `h(x) = ${exprText(startOf(problem))}`;
    if (problem.text !== avoid && checkSlope({ problem })) return problem;
  }
  throw new Error('Could not make a chain rule problem');
}
/** A problem: { type, level, functions, name, text, f, g }, or for the chain rule { …, t, inner }. It isn't the same as avoid. */
export function makeProblem({ types, level, functions }, rng = Math.random, avoid = '') {
  const type = types[Math.floor(rng() * types.length)];
  if (type === 'chain') return chainProblem(level, functions, rng, avoid);
  const { text, f, g } = makeDerivative(type, level, rng, avoid, functions);
  return { type, level, functions: type === 'power' ? ['x'] : functions, name: g ? 'h' : 'f', text, f, g };
}
