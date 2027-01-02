// Short names for writing a paper: raw`...` keeps TeX backslashes, and the rest make a problem's `answer`
// (see checkAnswer in ../lib/answers.js).
export const { raw } = String;
export const number = (value, extra) => ({ type: 'number', value, ...extra });
/** A number of degrees, with or without the degree sign. */
export const degrees = (value, extra) => number(value, { units: ['°', 'degrees'], ...extra });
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
/** More than one equation: equations('y = x + 2', 'x = 5'). */
export const equations = (...list) => ({ type: 'equations', values: list });
export const points = (list, extra) => ({ type: 'points', values: list, ...extra });
export const complex = (...list) => ({ type: 'complex', values: list });
export const values = (...list) => ({ type: 'values', values: list });
/** All of these are needed, such as 38 and 39. */
export const all = (...list) => ({ type: 'values', values: list, show: list.join(list.length > 2 ? ', ' : ' and ') });
/** Angles to the nearest minute: angles('21°48′ and 135°', '21.8014094863518', '135'). */
export const angles = (show, ...list) => ({ type: 'angles', values: list, show });
/** A matrix by its rows: matrix('1, 2; 3, 4'). */
export const matrix = (value) => ({ type: 'matrix', value });
/** A solution from titles and bodies in turn: steps('Add', raw`...`, 'Check', raw`...`). */
export const steps = (...list) => list.flatMap((title, i) => (i % 2 ? [] : [{ title, body: list[i + 1] }]));

/** A solution with a diagram in its first step. */
export const drawn = (figure, [first, ...rest]) => [{ ...first, figure }, ...rest];

/** A question of an older meet: q(text, answer, steps(...), { figure, review }). */
export const q = (text, answer, solution, extra) => ({ text, answer, steps: solution, ...extra });
/** Why a question is on the review screen; see ../lib/review.js. */
export const review = (kind, pdf, app, why) => ({ review: { kind, pdf, app, why } });
/** The rounds that allow calculators: the fifth one of each meet, and the Team Round. */
const CALCULATORS = ['similarity', 'areas', 'percent', 'trig-mechanics', 'statistics', 'team'];
const TEAM = [3, 3, 3, 4, 4, 4, 5, 5, 5];

/**
 * An older paper, from { [topic id]: [3, 4 and 5 point questions] }, and `team: [nine p(...)]` if it has one.
 * The problems come from PDFs by years (to 1999, 2000 to 2009, 2010 on) with a separate answer key and no
 * solutions, and some years from a PDF of their own with solutions. "The PDF" in a review is any of them.
 */
export const older = (id, date, rounds, extra) => ({
  id,
  meet: 1,
  date,
  older: true,
  ...extra,
  rounds: Object.fromEntries(Object.entries(rounds).map(([topic, list]) => [topic, {
    calculators: CALCULATORS.includes(topic),
    problems: list.map((question, i) => ({ points: topic === 'team' ? TEAM[i] : i + 3, ...question })),
  }])),
});
export const older2 = (id, date, rounds, extra) => older(id, date, rounds, { meet: 2, ...extra });
export const older3 = (id, date, rounds, extra) => older(id, date, rounds, { meet: 3, ...extra });
export const older4 = (id, date, rounds, extra) => older(id, date, rounds, { meet: 4, ...extra });
export const older5 = (id, date, rounds, extra) => older(id, date, rounds, { meet: 5, ...extra });

/** A State question with the topic it fits: p('matrices', text, answer, steps(...), { figure, review }). */
export const p = (category, text, answer, solution, extra) => ({ category, text, answer, steps: solution, ...extra });

/**
 * A relay seat: s('matrices', text, own, rule, work, pass, steps(...), extra). `own` is the answer to the question
 * and `pass` the number to pass back, each a number as text ('1/4') or [TeX, answer]. `rule` and `work` are TeX:
 * 'B - X' and '60 - 9'. `state` adds the last step, which uses the rule.
 */
export const s = (category, text, own, rule, work, pass, solution, extra) => {
  const [ownTex, ownAnswer] = Array.isArray(own) ? own : [fractionTex(own), number(own)];
  const [passTex, passAnswer] = Array.isArray(pass) ? pass : [fractionTex(pass), number(pass)];
  return { category, text, own: ownAnswer, answer: passAnswer, rule, steps: solution, last: { ownTex, passTex, work }, ...extra };
};
const fractionTex = (text) => text.replace(/^(-?)(\d+)\/(\d+)$/, '$1\\tfrac{$2}{$3}');

/** The points of a Team Round with 8 or 9 questions. Both add up to 50. */
const TEAM_POINTS = { 8: [4, 4, 6, 6, 6, 8, 8, 8], 9: [4, 4, 4, 4, 6, 6, 6, 8, 8] };

/**
 * A State Meet: six individual rounds, the relays in the order blue, green, pink, yellow, and two Team
 * Rounds. An individual round that the PDF left out is null, and `relays` is left out when it has none.
 */
export const state = (year, { individual, relays = [], team }) => ({
  id: `${year}-state`,
  meet: 'State',
  date: `State ${year}`,
  rounds: Object.fromEntries([
    ...individual.flatMap((list, i) => (list ? [[`individual-${i + 1}`, { calculators: false, problems: list.map((q3, k) => ({ points: k + 3, ...q3 })) }]] : [])),
    ...['blue', 'green', 'pink', 'yellow'].slice(0, relays.length).map((color, i) => [`relay-${color}`, { problems: relays[i].map(({ last, ...seat }, k) => ({
      ...seat,
      steps: [...seat.steps, {
        title: k === 4 ? 'Pass it in' : 'Pass it back',
        body: `The answer is $${'ABCDE'[k]} = ${last.ownTex}$.${k ? ` The number received is $X = ${relays[i][k - 1].last.passTex}$.` : ''} $$${seat.rule}${last.work ? ` = ${last.work}` : ''} = ${last.passTex}$$`,
      }],
    })) }]),
    ...team.map((list, i) => [`team-${i + 1}`, { calculators: true, problems: list.map((q3, k) => ({ points: TEAM_POINTS[list.length][k], ...q3 })) }]),
  ]),
});
