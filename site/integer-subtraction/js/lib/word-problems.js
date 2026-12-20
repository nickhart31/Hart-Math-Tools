// Word problems for module 6 (and the story problems in module 7). Each one is a real situation
// where a subtraction answers a question and its sign means something: warmer or colder, above or
// below sea level, money saved or owed, early or late. Problems vary the setting, the sentence
// wording, which number is mentioned first, how values are written (−30 ft or "30 feet below sea
// level"), and whether the answer is positive, negative or zero.
//
// Every problem is a − b. Pure functions with an optional random source, so they can be tested.
import { randomInt } from '../../../js/lib/math.js';
import { show, term } from './format.js';

export const LEVELS = ['easy', 'medium', 'hard'];
// How big the numbers get at each level (before a setting's scale, like 10 feet).
const LEVEL_MAX = { easy: 10, medium: 15, hard: 20 };

// Abbreviations like "a.m." can end a sentence: no double full stops.
const tidy = (text) => text.replace(/\.\./g, '.');
const pick = (list, rng) => list[randomInt(0, list.length - 1, rng)];
const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const SINGULAR = { degrees: 'degree', feet: 'foot', floors: 'floor', strokes: 'stroke', points: 'point', minutes: 'minute' };
/** An amount with its unit: $5, 1 degree, 30 feet. */
const amountText = (n, unit) => (unit === 'dollars' ? `$${n}` : `${n} ${n === 1 ? SINGULAR[unit] : unit}`);
/** A moment: `at` for sentences ("at 6 a.m."), `name` after from/to ("6 a.m."). */
const m = (at, name = at.replace(/^(at|on|in) /, '')) => ({ at, name });
const money = (n) => (n < 0 ? `−$${-n}` : `$${n}`);
// Two or three different items from a list.
function pickDistinct(list, count, rng) {
  const pool = [...list];
  const out = [];
  while (out.length < count) out.push(pool.splice(randomInt(0, pool.length - 1, rng), 1)[0]);
  return out;
}

const CITIES = ['Anchorage', 'Fargo', 'Duluth', 'Denver', 'Bismarck', 'Juneau', 'Buffalo', 'Minneapolis', 'Fairbanks', 'Helena'];
const PEOPLE = ['Maya', 'Leo', 'Priya', 'Diego', 'Sam', 'Ava', 'Kenji', 'Zoe', 'Omar', 'Lily', 'Rosa', 'Kai', 'Nia', 'Eli'];
const TEAMS = ['Hawks', 'Owls', 'Comets', 'Rockets', 'Foxes', 'Sharks', 'Tigers', 'Falcons'];
const MONTHS = ['March', 'April', 'May', 'June', 'July', 'August', 'September', 'October'];

/*
 * A setting describes how to talk about its numbers. `compare` problems subtract two things'
 * values (how much warmer is A than B?); `change` problems subtract a start from an end (how much
 * did it change?). Each has:
 *   things(rng, values): names for the things being compared, given their values
 *   value(n, rng): a value in words
 *   of(X): "the temperature in X", the quantity in a "minus" question
 *   facts: sentence frames that give the values, in different orders and wordings
 *   ask(A, B): the natural question, for hard problems, and askNote, how to sign the answer
 *   say: what a positive, negative and zero answer means
 * `scale` multiplies every number (elevations in tens of feet), `bounds` keeps them realistic,
 * `unit` names the answer's unit and `note` adds a fact to the explanation.
 */
const SETTINGS = [
  {
    id: 'temperature',
    unit: 'degrees',
    compare: {
      things: (rng, n) => pickDistinct(CITIES, n, rng),
      value: (n) => `${show(n)}°F`,
      of: (X) => `the temperature in ${X}`,
      facts: [
        (A, B, a, b, v) => `One January morning, the thermometer read ${v(a)} in ${A} and ${v(b)} in ${B}.`,
        (A, B, a, b, v) => `A weather report listed ${B} at ${v(b)} and ${A} at ${v(a)}.`,
        (A, B, a, b, v) => `At dawn it was ${v(a)} in ${A}. At the same moment, ${B} was at ${v(b)}.`,
      ],
      extra: (C, c, v) => `${C} was at ${v(c)}.`,
      ask: (A, B) => `How much warmer was it in ${A} than in ${B}?`,
      askNote: (A) => `If ${A} was colder, give a negative number.`,
      say: {
        up: (n, A, B) => `${A} was ${plural(n, 'degree')} warmer than ${B}.`,
        down: (n, A, B) => `${A} was ${plural(n, 'degree')} colder than ${B}.`,
        same: (A, B) => `${A} and ${B} had the same temperature.`,
      },
    },
    change: {
      moments: [[m('at 6 a.m.'), m('at noon')], [m('at sunset'), m('at midnight')],
        [m('before the storm', 'just before the storm'), m('after the storm', 'just after the storm')], [m('on Monday'), m('on Tuesday')]],
      subject: () => 'the temperature',
      value: (n) => `${show(n)}°F`,
      facts: [
        (s, e, start, end, v) => `The temperature was ${v(start)} ${s}. ${cap(e)}, it was ${v(end)}.`,
        (s, e, start, end, v) => `${cap(s)} the thermometer showed ${v(start)}, and ${e} it showed ${v(end)}.`,
      ],
      say: {
        up: (n) => `The temperature rose ${plural(n, 'degree')}.`,
        down: (n) => `The temperature fell ${plural(n, 'degree')}.`,
        same: () => 'The temperature stayed the same.',
      },
    },
  },
  {
    id: 'elevation',
    unit: 'feet',
    scale: 10,
    note: 'Sea level is 0. Above sea level is positive and below sea level is negative.',
    compare: {
      // Who is where depends on the sign: a pelican isn't underwater, and a whale isn't flying.
      things: (rng, n, values) => {
        const names = { below: ['scuba diver', 'submarine', 'whale', 'shipwreck', 'octopus', 'boat anchor'],
          above: ['pelican', 'lighthouse lamp', 'kite', 'seagull', 'cliff top', 'helicopter'],
          zero: ['surfer', 'floating buoy', 'kayak'] };
        const used = [];
        return values.slice(0, n).map((v) => {
          const list = names[v < 0 ? 'below' : v > 0 ? 'above' : 'zero'].filter((x) => !used.includes(x));
          const name = pick(list, rng);
          used.push(name);
          return `the ${name}`;
        });
      },
      value: (n, rng) => (rng() < 0.5 ? `${show(n)} feet`
        : n < 0 ? `${-n} feet below sea level` : n > 0 ? `${n} feet above sea level` : 'at sea level'),
      of: (X) => `the elevation of ${X}`,
      facts: [
        (A, B, a, b, v) => `Near a rocky coast, ${A} is at ${v(a)} and ${B} is at ${v(b)}.`,
        (A, B, a, b, v) => `A map of the bay shows ${B} at ${v(b)}. It shows ${A} at ${v(a)}.`,
        (A, B, a, b, v) => `${cap(A)}'s elevation is ${v(a)}, and ${B}'s elevation is ${v(b)}.`,
      ],
      extra: (C, c, v) => `${cap(C)} is at ${v(c)}.`,
      ask: (A, B) => `How much higher is ${A} than ${B}?`,
      askNote: (A) => `If ${A} is lower, give a negative number.`,
      say: {
        up: (n, A, B) => `${cap(A)} is ${n} feet higher than ${B}.`,
        down: (n, A, B) => `${cap(A)} is ${n} feet lower than ${B}.`,
        same: (A, B) => `${cap(A)} and ${B} are at the same height.`,
      },
    },
    change: {
      moments: [[m('at the trailhead'), m('at the bottom of the canyon')], [m('in the morning'), m('by lunch', 'lunch')],
        [m('at the first rest stop'), m('at the second rest stop')]],
      subject: (rng) => pick(['the hiker\'s elevation', 'the cyclist\'s elevation'], rng),
      value: (n) => `${show(n)} feet`,
      facts: [
        (s, e, start, end, v, subject) => `Near Death Valley, some land is below sea level. ${cap(s)}, ${subject} was ${v(start)}. ${cap(e)}, it was ${v(end)}.`,
        (s, e, start, end, v, subject) => `On a desert trail that dips below sea level, ${subject} was ${v(start)} ${s} and ${v(end)} ${e}.`,
      ],
      say: {
        up: (n) => `The elevation went up ${n} feet.`,
        down: (n) => `The elevation went down ${n} feet.`,
        same: () => 'The elevation stayed the same.',
      },
    },
  },
  {
    id: 'money',
    unit: 'dollars',
    note: 'A negative balance means money is owed.',
    compare: {
      things: (rng, n) => pickDistinct(PEOPLE, n, rng),
      value: (n, rng) => (rng() < 0.5 ? `a balance of ${money(n)}`
        : n < 0 ? `a balance of ${money(n)} (they owe $${-n})` : n > 0 ? `$${n} saved` : 'a balance of $0'),
      of: (X) => `${X}'s balance`,
      facts: [
        (A, B, a, b, v) => `In the class store, ${A} has ${v(a)} and ${B} has ${v(b)}.`,
        (A, B, a, b, v) => `${B}'s savings app shows ${v(b)}. ${A}'s shows ${v(a)}.`,
        (A, B, a, b, v) => `After lunch money was paid back, ${A} had ${v(a)} and ${B} had ${v(b)}.`,
      ],
      extra: (C, c, v) => `${C} has ${v(c)}.`,
      ask: (A, B) => `How much more money does ${A} have than ${B}?`,
      askNote: (A) => `If ${A} has less, give a negative number.`,
      say: {
        up: (n, A, B) => `${A} has $${n} more than ${B}.`,
        down: (n, A, B) => `${A} has $${n} less than ${B}.`,
        same: (A, B) => `${A} and ${B} have the same balance.`,
      },
    },
    change: {
      moments: [[m('on Monday'), m('on Friday')], [m('at the start of the month'), m('at the end of the month')], [m('in March'), m('in April')]],
      subject: (rng) => `${pick(PEOPLE, rng)}'s balance`,
      value: (n) => money(n),
      facts: [
        (s, e, start, end, v, subject) => `${cap(subject)} was ${v(start)} ${s}. ${cap(e)}, it was ${v(end)}.`,
        (s, e, start, end, v, subject) => `${cap(s)}, ${subject} read ${v(start)}; ${e} it read ${v(end)}.`,
      ],
      say: {
        up: (n) => `The balance went up $${n}.`,
        down: (n) => `The balance went down $${n}.`,
        same: () => 'The balance stayed the same.',
      },
    },
  },
  {
    id: 'golf',
    unit: 'strokes',
    bounds: 8,
    note: 'In golf, scores are counted from par, and a lower score is better.',
    compare: {
      things: (rng, n) => pickDistinct(PEOPLE, n, rng),
      value: (n) => (n < 0 ? `${-n} under par (${show(n)})` : n > 0 ? `${n} over par (+${n})` : 'even par (0)'),
      of: (X) => `${X}'s score`,
      facts: [
        (A, B, a, b, v) => `After nine holes of mini golf, ${A} is ${v(a)} and ${B} is ${v(b)}.`,
        (A, B, a, b, v) => `The scoreboard shows ${B} at ${v(b)} and ${A} at ${v(a)}.`,
      ],
      extra: (C, c, v) => `${C} is ${v(c)}.`,
      ask: (A, B) => `How many strokes higher is ${A}'s score than ${B}'s?`,
      askNote: (A) => `If ${A}'s score is lower, give a negative number.`,
      say: {
        up: (n, A, B) => `${A}'s score is ${plural(n, 'stroke')} higher than ${B}'s, so ${B} is doing better.`,
        down: (n, A, B) => `${A}'s score is ${plural(n, 'stroke')} lower than ${B}'s, so ${A} is doing better.`,
        same: (A, B) => `${A} and ${B} are tied.`,
      },
    },
  },
  {
    id: 'game',
    unit: 'points',
    note: 'A wrong answer costs points, so a team\'s score can go below 0.',
    compare: {
      things: (rng, n) => pickDistinct(TEAMS, n, rng).map((t) => `the ${t}`),
      value: (n) => `${show(n)} ${Math.abs(n) === 1 ? 'point' : 'points'}`,
      of: (X) => `${X}' score`,
      facts: [
        (A, B, a, b, v) => `In a trivia game where wrong answers cost points, ${A} have ${v(a)} and ${B} have ${v(b)}.`,
        (A, B, a, b, v) => `Halfway through quiz night, ${B} are at ${v(b)}, while ${A} are at ${v(a)}.`,
      ],
      extra: (C, c, v) => `${cap(C)} have ${v(c)}.`,
      ask: (A, B) => `How many more points do ${A} have than ${B}?`,
      askNote: (A) => `If ${A} have fewer points, give a negative number.`,
      say: {
        up: (n, A, B) => `${cap(A)} are ${plural(n, 'point')} ahead of ${B}.`,
        down: (n, A, B) => `${cap(A)} are ${plural(n, 'point')} behind ${B}.`,
        same: (A, B) => `${cap(A)} and ${B} are tied.`,
      },
    },
  },
  {
    id: 'floors',
    unit: 'floors',
    bounds: 12,
    note: 'The lobby is floor 0, and the parking levels below it are negative.',
    compare: {
      things: (rng, n) => pickDistinct(PEOPLE, n, rng),
      value: (n, rng) => (n < 0 ? (rng() < 0.5 ? `floor ${show(n)}` : `parking level ${-n}, which is floor ${show(n)}`)
        : n > 0 ? `floor ${n}` : 'floor 0, the lobby'),
      of: (X) => `${X}'s floor`,
      facts: [
        (A, B, a, b, v) => `In a tall hotel, ${A} is on ${v(a)} and ${B} is on ${v(b)}.`,
        (A, B, a, b, v) => `${B} parked on ${v(b)}. ${A} is waiting on ${v(a)}.`,
      ],
      extra: (C, c, v) => `${C} is on ${v(c)}.`,
      ask: (A, B) => `How many floors above ${B} is ${A}?`,
      askNote: (A) => `If ${A} is below, give a negative number.`,
      say: {
        up: (n, A, B) => `${A} is ${plural(n, 'floor')} above ${B}.`,
        down: (n, A, B) => `${A} is ${plural(n, 'floor')} below ${B}.`,
        same: (A, B) => `${A} and ${B} are on the same floor.`,
      },
    },
    change: {
      moments: [[m('at 9:00'), m('at 9:05')], [m('before the first stop', 'before the first stop'), m('after the last stop', 'after the last stop')]],
      subject: () => 'the elevator',
      quantity: () => 'the elevator\'s floor',
      value: (n) => `on floor ${show(n)}`,
      facts: [
        (s, e, start, end, v) => `In a hotel where the lobby is floor 0, an elevator was ${v(start)} ${s}. It was ${v(end)} ${e}.`,
        (s, e, start, end, v) => `A hotel elevator was ${v(start)} ${s} and ${v(end)} ${e}. Floors below the lobby are negative.`,
      ],
      say: {
        up: (n) => `The elevator went up ${plural(n, 'floor')}.`,
        down: (n) => `The elevator went down ${plural(n, 'floor')}.`,
        same: () => 'The elevator stayed on the same floor.',
      },
    },
  },
  {
    id: 'time',
    unit: 'minutes',
    bounds: 15,
    note: 'Early is negative and late is positive, counted from the start time.',
    compare: {
      things: (rng, n) => pickDistinct(PEOPLE, n, rng),
      value: (n) => (n < 0 ? `${plural(-n, 'minute')} early` : n > 0 ? `${plural(n, 'minute')} late` : 'right on time'),
      of: (X) => `${X}'s arrival time`,
      facts: [
        (A, B, a, b, v) => `The movie started at 7:00. ${A} arrived ${v(a)}, and ${B} arrived ${v(b)}.`,
        (A, B, a, b, v) => `Practice starts at 4:00. ${B} got there ${v(b)}. ${A} got there ${v(a)}.`,
        (A, B, a, b, v) => `The bus to the field trip left at 8:30. ${A} showed up ${v(a)} and ${B} showed up ${v(b)}.`,
      ],
      extra: (C, c, v) => `${C} arrived ${v(c)}.`,
      ask: (A, B) => `How many minutes later than ${B} did ${A} arrive?`,
      askNote: (A) => `If ${A} arrived earlier, give a negative number.`,
      say: {
        up: (n, A, B) => `${A} arrived ${plural(n, 'minute')} later than ${B}.`,
        down: (n, A, B) => `${A} arrived ${plural(n, 'minute')} earlier than ${B}.`,
        same: (A, B) => `${A} and ${B} arrived at the same time.`,
      },
    },
  },
  {
    id: 'business',
    unit: 'dollars',
    scale: 10,
    note: 'A loss is a negative profit.',
    compare: {
      things: (rng, n) => pickDistinct(MONTHS, n, rng),
      value: (n) => (n < 0 ? `a loss of $${-n}` : n > 0 ? `a profit of $${n}` : 'no profit and no loss ($0)'),
      of: (X) => `the profit in ${X}`,
      facts: [
        (A, B, a, b, v) => `A lemonade stand had ${v(a)} in ${A} and ${v(b)} in ${B}.`,
        (A, B, a, b, v) => `The school bake sale made ${v(b)} in ${B}. In ${A}, it made ${v(a)}.`,
      ],
      extra: (C, c, v) => `In ${C}, it had ${v(c)}.`,
      ask: (A, B) => `How much more profit was there in ${A} than in ${B}?`,
      askNote: (A) => `If ${A} did worse, give a negative number.`,
      say: {
        up: (n, A, B) => `The profit in ${A} was $${n} more than in ${B}.`,
        down: (n, A, B) => `The profit in ${A} was $${n} less than in ${B}.`,
        same: (A, B) => `The profit was the same in ${A} and ${B}.`,
      },
    },
  },
];

export const SETTING_IDS = SETTINGS.map((s) => s.id);

const shuffle = (list, rng) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(0, i, rng);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/**
 * Two (or three) values for a level. Easy problems have at most one negative number; hard ones
 * often have two. About 1 in 12 answers is 0.
 */
function values(level, setting, rng, count = 2) {
  const max = Math.min(LEVEL_MAX[level], setting.bounds ?? Infinity);
  const zero = rng() < 1 / 12;
  for (;;) {
    const v = Array.from({ length: count }, () => randomInt(-max, max, rng));
    if (zero) v[1] = v[0];
    const [a, b] = v;
    if (a === b && !zero) continue;
    if (count === 3 && (v[2] === a || v[2] === b)) continue;
    if (level === 'easy' && a < 0 && b < 0) continue;
    if (level !== 'easy' && a >= 0 && b >= 0 && rng() < 0.6) continue; // mostly use negatives
    return v;
  }
}

/** The three meanings, in random order, and which one is right. */
function meanings(say, d, A, B, rng) {
  const n = Math.abs(d) || randomInt(1, 5, rng); // wrong options for a 0 answer still need an amount
  const options = [
    { text: say.up(n, A, B), sign: 'positive' },
    { text: say.down(n, A, B), sign: 'negative' },
    { text: say.same(A, B), sign: 'zero' },
  ];
  const sign = d > 0 ? 'positive' : d < 0 ? 'negative' : 'zero';
  const order = shuffle(options, rng);
  return { options: order.map((o) => o.text), index: order.findIndex((o) => o.sign === sign) };
}

/** The choices for "which subtraction answers the question?" (hard problems). */
function expressionChoices(a, b, rng) {
  const options = [
    { text: `${term(a)} − ${term(b)}`, right: true, pair: [a, b] },
    { text: `${term(b)} − ${term(a)}`, right: false, pair: [b, a] },
    { text: `${term(a)} + ${term(b)}`, right: false, pair: null },
  ];
  const order = shuffle(options, rng);
  // pairs: the subtraction each choice stands for, [first, second], or null for the addition.
  return { options: order.map((o) => o.text), index: order.findIndex((o) => o.right), pairs: order.map((o) => o.pair) };
}

/**
 * A word problem at `level` ('easy', 'medium' or 'hard'). Avoids the setting in `avoid` so two
 * problems in a row are never in the same setting. Returns:
 *   { level, setting, kind, story, question, a, b, answer, unit, scale, tags, showExpression,
 *     meaning: { options, index }, expression: { options, index } (hard only), explain }
 */
export function wordProblem(level, { rng = Math.random, avoid } = {}) {
  if (!LEVELS.includes(level)) throw new RangeError(`Unknown level: ${level}`);
  const setting = pick(SETTINGS.filter((s) => s.id !== avoid), rng);
  const scale = setting.scale ?? 1;
  const useChange = setting.change && rng() < 0.4;
  const hard = level === 'hard';
  const [ra, rb, rc] = values(level, setting, rng, hard ? 3 : 2);
  const [a, b, c] = [ra * scale, rb * scale, rc * scale];
  const d = a - b;
  const base = { level, setting: setting.id, a, b, answer: d, unit: setting.unit, scale, showExpression: level === 'easy' };

  if (useChange) {
    // a is where it ended, b is where it started: the change is end − start.
    const ch = setting.change;
    const [ms, me] = pick(ch.moments, rng);
    const subject = ch.subject(rng);
    const quantity = ch.quantity ? ch.quantity(subject) : subject;
    const v = (n) => ch.value(n, rng);
    const story = tidy(pick(ch.facts, rng)(ms.at, me.at, b, a, v, subject));
    const question = hard
      ? `By how much did ${quantity} change from ${ms.name} to ${me.name}? (Use a negative number for a drop.)`
      : `Find the change in ${quantity} from ${ms.name} to ${me.name}: the end minus the start.`;
    const meaning = meanings({ up: ch.say.up, down: ch.say.down, same: ch.say.same }, d, '', '', rng);
    return {
      ...base, kind: 'change', story, question, meaning, tags: [`end: ${me.name}`, `start: ${ms.name}`],
      ...(hard ? { expression: expressionChoices(a, b, rng) } : {}),
      explain: `The change is the end minus the start: ${term(a)} − ${term(b)} = ${show(d)}. ${meaning.options[meaning.index]}`
        + (setting.note ? ` ${setting.note}` : ''),
    };
  }

  const cmp = setting.compare;
  const names = cmp.things(rng, hard ? 3 : 2, [a, b, c]);
  const [A, B, C] = names;
  const v = (n) => cmp.value(n, rng);
  let story = tidy(pick(cmp.facts, rng)(A, B, a, b, v));
  // Hard problems mention a third value the question doesn't use.
  if (hard) story += ` ${cmp.extra(C, c, v)}`;
  const question = hard
    ? `${cmp.ask(A, B)} ${cmp.askNote(A)}`
    : `Find ${cmp.of(A)} minus ${cmp.of(B)}.`;
  const meaning = meanings(cmp.say, d, A, B, rng);
  return {
    ...base, kind: 'compare', story, question, meaning, tags: [cap(A.replace(/^the /, '')), cap(B.replace(/^the /, ''))],
    ...(hard ? { expression: expressionChoices(a, b, rng) } : {}),
    explain: `${cap(cmp.of(A))} is ${show(a)} and ${cmp.of(B)} is ${show(b)}, so ${term(a)} − ${term(b)} = ${show(d)}. `
      + `${meaning.options[meaning.index]}${setting.note ? ` ${setting.note}` : ''}`,
  };
}

/**
 * A story with one number missing, for module 7: a change problem where the start, the end or the
 * change is unknown. end − start = change. Values stay within `max`. Returns
 * { story, question, equation: [left, right, result] with '☐' for the unknown, answer, explain }.
 */
export function missingNumberStory(max, { rng = Math.random, avoid } = {}) {
  const settings = SETTINGS.filter((s) => s.change && s.id !== avoid);
  const setting = pick(settings, rng);
  const ch = setting.change;
  const scale = setting.scale ?? 1;
  const limit = Math.max(3, Math.floor(Math.min(max, setting.bounds ?? max)));
  let start, end;
  do {
    start = randomInt(-limit, limit, rng);
    end = randomInt(-limit, limit, rng);
  } while (start === end || Math.abs(end - start) > limit || (start >= 0 && end >= 0));
  [start, end] = [start * scale, end * scale];
  const change = end - start;
  const [ms, me] = pick(ch.moments, rng);
  const [s, e] = [ms.at, me.at];
  const subject = ch.subject(rng);
  const quantity = ch.quantity ? ch.quantity(subject) : subject;
  const v = (n) => ch.value(n, rng);
  const amount = amountText(Math.abs(change), setting.unit);
  const direction = change > 0 ? 'higher' : 'lower';
  const missing = pick(['start', 'end', 'change'], rng);
  let story, question, equation, answer, explain;
  if (missing === 'start') {
    story = `${cap(e)}, ${subject} was ${v(end)}. That is ${amount} ${direction} than it was ${s}.`;
    question = `What was ${quantity} ${s}?`;
    equation = [term(end), '☐', show(change)];
    answer = start;
    explain = `End − start = change, so ${term(end)} − ☐ = ${show(change)}. The start is ${term(end)} − ${term(change)} = ${show(start)}.`;
  } else if (missing === 'end') {
    story = `${cap(subject)} was ${v(start)} ${s}. ${cap(e)}, it was ${amount} ${direction}.`;
    question = `What was ${quantity} ${e}?`;
    equation = ['☐', term(start), show(change)];
    answer = end;
    explain = `End − start = change, so ☐ − ${term(start)} = ${show(change)}. The end is ${term(change)} + ${term(start)} = ${show(end)}.`;
  } else {
    story = pick(ch.facts, rng)(s, e, start, end, v, subject);
    question = `What was the change in ${quantity} from ${ms.name} to ${me.name}? (Use a negative number for a drop.)`;
    equation = [term(end), term(start), '☐'];
    answer = change;
    explain = `End − start = change: ${term(end)} − ${term(start)} = ${show(change)}.`;
  }
  return { setting: setting.id, story: tidy(story), question, equation, answer, unit: setting.unit, explain };
}
