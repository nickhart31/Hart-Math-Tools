// The question library: which meets, categories and questions there are. No DOM.
// To add a PDF: write its file in ../meets/ (see the README) and list it in PAPERS.
import october2021 from '../meets/2021-10-meet-1.js';
import october2022 from '../meets/2022-10-meet-1.js';

export const PAPERS = [october2021, october2022];

/** The categories of each meet that have questions, in the order of the paper. */
export const MEETS = [
  {
    number: 1,
    categories: [
      { id: 'star-operations', name: 'Star Operations', about: 'Arithmetic with made-up operations like x * y' },
      { id: 'inequalities', name: 'Inequalities and Absolute Value', about: 'Solve them, graph them, count solutions' },
      { id: 'matrices', name: 'Matrices, Determinants and Systems', about: 'Determinants, inverses, systems of equations' },
      { id: 'number-theory', name: 'Number Theory', about: 'Factors, multiples and remainders' },
      { id: 'similarity', name: 'Geometric Similarities', about: 'Similar shapes, scale and parallel lines' },
    ],
  },
];

export const POINTS = [3, 4, 5];

export const meetByNumber = (number) => MEETS.find((m) => m.number === number);

/** A question with its place filled in: id, meet, category, date and calculator rule. */
function question(paper, category, round, problem) {
  return {
    ...problem,
    id: `${paper.id}/${category}/${problem.points}`,
    date: paper.date,
    meet: paper.meet,
    category,
    calculators: round.calculators,
  };
}

/** Every question for one category and point value, one from each paper. */
export function questionsFor(meet, category, points, papers = PAPERS) {
  return papers.filter((p) => p.meet === meet && p.rounds[category]).flatMap((p) => {
    const round = p.rounds[category];
    return round.problems.filter((q) => q.points === points).map((q) => question(p, category, round, q));
  });
}

export const categoryQuestions = (meet, category) => POINTS.flatMap((p) => questionsFor(meet, category, p));

export const meetQuestions = (meet) =>
  meet.categories.flatMap((c) => categoryQuestions(meet.number, c.id));

/** The first question not solved yet, or the first one. */
export const pickQuestion = (questions, progress) => questions.find((q) => !progress[q.id]) || questions[0];
