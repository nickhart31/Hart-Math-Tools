// New problems like the real ones, for Meets 1 to 5. No DOM.
//
// A recipe (../recipes/) says what a kind of problem is, which numbers it can have and which real questions it is based
// on. Its maker is here, under the same code: 3a is the first 3 point one. meet1.js has the makers for Meet 1, meet2.js for
// Meet 2, and so on: { [topic id]: { [code]: maker } }.
//   maker(numbers, r)   from the recipe's numbers to { given, text, answer, steps, figure }, or null to try again with
//                       other numbers. `r` has more random choices, for names (see kit.js). Everything is worked out from
//                       the numbers. `given` has the numbers that are in the problem, for the tests. `figure` is SVG.
// written.js (Meet 1), written2.js (Meet 2) and so on have the pre-made problems, written by hand, for kinds that can't be made from a pattern.
//
// A problem's code in its address is its recipe's letter and a seed, such as b4821, or w and a number for a pre-made one.
// The same code always opens the same problem, as long as its recipe stays the same.
import { TOPICS, POINTS, PAPERS, topicQuestions, topicById } from '../lib/library.js';
import { randomFrom } from './kit.js';
import meet1 from './meet1.js';
import meet2 from './meet2.js';
import meet3 from './meet3.js';
import meet4 from './meet4.js';
import meet5 from './meet5.js';
import written1 from './written.js';
import written2 from './written2.js';
import written3 from './written3.js';
import written4 from './written4.js';
import written5 from './written5.js';
import { RECIPES, recipe, realOfType, typeById } from '../recipes/index.js';
import { drawAll } from '../recipes/numbers.js';

const MAKERS = { ...meet1, ...meet2, ...meet3, ...meet4, ...meet5 };
const WRITTEN = [...written1, ...written2, ...written3, ...written4, ...written5];

/** The topics that have new problems, and the meets they belong to. */
export const NEW_TOPICS = TOPICS.filter((t) => MAKERS[t.id]);
export const newTopics = (meet) => NEW_TOPICS.filter((t) => PAPERS.some((p) => p.meet === meet && p.rounds[t.id]));
/** The recipes for a topic and points, in order. */
export const makers = (topic, points) => (Object.hasOwn(RECIPES, topic) ? RECIPES[topic].recipes.filter((m) => m.code[0] === String(points)) : []);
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
  const from = Object.hasOwn(RECIPES, topic) && recipe(topic, `${points}${letter}`);
  return from ? cook(topic, from, Number(digits)) : null;
}

/** The problem a recipe makes from a seed. Throws an Error when its numbers never fit. */
export function cook(topic, from, seed, most = 20000) {
  const [points, letter] = [Number(from.code[0]), from.code[1]];
  const r = randomFrom(seed * 97 + letter.charCodeAt(0) - 97);
  for (let tries = 0; tries < most; tries += 1) {
    const problem = MAKERS[topic][from.code](drawAll(from.numbers, r), r);
    if (problem) return finish(topic, points, `${letter}${seed}`, from, problem);
  }
  throw new Error(`No numbers fit ${topic} ${from.code}`);
}

/** All the kinds of problem students can get here: [['a', how often], ...], and each pre-made one, ['w1', 1]. */
const kinds = (topic, points) => [
  ...makers(topic, points).filter((m) => !m.off).map((m) => [m.code[1], m.often ?? 1]),
  ...written(topic, points).filter((w) => !w.off).map((w) => [w.code.slice(1), 1]),
];

/**
 * The code for another problem. `seen` has the codes of this student's earlier ones here, oldest first. Each kind takes
 * its turn, and a recipe with `often: 2` comes around twice as soon. A pre-made problem is shown once.
 */
export function nextCode(topic, points, seen = [], random = Math.random) {
  const waited = ([kind, often]) => {
    const last = seen.findLastIndex((code) => code === kind || (kind.length === 1 && code.startsWith(kind)));
    return last < 0 ? Infinity : (seen.length - last) * often;
  };
  const fresh = kinds(topic, points).filter(([kind]) => kind.length === 1 || !seen.includes(kind));
  const longest = Math.max(...fresh.map(waited));
  const turn = fresh.filter((kind) => waited(kind) === longest);
  const [kind] = turn[Math.floor(random() * turn.length)];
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

/** One example from each recipe, and every pre-made problem, for the teacher to review. */
export const examples = () => NEW_TOPICS.flatMap((t) => POINTS.flatMap((p) => makers(t.id, p).filter((m) => !m.off).map((m) => cook(t.id, m, 1))));
export const writtenProblems = () => NEW_TOPICS.flatMap((t) => POINTS.flatMap((p) => written(t.id, p).filter((w) => !w.off).map((w) => makeProblem(t.id, p, w.code.slice(1)))));

export const newName = ({ topic, points, code }) => `New problem, ${topicById(topic).name}, ${points} points, ${code}`;
