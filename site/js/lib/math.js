// Pure math helpers shared by the tools. No DOM code here, so they can be unit tested with Node.

/** Greatest common divisor of two integers. */
export function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}

/** Least common multiple of two integers (0 if either is 0). */
export function lcm(a, b) {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a / gcd(a, b) * b);
}

/** GCD and LCM of a list of integers. */
export function gcdList(nums) {
  return nums.reduce((acc, n) => gcd(acc, n));
}

export function lcmList(nums) {
  return nums.reduce((acc, n) => lcm(acc, n));
}

/** Prime factorization of an integer >= 2, as [[prime, exponent], ...]. */
export function primeFactors(n) {
  if (!Number.isSafeInteger(n) || n < 2) {
    throw new RangeError('Enter a whole number of 2 or more.');
  }
  const factors = [];
  for (let p = 2; p * p <= n; p += p === 2 ? 1 : 2) {
    let exp = 0;
    while (n % p === 0) {
      n /= p;
      exp++;
    }
    if (exp > 0) factors.push([p, exp]);
  }
  if (n > 1) factors.push([n, 1]);
  return factors;
}

export function isPrime(n) {
  if (!Number.isSafeInteger(n) || n < 2) return false;
  const f = primeFactors(n);
  return f.length === 1 && f[0][1] === 1;
}

/**
 * Real or complex roots of ax^2 + bx + c = 0.
 * Returns { discriminant, roots: [{ re, im }, ...] }.
 */
export function solveQuadratic(a, b, c) {
  if (a === 0) {
    if (b === 0) throw new RangeError('a and b cannot both be 0.');
    return { discriminant: null, roots: [{ re: -c / b, im: 0 }] };
  }
  const d = b * b - 4 * a * c;
  const twoA = 2 * a;
  if (d > 0) {
    const s = Math.sqrt(d);
    return { discriminant: d, roots: [{ re: (-b + s) / twoA, im: 0 }, { re: (-b - s) / twoA, im: 0 }] };
  }
  if (d === 0) {
    return { discriminant: d, roots: [{ re: -b / twoA, im: 0 }] };
  }
  const s = Math.sqrt(-d);
  return {
    discriminant: d,
    roots: [
      { re: -b / twoA, im: s / Math.abs(twoA) },
      { re: -b / twoA, im: -s / Math.abs(twoA) },
    ],
  };
}

/** Reduce a fraction; returns [numerator, denominator] with a positive denominator. */
export function simplifyFraction(num, den) {
  if (den === 0) throw new RangeError('The denominator cannot be 0.');
  const g = gcd(num, den) || 1;
  const sign = den < 0 ? -1 : 1;
  return [(sign * num) / g, (sign * den) / g];
}

/** Round to a sensible number of decimals for display. */
export function fmt(x, digits = 6) {
  if (Number.isInteger(x)) return String(x);
  return String(Number(x.toFixed(digits)));
}
