// The rules of factoring ax² + bx + c, one step at a time. No DOM, unit tested.
//
// The work is a list of steps, and the last one is open. What the student types is in work.vals until
// checkStep accepts it, and then it moves to the step. The kinds of step, in order:
//   common   take a common factor out of every term (again, while there is one left)
//   product  a · c, only when a isn't 1
//   primes   prime factor the number the pair has to multiply to
//   pairs    list factor pairs with their sums, and tap the pair that adds to b
//   split    write bx as two terms, only when a isn't 1
//   group    take a factor out of each half, only when a isn't 1
//   write    the factors

export const gcd = (...ns) => ns.reduce((a, b) => { [a, b] = [Math.abs(a), Math.abs(b)]; while (b) [a, b] = [b, a % b]; return a; }, 0);

/** The prime factors of n, smallest first: 12 gives [2, 2, 3]. */
export function primesOf(n) {
  const out = [];
  for (let p = 2, left = Math.abs(n); left > 1; p++) while (left % p === 0) { out.push(p); left /= p; }
  return out;
}

/** Every pair of whole numbers, with signs, that multiplies to n. */
export function pairsOf(n) {
  const out = [];
  for (let m = 1; m * m <= Math.abs(n); m++) {
    if (n % m) continue;
    out.push([m, n / m]);
    if (n > 0 || m * m !== -n) out.push([-m, -n / m]);
  }
  return out;
}

/** Whether ax² + bx + c factors with whole numbers. */
export function factors({ a, b, c }) {
  if (!a || !c) return false;
  const root = Math.sqrt(b * b - 4 * a * c);
  return Number.isInteger(root);
}

// ---- Reading what was typed ----
const tidy = (text) => String(text ?? '').replace(/[−–]/g, '-').replace(/\s/g, '').toLowerCase();
/** A whole number such as 7, +7 or −7, or null. */
export const readNumber = (text) => (/^[+-]?\d+$/.test(tidy(text)) ? Number(tidy(text)) : null);
/** Something like 2x − 3, as { x: 2, n: −3 }, or null. */
export function readLinear(text) {
  const t = tidy(text);
  if (!/^([+-]?(\d+x?|x))([+-](\d+x?|x))*$/.test(t)) return null;
  const out = { x: 0, n: 0 };
  for (const [, sign, digits, x] of t.matchAll(/([+-]?)(\d*)(x?)/g)) {
    if (!digits && !x) continue;
    out[x ? 'x' : 'n'] += (sign === '-' ? -1 : 1) * (digits ? Number(digits) : 1);
  }
  return out;
}

/** f · g, for two linear factors. */
export const multiply = (f, g) => ({ a: f.x * g.x, b: f.x * g.n + f.n * g.x, c: f.n * g.n });
const same = (p, q) => p.a === q.a && p.b === q.b && p.c === q.c;
const samePair = ([m, n], [p, q]) => (m === p && n === q) || (m === q && n === p);

// ---- Writing in words (view.js writes for the board) ----
export const num = (n) => String(n).replace('-', '−');
const join = (terms) => terms.map(([n, unit]) => {
  const size = Math.abs(n) === 1 && unit ? '' : Math.abs(n);
  return { minus: n < 0, text: `${size}${unit}` };
}).map(({ minus, text }, i) => (i ? `${minus ? ' − ' : ' + '}${text}` : `${minus ? '−' : ''}${text}`)).join('');
export const polyText = ({ a, b, c }) => join([[a, 'x²'], [b, 'x'], [c, '']].filter(([n]) => n));
export const linearText = ({ x, n }) => join([[x, 'x'], [n, '']].filter(([k]) => k));
const list = (ns) => (ns.length > 2 ? `${ns.slice(0, -1).join(', ')} and ${ns.at(-1)}` : ns.join(' and '));

// ---- The work ----
export function newWork(poly) {
  const work = { poly: { ...poly }, now: { ...poly }, outer: 1, steps: [], vals: {}, bad: [], msg: '', done: false };
  open(work, 'common');
  return work;
}
export const current = (work) => work.steps.at(-1);

function open(work, kind, more = {}) {
  work.steps.push({ kind, poly: { ...work.now }, outer: work.outer, tries: 0, hinted: false, done: false, ...more });
  work.vals = {};
}
/** Keeps what was typed with the step, and opens the next one. */
function close(work, next, more) {
  const step = current(work);
  step.vals = { ...work.vals };
  step.done = true;
  if (next) open(work, next, more); else work.done = true;
}

const target = ({ a, c }) => a * c;
function afterCommon(work) {
  if (work.now.a !== 1) return ['product'];
  return primesOf(target(work.now)).length ? ['primes', { product: target(work.now) }] : ['pairs', { product: target(work.now), found: [] }];
}

/** The terms of a polynomial that are there: x² − 9 has no b. */
export const termsOf = (poly) => ['a', 'b', 'c'].filter((k) => poly[k]);

/** How many boxes for primes are open: one more each time, until they make n. */
export function openPrimes(vals, n) {
  let left = Math.abs(n);
  for (let i = 0; ; i++) {
    const v = readNumber(vals[`p${i}`]);
    if (!v || v < 2 || left % v || left === v) return i + 1;
    left /= v;
  }
}

/** The boxes that are open in the last step. */
export function openBoxes(work) {
  const step = current(work);
  if (work.done) return [];
  switch (step.kind) {
    case 'common': return step.g ? termsOf(step.poly) : ['g'];
    case 'product': return ['ac'];
    case 'primes': return Array.from({ length: openPrimes(work.vals, step.product) }, (_, i) => `p${i}`);
    case 'pairs': return step.found.length < pairsOf(step.product).length ? ['m', 'n', 's'] : [];
    case 'split': return ['m', 'n'];
    case 'group': return ['o1', 'i1', 'o2', 'i2'];
    default: return [...(work.outer > 1 ? ['k'] : []), 'f1', 'f2'];
  }
}

function nothingShared(work, step, say) {
  const ns = termsOf(step.poly).map((k) => Math.abs(step.poly[k]));
  if (gcd(...ns) > 1) return say(`Look at ${list(ns)} again. There is a number that goes into all of them.`, ['g']);
  step.none = true;
  close(work, ...afterCommon(work));
  return true;
}

const CHECKS = {
  common(work, step, say) {
    const ns = termsOf(step.poly).map((k) => step.poly[k]);
    if (!step.g) {
      const g = readNumber(work.vals.g);
      if (g === null) return say('Type a whole number, or press No common factor.', ['g'], true);
      if (g < 0) return say('That can be done, but keep the x² term positive here. Try it without the minus.', ['g'], true);
      if (g === 0) return say('Nothing can be divided by 0.', ['g']);
      if (g === 1) return nothingShared(work, step, say);
      const no = ns.filter((n) => n % g);
      if (no.length) {
        const yes = ns.filter((n) => n % g === 0);
        return say(`${g} doesn't go into ${list(no.map((n) => Math.abs(n)))}${yes.length ? `, even though it goes into ${list(yes.map((n) => Math.abs(n)))}` : ''}. It has to go into every term.`, ['g']);
      }
      step.g = g;
      return true;
    }
    // The sign is already written in front of the box, so 5 and −5 are both right for −5x.
    const off = termsOf(step.poly).filter((k) => Math.abs(readNumber(work.vals[k])) !== Math.abs(step.poly[k] / step.g));
    if (off.length) {
      const n = Math.abs(step.poly[off[0]]);
      return say(`What times ${step.g} makes ${n}? Divide ${n} by ${step.g}.`, off);
    }
    work.outer *= step.g;
    for (const k of ['a', 'b', 'c']) work.now[k] /= step.g;
    if (gcd(work.now.a, work.now.b, work.now.c) > 1) close(work, 'common', { again: true });
    else close(work, ...afterCommon(work));
    return true;
  },
  product(work, step, say) {
    const { a, c } = step.poly;
    const v = readNumber(work.vals.ac);
    if (v === -a * c) return say(`The size is right. Check the sign of ${a} times ${num(c)}.`, ['ac']);
    if (v !== a * c) return say(`Multiply the first number and the last number: ${a} times ${num(c)}.`, ['ac']);
    close(work, 'primes', { product: v });
    return true;
  },
  primes(work, step, say) {
    const n = Math.abs(step.product);
    const boxes = openBoxes(work);
    let made = 1;
    for (const id of boxes) {
      const v = readNumber(work.vals[id]);
      if (v === null || v < 2) return say(made === 1 ? `Which prime number goes into ${n}?` : `So far that makes ${made}. Keep going until it makes ${n}.`, [id], !work.vals[id]);
      if ((n / made) % v) return say(`${v} doesn't go into ${n / made} evenly.`, [id]);
      if (primesOf(v).length > 1) return say(`${v} goes in, but it isn't prime. It can be split into ${primesOf(v).join(' · ')}.`, [id]);
      made *= v;
    }
    close(work, 'pairs', { product: step.product, found: [] });
    return true;
  },
  pairs(work, step, say) {
    const [m, n, s] = ['m', 'n', 's'].map((k) => readNumber(work.vals[k]));
    if (m * n !== step.product) {
      return say(`${num(m)} times ${num(n)} is ${num(m * n)}, and it has to be ${num(step.product)}.${m * n === -step.product ? ' Check the signs.' : ''}`, ['m', 'n']);
    }
    if (step.found.some((p) => samePair(p, [m, n]))) return say('You already have that pair. Is there a different one?', ['m', 'n'], true);
    if (s !== m + n) return say(`That pair multiplies to ${num(step.product)}. Now add: what is ${num(m)} plus ${num(n)}?`, ['s']);
    step.found.push([m, n]);
    work.vals = {};
    return true;
  },
  split(work, step, say) {
    const typed = [readNumber(work.vals.m), readNumber(work.vals.n)];
    if (!samePair(typed, step.pair)) {
      return say(`Use the pair you found, ${num(step.pair[0])} and ${num(step.pair[1])}, with their signs.`, ['m', 'n']);
    }
    close(work, 'group', { pair: typed });
    return true;
  },
  group(work, step, say) {
    const { a, c } = step.poly;
    const [m, n] = step.pair;
    const [o1, i1, o2, i2] = ['o1', 'i1', 'o2', 'i2'].map((k) => readLinear(work.vals[k]));
    const odd = Object.entries({ o1, i1, o2, i2 }).filter(([, v]) => !v).map(([k]) => k);
    if (odd.length) return say('Type a number, an x term, or both, such as 2x + 3.', odd, true);
    if (o1.n || !o1.x) return say('Both terms in the first group have an x, so take an x out, with any number they share.', ['o1']);
    if (o2.x || !o2.n) return say(`What number goes into both ${num(n)} and ${num(c)}? If there isn't one, take out 1 or −1.`, ['o2']);
    if (o1.x * i1.x !== a || o1.x * i1.n !== m) return say(`Multiply the first part back. It should make ${linearSquare(a, m)}.`, ['i1']);
    if (o2.n * i2.x !== n || o2.n * i2.n !== c) return say(`Multiply the second part back. It should make ${linearText({ x: n, n: c })}.`, ['i2']);
    if (i1.x !== i2.x || i1.n !== i2.n) {
      return say(i1.x === -i2.x ? 'The parentheses are opposites. Take a negative number out of one group.' : 'The two parentheses have to match. Is there more to take out of one group?', ['i1', 'i2']);
    }
    if (i1.x < 0) return say('That works, but it is easier with a positive x term in the parentheses. Switch the signs.', ['o1', 'i1', 'o2', 'i2'], true);
    close(work, 'write', { pair: step.pair, group: { out: { x: o1.x, n: o2.n }, inside: i1 } });
    return true;
  },
  write(work, step, say) {
    if (work.outer > 1 && readNumber(work.vals.k) !== work.outer) return say(`Don't lose the ${work.outer} you factored out at the start. It goes in front.`, ['k']);
    const simple = step.poly.a === 1;
    if (simple) {
      const bare = ['f1', 'f2'].filter((k) => /^\d/.test(tidy(work.vals[k])));
      if (bare.length) return say('Write the sign too, such as + or − in front of the number.', bare, true);
    }
    const [f, g] = ['f1', 'f2'].map((k) => (simple ? { x: 1, n: readNumber(work.vals[k]) } : readLinear(work.vals[k])));
    const odd = [['f1', f], ['f2', g]].filter(([, v]) => !v || v.n === null).map(([k]) => k);
    if (odd.length) return say(simple ? 'Type a sign and a number.' : 'Type an x term and a number, such as 2x + 3.', odd, true);
    const makes = multiply(f, g);
    if (!same(makes, step.poly)) {
      return say(`(${linearText(f)})(${linearText(g)}) multiplies to ${polyText(makes) || 0}, and it should be ${polyText(step.poly)}.`, ['f1', 'f2']);
    }
    work.answer = [f, g];
    close(work);
    return true;
  },
};
const linearSquare = (a, m) => join([[a, 'x²'], [m, 'x']]);

/** Runs a check. Returns whether it was right; if not, work has msg, the boxes marked bad, and slip when it isn't counted as a wrong try. */
function run(work, check) {
  const step = current(work);
  Object.assign(work, { msg: '', bad: [], slip: false });
  const ok = check((msg, bad, slip = false) => { Object.assign(work, { msg, bad, slip }); return false; });
  if (!ok && !work.slip) step.tries++;
  return ok;
}

/** Checks what is typed in the open boxes. */
export function checkStep(work) {
  const step = current(work);
  if (work.done) return false;
  return run(work, (say) => {
    const boxes = openBoxes(work);
    const empty = boxes.filter((id) => !String(work.vals[id] ?? '').trim());
    // Only the primes are looked at while a box is empty, to say how far they have come.
    if (!boxes.length || (empty.length && step.kind !== 'primes')) return say('Fill in every box first.', empty, true);
    return CHECKS[step.kind](work, step, say);
  });
}

/** The student says no number goes into every term. */
export const noCommon = (work) => run(work, (say) => nothingShared(work, current(work), say));

/** The student taps the pair that works. */
export function pickPair(work, i) {
  return run(work, (say) => {
    const step = current(work);
    const [m, n] = step.found[i];
    if (m + n !== step.poly.b) return say(`${num(m)} and ${num(n)} add to ${num(m + n)}, and you need ${num(step.poly.b)}.`, []);
    step.chosen = i;
    close(work, step.poly.a === 1 ? 'write' : 'split', { pair: [m, n] });
    return true;
  });
}
