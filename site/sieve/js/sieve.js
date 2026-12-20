// The Sieve of Eratosthenes, one step at a time. No DOM, unit tested.
//
// The steps go: cross out 1, then for each prime p up to √100 find p (it turns green) and cross out
// every multiple of p that is still left, then find 11 and see that the rest are all prime.

export const LAST = 100;

export function isPrime(n) {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

export const PRIMES = Array.from({ length: LAST }, (_, i) => i + 1).filter(isPrime);

// The primes whose multiples we cross out: those with p × p ≤ 100.
export const SIEVE_PRIMES = PRIMES.filter((p) => p * p <= LAST);

// The first prime past the sieve primes (11): its step shows nothing is left to cross out.
export const AFTER = PRIMES[SIEVE_PRIMES.length];

// A fresh chart: nothing crossed out, nothing green, first step is crossing out 1.
export function newSieve() {
  return {
    crossed: new Map(), // number -> the prime whose step crossed it out (1 for the number 1)
    primes: new Set(), // numbers known to be prime (green)
    step: { kind: 'one' },
    mistakes: 0,
  };
}

// The smallest number that is neither crossed out nor green.
export function nextOpen(s) {
  for (let n = 2; n <= LAST; n++) if (!s.crossed.has(n) && !s.primes.has(n)) return n;
  return null;
}

// Multiples of p (bigger than p) that still need crossing out.
export function remaining(s, p) {
  const out = [];
  for (let n = 2 * p; n <= LAST; n += p) if (!s.crossed.has(n)) out.push(n);
  return out;
}

// The steps in order, for a progress strip.
export function stepList() {
  const steps = [{ kind: 'one', label: 'Cross out 1' }];
  for (const p of SIEVE_PRIMES) {
    steps.push({ kind: 'find', p, label: `Find ${p}` });
    steps.push({ kind: 'cross', p, label: `Multiples of ${p}` });
  }
  steps.push({ kind: 'find', p: AFTER, label: `Find ${AFTER}` });
  steps.push({ kind: 'rest', label: 'The rest are prime' });
  return steps;
}

export function stepIndex(step) {
  const list = stepList();
  if (step.kind === 'done') return list.length;
  return list.findIndex((t) => t.kind === step.kind && (t.p ?? null) === (step.p ?? null));
}

// What the student is asked to do in this step.
export function instructions(s) {
  const { kind, p } = s.step;
  if (kind === 'one') return '1 is not prime: a prime has exactly two factors, and 1 has only one. Click 1 to cross it out.';
  if (kind === 'find') {
    if (p === 2) return 'Click the smallest number that is not crossed out. Nothing divides it except 1 and itself, so it is prime.';
    return 'Click the smallest number that is not crossed out or green. None of the primes before it divide it, so it is prime.';
  }
  if (kind === 'cross') {
    return `${p} is prime, but every other multiple of ${p} has ${p} as a factor, so none of them are prime. ` +
      `Click each multiple of ${p} that is not crossed out yet, then press Done.`;
  }
  if (kind === 'rest') {
    return `${AFTER} is prime. Its multiples ${2 * AFTER}, ${3 * AFTER}, … ${AFTER * 9} are already crossed out, and the first one we haven't met, ${AFTER} × ${AFTER} = ${AFTER * AFTER}, ` +
      'is past 100. The same is true for every bigger prime, so every number still open is prime. Press Highlight the rest.';
  }
  return 'Every number on the chart is now crossed out or green. The green ones are the primes.';
}

// A hint for the step; level 1 is a nudge, level 2 also names a number to point at.
export function hint(s, level = 1) {
  const { kind, p } = s.step;
  if (kind === 'one') return { text: 'Find the 1 in the top left corner of the chart and click it.', point: 1 };
  if (kind === 'find') {
    const n = nextOpen(s);
    return level < 2
      ? { text: 'Start at 1 and read along the chart. Stop at the first number that is plain white.', point: null }
      : { text: `It is ${n}.`, point: n };
  }
  if (kind === 'cross') {
    const left = remaining(s, p);
    const text = crossHint(p);
    if (level < 2 || left.length === 0) return { text, point: null };
    return { text: `${text} The next one you still need is ${left[0]}.`, point: left[0] };
  }
  if (kind === 'rest') return { text: 'Press the Highlight the rest button.', point: null };
  return { text: '', point: null };
}

function crossHint(p) {
  if (p === 2) return 'Count by 2s: 4, 6, 8, 10, … Every even number is a multiple of 2. On the chart they fill the 2nd, 4th, 6th, 8th and 10th columns.';
  if (p === 3) return 'Count by 3s: 6, 9, 12, 15, … A number is a multiple of 3 when its digits add up to a multiple of 3. On the chart they make slanted lines.';
  if (p === 5) return 'Count by 5s: 10, 15, 20, 25, … Multiples of 5 end in 0 or 5, so they fill two columns.';
  if (p === 7) return 'Count by 7s: 14, 21, 28, 35, … Many are already crossed out. The first new one is 7 × 7 = 49.';
  return `Count by ${p}s: ${2 * p}, ${3 * p}, ${4 * p}, …`;
}

function remainder(n, p) {
  const q = Math.floor(n / p);
  return `${n} ÷ ${p} = ${q} R ${n % p}`;
}

// The student clicked number n. Changes s and returns { ok, message }.
// ok false means a mistake: nothing changed except the mistake count.
export function clickNumber(s, n) {
  const { kind, p } = s.step;
  if (kind === 'done' || kind === 'rest') return { ok: true, message: null, changed: false };

  if (s.crossed.has(n)) {
    const by = s.crossed.get(n);
    const why = by === 1 ? '1 is not prime.' : `It is a multiple of ${by}.`;
    return { ok: true, message: `${n} is already crossed out. ${why}`, changed: false };
  }
  if (s.primes.has(n)) {
    if (kind === 'cross' && n === p) {
      s.mistakes++;
      return { ok: false, message: `${p} is prime, so keep it. Its only factors are 1 and ${p}. Cross out the multiples bigger than ${p}.` };
    }
    return { ok: true, message: `${n} is prime. It stays green.`, changed: false };
  }

  if (kind === 'one') {
    if (n === 1) {
      s.crossed.set(1, 1);
      s.step = { kind: 'find', p: 2 };
      return { ok: true, message: '1 is crossed out.', changed: true };
    }
    s.mistakes++;
    return { ok: false, message: 'Not yet. Start with 1, in the top left corner.' };
  }

  if (kind === 'find') {
    const want = nextOpen(s);
    if (n === want) {
      s.primes.add(n);
      s.step = p * p <= LAST ? { kind: 'cross', p } : { kind: 'rest' };
      return { ok: true, message: `Yes! ${n} is prime.`, changed: true };
    }
    s.mistakes++;
    if (n > want) return { ok: false, message: `${n} is not the smallest. There is a smaller number that is not crossed out or green.` };
    return { ok: false, message: `Look again for the smallest number still open.` };
  }

  // kind === 'cross'
  if (n % p === 0) {
    s.crossed.set(n, p);
    return { ok: true, message: null, changed: true };
  }
  s.mistakes++;
  return { ok: false, message: `${n} is not a multiple of ${p}: ${remainder(n, p)}. Only cross out multiples of ${p}.` };
}

// The student pressed Done for a crossing-out step.
export function finishStep(s) {
  const { kind, p } = s.step;
  if (kind !== 'cross') return { ok: false, left: [] };
  const left = remaining(s, p);
  if (left.length) {
    s.mistakes++;
    const count = left.length === 1 ? 'is 1 more multiple' : `are ${left.length} more multiples`;
    return { ok: false, left, message: `Not yet. There ${count} of ${p} to cross out.` };
  }
  s.step = { kind: 'find', p: SIEVE_PRIMES[SIEVE_PRIMES.indexOf(p) + 1] ?? AFTER };
  return { ok: true, left: [], message: `All the multiples of ${p} are crossed out.` };
}

// The last step: everything still open turns green.
export function highlightRest(s) {
  if (s.step.kind !== 'rest') return [];
  const added = [];
  for (let n = 2; n <= LAST; n++) {
    if (!s.crossed.has(n) && !s.primes.has(n)) {
      s.primes.add(n);
      added.push(n);
    }
  }
  s.step = { kind: 'done' };
  return added;
}
