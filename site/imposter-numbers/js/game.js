// Imposter Numbers: the rules, with no DOM. In a room, every number but one has a partner, and all the pairs
// make the same secret number. The one left over is the imposter.

export const ROOMS = 5; // the five imposters are the guests of the last room

// size: numbers in a room. max: the biggest number (and, with negatives, the smallest is −max).
// from, to: the secret number. With negatives, it can also be −from to −to, except for a difference.
const sizes = (easy, medium, hard) => [
  { id: 'easy', name: 'Easy', size: 5, ...easy },
  { id: 'medium', name: 'Medium', size: 7, ...medium },
  { id: 'hard', name: 'Hard', size: 9, ...hard },
];
const range = (max, from, to) => ({ max, from, to });

// order: how a pair is written. make: what it makes, or null if it can't be a pair.
const bigFirst = (a, b) => (a > b ? [a, b] : [b, a]);
const farFirst = (a, b) => (Math.abs(a) > Math.abs(b) ? [a, b] : [b, a]);
const asIs = (a, b) => [a, b];
export const MODES = [
  {
    id: 'add', name: 'Add', sign: '+', least: 0, rule: 'add up to the same secret number',
    order: asIs, make: (a, b) => a + b,
    levels: sizes(range(14, 8, 15), range(30, 16, 40), range(90, 50, 120)),
    negatives: sizes(range(10, 0, 8), range(20, 0, 20), range(50, 0, 50)),
  },
  {
    id: 'sub', name: 'Subtract', sign: '−', least: 0, rule: 'have the same secret difference',
    order: bigFirst, make: (a, b) => a - b,
    levels: sizes(range(20, 2, 9), range(40, 4, 20), range(90, 11, 45)),
    negatives: sizes(range(10, 3, 14), range(20, 5, 30), range(50, 11, 70)),
  },
  {
    id: 'mul', name: 'Multiply', sign: '×', least: 2, rule: 'multiply to the same secret number',
    order: asIs, make: (a, b) => a * b,
    levels: sizes(range(12, 12, 72), range(30, 24, 120), range(60, 48, 240)),
    negatives: sizes(range(12, 8, 72), range(20, 12, 120), range(40, 24, 240)),
  },
  {
    id: 'div', name: 'Divide', sign: '÷', least: 2, rule: 'divide to make the same secret number',
    order: farFirst, make: (a, b) => (a % b || Math.abs(a) === Math.abs(b) ? null : a / b),
    levels: sizes(range(30, 2, 6), range(60, 2, 9), range(100, 2, 12)),
    negatives: sizes(range(30, 2, 6), range(60, 2, 9), range(100, 2, 12)),
  },
];

export const findMode = (id) => MODES.find((m) => m.id === id) || MODES[0];
export const findLevel = (mode, id, negatives = false) => {
  const levels = negatives ? mode.negatives : mode.levels;
  return levels.find((l) => l.id === id) || levels[0];
};
export const combine = (mode, a, b) => mode.make(...mode.order(a, b));

export const fmt = (n) => (n < 0 ? `−${-n}` : String(n));
export function expression(mode, pair) {
  const [a, b] = mode.order(...pair);
  return `${fmt(a)} ${mode.sign} ${b < 0 ? `(${fmt(b)})` : b}`;
}
export const equation = (mode, pair) => `${expression(mode, pair)} = ${fmt(combine(mode, ...pair))}`;

// Every way to pair everyone up so that each pair makes this total. Stops after the first.
function pairUp(mode, numbers, total) {
  if (!numbers.length) return [];
  const [first, ...rest] = numbers;
  for (let i = 0; i < rest.length; i++) {
    if (combine(mode, first, rest[i]) !== total) continue;
    const others = pairUp(mode, rest.filter((_, j) => j !== i), total);
    if (others) return [[first, rest[i]], ...others];
  }
  return null;
}

// Every way to read a room: who the imposter is, what the pairs make, and the pairs, smallest number first.
// In a fair room they all name the same imposter. Differences and quotients can have two readings: 2, 5, 9, 12
// pairs up as 5 − 2 and 12 − 9, or as 9 − 2 and 12 − 5. Both are right, so the page takes either.
export function solutions(mode, numbers) {
  const sorted = [...numbers].sort((a, b) => a - b);
  return sorted.flatMap((imposter, i) => {
    const [first, ...rest] = sorted.filter((_, j) => j !== i);
    const totals = new Set(rest.map((n) => combine(mode, first, n)));
    totals.delete(null);
    return [...totals].flatMap((total) => {
      const pairs = pairUp(mode, [first, ...rest], total);
      return pairs ? [{ imposter, total, pairs }] : [];
    });
  });
}

// Where the smallest number always goes with the biggest: sums, and products with no negative numbers.
export const nests = (mode, numbers) => mode.id === 'add' || (mode.id === 'mul' && numbers.every((n) => n > 0));

// For a wrong guess in those rooms: two pairs that would have to match if that number left, and don't.
export function mismatch(mode, numbers, who) {
  if (!nests(mode, numbers)) return null;
  const s = numbers.filter((n) => n !== who).sort((a, b) => a - b);
  const pairs = s.slice(0, s.length / 2).map((n, i) => [n, s[s.length - 1 - i]]);
  const other = pairs.find((p) => combine(mode, ...p) !== combine(mode, ...pairs[0]));
  return other ? [pairs[0], other] : null;
}

const pick = (list, random) => list[Math.floor(random() * list.length)];
export function shuffle(list, random = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// The pairs of two different numbers that make each secret number of a level: total → pairs. × and ÷ leave out 0 and ±1.
const known = new Map();
export function pairsByTotal(mode, level, negatives = false) {
  const key = `${mode.id} ${level.id} ${negatives}`;
  if (known.has(key)) return known.get(key);
  const numbers = [];
  for (let n = negatives ? -level.max : 1; n <= level.max; n++) if (Math.abs(n) >= mode.least) numbers.push(n);
  const out = new Map();
  numbers.forEach((a, i) => numbers.slice(i + 1).forEach((b) => {
    const total = combine(mode, a, b);
    if (total === null || Math.abs(total) < level.from || Math.abs(total) > level.to) return;
    if (!out.has(total)) out.set(total, []);
    out.get(total).push([a, b]);
  }));
  known.set(key, out);
  return out;
}

const far = (numbers) => Math.max(...numbers.map(Math.abs));

// One room, or null if this try didn't work out. imposter: who it has to be (anyone if left out).
function tryRoom(setup, size, total, random, imposter) {
  const { mode, level, negatives, totals } = setup;
  const couples = (size - 1) / 2;
  const numbers = [];
  for (const pair of shuffle(totals.get(total), random)) {
    if (numbers.length === couples * 2) break;
    // With a difference or a quotient, a number can be in two pairs: use it once.
    if (!pair.includes(imposter) && !pair.some((n) => numbers.includes(n))) numbers.push(...pair);
  }
  if (numbers.length < couples * 2) return null;
  const biggest = far(numbers);
  let odd = imposter;
  if (odd === undefined) {
    const low = negatives ? -biggest : Math.max(1, mode.least);
    odd = low + Math.floor(random() * (biggest - low + 1));
    if (Math.abs(odd) < mode.least) return null;
  }
  // One number far beyond the rest would give itself away. × and ÷ have fewer pairs, so they get more room.
  if (numbers.includes(odd) || Math.abs(odd) > (mode.least === 2 ? biggest * 1.4 : biggest + 1)) return null;
  numbers.push(odd);
  if (negatives && (numbers.every((n) => n >= 0) || numbers.every((n) => n <= 0))) return null;
  const found = solutions(mode, numbers);
  return found.every((s) => s.imposter === odd) ? { numbers: shuffle(numbers, random), imposter: odd, total, readings: found } : null;
}

function makeRoom(setup, size, used, random, imposter) {
  const totals = [...setup.totals.keys()].filter((t) => !used.includes(t) && setup.totals.get(t).length >= (size - 1) / 2);
  for (let i = 0; i < 300 && totals.length; i++) {
    const room = tryRoom(setup, size, pick(totals, random), random, imposter);
    if (room) return room;
  }
  return null;
}

// A whole case: five rooms, then the last room, where the five imposters are the guests.
// It is made backwards, starting with the last room.
export function makeCase(modeId, levelId, { negatives = false, random = Math.random } = {}) {
  const mode = findMode(modeId);
  const level = findLevel(mode, levelId, negatives);
  const setup = { mode, level, negatives, totals: pairsByTotal(mode, level, negatives) };
  for (let i = 0; i < 500; i++) {
    const last = makeRoom(setup, ROOMS, [], random);
    if (!last) continue;
    const rooms = [];
    const used = [last.total];
    for (const imposter of last.numbers) {
      // Every room gets its own secret number. ÷ has too few for that, so there only neighbors differ.
      const room = makeRoom(setup, level.size, mode.id === 'div' ? used.slice(-1) : used, random, imposter);
      if (!room) break;
      used.push(room.total);
      rooms.push(room);
    }
    if (rooms.length === ROOMS) return [...rooms, last];
  }
  throw new Error(`No case for ${modeId} ${levelId}${negatives ? ' with negatives' : ''}`);
}

// The reading that fits the pairs a student has made, or else the one the room was made with.
export const readingFor = (mode, room, couples = []) => room.readings.find((s) => couples.length && s.total === combine(mode, ...couples[0]))
  || room.readings.find((s) => s.total === room.total);

export const starsFor = (misses) => (misses === 0 ? 3 : misses <= 2 ? 2 : 1);
