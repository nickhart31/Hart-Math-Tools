// The rules of Ghost Hop. No DOM here, so these can be unit tested in Node.
//
// Every number in a level is a whole count of 1/den, so fraction levels are exact: with den 4,
// 6 means 1½. There are two kinds of level:
//   team    { treasure, runs: [{ start, hops: [choices] }] }  the player picks one hop size per run;
//           each finished run becomes a ghost, and all of them must land on the treasure on the same hop.
//   buried  { ghosts: [{ start, hop }] }  the hops are given and the player says where they land together.

export const WORLDS = [
  { id: 'first', name: 'First ghosts', about: 'One ghost, hopping forward' },
  { id: 'back', name: 'Hop back', about: 'Backward hops and negative numbers' },
  { id: 'crew', name: 'Ghost crew', about: 'Two or three ghosts and you' },
  { id: 'little', name: 'Little hops', about: 'Fraction hops' },
  { id: 'buried', name: 'Buried treasure', about: 'Work out where two ghosts will meet' },
];

const MINUS = '−';
const PARTS = {
  '1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾', '1/6': '⅙', '5/6': '⅚',
};
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

/** n/den as text: 6 with den 4 is "1½". */
export function fmt(n, den = 1) {
  const size = Math.abs(n);
  const whole = Math.floor(size / den);
  const rest = size % den;
  const g = gcd(rest, den);
  const part = rest ? PARTS[`${rest / g}/${den / g}`] : '';
  return `${n < 0 ? MINUS : ''}${whole || !part ? whole : ''}${part}`;
}
/** A hop with its sign: "+4", "−3". */
export const fmtHop = (n, den = 1) => `${n > 0 ? '+' : ''}${fmt(n, den)}`;
const hops = (k) => `${k} ${k === 1 ? 'hop' : 'hops'}`;

/** How many hops from start land exactly on target, or null when they never do. */
export function hopsToReach(start, hop, target) {
  if (!hop) return null;
  const k = (target - start) / hop;
  return Number.isInteger(k) && k > 0 ? k : null;
}

/** Where a runner is after a hop: 'on' the treasure, 'past' it, going the wrong way ('away'), or still 'going'. */
export function status(start, hop, beat, target) {
  const pos = start + hop * beat;
  if (pos === target) return 'on';
  if (Math.sign(hop) !== Math.sign(target - start)) return 'away';
  return Math.sign(target - pos) === Math.sign(target - start) ? 'going' : 'past';
}

/** Every way to finish a team level when the first runs' hops are already picked. */
export function solutions(level, picks = []) {
  const found = [];
  const go = (i, chosen, beats) => {
    if (i === level.runs.length) { found.push({ hops: chosen, beats }); return; }
    const run = level.runs[i];
    for (const hop of i < picks.length ? [picks[i]] : run.hops) {
      const k = hopsToReach(run.start, hop, level.treasure);
      if (k && (beats === null || beats === k)) go(i + 1, [...chosen, hop], k);
    }
  };
  go(0, [], null);
  return found;
}

/** Where and when two ghosts first land together: { at, beats }, or null. */
export function meeting([a, b]) {
  const k = (b.start - a.start) / (a.hop - b.hop);
  return Number.isInteger(k) && k > 0 ? { at: a.start + a.hop * k, beats: k } : null;
}

/** The part of the number line to draw, with 0 always on it. */
export function lineRange(level) {
  const den = level.den || 1;
  const spots = [0];
  if (level.ghosts) {
    const { beats } = meeting(level.ghosts);
    // One hop beyond the meeting, so the end of the line doesn't give it away.
    level.ghosts.forEach((g) => spots.push(g.start, g.start + g.hop * (beats + 1)));
  } else {
    spots.push(level.treasure, ...level.runs.map((r) => r.start));
  }
  const pad = Math.max(1, Math.round(den / 2));
  const min = Math.min(...spots), max = Math.max(...spots);
  return { min: min < 0 ? min - pad : 0, max: max > 0 ? max + pad : 0 };
}

/** Three stars with no misses, two with one or two, then one. */
export const starsFor = (misses) => (misses === 0 ? 3 : misses <= 2 ? 2 : 1);

/** A hint for a team level; `asked` counts the hints already given on this run. */
export function teamHint(level, picks, asked = 0) {
  const den = level.den || 1;
  const f = (n) => fmt(n, den);
  const run = level.runs[picks.length];
  const far = f(Math.abs(level.treasure - run.start));
  if (picks.length) {
    const beats = hopsToReach(level.runs[0].start, picks[0], level.treasure);
    const who = picks.length > 1 ? 'Your ghosts land' : 'Your ghost lands';
    if (!solutions(level, picks).length) {
      return `${who} on hop ${beats}. None of the hops you have left work with that. Erase a ghost and give it a different hop.`;
    }
    return asked % 2
      ? `Split ${far} into ${beats} equal hops. How big is each one?`
      : `${who} on hop ${beats}. You start on ${f(run.start)}, so you have ${hops(beats)} to go ${far}.`;
  }
  if (asked % 2 === 0) return `It is ${far} from ${f(run.start)} to ${f(level.treasure)}. Which of your hops fit into ${far} evenly?`;
  const next = level.runs[1];
  const counts = next.hops.map((h) => [h, hopsToReach(next.start, h, level.treasure)]).filter(([, k]) => k)
    .map(([h, k]) => `${fmtHop(h, den)} takes ${hops(k)}`);
  return `Look ahead to run 2, from ${f(next.start)}: ${counts.join(', ')}. Can run 1 match that?`;
}

export function buriedHint(level, asked = 0) {
  const den = level.den || 1;
  const f = (n) => fmt(n, den);
  const [a, b] = level.ghosts;
  if (asked % 2 === 0) return `After 1 hop, Ghost 1 is on ${f(a.start + a.hop)} and Ghost 2 is on ${f(b.start + b.hop)}. Where are they after 2 hops?`;
  return `The ghosts start ${f(Math.abs(a.start - b.start))} apart, and every hop brings them ${f(Math.abs(a.hop - b.hop))} closer. How many hops until they are 0 apart?`;
}

// ---- Surprise levels ----

const int = (random, lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
const pick = (random, list) => list[Math.floor(random() * list.length)];

// What each world's levels are made from. Sizes are counts of 1/den.
const RECIPES = {
  first: { runs: 2, dens: [1], hop: [1, 8], treasure: [8, 24], low: 0, high: 24, choices: 3 },
  back: { runs: 2, dens: [1], hop: [1, 6], treasure: [-10, 10], low: -12, high: 12, choices: 4, back: true },
  crew: { runs: 3, dens: [1], hop: [1, 7], treasure: [4, 20], low: 0, high: 24, choices: 3, back: true },
  little: { runs: 2, dens: [2, 3, 4, 6], hop: [1, 7], treasure: [6, 18], low: 0, high: 20, choices: 3 },
};

function tryTeam(recipe, random) {
  const den = pick(random, recipe.dens);
  const treasure = int(random, ...recipe.treasure);
  const beats = int(random, 3, 6);
  const runs = [];
  for (let i = 0; i < recipe.runs; i++) {
    const hop = int(random, ...recipe.hop) * (recipe.back && random() < 0.5 ? -1 : 1);
    const start = treasure - hop * beats;
    if (start < recipe.low || start > recipe.high || runs.some((r) => r.start === start)) return null;
    const choices = new Set([hop]);
    for (let n = 0; choices.size < recipe.choices && n < 60; n++) {
      // Mostly hops that head for the treasure; in the worlds with backward hops, some that don't.
      const size = int(random, ...recipe.hop) * Math.sign(hop);
      choices.add(recipe.back && random() < 0.3 ? -size : size);
    }
    if (choices.size < recipe.choices) return null;
    runs.push({ start, hops: [...choices].sort((a, b) => a - b) });
  }
  const level = { den, treasure, runs };
  if (recipe.back && !runs.some((r) => r.start > treasure)) return null;
  if (den > 1 && !runs.some((r) => r.hops.some((h) => h % den))) return null;
  // One answer, and a first hop that reaches the treasure but can't be matched: that is the puzzle.
  if (solutions(level).length !== 1) return null;
  const reach = runs[0].hops.filter((h) => hopsToReach(runs[0].start, h, treasure));
  return reach.length >= 2 ? level : null;
}

function tryBuried(random) {
  const den = random() < 0.25 ? 2 : 1;
  const ghosts = [0, 1].map(() => ({ start: int(random, -8, 14), hop: int(random, 1, 6) * (random() < 0.35 ? -1 : 1) }));
  if (ghosts[0].start === ghosts[1].start || ghosts[0].hop === ghosts[1].hop) return null;
  const met = meeting(ghosts);
  if (!met || met.beats < 2 || met.beats > 6) return null;
  const level = { den, ghosts };
  const { min, max } = lineRange(level);
  return max - min <= 28 ? level : null;
}

export function makeLevel(world, random = Math.random) {
  for (;;) {
    const level = world === 'buried' ? tryBuried(random) : tryTeam(RECIPES[world], random);
    if (level) return level;
  }
}
