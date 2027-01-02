// Short names for writing a paper: raw`...` keeps TeX backslashes, and the rest make a problem's `answer`
// (see checkAnswer in ../lib/answers.js).
export const { raw } = String;
export const number = (value, extra) => ({ type: 'number', value, ...extra });
export const expression = (value, extra) => ({ type: 'expression', value, ...extra });
export const interval = (value, extra) => ({ type: 'interval', value, ...extra });
export const pair = (...value) => ({ type: 'pair', value });
/** A decimal that never ends: its first 10 or more digits, and how many places to show. */
export const decimal = (value, places = 4, extra = {}) =>
  ({ type: 'number', value, show: Number(value).toFixed(places), ...extra });
/** An expression with sin, cos, tan, sec, csc or cot in it. */
export const trig = (value, form, extra) =>
  ({ type: 'expression', value, trig: true, form, help: 'Type it like 3 sin x. Type a power like cos^2 x.', ...extra });
export const equation = (value, form) => ({ type: 'equation', value, form });
export const points = (list, extra) => ({ type: 'points', values: list, ...extra });
export const complex = (...list) => ({ type: 'complex', values: list });
export const values = (...list) => ({ type: 'values', values: list });
/** All of these are needed, such as 38 and 39. */
export const all = (...list) => ({ type: 'values', values: list, show: list.join(list.length > 2 ? ', ' : ' and ') });
/** A matrix by its rows: matrix('1, 2; 3, 4'). */
export const matrix = (value) => ({ type: 'matrix', value });
/** A solution from titles and bodies in turn: steps('Add', raw`...`, 'Check', raw`...`). */
export const steps = (...list) => list.flatMap((title, i) => (i % 2 ? [] : [{ title, body: list[i + 1] }]));

/** A question of an older meet: q(text, answer, steps(...), { figure, review }). */
export const q = (text, answer, solution, extra) => ({ text, answer, steps: solution, ...extra });
/** Why a question is on the review screen; see ../lib/review.js. */
export const review = (kind, pdf, app, why) => ({ review: { kind, pdf, app, why } });
/**
 * An older Meet 1 paper, from { [topic id]: [3, 4 and 5 point questions] }. Only the geometry round allows
 * calculators. The problems come from two PDFs (to 1999, and 2000 to 2009) and a separate answer key
 * with no solutions, so "the PDF" in a review is either of them.
 */
export const older = (id, date, rounds, extra) => ({
  id,
  meet: 1,
  date,
  older: true,
  ...extra,
  rounds: Object.fromEntries(Object.entries(rounds).map(([topic, list]) => [topic, {
    calculators: topic === 'similarity',
    problems: list.map((question, i) => ({ points: i + 3, ...question })),
  }])),
});
