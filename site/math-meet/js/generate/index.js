// New problems like the real ones, for Meet 1 so far. No DOM.
//
// meet1.js has the problem makers, and another meet gets a file of its own: { [topic id]: { [points]: [maker, ...] } }. A maker is
//   like   the paper with the real question it is most like, such as '2025-10' (same topic and points). Its recipe in
//          ../recipes/ has the same code (3a is the first 3 point maker) and lists every real question it is based on
//   make   from random numbers (see kit.js) to { given, text, answer, steps, figure }, or null to try again.
//          Everything is worked out from the numbers, and `given` has the numbers that are in the problem, for
//          the tests. `figure` is the diagram itself, as SVG.
// written.js has the pre-made problems, written by hand, for kinds that can't be made from a pattern.
//
// A problem's code is its maker's letter and a seed, such as b4821, or w and a number for a pre-made one. The
// same code always opens the same problem, so only ever add makers at the end of their list.
import { TOPICS, POINTS, PAPERS, topicQuestions, topicById } from '../lib/library.js';
import { randomFrom } from './kit.js';
import meet1 from './meet1.js';
import WRITTEN from './written.js';
import { recipe, realOfType, typeById } from '../recipes/index.js';

const MAKERS = { ...meet1 };

/** The topics that have new problems, and the meets they belong to. */
export const NEW_TOPICS = TOPICS.filter((t) => MAKERS[t.id]);
export const newTopics = (meet) => NEW_TOPICS.filter((t) => PAPERS.some((p) => p.meet === meet && p.rounds[t.id]));
export const makers = (topic, points) => MAKERS[topic]?.[points] ?? [];
export const written = (topic, points) => WRITTEN.filter((w) => w.topic === topic && w.points === points);
export const SEEDS = 10000;

/** A real question by its place in a recipe, such as '2025-10/3'. */
export const realQuestion = (topic, place) => topicQuestions(topic).find((q) => `${q.paper.id}/${q.points}` === place);

/**
 * The real questions like a problem. `based` has the ones its recipe is based on, closest first. `more` has the rest of
 * the same type, the ones with the same points first and then the newest.
 */
export function similarQuestions(topic, points, { type, real }) {
  const far = (place) => Math.abs(Number(place.slice(-1)) - points);
  const rest = realOfType(typeById(topic, type)).filter((place) => !real.includes(place));
  rest.sort((a, b) => far(a) - far(b) || b.localeCompare(a));
  const find = (place) => realQuestion(topic, place);
  return { type: typeById(topic, type), based: real.map(find), more: rest.map(find) };
}

const LETTERS = 'abcdefgh';

function finish(topic, points, code, from, { text, answer, steps, figure, given }) {
  const similar = similarQuestions(topic, points, from);
  const [real] = similar.based;
  return { text, answer, steps, figure, given, id: `new/${topic}/${points}/${code}`, topic, points, code, real, similar, kind: 'new', calculators: real.calculators };
}

/** The problem with this code, or null when there isn't one. */
export function makeProblem(topic, points, code) {
  const [, letter, digits] = /^([a-hw])(\d{1,4})$/.exec(code) ?? [];
  if (letter === 'w') {
    const problem = written(topic, points).find((w) => w.code === `${points}${code}`);
    return problem ? finish(topic, points, code, problem, problem) : null;
  }
  const maker = makers(topic, points)[LETTERS.indexOf(letter)];
  if (!maker) return null;
  const r = randomFrom(Number(digits) * 97 + LETTERS.indexOf(letter));
  for (let tries = 0; tries < 20000; tries += 1) {
    const problem = maker.make(r);
    if (problem) return finish(topic, points, code, recipe(topic, `${points}${letter}`), problem);
  }
  throw new Error(`No numbers fit ${topic} ${points} ${code}`);
}

/** All the kinds of problem there are here: 'a', 'b' and each pre-made one, 'w1'. */
const kinds = (topic, points) => [
  ...makers(topic, points).map((_, i) => LETTERS[i]),
  ...written(topic, points).filter((w) => !w.off).map((w) => w.code.slice(1)),
];

/**
 * The code for another problem. `seen` has the codes of this student's earlier ones here, oldest first. Each
 * kind takes its turn, and a pre-made problem is shown once.
 */
export function nextCode(topic, points, seen = [], random = Math.random) {
  const all = kinds(topic, points);
  const last = (kind) => seen.findLastIndex((code) => code === kind || (kind.length === 1 && code.startsWith(kind)));
  const fresh = all.filter((kind) => kind.length === 1 || !seen.includes(kind));
  const oldest = Math.min(...fresh.map(last));
  const turn = fresh.filter((kind) => last(kind) === oldest);
  const kind = turn[Math.floor(random() * turn.length)];
  if (kind.length > 1) return kind;
  let code;
  do code = `${kind}${Math.floor(random() * SEEDS)}`; while (seen.includes(code));
  return code;
}

/** What is saved for the student: the last pick, and the codes seen for each topic and points, newest last. */
export function cleanNew(saved) {
  const good = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  const places = NEW_TOPICS.flatMap((t) => POINTS.map((p) => `${t.id}/${p}`));
  return {
    last: places.includes(good.last) ? good.last : null,
    seen: Object.fromEntries(places.filter((place) => Array.isArray(good.seen?.[place]))
      .map((place) => [place, good.seen[place].filter((code) => typeof code === 'string').slice(-60)])),
  };
}
export const markSeen = ({ seen }, { topic, points, code }) => {
  const place = `${topic}/${points}`;
  return { last: place, seen: { ...seen, [place]: [...(seen[place] ?? []).filter((c) => c !== code), code].slice(-60) } };
};

/** One example of each maker, and every pre-made problem, for the teacher to review. */
export const examples = () => NEW_TOPICS.flatMap((t) => POINTS.flatMap((p) => makers(t.id, p).map((_, i) => makeProblem(t.id, p, `${LETTERS[i]}1`))));
export const writtenProblems = () => NEW_TOPICS.flatMap((t) => POINTS.flatMap((p) => written(t.id, p).filter((w) => !w.off).map((w) => makeProblem(t.id, p, w.code.slice(1)))));

export const newName = ({ topic, points, code }) => `New problem, ${topicById(topic).name}, ${points} points, ${code}`;
