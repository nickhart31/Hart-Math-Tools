// The question library: which meets, categories and questions there are. No DOM.
// To add a PDF: write its file in ../meets/ (see the README) and list it in PAPERS.
import october2021 from '../meets/2021-10-meet-2.js';

export const PAPERS = [october2021];

/** The five categories of each meet, in the order of the paper. */
export const MEETS = [
  {
    number: 2,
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

/** A question with its place filled in: id, meet, category (or 'team'), date and calculator rule. */
function question(paper, category, round, problem) {
  const key = category === 'team' ? problem.number : problem.points;
  return {
    ...problem,
    id: `${paper.id}/${category}/${key}`,
    paper: paper.id,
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

/** The team rounds of a meet: [{ paper, date, questions }]. */
export function teamRounds(meet, papers = PAPERS) {
  return papers.filter((p) => p.meet === meet && p.team).map((p) => ({
    paper: p.id,
    date: p.date,
    calculators: p.team.calculators,
    questions: p.team.problems.map((q, i) => question(p, 'team', p.team, { ...q, number: i + 1 })),
  }));
}

export function allQuestions(papers = PAPERS) {
  return MEETS.flatMap(({ number, categories }) => [
    ...categories.flatMap((c) => POINTS.flatMap((pts) => questionsFor(number, c.id, pts, papers))),
    ...teamRounds(number, papers).flatMap((r) => r.questions),
  ]);
}

/** The first question not solved yet, or the first one. */
export const pickQuestion = (questions, progress) => questions.find((q) => !progress[q.id]) || questions[0];
