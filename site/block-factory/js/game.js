// Block Factory: the targets, the piles, the bin and the scoring. No DOM, unit tested.

export const BIN = 10; // spaces in the leftover bin
export const PILES = 12; // piles in one shift
export const JAMS = 3; // jams that shut the factory down (only while the belt moves)
export const SLOWEST = 32; // seconds a pile rides the belt at first
export const FASTEST = 11;

export const SQUARE_MAXES = Array.from({ length: 26 }, (_, i) => i + 5); // N: 5 to 30
export const CUBE_MAXES = Array.from({ length: 10 }, (_, i) => i + 3); // P: 3 to 12
export const BELTS = ['moving', 'stopped', 'practice'];
export const DEFAULTS = Object.freeze({ squares: 12, cubes: 5, belt: 'moving' });

/** Saved settings with anything unknown replaced. 0 turns squares or cubes off, but never both. */
export function cleanSettings(saved) {
  const s = saved && typeof saved === 'object' ? saved : {};
  const squares = s.squares === 0 || SQUARE_MAXES.includes(s.squares) ? s.squares : DEFAULTS.squares;
  const cubes = s.cubes === 0 || CUBE_MAXES.includes(s.cubes) ? s.cubes : DEFAULTS.cubes;
  const belt = BELTS.includes(s.belt) ? s.belt : DEFAULTS.belt;
  return squares || cubes ? { squares, cubes, belt } : { ...DEFAULTS, belt };
}

/** Everything that can be built: [{ value, square, cube }], smallest first, with the roots or 0. */
export function targetsFor({ squares, cubes }) {
  const byValue = new Map();
  const at = (value) => {
    if (!byValue.has(value)) byValue.set(value, { value, square: 0, cube: 0 });
    return byValue.get(value);
  };
  for (let n = 2; n <= squares; n += 1) at(n ** 2).square = n;
  for (let n = 2; n <= cubes; n += 1) at(n ** 3).cube = n;
  return [...byValue.values()].sort((a, b) => a.value - b.value);
}

export const valueOf = (shape, side) => side ** (shape === 'cube' ? 3 : 2);
export const maxSide = (settings, shape) => (shape === 'cube' ? settings.cubes : settings.squares);
export const keyOf = (shape, side) => `${shape === 'cube' ? 'c' : 's'}${side}`;
const keysOf = (t) => [...(t.square ? [`s${t.square}`] : []), ...(t.cube ? [`c${t.cube}`] : [])];
const num = (n) => n.toLocaleString('en-US');
const blocks = (n) => `${num(n)} block${n === 1 ? '' : 's'}`;
export const power = (shape, side) => `${side}${shape === 'cube' ? '³' : '²'}`;
/** A target as powers: '5²', '3³' or '8² and 4³'. */
export const powerText = (t) => [...(t.square ? [`${t.square}²`] : []), ...(t.cube ? [`${t.cube}³`] : [])].join(' and ');

// ---------- Piles ----------

/** How likely a target is to come up. `skill` maps chart keys to a score that goes up with builds and down with misses. */
export function weightOf(target, skill) {
  const score = Math.min(...keysOf(target).map((k) => skill[k] ?? 0));
  return score > 0 ? 1 / (1 + score) : 1 - score;
}

function pickWeighted(list, weight, rng) {
  let at = rng() * list.reduce((sum, item) => sum + weight(item), 0);
  return list.find((item) => { at -= weight(item); return at < 0; }) ?? list.at(-1);
}

export function newGame(settings, skill = {}, rng = Math.random) {
  const game = {
    settings, targets: targetsFor(settings), skill: { ...skill }, bin: 0, score: 0, jams: 0, dealt: 0, seconds: SLOWEST,
    due: [], recent: [], pile: null, golden: null, built: [], missed: [], repaired: 0, over: false,
  };
  deal(game, rng);
  return game;
}

/** Bring in the next pile. It can always be built with the bin as it is now. Returns false when the shift is done. */
export function deal(game, rng = Math.random) {
  game.golden = null;
  if (game.over || game.dealt >= PILES) {
    game.over = true;
    game.pile = null;
    return false;
  }
  const dueAt = game.due.findIndex((d) => d.at <= game.dealt);
  let target;
  if (dueAt >= 0) target = game.due.splice(dueAt, 1)[0].target;
  else {
    const fresh = game.targets.filter((t) => !game.recent.includes(t.value));
    target = pickWeighted(fresh.length ? fresh : game.targets, (t) => weightOf(t, game.skill), rng);
  }
  const over = Math.min(BIN - game.bin, 5);
  const under = Math.min(game.bin, 6, target.value - 2);
  const kinds = ['exact', 'exact', ...(over > 0 ? ['over', 'over'] : []), ...(under > 0 ? ['under', 'under'] : [])];
  const kind = game.dealt === 0 ? 'exact' : kinds[Math.floor(rng() * kinds.length)];
  const by = (n) => 1 + Math.floor(rng() * n);
  const size = target.value + (kind === 'over' ? by(over) : kind === 'under' ? -by(under) : 0);
  game.dealt += 1;
  game.recent = [target.value, ...game.recent].slice(0, Math.min(4, game.targets.length - 1));
  game.pile = { size, target, tries: 0, hints: 0 };
  return true;
}

// ---------- Building ----------

/** What a frame would do with the pile: exact, left (extras fit in the bin), repair (the bin fills the gap), spill or short. */
export function judge(game, shape, side) {
  const value = valueOf(shape, side);
  const extra = game.pile.size - value;
  const room = BIN - game.bin;
  const base = { shape, side, value, extra };
  if (extra === 0) return { ...base, ok: true, kind: 'exact' };
  if (extra > 0) return { ...base, ok: extra <= room, kind: extra <= room ? 'left' : 'spill' };
  return { ...base, ok: -extra <= game.bin, kind: -extra <= game.bin ? 'repair' : 'short' };
}

/** The best way to build the pile: a perfect fit, or else the closest shape that works. */
export function bestBuild(game) {
  const options = game.targets.flatMap((t) => [
    ...(t.square ? [judge(game, 'square', t.square)] : []), ...(t.cube ? [judge(game, 'cube', t.cube)] : []),
  ]).filter((o) => o.ok);
  return options.sort((a, b) => Math.abs(a.extra) - Math.abs(b.extra) || b.value - a.value)[0];
}

export function pointsFor(result, pile) {
  const base = 10 + result.side * (result.shape === 'cube' ? 15 : 5) + (result.kind === 'repair' ? -result.extra * 5 : 0);
  return pile.tries || pile.hints ? Math.round(base / 2) : base;
}

function learn(game, key, up) {
  game.skill[key] = Math.max(-3, Math.min(6, (game.skill[key] ?? 0) + (up ? 1 : -1)));
}

/** Count a miss. The first one on a pile is a jam; the target comes back in two piles. */
function miss(game, best) {
  const { pile } = game;
  pile.tries += 1;
  if (pile.tries > 1) return;
  game.jams += 1;
  game.seconds = Math.min(SLOWEST, game.seconds * 1.2);
  learn(game, keyOf(best.shape, best.side), false);
  game.missed.push(best);
  const target = game.targets.find((t) => t.value === best.value);
  game.due.push({ target, at: game.dealt + 1 });
}

const shut = (game) => game.settings.belt === 'moving' && game.jams >= JAMS;

/** Say how the best build works, such as "7² = 49 works: 47 and 2 from the bin." */
export function explainBest(game, best = bestBuild(game)) {
  const fact = `${power(best.shape, best.side)} = ${num(best.value)}`;
  if (best.kind === 'exact') return `${fact} is a perfect fit.`;
  if (best.kind === 'left') return `${fact} works, with ${num(best.extra)} left over.`;
  return `${fact} works: ${num(game.pile.size)} and ${num(-best.extra)} from the bin.`;
}

/**
 * Build the frame. Returns { ...result, text, points, done, best, golden }. `done` means the pile is
 * finished with, built or not; otherwise the student has one more try.
 */
export function build(game, shape, side) {
  const { pile } = game;
  const result = judge(game, shape, side);
  const best = bestBuild(game);
  const fact = `${power(shape, side)} = ${num(result.value)}`;
  if (!result.ok) {
    const why = result.kind === 'spill'
      ? `${fact}. That leaves ${num(result.extra)} over, and the bin only has room for ${BIN - game.bin}.`
      : `${fact}. The pile has ${num(pile.size)}${game.bin ? ` and the bin has ${game.bin}` : ''}, so you're ${num(result.value - pile.size - game.bin)} short.`;
    miss(game, best);
    const done = pile.tries > 1 || shut(game);
    game.over = shut(game);
    return { ...result, points: 0, done, best, golden: false, text: `${why} ${done ? explainBest(game, best) : 'Try another frame.'}` };
  }
  const points = pointsFor(result, pile);
  const clean = !pile.tries && !pile.hints;
  let text = `${fact}. `;
  if (result.kind === 'exact') text += 'A perfect fit!';
  else if (result.kind === 'left') text += `${blocks(result.extra)} left over, so ${result.extra === 1 ? 'it goes' : 'they go'} in the bin.`;
  else text += `You fixed it with ${blocks(-result.extra)} from the bin!`;
  if (best.kind === 'exact' && result.kind !== 'exact') text += ` ${num(pile.size)} was also a perfect fit: ${power(best.shape, best.side)}.`;
  game.bin += result.extra;
  if (result.kind === 'repair') game.repaired -= result.extra;
  game.score += points;
  game.built.push(keyOf(shape, side));
  learn(game, keyOf(shape, side), true);
  if (clean) game.seconds = Math.max(FASTEST, game.seconds * 0.93);
  const target = game.targets.find((t) => t.value === result.value);
  const golden = !!(target.square && target.cube);
  if (golden) game.golden = { value: target.value, shape: shape === 'cube' ? 'square' : 'cube', side: shape === 'cube' ? target.square : target.cube };
  return { ...result, points, done: true, best, golden, text };
}

/** The bonus on a golden pile: build the same number as the other shape. One try, and a miss costs nothing. */
export function buildGolden(game, side) {
  const { value, shape, side: right } = game.golden;
  const ok = side === right;
  const points = ok ? 100 : 0;
  const fact = `${num(value)} is both ${power('square', shape === 'square' ? right : Math.round(Math.sqrt(value)))} and ${power('cube', shape === 'cube' ? right : Math.round(Math.cbrt(value)))}`;
  if (ok) {
    game.score += points;
    game.built.push(keyOf(shape, side));
    learn(game, keyOf(shape, side), true);
  }
  game.golden = null;
  const made = valueOf(shape, side);
  return {
    ok, shape, side, value: made, extra: value - made, kind: ok ? 'exact' : made > value ? 'short' : 'spill', points,
    text: ok ? `${fact}!` : `${power(shape, side)} = ${num(made)}. ${fact}.`,
  };
}

/** The pile reached the end of the belt. It is gone, and it is a jam unless it already was one. */
export function late(game) {
  const best = bestBuild(game);
  const text = `Too late! ${explainBest(game, best)}`;
  miss(game, best);
  game.over = shut(game);
  return { best, text };
}

/** First hint: what to look for. Second: the shapes on both sides of the best one. */
export function hint(game) {
  const best = bestBuild(game);
  const { pile } = game;
  // With only squares or only cubes on, the first hint would say nothing new.
  const both = game.settings.squares && game.settings.cubes;
  pile.hints = both ? Math.min(2, pile.hints + 1) : 2;
  if (pile.hints === 1) {
    const how = { exact: 'is a perfect fit', left: 'leaves a few blocks for the bin', repair: 'needs a few blocks from the bin' }[best.kind];
    return `Try a ${best.shape}. One of them ${how}.`;
  }
  const { shape, side } = best;
  const known = [side - 1, side + 1].filter((n) => n >= 2 && n <= maxSide(game.settings, shape));
  if (!known.length) known.push(1);
  return `${known.map((n) => `${power(shape, n)} = ${num(valueOf(shape, n))}`).join(' and ')}. Which ${shape} is right for ${num(pile.size)}?`;
}

/** Three stars with no jams, two with one, one with two. A factory that shut down gets none. */
export const starsFor = (game) => Math.max(0, 3 - game.jams);
