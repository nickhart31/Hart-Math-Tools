// Imposter Numbers: the rules, with no DOM. In a room, every number but one has a partner, and all
// the pairs make the same total (or the same product). The one left over is the imposter.

export const ROOMS = 5; // the five imposters are the guests of the last room

// size: numbers in a room. max: the biggest number. add: total range, mul: product range.
export const MODES = [
  {
    id: 'add', name: 'Adding', sign: '+', word: 'add up to',
    levels: [
      { id: 'easy', name: 'Easy', size: 5, max: 14, from: 8, to: 15 },
      { id: 'medium', name: 'Medium', size: 7, max: 30, from: 16, to: 40 },
      { id: 'hard', name: 'Hard', size: 9, max: 90, from: 50, to: 120 },
    ],
  },
  {
    id: 'mul', name: 'Multiplying', sign: '×', word: 'multiply to',
    levels: [
      { id: 'easy', name: 'Easy', size: 5, max: 12, from: 12, to: 72 },
      { id: 'medium', name: 'Medium', size: 7, max: 30, from: 24, to: 120 },
      { id: 'hard', name: 'Hard', size: 9, max: 60, from: 48, to: 240 },
    ],
  },
];

export const findMode = (id) => MODES.find((m) => m.id === id) || MODES[0];
export const findLevel = (mode, id) => mode.levels.find((l) => l.id === id) || mode.levels[0];
export const combine = (mode, a, b) => (mode.id === 'mul' ? a * b : a + b);
export const equation = (mode, [a, b]) => `${a} ${mode.sign} ${b} = ${combine(mode, a, b)}`;

// With positive numbers, equal totals (or products) can only come from pairing the smallest with the
// biggest, the next smallest with the next biggest, and so on.
export function outerPairs(numbers) {
  const s = [...numbers].sort((a, b) => a - b);
  return s.slice(0, s.length / 2).map((n, i) => [n, s[s.length - 1 - i]]);
}

export function pairsWithout(numbers, who) {
  const rest = [...numbers];
  rest.splice(rest.indexOf(who), 1);
  return outerPairs(rest);
}

const allSame = (mode, pairs) => pairs.every(([a, b]) => combine(mode, a, b) === combine(mode, ...pairs[0]));

// Everyone who could be the imposter. A fair room has exactly one.
export const suspects = (mode, numbers) => numbers.filter((n) => allSame(mode, pairsWithout(numbers, n)));

// For a wrong guess: two pairs that would have to match if that number left, and don't.
export function mismatch(mode, numbers, who) {
  const pairs = pairsWithout(numbers, who);
  const other = pairs.find(([a, b]) => combine(mode, a, b) !== combine(mode, ...pairs[0]));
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

// Every pair of two different numbers with this total or product. Multiplying leaves out 1.
export function allPairs(mode, total, max) {
  const out = [];
  for (let a = mode.id === 'mul' ? 2 : 1; a <= max; a++) {
    const b = mode.id === 'mul' ? total / a : total - a;
    if (b <= a) break;
    if (Number.isInteger(b) && b <= max) out.push([a, b]);
  }
  return out;
}

// One room, or null if this try didn't work out. imposter: who it has to be (anyone if left out).
function tryRoom(mode, level, size, total, random, imposter) {
  const couples = (size - 1) / 2;
  const pairs = shuffle(allPairs(mode, total, level.max).filter((p) => !p.includes(imposter)), random).slice(0, couples);
  if (pairs.length < couples) return null;
  const paired = pairs.flat();
  const biggest = Math.max(...paired);
  let odd = imposter;
  if (odd === undefined) {
    const smallest = mode.id === 'mul' ? 2 : 1;
    odd = smallest + Math.floor(random() * (biggest - smallest + 1));
  }
  // One number far above the rest would give itself away. Products have fewer pairs, so they get more room.
  if (paired.includes(odd) || odd > (mode.id === 'mul' ? biggest * 1.4 : biggest + 1)) return null;
  const numbers = shuffle([...paired, odd], random);
  const found = suspects(mode, numbers);
  return found.length === 1 && found[0] === odd ? { numbers, imposter: odd, total } : null;
}

function makeRoom(mode, level, size, used, random, imposter) {
  const totals = [];
  for (let t = level.from; t <= level.to; t++) {
    if (!used.includes(t) && allPairs(mode, t, level.max).length >= (size - 1) / 2) totals.push(t);
  }
  for (let i = 0; i < 300 && totals.length; i++) {
    const room = tryRoom(mode, level, size, pick(totals, random), random, imposter);
    if (room) return room;
  }
  return null;
}

// A whole case: five rooms, then the last room, where the five imposters are the guests.
// It is made backwards, starting with the last room.
export function makeCase(modeId, levelId, random = Math.random) {
  const mode = findMode(modeId);
  const level = findLevel(mode, levelId);
  for (let i = 0; i < 500; i++) {
    const last = makeRoom(mode, level, ROOMS, [], random);
    if (!last) continue;
    const rooms = [];
    const used = [last.total];
    for (const imposter of last.numbers) {
      const room = makeRoom(mode, level, level.size, used, random, imposter);
      if (!room) break;
      used.push(room.total);
      rooms.push(room);
    }
    if (rooms.length === ROOMS) return [...rooms, last];
  }
  throw new Error(`No case for ${modeId} ${levelId}`);
}

export const starsFor = (misses) => (misses === 0 ? 3 : misses <= 2 ? 2 : 1);
