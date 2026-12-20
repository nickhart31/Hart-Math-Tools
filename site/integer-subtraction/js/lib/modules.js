// The modules of the Integer Subtraction app, in the order the main menu lists them.
// `page` is the module's page (null until it is built). A module with `levels` keeps a separate
// score and status for each level, under the id `<module id>:<level id>`.
export const MODULES = [
  { id: 'learn', number: 0, title: 'Learn', page: 'learn.html', quiz: true,
    description: 'Subtraction as the distance between two numbers, and its sign. Ends with a vocabulary quiz (100% to pass).' },
  { id: 'place', number: 1, title: 'Place numbers on a number line', page: 'place.html',
    description: 'Put positive and negative numbers in the right spot.' },
  { id: 'compare', number: 2, title: 'Compare', page: 'compare.html',
    description: 'Pick the bigger number and the sign of the difference.' },
  { id: 'distance', number: 3, title: 'Find the distance', page: 'distance.html',
    description: 'How far apart are the two numbers?' },
  { id: 'sign-distance', number: 4, title: 'Combine sign and distance', page: 'sign-distance.html',
    description: 'Put the sign and the distance together into the answer.' },
  { id: 'full-problem', number: 5, title: 'Full problem', page: 'full-problem.html',
    description: 'Every step on the number line, from comparing to the final answer.' },
  { id: 'word-problems', number: 6, title: 'Word problems', page: 'word-problems.html',
    description: 'Temperatures, elevations, money and more.',
    levels: [{ id: 'easy', title: 'Easy' }, { id: 'medium', title: 'Medium' }, { id: 'hard', title: 'Hard' }] },
  { id: 'missing-number', number: 7, title: 'Missing number', page: 'missing-number.html',
    description: 'Find the number that makes the subtraction true, in equations and stories.' },
];

export const moduleById = (id) => MODULES.find((m) => m.id === id);

/** Every id that has its own score: one per module, or one per level for modules with levels. */
export function scoreIds(module) {
  return module.levels ? module.levels.map((level) => `${module.id}:${level.id}`) : [module.id];
}
