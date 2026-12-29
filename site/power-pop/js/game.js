// Power Pop: the targets, the board, the orders and the scoring. No DOM, unit tested.

export const SIZE = 6; // the board is SIZE × SIZE
export const POPS = 15; // pops in one game
export const HINT_LENGTH = 4; // the move that is always there uses at most this many tiles

export const SQUARE_MAXES = Array.from({ length: 26 }, (_, i) => i + 5); // N: 5 to 30
export const CUBE_MAXES = Array.from({ length: 10 }, (_, i) => i + 3); // P: 3 to 12
export const DEFAULTS = Object.freeze({ squares: 12, cubes: 5 });

/** Saved settings with anything unknown replaced. 0 turns squares or cubes off, but never both. */
export function cleanSettings(saved) {
  const s = saved && typeof saved === 'object' ? saved : {};
  const squares = s.squares === 0 || SQUARE_MAXES.includes(s.squares) ? s.squares : DEFAULTS.squares;
  const cubes = s.cubes === 0 || CUBE_MAXES.includes(s.cubes) ? s.cubes : DEFAULTS.cubes;
  return squares || cubes ? { squares, cubes } : { ...DEFAULTS };
}

/**
 * The totals that pop: [{ value, square, cube }], smallest first. `square` and `cube` are the
 * roots, or 0. Roots start at 2, since a chain has at least two tiles and can't add up to 1.
 */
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

/** The chart entries a target fills in: 64 can be both 's8' and 'c4'. */
export const chartKeys = (t) => [...(t.square ? [`s${t.square}`] : []), ...(t.cube ? [`c${t.cube}`] : [])];

/** A target as powers: '5²', '3³' or '8² and 4³'. */
export const powerText = (t) => [...(t.square ? [`${t.square}²`] : []), ...(t.cube ? [`${t.cube}³`] : [])].join(' and ');

// ---------- Chains ----------

export const NEIGHBORS = Array.from({ length: SIZE * SIZE }, (_, i) => {
  const [r, c] = [Math.floor(i / SIZE), i % SIZE];
  const out = [];
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      const [y, x] = [r + dr, c + dc];
      if ((dr || dc) && y >= 0 && y < SIZE && x >= 0 && x < SIZE) out.push(y * SIZE + x);
    }
  }
  return out;
});

export const isChain = (path) => path.length >= 2 && new Set(path).size === path.length
  && path.every((cell, i) => i === 0 || NEIGHBORS[path[i - 1]]?.includes(cell));

export const totalOf = (board, path) => path.reduce((sum, i) => sum + board[i].n, 0);

/** The shortest chain (up to HINT_LENGTH tiles) for every total that `accepts`: Map total → path. */
export function findMoves(board, accepts) {
  const found = new Map();
  const walk = (path, sum) => {
    if (path.length >= 2 && accepts(sum) && !(found.get(sum)?.length <= path.length)) found.set(sum, [...path]);
    if (path.length === HINT_LENGTH) return;
    for (const next of NEIGHBORS[path.at(-1)]) {
      if (!path.includes(next)) {
        path.push(next);
        walk(path, sum + board[next].n);
        path.pop();
      }
    }
  };
  board.forEach((tile, i) => walk([i], tile.n));
  return found;
}

// ---------- Tiles ----------

const pick = (list, rng) => list[Math.floor(rng() * list.length)];

/** A tile is about a half, a third or a quarter of some target, so tiles grow with N and P. */
export function rollTile(targets, rng = Math.random) {
  const share = pick(targets, rng).value / (2 + Math.floor(rng() * 3));
  return Math.max(1, Math.round(share * (0.5 + rng())));
}

let nextId = 1;
const newTile = (n) => ({ id: nextId++, n });

/** Split `total` into `count` whole parts, each at least 1. */
function split(total, count, rng) {
  const parts = Array(count).fill(1);
  const weights = parts.map(() => 0.5 + rng());
  const all = weights.reduce((a, b) => a + b, 0);
  const rest = total - count;
  weights.forEach((w, i) => { parts[i] += Math.floor((rest * w) / all); });
  parts[0] += total - parts.reduce((a, b) => a + b, 0);
  return parts;
}

/**
 * Change new tiles (the cells in `fresh`) so that some chain adds up to one of `values`.
 * Usually one new tile completes a chain with tiles already there. Returns whether it worked.
 */
export function plant(board, fresh, values, rng = Math.random) {
  const cap = Math.max(...values);
  for (let tries = 0; tries < 600; tries += 1) {
    const value = pick(values, rng);
    const path = [pick(fresh, rng)];
    const length = 2 + Math.floor(rng() * (HINT_LENGTH - 1));
    while (path.length < length) {
      const open = NEIGHBORS[path.at(-1)].filter((i) => !path.includes(i));
      path.push(pick(open, rng));
    }
    const needed = value - totalOf(board, path.slice(1));
    if (needed >= 1 && needed <= cap * 0.8) {
      board[path[0]] = newTile(needed);
      return true;
    }
    if (value >= length && path.every((i) => fresh.includes(i))) {
      split(value, length, rng).forEach((n, i) => { board[path[i]] = newTile(n); });
      return true;
    }
  }
  return false;
}

const ALL_CELLS = Array.from({ length: SIZE * SIZE }, (_, i) => i);

function freshBoard(targets, rng) {
  const board = ALL_CELLS.map(() => newTile(rollTile(targets, rng)));
  for (let i = 0; i < 5; i += 1) plant(board, ALL_CELLS, [pick(targets, rng).value], rng);
  return board;
}

/** Take out the `cleared` cells, let the tiles above fall, and fill the top with new tiles. */
export function dropTiles(board, cleared, targets, rng = Math.random) {
  const next = Array(SIZE * SIZE);
  const fresh = [];
  for (let c = 0; c < SIZE; c += 1) {
    const kept = [];
    for (let r = SIZE - 1; r >= 0; r -= 1) {
      const i = r * SIZE + c;
      if (!cleared.has(i)) kept.push(board[i]);
    }
    for (let r = SIZE - 1; r >= 0; r -= 1) {
      const i = r * SIZE + c;
      next[i] = kept.shift() ?? newTile(rollTile(targets, rng));
      if (!board.includes(next[i])) fresh.push(i);
    }
  }
  return { board: next, fresh };
}

// ---------- Orders ----------

/** An order is { kind: 'square' | 'cube' | 'both', min, max }: the target's kind and its size. */
export const fillsOrder = (order, t) => t.value >= order.min && t.value <= order.max
  && (order.kind === 'cube' || t.square > 0) && (order.kind === 'square' || t.cube > 0);

export function orderText({ kind, min, max }) {
  if (kind === 'both') return 'Make a number that is a square and a cube';
  if (min === max) return kind === 'square' ? `Make ${Math.round(Math.sqrt(min))} squared` : `Make ${Math.round(Math.cbrt(min))} cubed`;
  if (min <= 1 && max === Infinity) return `Make any ${kind}`;
  if (max === Infinity) return `Make a ${kind} over ${min - 1}`;
  return `Make a ${kind} between ${min} and ${max}`;
}

const sameOrder = (a, b) => !!a && !!b && a.kind === b.kind && a.min === b.min && a.max === b.max;

/**
 * A new order that the board can fill right now. Targets missing from the chart come up more
 * often, and so do bigger ones.
 */
export function makeOrder(board, targets, collected = new Set(), previous = null, rng = Math.random) {
  const values = findMoves(board, (sum) => targets.some((t) => t.value === sum));
  const ready = targets.filter((t) => values.has(t.value));
  if (!ready.length) return null;
  const weighted = ready.flatMap((t) => {
    const missing = chartKeys(t).some((k) => !collected.has(k));
    return Array((missing ? 3 : 1) + (t.value > targets.at(-1).value / 4 ? 1 : 0)).fill(t);
  });
  let order;
  for (let tries = 0; tries < 30; tries += 1) {
    const t = pick(weighted, rng);
    const kind = t.square && t.cube ? pick(['square', 'cube', 'both'], rng) : t.square ? 'square' : 'cube';
    const root = kind === 'square' ? t.square : t.cube;
    const style = rng();
    const step = [10, 50, 100, 500].findLast((s) => s <= t.value / 2);
    const under = step ? Math.floor((t.value - 1) / step) * step : 0;
    if (kind === 'both') order = { kind, min: 1, max: Infinity };
    else if (style < 0.35) order = { kind, min: t.value, max: t.value };
    else if (style < 0.65 && under) order = { kind, min: under + 1, max: Infinity };
    else if (style < 0.85 && under && kind === 'square' && root > 3) order = { kind, min: under, max: Math.ceil((t.value + 1) / step) * step };
    else order = kind === 'cube' ? { kind, min: 1, max: Infinity } : { kind, min: t.value, max: t.value };
    if (!sameOrder(order, previous)) return order;
  }
  return order;
}

// ---------- Playing ----------

/** What a finished chain is: a hit on a target, or how close it came. */
export function checkTotal(total, targets, settings) {
  const target = targets.find((t) => t.value === total);
  if (target) return { hit: true, target };
  const root = Math.round(Math.sqrt(total));
  const cubeRoot = Math.round(Math.cbrt(total));
  if (settings.squares && root ** 2 === total && root > settings.squares) {
    return { hit: false, text: `${total} is ${root}², but this game stops at ${settings.squares}².` };
  }
  if (settings.cubes && cubeRoot ** 3 === total && cubeRoot > settings.cubes) {
    return { hit: false, text: `${total} is ${cubeRoot}³, but this game stops at ${settings.cubes}³.` };
  }
  const gap = Math.min(...targets.map((t) => Math.abs(t.value - total)));
  const close = targets.filter((t) => Math.abs(t.value - total) === gap)
    .map((t) => `${gap} ${t.value < total ? 'more' : 'less'} than ${t.value} (${powerText(t)})`);
  return { hit: false, text: `${total} is ${close.join(' and ')}.` };
}

/** Everything a pop clears: the chain, the tiles around it for a cube, the whole board for both. */
export function clearedBy(path, target) {
  if (target.square && target.cube) return new Set(ALL_CELLS);
  return new Set(target.cube ? [...path, ...path.flatMap((i) => NEIGHBORS[i])] : path);
}

/**
 * The points for a pop, part by part. The target is worth 10 × a square's root and 20 × a cube's
 * root; making the same one again in a game is worth a half, then a quarter. Longer chains, blown
 * up tiles and orders add to it. A hint or a wrong name halves the total.
 */
export function pointsFor({ target, tiles, blasted = 0, repeats = 0, order = false, halved = false }) {
  const parts = {
    target: Math.round((target.square * 10 + target.cube * 20) / [1, 2, 4][Math.min(repeats, 2)]),
    chain: (tiles - 2) * 15,
    blast: blasted * 2,
    order: order ? 50 : 0,
  };
  const sum = parts.target + parts.chain + parts.blast + parts.order;
  return { ...parts, halved, total: halved ? Math.round(sum / 2) : sum };
}

export function newGame(settings, collected = new Set(), rng = Math.random) {
  const targets = targetsFor(settings);
  const board = freshBoard(targets, rng);
  return {
    settings, targets, board, order: makeOrder(board, targets, collected, null, rng),
    score: 0, popsLeft: POPS, made: {}, orders: 0, best: null,
  };
}

/** The chain a hint shows: one that fills the order. */
export function hintFor(game) {
  const moves = findMoves(game.board, (sum) => game.targets.some((t) => t.value === sum && fillsOrder(game.order, t)));
  return [...moves].map(([value, path]) => ({ value, path })).sort((a, b) => a.path.length - b.path.length)[0] ?? null;
}

/**
 * Pop a named chain. Returns { game, cleared, points, filled }. The new board can always fill the
 * order: if the tiles left can't, one of the new tiles is chosen so that they can.
 */
export function pop(game, path, { halved = false, collected = new Set() } = {}, rng = Math.random) {
  const { targets } = game;
  const total = totalOf(game.board, path);
  const target = targets.find((t) => t.value === total);
  if (!isChain(path) || !target) throw new Error('That chain does not pop.');
  const cleared = clearedBy(path, target);
  const filled = fillsOrder(game.order, target);
  const repeats = game.made[total] ?? 0;
  const points = pointsFor({ target, tiles: path.length, blasted: cleared.size - path.length, repeats, order: filled, halved });

  let { board, fresh } = dropTiles(game.board, cleared, targets, rng);
  plant(board, fresh, [pick(targets, rng).value], rng);
  let order = filled ? makeOrder(board, targets, collected, game.order, rng) : game.order;
  const next = { ...game, board, order };
  if (!order || !hintFor(next)) {
    const wanted = targets.filter((t) => !order || fillsOrder(order, t)).map((t) => t.value);
    if (!plant(board, fresh, wanted, rng)) {
      board = freshBoard(targets, rng);
      plant(board, ALL_CELLS, wanted, rng);
    }
    order ??= makeOrder(board, targets, collected, game.order, rng);
  }
  const result = { value: total, power: powerText(target), tiles: path.length, points: points.total };
  return {
    cleared, points, filled,
    game: {
      ...next, board, order,
      score: game.score + points.total,
      popsLeft: game.popsLeft - 1,
      made: { ...game.made, [total]: repeats + 1 },
      orders: game.orders + (filled ? 1 : 0),
      best: game.best && game.best.points >= points.total ? game.best : result,
    },
  };
}

/** Check a root typed for `value`: right, or a line that shows what the typed root really makes. */
export function checkRoot(value, power, typed) {
  const made = typed ** power;
  if (made === value) return { right: true, text: '' };
  const product = Array(power).fill(typed).join(' × ');
  return { right: false, text: `${product} = ${made.toLocaleString('en-US')}. That's too ${made > value ? 'big' : 'small'}.` };
}
