// Power Pop: the targets, the board and the scoring. No DOM, unit tested.

export const SIZE = 6; // the board is SIZE × SIZE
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
 * roots, or 0.
 */
export function targetsFor({ squares, cubes }) {
  const byValue = new Map();
  const at = (value) => {
    if (!byValue.has(value)) byValue.set(value, { value, square: 0, cube: 0 });
    return byValue.get(value);
  };
  for (let n = 1; n <= squares; n += 1) at(n ** 2).square = n;
  for (let n = 1; n <= cubes; n += 1) at(n ** 3).cube = n;
  return [...byValue.values()].sort((a, b) => a.value - b.value);
}

/** A target as powers: '5²', '3³' or '8² and 4³'. */
export const powerText = (t) => [...(t.square ? [`${t.square}²`] : []), ...(t.cube ? [`${t.cube}³`] : [])].join(' and ');

// ---------- Chains ----------

// The tiles around each tile, corners too.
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

/** One tile, or more different tiles, each touching the one before it. */
export const isChain = (path) => path.length >= 1 && new Set(path).size === path.length
  && path.every((cell, i) => cell in NEIGHBORS && (i === 0 || NEIGHBORS[path[i - 1]].includes(cell)));

export const totalOf = (board, path) => path.reduce((sum, i) => sum + board[i].n, 0);

/** The shortest chain (up to HINT_LENGTH tiles) for every total that `accepts`: Map total → cells. */
export function findMoves(board, accepts, fewest = 1) {
  const found = new Map();
  const walk = (path, sum) => {
    if (path.length >= fewest && accepts(sum) && !(found.get(sum)?.length <= path.length)) found.set(sum, [...path]);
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

/**
 * A tile is about a half, a third or a quarter of some target, so tiles grow with N and P. Few
 * tiles bigger than 1 are a target by themselves, so most numbers take some adding.
 */
export function rollTile(targets, rng = Math.random) {
  for (;;) {
    const share = pick(targets, rng).value / (2 + Math.floor(rng() * 3));
    const n = Math.max(1, Math.round(share * (0.5 + rng())));
    if (n === 1 || !targets.some((t) => t.value === n) || rng() < 0.1) return n;
  }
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
 * Usually one new tile completes a chain with tiles already there. It is never one of `targets`
 * by itself. Returns whether it worked.
 */
export function plant(board, fresh, values, targets, rng = Math.random) {
  const alone = (n) => n > 1 && targets.some((t) => t.value === n);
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
    if (needed >= 1 && needed <= cap * 0.8 && !alone(needed)) {
      board[path[0]] = newTile(needed);
      return true;
    }
    if (value >= length && path.every((i) => fresh.includes(i))) {
      const parts = split(value, length, rng);
      if (!parts.some(alone)) {
        parts.forEach((n, i) => { board[path[i]] = newTile(n); });
        return true;
      }
    }
  }
  return false;
}

const ALL_CELLS = Array.from({ length: SIZE * SIZE }, (_, i) => i);

/**
 * Choose some of the new tiles (the cells in `fresh`) so that the board can go on: two or more
 * touching tiles add up to a missing number, and there is a 1 while 1 is missing. Returns whether
 * it can.
 */
export function stock(board, fresh, targets, missing, rng = Math.random) {
  const sums = new Set(missing.map((t) => t.value).filter((v) => v > 1));
  const needsOne = missing.some((t) => t.value === 1);
  for (let tries = 0; tries < 20; tries += 1) {
    // A few chains, so the last numbers don't take too long to find.
    for (let i = 0; i < 3 && sums.size; i += 1) plant(board, fresh, [pick([...sums], rng)], targets, rng);
    if (needsOne && !board.some((t) => t.n === 1)) board[pick(fresh, rng)] = newTile(1);
    if (!sums.size || findMoves(board, (sum) => sums.has(sum), 2).size) return true;
  }
  return false;
}

/** A whole new board that can make numbers in `missing`. */
function freshBoard(targets, missing, rng) {
  for (;;) {
    const board = ALL_CELLS.map(() => newTile(rollTile(targets, rng)));
    if (stock(board, ALL_CELLS, targets, missing, rng)) return board;
  }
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

// ---------- Playing ----------

/** What a checked total is: a hit on a target, or how close it came. */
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
 * root. Extra tiles (up to 4 past the first two) and blown up tiles add to it. A hint or a wrong
 * name halves the total, and a number that was already found this round scores nothing.
 */
export function pointsFor({ target, tiles, blasted = 0, again = false, halved = false }) {
  const parts = {
    target: target.square * 10 + target.cube * 20,
    extra: Math.min(Math.max(tiles - 2, 0), 4) * 15,
    blast: blasted * 2,
  };
  const sum = parts.target + parts.extra + parts.blast;
  return { ...parts, again, halved, total: again ? 0 : halved ? Math.round(sum / 2) : sum };
}

/** A round: `found` holds the totals popped so far. */
export function newGame(settings, rng = Math.random) {
  const targets = targetsFor(settings);
  return { settings, targets, board: freshBoard(targets, targets, rng), score: 0, pops: 0, found: [] };
}

export const missingFrom = (game) => game.targets.filter((t) => !game.found.includes(t.value));
export const isComplete = (game) => missingFrom(game).length === 0;

/** The chart: { squares, cubes }, each [{ root, value, found }] from 1 up. */
export function chartOf({ settings, found }) {
  const row = (max, power) => Array.from({ length: max }, (_, i) => {
    const value = (i + 1) ** power;
    return { root: i + 1, value, found: found.includes(value) };
  });
  return { squares: row(settings.squares, 2), cubes: row(settings.cubes, 3) };
}

/** Every total the board can pop with up to HINT_LENGTH tiles: [{ target, path }]. */
export function movesOn(board, targets) {
  const byValue = new Map(targets.map((t) => [t.value, t]));
  return [...findMoves(board, (sum) => byValue.has(sum))].map(([value, path]) => ({ target: byValue.get(value), path }));
}

/** The tiles a hint shows: they make a number that is still missing. */
export const hintFor = (game, rng = Math.random) => pick(movesOn(game.board, missingFrom(game)), rng);

/**
 * Pop a named chain. Returns { game, cleared, points }. Until the round is complete, `stock` makes
 * sure that the new board can make a missing number.
 */
export function pop(game, path, { halved = false } = {}, rng = Math.random) {
  const { targets } = game;
  const total = totalOf(game.board, path);
  const target = targets.find((t) => t.value === total);
  if (!isChain(path) || !target) throw new Error('That chain does not pop.');
  const cleared = clearedBy(path, target);
  const again = game.found.includes(total);
  const points = pointsFor({ target, tiles: path.length, blasted: cleared.size - path.length, again, halved });
  const next = {
    ...game,
    score: game.score + points.total,
    pops: game.pops + 1,
    found: again ? game.found : [...game.found, total],
  };

  const dropped = dropTiles(game.board, cleared, targets, rng);
  const missing = missingFrom(next);
  next.board = stock(dropped.board, dropped.fresh, targets, missing, rng) ? dropped.board : freshBoard(targets, missing, rng);
  return { game: next, cleared, points };
}

/** A round as plain data to save, and back again. A saved round that isn't usable gives null. */
export const packGame = ({ settings, board, score, pops, found }) => ({ settings, tiles: board.map((t) => t.n), score, pops, found });
export function unpackGame(saved) {
  const count = (n) => Number.isInteger(n) && n >= 0;
  if (!saved || !Array.isArray(saved.tiles) || !Array.isArray(saved.found) || !count(saved.score) || !count(saved.pops)) return null;
  const settings = cleanSettings(saved.settings);
  const targets = targetsFor(settings);
  const known = saved.found.every((v) => targets.some((t) => t.value === v));
  if (!known || saved.tiles.length !== SIZE * SIZE || !saved.tiles.every((n) => count(n) && n > 0)) return null;
  const game = { settings, targets, board: saved.tiles.map((n) => newTile(n)), score: saved.score, pops: saved.pops, found: [...new Set(saved.found)] };
  return isComplete(game) || !movesOn(game.board, missingFrom(game)).length ? null : game;
}

/** Check a root typed for `value`: right, or a line that shows what the typed root really makes. */
export function checkRoot(value, power, typed) {
  const made = typed ** power;
  if (made === value) return { right: true, text: '' };
  const product = Array(power).fill(typed).join(' × ');
  return { right: false, text: `${product} = ${made.toLocaleString('en-US')}. That's too ${made > value ? 'big' : 'small'}.` };
}
