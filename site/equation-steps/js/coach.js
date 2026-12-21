// Equation Steps: what Delta, the coach, says. No DOM here, so the tests can run it in Node.
//
// Each step on the board says which move it is (step.move, set by equations.js and
// derivatives.js). For the next step to come, Delta has two hints: first a question that points
// the way, then the move itself and why it works. Delta also greets each new problem and cheers
// the answer.

const MINUS = '\u2212';
const num = (n) => (n < 0 ? MINUS + Math.abs(n) : String(n));
const pick = (rng, list) => list[Math.floor(rng() * list.length) % list.length];
const sideName = (s) => (s === 'L' ? 'left' : 'right');
const other = (s) => (s === 'L' ? 'R' : 'L');

// [question, statement] for one move.
function equationHints(move, step) {
  switch (move.id) {
    case 'distribute': {
      const ks = move.ks.map(num);
      const k = ks.length > 1 ? ks.slice(0, -1).join(', ') + ' and ' + ks.at(-1) : ks[0];
      const negative = move.ks.some((n) => n < 0);
      return [
        `See the parentheses? What should the ${k} in front do to each term inside?`,
        `Distribute: multiply the ${k} by every term inside the parentheses.`
          + (negative ? ' The number in front is negative, so every sign inside flips.' : '')
          + ' That clears the parentheses, so the terms can be combined and moved.',
      ];
    }
    case 'combine':
      return [
        'Look at each side on its own. Is there more than one x term, or more than one plain number, on the same side?',
        'Combine like terms: add the x terms together and the numbers together, on each side. Fewer terms means fewer moves later.',
      ];
    case 'add-x': {
      const keep = sideName(move.side);
      const clear = sideName(other(move.side));
      return [
        'There are x terms on both sides. Which side has fewer x\'s, and how could you clear them off that side?',
        `${move.take ? 'Subtract' : 'Add'} ${move.amount} ${move.take ? 'from' : 'to'} both sides. That clears the x's off the ${clear} side, so x is only on the ${keep} side. Doing the same thing to both sides keeps the equation balanced.`,
      ];
    }
    case 'add': {
      const xSide = move.from[move.side === 'L' ? 'left' : 'right'];
      const n = Math.abs(move.n);
      return [
        `On the ${sideName(move.side)} side, ${xSide}, what number is with the x term? What would undo it?`,
        move.n < 0
          ? `Subtract ${n} from both sides. Subtracting ${n} undoes adding ${n}, so the x term is left by itself.`
          : `Add ${n} to both sides. Adding ${n} undoes taking away ${n}, so the x term is left by itself.`,
      ];
    }
    case 'mul':
      return [
        `x is being divided by ${move.n}. What's the opposite of dividing?`,
        `Multiply both sides by ${move.n}. Multiplying undoes dividing, so the ${move.n} on the bottom cancels out.`,
      ];
    case 'div':
      return [
        `x is being multiplied by ${num(move.n)}. What undoes multiplying?`,
        `Divide both sides by ${num(move.n)}. Dividing undoes multiplying: ${num(move.n)} divided by ${num(move.n)} is 1, which leaves 1x.`
          + (move.n < 0 ? ' Divide by the negative number too, so x comes out positive.' : ''),
      ];
    case 'drop-zero':
      return [
        'Look at the 0 in that line. Does adding 0 change anything?',
        'Adding 0 doesn\'t change a value, so drop the 0 and write the line again more neatly.',
      ];
    case 'one-x':
      return [
        'Is 1x any different from x?',
        'No: 1x means one x, so write it as just x. That gives the answer.',
      ];
    case 'flip':
      return [
        'The answer has the number first. Does it mean the same thing written the other way round?',
        'Yes. An equation means the same either way round, so write x first. Then the answer is easy to read.',
      ];
    case 'check-in':
      return [
        'There\'s an answer. How could you be sure it\'s right?',
        `Check it: put ${num(move.x)} in for every x in the first line. If both sides come out the same, ${num(move.x)} is right.`,
      ];
    case 'check-parens':
      return [
        'Order of operations: what gets worked out first?',
        'Parentheses first. Work out what\'s inside them on each side.',
      ];
    case 'check-times':
      return [
        'What comes before adding and subtracting in the order of operations?',
        `${move.fraction ? 'Multiply and divide' : 'Multiply'} before you add or subtract.`,
      ];
    case 'check-add':
      return [
        'Only adding and subtracting are left. What does each side come to?',
        'Add up each side, so each side is one number. If they match, the answer works.',
      ];
    default:
      return [`What would you do next? Look at the note: "${step.note}".`, step.note];
  }
}

function derivativeHints(move, step) {
  const top = (rule) => (rule === 'product' ? 'first piece' : 'top');
  const bottom = (rule) => (rule === 'product' ? 'second piece' : 'bottom');
  switch (move.id) {
    case 'rule':
      if (move.rule === 'power') {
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
        `Use the power rule on each term of ${move.which === 'fp' ? 'f' : 'g'}: bring the exponent down and take 1 off. A plain number goes to 0.`,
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

/** Delta's two hints for step i of a problem: a question, then the move and why. */
export function hintsFor(eq, i) {
  const step = eq.steps[i];
  if (!step) return [];
  const move = step.move || { id: '' };
  return eq.kind === 'derivative' ? derivativeHints(move, step) : equationHints(move, step);
}

/** What Delta says when the hints for a step run out. */
export const OUT_OF_HINTS = 'That\'s all my hints for this step. Give it a try, then press Next step to see it written out.';
export const ALL_DONE = 'This one\'s finished, every step! Press New problem for another one.';

/** What the problem asks for, written at the top of the board. */
export function taskFor(eq) {
  if (eq.kind === 'derivative') return `Find the derivative of ${eq.type === 'power' ? 'f' : 'h'}(x).`;
  return 'Solve for x.';
}

/** Delta's hello for a new problem. */
export function greeting(eq, rng = Math.random) {
  const first = eq.steps[1]?.move?.id;
  let look;
  if (eq.kind === 'derivative') {
    look = 'Look at how the function is built. Is it a sum of powers of x, two pieces multiplied, or one piece divided by another? That tells you which rule to use.';
  } else if (first === 'distribute') {
    look = 'I see parentheses. What could you do about those first?';
  } else if (first === 'combine') {
    look = 'Before moving anything, see if a side can be made simpler.';
  } else if (first === 'add-x') {
    look = 'x is on both sides. The goal is to get x on one side, by itself.';
  } else {
    look = 'The goal is to get x by itself. What\'s being done to x?';
  }
  return `${pick(rng, ['New problem!', 'Here\'s a fresh one.', 'Let\'s try this one.'])} ${look} Press Hint any time you want help with the next step.`;
}

/** Something to say after step i is written, or '' for nothing. hinted: a hint was asked for it. */
export function cheer(eq, i, hinted, rng = Math.random) {
  const step = eq.steps[i];
  if (!step) return '';
  if (step.done) return pick(rng, ['Both sides match, so the answer is right. Great work!', 'It checks out! Solved and checked.']);
  if (step.answer) {
    if (eq.kind === 'derivative') return pick(rng, ['There\'s the derivative, boxed. Nice work!', 'Done! That\'s the derivative.']);
    const next = eq.steps[i + 1];
    return `There's the answer, boxed!${next ? ' Now check it: put it back in and see if both sides match.' : ''}`;
  }
  if (hinted) return pick(rng, ['You got it, that\'s the move.', 'Yes! That\'s the step we talked about.', 'Nice, just like the hint said.']);
  if (i % 3 === 0) return pick(rng, ['Keep going, you\'re doing great.', 'One step at a time. Nice and neat.', 'Good. Can you say the next step before you press the button?']);
  return '';
}

/** What Delta says for the other buttons. */
export const SHOW_ALL = 'Here\'s the whole thing. Read it from the top: can you say why each line follows from the one above?';
export const START_OVER = 'Back to the start. Want to try it on paper first, then check each step?';
