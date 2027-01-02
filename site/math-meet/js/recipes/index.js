// The recipes for new problems, one file for each category. No DOM.
//
// A file has
//   types    the kinds of question real meets ask: { id, name, about, real }. `real` lists every real question of that
//            kind, by points: { 3: ['2024-10', ...] } is the 3 point question on the October 2024 paper.
//   recipes  the kinds of new problem the app can make: { code, type, name, real }. The code is the points and a letter,
//            such as 3a. `real` lists the real questions it is based on, closest first: '2024-10/3' is the 3 point
//            question on the October 2024 paper.
import starOperations from './star-operations.js';
import inequalities from './inequalities.js';
import matrices from './matrices.js';
import numberTheory from './number-theory.js';
import similarity from './similarity.js';

export const RECIPES = {
  'star-operations': starOperations, inequalities, matrices, 'number-theory': numberTheory, similarity,
};

export const typeById = (topic, id) => RECIPES[topic].types.find((t) => t.id === id);
export const recipe = (topic, code) => RECIPES[topic]?.recipes.find((r) => r.code === code);

/** Every real question of a type, as '2024-10/3'. */
export const realOfType = (type) => Object.entries(type.real).flatMap(([points, papers]) => papers.map((paper) => `${paper}/${points}`));
