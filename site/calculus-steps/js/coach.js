// Calculus Steps: what Delta, the coach, says. No DOM here, so the tests can run it in Node.
//
// Each step on the board says which move it is (step.move, set by derivatives.js). For the next
// step to come, Delta has two hints: first a question that points the way, then the move itself
// and why it works. Delta also greets each new problem and cheers
// the answer.

import { derivativeRule, FUNCTION_WORDS } from './functions.js';

// Why each function's rule is what it is, in a sentence.
const WHY = {
  e: 'eˣ is the one function that is its own derivative.',
  exp: 'An exponential keeps its shape and picks up the ln of its base: (2ˣ)′ = 2ˣ ln 2.',
  ln: 'The slope of ln x at any x is 1 over x.',
  log: 'log_b x is ln x divided by ln b, so its derivative is 1/x divided by ln b.',
  sin: 'Where sine climbs fastest, cosine is at its top.',
  cos: 'Cosine starts by going down, so its derivative is negative sine. The "co" functions (cos, cot, csc) all get a minus.',
  tan: 'tan x is sin x over cos x; the quotient rule turns that into 1/cos²x, which is sec²x.',
  cot: 'cot x is cos x over sin x; the quotient rule gives −1/sin²x, which is −csc²x. A "co" function, so a minus.',
  sec: 'sec x is 1/cos x, so its derivative is sin x/cos²x, which is sec x tan x.',
  csc: 'csc x is 1/sin x, so its derivative is −cos x/sin²x, which is −csc x cot x. A "co" function, so a minus.',
};

const pick = (rng, list) => list[Math.floor(rng() * list.length) % list.length];

// [question, statement] for one move.
function derivativeHints(move, step) {
  const top = (rule) => (rule === 'product' ? 'first piece' : 'top');
  const bottom = (rule) => (rule === 'product' ? 'second piece' : 'bottom');
  switch (move.id) {
    case 'rule':
      if (move.rule === 'fn' && move.fn !== 'x') {
        const r = derivativeRule(move.fn);
        return [
          `This problem has ${FUNCTION_WORDS[move.fn]} in it. What's the derivative of ${move.fn === 'exp' ? 'bˣ' : move.fn === 'log' ? 'log_b x' : FUNCTION_WORDS[move.fn]}?`,
          `${r.left.text} = ${r.right.text}. ${WHY[move.fn]}`,
        ];
      }
      if (move.rule === 'power' || move.rule === 'fn') {
        return [
          'Each term is a number times a power of x. Which rule takes the derivative of a power of x?',
          'The power rule: bring the exponent down in front, then take 1 off the exponent. Write the rule at the top so you can follow it.',
        ];
      }
      if (move.rule === 'product') {
        return [
          'This is two pieces multiplied together. Which rule is for a product?',
          'The product rule: (fg)′ = f′g + fg′. Each piece takes a turn being differentiated while the other one stays the same.',
        ];
      }
      return [
        'This is one expression divided by another. Which rule is for a fraction like this?',
        'The quotient rule: (f/g)′ = (f′g − fg′) / g². To remember it: low d-high minus high d-low, over low squared. The order on top matters because of the minus.',
      ];
    case 'neg-exp':
      return [
        'There\'s an x in the bottom of a fraction. How could you write 1/x² as a power of x?',
        'Write it with a negative exponent: 1/x² is x⁻². Then the power rule works on it like any other term.',
      ];
    case 'bring-down':
      return [
        `Start with the first term, ${move.first}. What's its exponent, and where does it go?`,
        `Bring each exponent down in front to multiply, then take 1 off the exponent. ${move.first} turns into ${move.firstD} once you multiply.`
          + (move.constant ? ' A plain number has no x, so it doesn\'t change at all: its derivative is 0.' : ''),
      ];
    case 'pr-multiply':
      return [
        'Each term now has two numbers in front. What do they multiply to?',
        'Multiply the numbers in front of each term.'
          + (move.constant ? ' Drop the 0 that came from the plain number.' : '')
          + (move.linear ? ' x⁰ is 1, so that term is just a number.' : ''),
      ];
    case 'neg-frac':
      return [
        'The answer has negative exponents. How would you write x⁻³ without the negative?',
        'A negative exponent means 1 over that power: x⁻³ is 1/x³. Answers are usually written that way.',
      ];
    case 'piece':
      if (move.which === 'f' || move.which === 'g') {
        const where = move.which === 'f' ? top(move.rule) : bottom(move.rule);
        return [
          move.rule === 'product'
            ? `Which two pieces are being multiplied? What's the ${where}?`
            : `What's in the ${where} of the fraction?`,
          `${move.which} is the ${where}: ${move.of}. Writing each piece out on its own makes the rule easy to fill in.`,
        ];
      }
      return [
        `How do you find the derivative of ${move.which === 'fp' ? 'f' : 'g'} = ${move.of}?`,
        (move.kinds || ['x']).every((k) => k === 'x')
          ? `Use the power rule on each term of ${move.which === 'fp' ? 'f' : 'g'}: bring the exponent down and take 1 off. A plain number goes to 0.`
          : `Take the derivative of each term of ${move.which === 'fp' ? 'f' : 'g'} by its own rule, and keep the number in front. A plain number goes to 0.`,
      ];
    case 'each-term':
      return [
        `Start with ${move.first}. Which rule does it use, and what happens to the number in front?`,
        'Take each term\'s derivative by its own rule. The number in front just stays and multiplies.'
          + (move.constant ? ' A plain number on its own has derivative 0.' : ''),
      ];
    case 'tidy':
      return [
        'What\'s left to do with the numbers in front of each part?',
        'Multiply each number by what\'s in its parentheses, and tidy up the signs: a minus times a minus is a plus.',
      ];
    case 'plug':
      return move.rule === 'product'
        ? ['You have f, f′, g and g′. Where does each one go in f′g + fg′?',
          'Put each piece into the rule: f′ times g, plus f times g′. Keep each piece in parentheses so nothing gets lost.']
        : ['You have f, f′, g and g′. Where does each one go in (f′g − fg′) / g²?',
          'Put the pieces into the rule: f′ times g, minus f times g′, all over g squared. Keep the parentheses, most of all after the minus.'];
    case 'mult-out':
      return move.rule === 'product'
        ? ['Each part is two sets of parentheses multiplied. How do you multiply them out?',
          'Multiply every term in the first set by every term in the second, for each part. Then you can see which terms are alike.']
        : ['Look at the top. How do you multiply out each pair of parentheses?',
          'Multiply out each part of the top, term by term, and leave the bottom as it is. Keep the second part in parentheses: the minus belongs to all of it.'];
    case 'minus':
      return [
        'There\'s a minus in front of the parentheses. What does it do to each term inside?',
        'Take away every term in the parentheses: the minus changes the sign of each one. Forgetting this is the most common slip with the quotient rule.',
      ];
    case 'combine':
      return [
        `Look${move.top ? ' at the top' : ''}. Are any terms the same power of x?`,
        'Combine like terms: add the terms with the same power of x. Then the answer is as simple as it gets.',
      ];
    default:
      return [`What would you do next? Look at the note: "${step.note}".`, step.note];
  }
}

// What each integral rule undoes, for the hints.
const UNDO = {
  x: 'The derivative of xⁿ⁺¹ is (n + 1)xⁿ, so dividing by n + 1 undoes it.',
  inv: 'The derivative of ln|x| is 1/x.',
  ln: 'The derivative of x ln x − x is ln x + 1 − 1, which is ln x.',
  log: 'log_b x is ln x / ln b, and ln b is just a number.',
  e: 'eˣ is its own derivative, so it is its own integral too.',
  exp: 'The derivative of bˣ is bˣ ln b, so the integral divides by ln b.',
  sin: 'The derivative of −cos x is sin x.',
  cos: 'The derivative of sin x is cos x.',
  tan: 'tan x is sin x / cos x: the top is minus the derivative of the bottom, which gives a log.',
  cot: 'cot x is cos x / sin x: the top is the derivative of the bottom, which gives ln|sin x|.',
  sec: 'This one is a rule to remember; you can check it by taking the derivative of the answer.',
  csc: 'Like the sec x rule, with a minus because csc is a "co" function.',
};
const INT_NAME = { x: 'xⁿ', inv: '1/x', ln: 'ln x', log: 'log_b x', e: 'eˣ', exp: 'bˣ', sin: 'sin x', cos: 'cos x', tan: 'tan x', cot: 'cot x', sec: 'sec x', csc: 'csc x' };

function integralHints(move) {
  switch (move.id) {
    case 'int-rule':
      return [
        `What function has ${INT_NAME[move.fn]} as its derivative? That's its integral.`,
        `Write the rule for ∫${INT_NAME[move.fn]} dx. ${UNDO[move.fn]}`,
      ];
    case 'int-each':
      return [
        `Start with ${move.first}. Which rule does it use, and what happens to the number in front?`,
        'Integrate each term by its own rule; the number in front stays and multiplies.'
          + (move.definite ? ' Between limits, write it in brackets with the limits. No + C: it would cancel when you subtract.'
            : ' Add + C at the end: a constant has derivative 0, so any constant could be there.'),
      ];
    case 'int-tidy':
      return [
        'Can the numbers in front be simplified?',
        'Multiply each number in front by its part, and cancel what divides out (like 12 · x⁴/4 = 3x⁴).',
      ];
    case 'int-plug':
      return [
        'You have the antiderivative. What do you do with the two limits?',
        `Put in the top limit, ${move.b}, then the bottom limit, ${move.a}, and take the second away from the first: F(${move.b}) − F(${move.a}).`,
      ];
    case 'int-evaluate':
      return [
        'What do the two parts come to when you subtract?',
        'Subtract and simplify. That number is the shaded area on the graph'
          + (move.negative ? ', with area under the x-axis counted as negative, so this one is negative.' : '.'),
      ];
    default:
      return ['What would you do next?', ''];
  }
}

/** Delta's two hints for step i of a problem: a question, then the move and why. */
export function hintsFor(eq, i) {
  const step = eq.steps[i];
  if (!step) return [];
  const move = step.move || { id: '' };
  return eq.kind === 'integral' ? integralHints(move, step) : derivativeHints(move, step);
}

/** What Delta says when the hints for a step run out. */
export const OUT_OF_HINTS = 'That\'s all my hints for this step. Give it a try, then press Next step to see it written out.';
export const ALL_DONE = 'This one\'s finished, every step! Press New problem for another one.';

/** What the problem asks for, written at the top of the board. */
export function taskFor(eq) {
  if (eq.kind === 'integral') {
    return eq.limits ? `Find the integral of f(x) from ${eq.limits[0].text} to ${eq.limits[1].text}.` : 'Find the integral of f(x).';
  }
  return `Find the derivative of ${eq.type === 'power' || eq.type === 'basic' ? 'f' : 'h'}(x).`;
}

/** Delta's hello for a new problem. */
export function greeting(eq, rng = Math.random) {
  const look = eq.kind === 'integral'
    ? `Look at each term and ask: what function has this as its derivative?${eq.limits ? ' The graph shows the area this integral finds.' : ''}`
    : 'Look at how the function is built. Is it a sum of terms, two pieces multiplied, or one piece divided by another? That tells you which rule to use.';
  return `${pick(rng, ['New problem!', 'Here\'s a fresh one.', 'Let\'s try this one.'])} ${look} Press Hint any time you want help with the next step.`;
}

/** Something to say after step i is written, or '' for nothing. hinted: a hint was asked for it. */
export function cheer(eq, i, hinted, rng = Math.random) {
  const step = eq.steps[i];
  if (!step) return '';
  if (step.answer && eq.kind === 'integral') return eq.limits ? 'There\'s the area, boxed. Nice work!' : 'There\'s the integral, boxed, + C and all. Nice work!';
  if (step.answer) return pick(rng, ['There\'s the derivative, boxed. Nice work!', 'Done! That\'s the derivative.']);
  if (hinted) return pick(rng, ['You got it, that\'s the move.', 'Yes! That\'s the step we talked about.', 'Nice, just like the hint said.']);
  if (i % 3 === 0) return pick(rng, ['Keep going, you\'re doing great.', 'One step at a time. Nice and neat.', 'Good. Can you say the next step before you press the button?']);
  return '';
}

/** What Delta says for the other buttons. */
export const SHOW_ALL = 'Here\'s the whole thing. Read it from the top: can you say why each line follows from the one above?';
export const START_OVER = 'Back to the start. Want to try it on paper first, then check each step?';
