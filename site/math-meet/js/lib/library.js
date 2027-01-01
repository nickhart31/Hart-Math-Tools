// The question library: the papers, their rounds and the topics. No DOM.
// To add a PDF: write its file in ../meets/ (see the README) and list it in PAPERS.
import october2021 from '../meets/2021-10-meet-1.js';
import october2022 from '../meets/2022-10-meet-1.js';
import october2023 from '../meets/2023-10-meet-1.js';
import october2024 from '../meets/2024-10-meet-1.js';
import october2025 from '../meets/2025-10-meet-1.js';

/** One paper for each PDF, oldest first. */
export const PAPERS = [october2021, october2022, october2023, october2024, october2025];

/** The topics, in the order of a paper's rounds. A round uses its topic's id; the Team Round mixes them. */
export const TOPICS = [
  { id: 'star-operations', name: 'Star Operations', about: 'Arithmetic with made-up operations like x * y' },
  { id: 'inequalities', name: 'Inequalities and Absolute Value', about: 'Solve them, graph them, count solutions' },
  { id: 'matrices', name: 'Matrices, Determinants and Systems', about: 'Determinants, inverses, systems of equations' },
  { id: 'number-theory', name: 'Number Theory', about: 'Factors, multiples and remainders' },
  { id: 'similarity', name: 'Geometric Similarities', about: 'Similar shapes, scale and parallel lines' },
  { id: 'team', name: 'Team Round', about: 'Mixed questions for a team to solve together' },
];

export const POINTS = [3, 4, 5];

export const paperById = (id) => PAPERS.find((p) => p.id === id);
export const paperName = (paper) => `Meet ${paper.meet}, ${paper.date}`;
export const topicById = (id) => TOPICS.find((t) => t.id === id);

/** A paper's rounds; the Team Round is last. */
export const roundsOf = (paper) => TOPICS.filter((r) => paper.rounds[r.id]);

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

export const paperQuestions = (paper) => roundsOf(paper).flatMap((r) => roundQuestions(paper, r.id));

/** A topic's questions from every paper; with `points`, only the ones worth that much. */
export const topicQuestions = (topicId, points) =>
  PAPERS.filter((p) => p.rounds[topicId])
    .flatMap((p) => roundQuestions(p, topicId))
    .filter((q) => !points || q.points === points);

/** The Team questions of every paper by category: [{ topic, questions }], in topic order. */
export const teamCategories = () => TOPICS
  .map((topic) => ({ topic, questions: topicQuestions('team').filter((q) => q.category === topic.id) }))
  .filter(({ questions }) => questions.length);

/** The first question not solved yet, or the first one. */
export const pickQuestion = (questions, progress) => questions.find((q) => !progress[q.id]) || questions[0];
