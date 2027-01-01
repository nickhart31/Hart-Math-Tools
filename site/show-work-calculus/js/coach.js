// What Delta says, and the words beside each step. No DOM, unit tested.
import { derivativeRule } from '../../calculus-steps/js/functions.js';
import { inU } from './chain.js';
import { MOVES, isOne, PIECE, judge, likeGroups, nextMove, powerOf, ruleOf, stageOf, stepOf, sumText, sup, termText } from './work.js';

const MINUS = '−';
const num = (n) => (n < 0 ? MINUS + Math.abs(n) : String(n));
const pick = (rng, list) => list[Math.floor(rng() * list.length) % list.length];
const list = (words) => (words.length < 3 ? words.join(' and ') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`);
const labelOf = (move) => MOVES.find((m) => m.id === move).label;

export const titleOf = (step) => ({ product: 'Use the product rule', quotient: 'Use the quotient rule', chain: 'Use the chain rule', back: 'Put the inside back' })[step.move] ?? (step.from.form === 'comp' ? 'Multiply, and write it in front' : null) ?? labelOf(step.move);
export const taskFor = (problem) => `Find ${problem.name}′(x).`;

/** What a finished step did, and why. */
export function noteFor({ move, from, stages }) {
  switch (move) {
    case 'rewrite': return 'An x on the bottom is the same as an x with a negative exponent. Now the power rule works on it.';
    case 'terms': {
      const rules = new Set(from.terms.map((t) => ruleOf(t).id));
      return ['Each term has its own derivative, and a number in front just stays there.', rules.has('power') && 'Power rule: bring the exponent down, then take 1 off it.', rules.has('constant') && 'A number alone never changes, so its derivative is 0.'].filter(Boolean).join(' ');
    }
    case 'product': return '(fg)′ = f′g + fg′. Each piece takes a turn being differentiated while the other one stays the same.';
    case 'quotient': return '(f/g)′ = (f′g − fg′)/g². The order on top matters, because of the minus.';
    case 'chain': return '(f(u))′ = f′(u) · u′. Differentiate the outside and leave the inside alone. Then multiply by the derivative of the inside.';
    case 'back': return 'u was only a short name for the inside. The answer needs to be about x.';
    case 'numbers': if (from.form === 'comp') return 'The number from the outside multiplies the derivative of the inside. The inside itself stays the same.';
      return `The two numbers in each term are multiplied. ${from.terms.some((t) => !t.by) ? 'The 0 is dropped. ' : ''}${from.terms.some(isOne) ? 'x⁰ is 1, because x³ ÷ x³ is x⁰ and anything divided by itself is 1. ' : ''}${from.terms.some((t) => t.of?.f === 'x' && t.of.p === 2) ? 'x¹ is just x.' : ''}`.trim();
    case 'expand': return `Every term in one set of parentheses multiplies every term in the other.${stages[0].boxes.some((b) => b.work.some((q) => q.part === 'p')) ? ' When powers of x are multiplied, their exponents are added.' : ''}${stages[0].boxes.some((b) => b.work.some((q) => q.part === 'p' && !q.want)) ? ' x⁰ is 1.' : ''}${from.bottom ? ' The bottom stays as it is.' : ''}`;
    case 'minus': return 'A minus in front of parentheses changes the sign of every term inside.';
    case 'combine': return `${stages[0].groups.map((g) => list(g.map((i) => termText(from.terms[i])))).join('; ')}: like terms match in everything but the number, so their numbers add.`;
    default: return 'A negative exponent means 1 over that power. The number in front stays on top.';
  }
}

/** What to do now, for the line under the board. */
export function promptFor(w) {
  if (w.phase === 'done') return 'Solved and checked.';
  const stage = stageOf(w);
  if (!stage) return 'What would you do next?';
  const { from } = stepOf(w);
  if (stage.kind === 'rules') return `Which rule does ${termText(from.terms[stage.at])} use?`;
  if (stage.kind === 'like') return 'Tap the terms that are alike.';
  if (stage.chain) return stage.slots.length ? 'Tap what it is multiplied by.' : 'Build the chain rule: tap the two pieces to multiply.';
  if (stage.kind === 'build') return stage.slots.length ? 'Tap the piece that goes next.' : `Build the ${stage.quotient ? 'quotient' : 'product'} rule: tap the pieces in order.`;
  return {
    inside: 'Tap the inside. It gets the name u.', ones: 'What is x⁰?', outside: 'Write u for the inside. What is the outside?', links: 'Find f′(u) and u′.', back: 'Tap what goes back in place of u.', front: 'What goes in front?',
    rewrite: 'What exponent does each x get?', bring: from.terms?.some((t) => t.fs && powerOf(t)) ? 'Write each derivative, not multiplied yet. Tap a number to move it.' : 'Write each derivative. Don’t multiply yet.', pieces: 'Find f′ and g′, one term at a time.', numbers: 'What does each term make?',
    expand: 'What does each pair make?', minus: 'Tap each sign to pick + or −.', sums: 'What does each group make?', positive: 'Write each one as a fraction.',
  }[stage.name];
}

// [which way to look, the move] for the next step.
function pickHints(e) {
  const move = nextMove(e);
  const press = `Pick ${labelOf(move)}.`;
  switch (move) {
    case 'rewrite': return ['There is an x on the bottom of a fraction. Is there another way to write 1/x² as a power of x?', `${press} 1/x² is x⁻².`];
    case 'terms': return ['These are terms added or subtracted, so each one can have its derivative taken by itself.', press];
    case 'product': return ['Two pieces with x in them are multiplied. Which rule is for that?', press];
    case 'quotient': return ['One piece is divided by another. Which rule is for a fraction like this?', press];
    case 'chain': return ['One function is inside another. What would you work out first if you knew x, and what comes after that?', press];
    case 'back': return ['The answer still has a u in it, and the problem was about x.', press];
    case 'numbers': if (e.form === 'comp') return ['Two parts are multiplied. Their numbers can be multiplied and written in front.', press];
      return ['Some terms still have two numbers to multiply, or a 0 to drop.', press];
    case 'expand': return ['There are parentheses next to each other. What does that tell you to do?', press];
    case 'minus': return ['Look at the minus in front of the parentheses. It belongs to everything inside.', press];
    case 'combine': return [`Are any two terms here the same kind? Look at ${list(likeGroups(e.terms)[0].map((i) => termText(e.terms[i])))}.`, press];
    default: return ['The answer still has a negative exponent. Answers are usually written without them.', press];
  }
}
const RULE_TEXT = {
  power: 'The power rule is for a power of x, with or without a number in front.', constant: 'With no x in it, a number never changes. That is the constant rule.',
  exponential: 'The x is the exponent, so this is the exponential rule.', log: 'This is a logarithm, so it uses the logarithm rule.', trig: 'This is one of the six trig functions, so it uses a trig rule.',
};
const signHint = (a, b) => ((a < 0) === (b < 0) ? 'The signs are the same, so it is positive.' : 'The signs are different, so it is negative.');
/** Which box a hint is about: the first one that is marked wrong, or else the first that isn't right yet. */
export function hintBox(w) {
  const stage = stageOf(w);
  if (stage?.kind !== 'boxes') return null;
  return stage.boxes.find((b) => w.bad.includes(b.id) && judge(b, w.vals[b.id])) ?? stage.boxes.find((b) => judge(b, w.vals[b.id])) ?? null;
}
function boxHints(box) {
  const { how, want, v } = box;
  if (how === 'outside') return ['Cover the inside with your finger, and write u in its place.', `Type ${inU(sumText(want))}.`];
  // The outside is explained with u instead of x.
  return v ? partHints(box).map(inU) : partHints(box);
}
function partHints(box) {
  const { how, term, want, a, b } = box;
  const text = term && termText(term);
  const answer = box.type === 'num' ? num(want) : box.type === 'sign' ? want : sumText(want);
  switch (how) {
    case 'flip': return ['Moving x from the bottom to the top changes the sign of its exponent.', `${text} has x${sup(-want)} on the bottom, so the exponent is ${answer}.`];
    case 'down': return ['The power rule starts by bringing the old exponent down in front.', `The exponent in ${text} is ${answer}, so type ${answer} in front.`];
    case 'less': return ['The new exponent is 1 less than the old one.', `${num(term.fs[0].p)} ${MINUS} 1 is ${answer}.`];
    case 'd': {
      if (!term.fs.length) return ['How fast does a number alone change?', `It never changes, so the derivative of ${text} is 0.`];
      const [{ f, p }] = term.fs;
      if (f === 'x') return p === 1 ? [`Think of ${text} as a line. What is its slope?`, `The derivative of ${text} is ${answer}.`]
        : [`Use the power rule on ${text}. What comes down, and what is the new exponent?`, `The ${p} comes down to multiply ${num(term.k)}, and the exponent becomes ${p - 1}.`, `The derivative of ${text} is ${answer}.`];
      const r = derivativeRule(f);
      return [RULE_TEXT[ruleOf(term).id], `The rule is ${r.left.text} = ${r.right.text}.${Math.abs(term.k) === 1 ? '' : ' The number in front stays.'}`, `Type ${answer}.`];
    }
    case '*': return ['Multiply the two numbers. What comes after them stays the same.', `${signHint(box.k, term.k)} ${Math.abs(box.k)} times ${Math.abs(term.k)} is ${Math.abs(box.k * term.k)}.`, `Type ${answer}.`];
    case 'x': {
      const [p, q] = [powerOf(a), powerOf(b)];
      return [`That box is ${termText(a)} times ${termText(b)}.`, `${signHint(a.k, b.k)} Multiply ${Math.abs(a.k)} by ${Math.abs(b.k)}${p && q ? `, and add the exponents: ${p} + ${q}` : ''}.`, `Type ${answer}.`];
    }
    case 'one': return ['Think of x³ ÷ x³. Taking away the exponents makes it x⁰. What is anything divided by itself?', 'x⁰ is 1. Type 1.'];
    case 'neg': return ['Taking away a term is the same as adding its opposite.', `The opposite of ${text} has a ${answer === '+' ? 'plus' : 'minus'}. Pick ${answer}.`];
    case '+': { const [{ calc }] = box.work; return ['Add only the numbers in front.', `${calc.map((n, i) => (i && n < 0 ? `(${num(n)})` : num(n))).join(' + ')} is ${num(calc.reduce((m, n) => m + n, 0))}.`, `Type ${answer}.`]; }
    case 'top': return ['The number isn’t part of the power, so it stays on top.', `Type ${answer} on top.`];
    default: return ['A negative exponent means 1 over that power. What power goes on the bottom?', `Type ${answer} on the bottom.`];
  }
}
/** Delta's hints for what the student is doing now: one that points the way, and then closer, until the last one says it. */
export function hintsFor(w) {
  const stage = stageOf(w);
  if (!stage) return w.phase === 'done' ? [] : pickHints(w.expr);
  const { from } = stepOf(w);
  if (stage.kind === 'rules') {
    const t = from.terms[stage.at];
    return [`Look at what is happening to the x in ${termText(t)}. Is it the bottom of a power, an exponent, inside a function, or not there at all?`, `${RULE_TEXT[ruleOf(t).id]} Pick ${ruleOf(t).label}.`];
  }
  if (stage.kind === 'like') {
    const g = stage.groups.find((_, i) => !stage.found.includes(i));
    return ['Like terms have the same letters, powers and functions. Only the numbers in front can be different.', `Tap ${list(g.map((i) => termText(from.terms[i])))}.`];
  }
  if (stage.name === 'inside') {
    const [{ f }] = from.t.fs;
    return [f === 'x' ? 'The inside is what is raised to the power.' : f === 'e' || f === 'exp' ? 'The inside is the exponent.' : `The inside is what ${f} is taken of.`, `Tap ${sumText(from.inner)}.`];
  }
  if (stage.name === 'back') return ['u was a name for something. Which line says what it is?', `Tap ${sumText(from.inner)}.`];
  if (stage.kind === 'build') {
    const { slots, quotient } = stage;
    if (stage.chain) return ['The chain rule is f′(u) times u′: the derivative of the outside, times the derivative of the inside.', `Tap ${PIECE[slots[0] === 'O' ? 'U' : 'O']}.`];
    const n = slots.length;
    const next = n === 4 ? 'g' : n % 2 ? { F: 'g', g: 'F', f: 'G', G: 'f' }[slots[n - 1]] : n === 0 ? 'F' : ['F', 'g'].includes(slots[0]) ? 'f' : 'F';
    return [quotient ? 'The quotient rule is f′g minus fg′, all over g squared.' : 'The product rule is f′g plus fg′.', `Tap ${PIECE[next]}.`];
  }
  const box = hintBox(w);
  return box ? boxHints(box) : ['Every box looks right.', 'Press Check.'];
}

// ---- What Delta says ----

export function greeting(problem, rng = Math.random) {
  const look = { power: 'Every term is a power of x or a number.', basic: 'Look at each term: what kind of function is it?', product: 'Two pieces are multiplied together.', quotient: 'One piece is divided by another.', chain: 'One function is inside another.' }[problem.type];
  return `${pick(rng, ['New problem!', 'Here’s a fresh one.', 'Let’s try this one.'])} ${look} Pick a move to start.`;
}
export function answerRight(step, { tries = 0, streak = 0 } = {}, rng = Math.random) {
  if (tries) return pick(rng, ['You stuck with it, and you got it!', 'You worked it out!']);
  return streak >= 3 ? `That’s ${streak} in a row!` : pick(rng, ['That step is right!', 'Yes, that works.', 'Nice work.']);
}
export function answerWrong(why, tries, rng = Math.random) {
  const start = tries > 1 ? ['This one’s tricky, and you’re still at it.', 'Keep going, each try teaches you something.'] : ['Not quite, but good try.', 'So close!'];
  return `${pick(rng, start)} ${why}${tries > 1 ? ' Press Hint if you’d like some help.' : ''}`;
}
export const solvedWords = (misses, rng = Math.random) => `${pick(rng, ['That’s the derivative, and you showed every step!', 'You did it, with all the work to prove it!'])} ${misses ? 'You kept trying until you got it, and that’s how people get good at math.' : 'Every step was right the first time!'}`;
export const ALL_DONE = 'This one’s finished, every step! Press New problem for another one.';
export const OUT_OF_HINTS = 'That’s all my hints for this part. Give it a try!';
export const STILL_THERE = 'Take your time. If you’d like some help, press Hint.';
export const START_OVER = 'Back to the start. Undo brings your work back.';
