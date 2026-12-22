// Equation Steps: what Delta, the coach, says. No DOM here, so the tests can run it in Node.
//
// Each step on the board says which move it is (step.move, set by equations.js). For the next
// step to come, Delta has two hints: first a question that points the way, then the move itself
// and why it works. Delta also greets each new problem and cheers
// the answer.

const pick = (rng, list) => list[Math.floor(rng() * list.length) % list.length];
const sideName = (s) => (s === 'L' ? 'left' : 'right');
const other = (s) => (s === 'L' ? 'R' : 'L');

// [question, statement] for one move.
function equationHints(move, step, x) {
  switch (move.id) {
    case 'distribute': {
      const { ks } = move;
      const k = ks.length > 1 ? ks.slice(0, -1).join(', ') + ' and ' + ks.at(-1) : ks[0];
      const { negative } = move;
      return [
        `See the parentheses? What should the ${k} in front do to each term inside?`,
        `Distribute: multiply the ${k} by every term inside the parentheses.`
          + (negative ? ' What is in front is negative, so every sign inside flips.' : '')
          + ' That clears the parentheses, so the terms can be combined and moved.',
      ];
    }
    case 'combine':
      return move.literal ? [
        'Look at each side on its own. Do any two terms have exactly the same letters?',
        'Combine like terms: terms with exactly the same letters can be added together, and so can plain numbers. Fewer terms means fewer moves later.',
      ] : [
        `Look at each side on its own. Is there more than one ${x} term, or more than one plain number, on the same side?`,
        `Combine like terms: add the ${x} terms together and the numbers together, on each side. Fewer terms means fewer moves later.`,
      ];
    case 'add-x': {
      const keep = sideName(move.side);
      const clear = sideName(other(move.side));
      return [
        `There are ${x} terms on both sides. Which side has fewer ${x}'s, and how could you clear them off that side?`,
        `${move.take ? 'Subtract' : 'Add'} ${move.amount} ${move.take ? 'from' : 'to'} both sides. ${move.cancels ? `That clears every ${x} off both sides.` : `That clears the ${x}'s off the ${clear} side, so ${x} is only on the ${keep} side.`} Doing the same thing to both sides keeps the equation balanced.`,
      ];
    }
    case 'add': {
      const xSide = move.from[move.side === 'L' ? 'left' : 'right'];
      const n = move.amount;
      return [
        `On the ${sideName(move.side)} side, ${xSide}, what else is with the ${x} term? What would undo it?`,
        move.take
          ? `Subtract ${n} from both sides. Subtracting ${n} undoes adding ${n}, so it is gone from that side.`
          : `Add ${n} to both sides. Adding ${n} undoes taking away ${n}, so it is gone from that side.`,
      ];
    }
    case 'mul':
      return [
        `${x} is being divided by ${move.amount}. What's the opposite of dividing?`,
        `Multiply both sides by ${move.amount}. Multiplying undoes dividing, so the ${move.amount} on the bottom cancels out.`,
      ];
    case 'div':
      return [
        `${x} is being multiplied by ${move.amount}. What undoes multiplying?`,
        `Divide both sides by ${move.amount}. Dividing undoes multiplying: ${move.amount} divided by ${move.amount} is 1, which leaves 1${x}.`
          + (move.take ? ` Divide by the negative too, so ${x} comes out positive.` : ''),
      ];
    case 'drop-zero':
      return [
        'Look at the 0 in that line. Does adding 0 change anything?',
        'Adding 0 doesn\'t change a value, so drop the 0 and write the line again more neatly.',
      ];
    case 'one-x':
      return [
        `Is 1${x} any different from ${x}?`,
        `No: 1${x} means one ${x}, so write it as just ${x}. That gives the answer.`,
      ];
    case 'flip':
      return [
        `${x} is on the right. Does it mean the same thing written the other way round?`,
        `Yes. An equation means the same either way round, so write ${x} first. Then the answer is easy to read.`,
      ];
    case 'check-in':
      return [
        'There\'s an answer. How could you be sure it\'s right?',
        `Check it: put ${move.x} in for every ${x} in the first line. If both sides come out the same, ${move.x} is right.`,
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
        'Add up each side. If the two sides match, the answer works.',
      ];
    case 'verdict':
      return [
        `Every ${x} canceled out. Is ${move.left} true or false? Could any value of ${x} change that?`,
        move.solution === 'all'
          ? `${move.left} is always true, whatever ${x} is. So every number works: there are infinitely many solutions.`
          : `${move.left} is never true, whatever ${x} is. So no number works: there is no solution.`,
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
  return equationHints(move, step, eq.solveFor);
}

/** What Delta says when the hints for a step run out. */
export const OUT_OF_HINTS = 'That\'s all my hints for this step. Give it a try, then press Next step to see it written out.';
export const ALL_DONE = 'This one\'s finished, every step! Press New problem for another one.';

/** What the problem asks for, written at the top of the board. */
export function taskFor(eq) {
  return `Solve for ${eq.solveFor}.`;
}

/** Delta's hello for a new problem. */
export function greeting(eq, rng = Math.random) {
  const first = eq.steps[1]?.move?.id;
  const x = eq.solveFor;
  let look;
  if (first === 'distribute') {
    look = 'I see parentheses. What could you do about those first?';
  } else if (first === 'combine') {
    look = 'Before moving anything, see if a side can be made simpler.';
  } else if (first === 'add-x') {
    look = `${x} is on both sides. The goal is to get ${x} on one side, by itself.`;
  } else {
    look = `The goal is to get ${x} by itself. What's being done to ${x}?`;
  }
  if (eq.literal) look = `Solve for ${x}. The other letters stand for numbers, so treat them the same way. ${look}`;
  return `${pick(rng, ['New problem!', 'Here\'s a fresh one.', 'Let\'s try this one.'])} ${look} Press Hint any time you want help with the next step.`;
}

/** Something to say after step i is written, or '' for nothing. hinted: a hint was asked for it. */
export function cheer(eq, i, hinted, rng = Math.random) {
  const step = eq.steps[i];
  if (!step) return '';
  if (step.done) return pick(rng, ['Both sides match, so the answer is right. Great work!', 'It checks out! Solved and checked.']);
  if (step.verdict) return pick(rng, ['Not every equation has one answer. You found out what this one does!', 'That\'s it. When the variable cancels out, what\'s left tells you.']);
  if (step.answer) {
    const next = eq.steps[i + 1];
    return `There's the answer, boxed!${next ? ' Now check it: put it back in and see if both sides match.' : ''}`;
  }
  if (hinted) return pick(rng, ['You got it!', 'That\'s the move!', 'Nice, just like the hint!', 'Yes! Well done.']);
  if (i % 3 === 0) return pick(rng, ['Keep going, you\'re doing great.', 'One step at a time. Nice and neat.', 'Good. Can you say the next step before you press the button?']);
  return '';
}

/** What Delta says for the other buttons. */
export const SHOW_ALL = 'Here\'s the whole thing. Read it from the top: can you say why each line follows from the one above?';
export const START_OVER = 'Back to the start. Want to try it on paper first, then check each step?';
