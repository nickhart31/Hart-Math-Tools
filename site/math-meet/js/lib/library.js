// The question library: the papers, their rounds and the topics. No DOM.
// To add a PDF: write its file in ../meets/ (see the README) and list it in PAPERS.
import OLDER from '../meets/older.js';
import december2021 from '../meets/2021-12-meet-3.js';
import december2022 from '../meets/2022-12-meet-3.js';
import december2023 from '../meets/2023-12-meet-3.js';
import december2024 from '../meets/2024-12-meet-3.js';
import december2025 from '../meets/2025-12-meet-3.js';
import february2022 from '../meets/2022-02-meet-4.js';
import february2023 from '../meets/2023-02-meet-4.js';
import february2024 from '../meets/2024-02-meet-4.js';
import february2025 from '../meets/2025-02-meet-4.js';
import february2026 from '../meets/2026-02-meet-4.js';
import march2022 from '../meets/2022-03-meet-5.js';
import march2023 from '../meets/2023-03-meet-5.js';
import march2024 from '../meets/2024-03-meet-5.js';
import march2025 from '../meets/2025-03-meet-5.js';
import november2021 from '../meets/2021-11-meet-2.js';
import november2022 from '../meets/2022-11-meet-2.js';
import november2023 from '../meets/2023-11-meet-2.js';
import november2024 from '../meets/2024-11-meet-2.js';
import november2025 from '../meets/2025-11-meet-2.js';
import october2021 from '../meets/2021-10-meet-1.js';
import october2022 from '../meets/2022-10-meet-1.js';
import october2023 from '../meets/2023-10-meet-1.js';
import october2024 from '../meets/2024-10-meet-1.js';
import october2025 from '../meets/2025-10-meet-1.js';

/**
 * One paper for each meet, by meet number, then oldest first. The `older` ones (before 2021) come after the
 * others. They have no Team Round, and some have only a few of the five rounds.
 */
export const PAPERS = [
  october2021, october2022, october2023, october2024, october2025,
  ...OLDER,
  november2021, november2022, november2023, november2024, november2025,
  december2021, december2022, december2023, december2024, december2025,
  february2022, february2023, february2024, february2025, february2026,
  march2022, march2023, march2024, march2025,
];

/** Meets are numbered by when they come in the school year; each has its own five topics. */
export const MEETS = [...new Set(PAPERS.map((p) => p.meet))];
export const meetPapers = (meet) => PAPERS.filter((p) => p.meet === meet);

/** The topics: each meet's five in the order of its rounds, then the Team Round, which mixes them. A round uses its topic's id. */
export const TOPICS = [
  { id: 'star-operations', name: 'Star Operations', about: 'Arithmetic with made-up operations like x * y' },
  { id: 'inequalities', name: 'Inequalities and Absolute Value', about: 'Solve them, graph them, count solutions' },
  { id: 'matrices', name: 'Matrices, Determinants and Systems', about: 'Determinants, inverses, systems of equations' },
  { id: 'number-theory', name: 'Number Theory', about: 'Factors, multiples and remainders' },
  { id: 'similarity', name: 'Geometric Similarities', about: 'Similar shapes, scale and parallel lines' },
  { id: 'ratio', name: 'Ratio and Proportion', about: 'Arithmetic with ratios, percents and things that vary together' },
  { id: 'sequences', name: 'Series and Sequences', about: 'Arithmetic and geometric patterns and their sums' },
  { id: 'counting', name: 'Counting and the Binomial Theorem', about: 'How many ways, and expanding powers' },
  { id: 'polynomials', name: 'Polynomials', about: 'Roots, remainders and coefficients' },
  { id: 'areas', name: 'Areas and Volumes', about: 'Flat shapes and solids' },
  { id: 'probability', name: 'Probability', about: 'Coins, cards, dice and choosing at random' },
  { id: 'exponents', name: 'Exponents and Radicals', about: 'Powers, roots and equations with them' },
  { id: 'angles', name: 'Lines, Angles and Polygons', about: 'Parallel lines, angles and diagonals' },
  { id: 'complex', name: 'Complex Numbers', about: 'Arithmetic and equations with i' },
  { id: 'percent', name: 'Arithmetic with Percent', about: 'Percent changes, prices and number puzzles' },
  { id: 'literal', name: 'Arithmetic with Literal Equations', about: 'Solve formulas for one letter' },
  { id: 'logs', name: 'Logs and Log Equations', about: 'What logs mean, their rules, and solving with them' },
  { id: 'coordinate', name: 'Linear Coordinate Geometry', about: 'Slopes, intercepts and points on lines' },
  { id: 'functions', name: 'Functions', about: 'Function notation, inverses and domains' },
  { id: 'trig-mechanics', name: 'Trigonometric Mechanics', about: 'Sine, cosine and tangent in triangles' },
  { id: 'algebraic-fractions', name: 'Algebraic Fractions and Factoring', about: 'Simplify fractions with letters, and solve equations with them' },
  { id: 'trig-identities', name: 'Trigonometric Equations and Identities', about: 'Rewrite and solve with sine, cosine and tangent' },
  { id: 'circles', name: 'Circles and Spheres', about: 'Chords, tangents, arcs and balls' },
  { id: 'conics', name: 'Conics', about: 'Circles, ellipses, hyperbolas and parabolas on a graph' },
  { id: 'statistics', name: 'Arithmetic with Statistics', about: 'Mean, median, mode, range and quartiles' },
  { id: 'team', name: 'Team Round', about: 'Mixed questions for a team to solve together' },
];

export const POINTS = [3, 4, 5];

export const paperById = (id) => PAPERS.find((p) => p.id === id);
export const paperName = (paper) => `Meet ${paper.meet}, ${paper.date}`;
export const topicById = (id) => TOPICS.find((t) => t.id === id);

/** A paper's rounds; the Team Round is last. */
export const roundsOf = (paper) => TOPICS.filter((r) => paper.rounds[r.id]);

/** The topics that a meet's papers have, without the Team Round. */
export const meetTopics = (meet) => TOPICS.filter((t) => t.id !== 'team' && meetPapers(meet).some((p) => p.rounds[t.id]));

/** The rounds that make the meet score: all but the Team Round. */
export const individualRounds = (paper) => roundsOf(paper).filter((r) => r.id !== 'team');

/**
 * The questions of one round, with their place filled in. `key` names a question in its round: its
 * points (3, 4, 5), or its number (1 to 9) in the Team Round. The id is saved with students' progress.
 */
export function roundQuestions(paper, roundId) {
  const round = paper.rounds[roundId];
  return round.problems.map((problem, i) => {
    const key = roundId === 'team' ? i + 1 : problem.points;
    return {
      ...problem,
      key,
      id: `${paper.id}/${roundId}/${key}`,
      team: roundId === 'team',
      paper,
      calculators: round.calculators,
    };
  });
}

/** A question's name on its own, such as "October 2021, Team Round, question 5". */
export const questionName = (question) => {
  const round = topicById(question.id.split('/')[1]).name;
  return `${question.paper.date}, ${round}, ${question.team ? `question ${question.key}` : `${question.points} points`}`;
};

export const paperQuestions = (paper) => roundsOf(paper).flatMap((r) => roundQuestions(paper, r.id));

/** A topic's questions from every paper; with `points`, only the ones worth that much. */
export const topicQuestions = (topicId, points) =>
  PAPERS.filter((p) => p.rounds[topicId])
    .flatMap((p) => roundQuestions(p, topicId))
    .filter((q) => !points || q.points === points);

/** The questions from all of a meet's Team Rounds. */
export const teamQuestions = (meet) => topicQuestions('team').filter((q) => q.paper.meet === meet);

/** A meet's Team questions by category: [{ topic, questions }], in topic order. */
export const teamCategories = (meet) => TOPICS
  .map((topic) => ({ topic, questions: teamQuestions(meet).filter((q) => q.category === topic.id) }))
  .filter(({ questions }) => questions.length);

/** The first question not solved yet, or the first one. */
export const pickQuestion = (questions, progress) => questions.find((q) => !progress[q.id]) || questions[0];
