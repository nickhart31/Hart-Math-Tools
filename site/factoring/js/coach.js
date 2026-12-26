// What Delta says, and the words beside each step. No DOM, unit tested.
import { current, gcd, linearText, num, pairsOf, polyText, primesOf, readNumber, termsOf } from './factor.js';

const pick = (rng, all) => all[Math.floor(rng() * all.length)];

/** The heading of a step. */
export function titleOf(step) {
  switch (step.kind) {
    case 'common': return step.again ? 'Is there another common factor?' : 'Look for a common factor';
    case 'product': return 'Multiply a · c';
    case 'primes': return `Prime factor ${Math.abs(step.product)}`;
    case 'pairs': return `List factor pairs of ${num(step.product)}`;
    case 'split': return 'Split the middle term';
    case 'group': return 'Factor each group';
    default: return 'Write the factors';
  }
}

/** What to do now, for the line under the board. */
export function promptFor(work) {
  const step = current(work);
  if (work.done) return 'Factored and checked.';
  switch (step.kind) {
    case 'common': return step.g ? `Divide every term by ${step.g}.` : 'What is the biggest number that goes into every term?';
    case 'product': return 'Multiply the first number by the last number.';
    case 'primes': return `Which primes multiply to ${Math.abs(step.product)}?`;
    case 'pairs': return step.found.length ? `Does a pair add to ${num(step.poly.b)}? Tap it, or list another pair.` : `Type two numbers that multiply to ${num(step.product)}, and their sum.`;
    case 'split': return `Write ${linearText({ x: step.poly.b, n: 0 }) || '0x'} as two terms, using your pair.`;
    case 'group': return 'Take a common factor out of each group.';
    default: return 'Write the factored form.';
  }
}

/** What a finished step did. */
export function noteFor(step, answer) {
  const { a, b } = step.poly;
  switch (step.kind) {
    case 'common': return step.none ? 'No number bigger than 1 goes into every term.' : `Every term was divided by ${step.g}, and the ${step.g} stays in front.`;
    case 'product': return 'The first number isn\'t 1, so the pair has to multiply to a · c, not only to c.';
    case 'primes': return `Every factor of ${Math.abs(step.product)} is made from these primes.${step.product < 0 ? ' The minus sign comes back in the pairs.' : ''}`;
    case 'pairs': return step.product > 0 ? `The product is positive, so both numbers have the same sign. The sum is ${b < 0 ? 'negative, so both are negative' : 'positive, so both are positive'}.`
      : 'The product is negative, so one number is positive and the other is negative.';
    case 'split': return 'The two terms add back to the middle term, so nothing has changed.';
    case 'group': return `Both groups have (${linearText(step.inside)}) in them, so it can come out of both.`;
    default: return a === 1 && answer && answer[0].n === answer[1].n ? 'Both factors are the same, so this is a perfect square.' : 'Multiply the factors back to check.';
  }
}

/** Delta's hints for what the student is doing now: a question, then the move. */
export function hintsFor(work) {
  const step = current(work);
  const { a, b, c } = step.poly;
  switch (step.kind) {
    case 'common': {
      if (step.g) {
        const k = termsOf(step.poly).find((t) => Math.abs(readNumber(work.vals[t])) !== Math.abs(step.poly[t] / step.g)) ?? 'a';
        const n = Math.abs(step.poly[k]);
        return [`The ${step.g} is outside now. What is left of each term?`, `${n} ÷ ${step.g} = ${n / step.g}.`];
      }
      const g = gcd(a, b, c);
      return ['Try 2, then 3, then 5. Does one of them go into every number?', g > 1 ? `Every number can be divided by ${g}.` : 'Nothing bigger than 1 goes into every number. Press No common factor.'];
    }
    case 'product': return ['a is the number in front of x², and c is the number with no x.', `Multiply ${a} · ${c < 0 ? `(${num(c)})` : c}.`];
    case 'primes': return ['Start small. Does 2 go in? Does 3? Whatever is left gets split the same way.', `${Math.abs(step.product)} = ${primesOf(step.product).join(' · ')}.`];
    case 'pairs': {
      const signs = step.product < 0 ? `The product is negative, so the signs are different. ${b ? `The sum is ${b < 0 ? 'negative' : 'positive'}, so the bigger one is ${b < 0 ? 'negative' : 'positive'}.` : ''}`
        : `The product is positive and the sum is ${b < 0 ? 'negative, so both numbers are negative' : 'positive, so both numbers are positive'}.`;
      if (step.found.some(([m, n]) => m + n === b)) return [`Look down the sums. Which one is ${num(b)}?`];
      const [m, n] = pairsOf(step.product).find((p) => p[0] + p[1] === b);
      const primes = primesOf(step.product);
      return [signs.trim(), primes.length > 1 ? `Put the primes ${primes.join(', ')} into two groups and multiply each group. That gives you a pair.` : 'The only factors are 1 and the number itself.', `Try ${num(m)} and ${num(n)}.`];
    }
    case 'split': return ['Your pair adds to the middle number, so it can take its place.', `Write ${num(step.pair[0])} and ${num(step.pair[1])} in front of the two x's.`];
    case 'group': {
      const [m, n] = step.pair;
      const g = gcd(a, m);
      const h = gcd(n, c) * (n < 0 ? -1 : 1);
      return ['Each group has a common factor. What is left in the parentheses has to match.', `Take ${linearText({ x: g, n: 0 })} out of the first group and ${num(h)} out of the second.`, `Both parentheses are ${linearText({ x: a / g, n: m / g })}.`];
    }
    default: {
      const front = work.outer > 1 ? ` The ${work.outer} from the start goes in front.` : '';
      if (a === 1) return [`Each number in your pair goes with an x.${front}`, `Use ${step.pair.map((n) => (n < 0 ? num(n) : `+${n}`)).join(' and ')}.`];
      return [`What both groups share is one factor. What you took out makes the other.${front}`, `The factors are ${linearText(step.group.inside)} and ${linearText(step.group.out)}.`];
    }
  }
}

export const greeting = (poly) => `Let's factor ${polyText(poly)}. First, is there a number that goes into every term?`;
export function answerRight(step, { tries = 0, streak = 0 } = {}, rng = Math.random) {
  if (tries) return pick(rng, ['You stuck with it, and you got it!', 'You worked it out!']);
  return streak >= 3 ? `That's ${streak} in a row!` : pick(rng, ['That\'s right!', 'Yes, that works.', 'Nice work.']);
}
export function answerWrong(why, tries, rng = Math.random) {
  const start = tries > 1 ? ['This one\'s tricky, and you\'re still at it.', 'Keep going.'] : ['Not quite, but good try.', 'So close!'];
  return `${pick(rng, start)} ${why}${tries > 1 ? ' Press Hint if you\'d like some help.' : ''}`;
}
export const solvedWords = (misses) => `Factored! ${misses ? 'You kept trying until you got it, and that\'s how people get good at math.' : 'Every step was right the first time!'}`;
export const ALL_DONE = 'This one\'s finished, every step! Press New problem for another one.';
export const OUT_OF_HINTS = 'That\'s all my hints for this part. Give it a try!';
export const START_OVER = 'Back to the start. Undo brings your work back.';
