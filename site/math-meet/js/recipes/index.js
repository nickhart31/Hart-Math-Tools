// The recipes for new problems, one file for each category. No DOM.
//
// A file has
//   types    the kinds of question real meets ask: { id, name, about, real }. `real` lists every real question of that
//            kind, by points: { 3: ['2024-10', ...] } is the 3 point question on the October 2024 paper.
//   recipes  the kinds of new problem the app can make:
//     code      the points and a letter, such as 3a. Never change it or use it again.
//     type      one of the types above
//     name      what it is, in a few words
//     real      the real questions it is based on, closest first: '2024-10/3' is the 3 point question on the October 2024
//               paper. They are listed on every problem it makes.
//     pattern   the problem in words, with its letters
//     numbers   what each letter can be, in plain words (numbers.js says which words work)
//     keep      what the maker checks. Numbers that don't pass are thrown out and it tries again.
//     trap      the mistake the problem is good at catching
//     harder    an idea for a harder version
//     off       true: students don't get it (old links still work)      often   2 is twice as often, 0.5 is half
//     notes     anything else to remember about it
//   The steps and the answer come from the maker with the same code in ../generate/.
// The Recipes page (#/recipes) shows all of this to the teacher, and ../../../../notes/math-meet/ has the longer notes.
import starOperations from './star-operations.js';
import inequalities from './inequalities.js';
import matrices from './matrices.js';
import numberTheory from './number-theory.js';
import similarity from './similarity.js';
import ratio from './ratio.js';
import sequences from './sequences.js';
import counting from './counting.js';
import polynomials from './polynomials.js';
import areas from './areas.js';
import probability from './probability.js';
import exponents from './exponents.js';
import angles from './angles.js';
import complex from './complex.js';
import percent from './percent.js';
import literal from './literal.js';
import logs from './logs.js';
import coordinate from './coordinate.js';
import functions from './functions.js';
import trigMechanics from './trig-mechanics.js';
import algebraicFractions from './algebraic-fractions.js';
import trigIdentities from './trig-identities.js';
import circles from './circles.js';
import conics from './conics.js';
import statistics from './statistics.js';

export const RECIPES = {
  'star-operations': starOperations, inequalities, matrices, 'number-theory': numberTheory, similarity,
  ratio, sequences, counting, polynomials, areas,
  probability, exponents, angles, complex, percent,
  literal, logs, coordinate, functions, 'trig-mechanics': trigMechanics,
  'algebraic-fractions': algebraicFractions, 'trig-identities': trigIdentities, circles, conics, statistics,
};

export const typeById = (topic, id) => RECIPES[topic].types.find((t) => t.id === id);
export const recipe = (topic, code) => RECIPES[topic]?.recipes.find((r) => r.code === code);

/** Every real question of a type, as '2024-10/3'. */
export const realOfType = (type) => Object.entries(type.real).flatMap(([points, papers]) => papers.map((paper) => `${paper}/${points}`));
