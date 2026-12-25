// v4 Equation Steps: what Delta, the coach, says. No DOM here, so the tests can run it in Node.
//
// Each step (from steps.js) carries its own two hints: a question that points the way, then the
// move itself. Delta also greets each new problem, cheers the answer, and answers a pick.

const pick = (rng, list) => list[Math.floor(rng() * list.length) % list.length];
/** Board HTML as plain words: a fraction becomes a/b, and the tags go. */
export function plain(html) {
  let s = String(html ?? '');
  const frac = /<span class="es-frac[^"]*"><span>((?:(?!<span class="es-frac)[\s\S])*?)<\/span><span>((?:(?!<span class="es-frac)[\s\S])*?)<\/span><\/span>/;
  for (let i = 0; i < 20 && frac.test(s); i++) {
    s = s.replace(frac, (m, top, den) => {
      const t = top.replace(/<[^>]+>/g, '');
      const d = den.replace(/<[^>]+>/g, '');
      return `${/^\w+$/.test(t) ? t : `(${t})`}/${/^\w+$/.test(d) ? d : `(${d})`}`;
    });
  }
  return s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
}

const FRACTION = '<span class="es-frac[^"]*"><span>(?:(?!</?span)[^])*</span><span>(?:(?!</?span)[^])*</span></span>';
const SIGNED_FRACTION = new RegExp(`\\(?(?:[−+]\\s?)?\\(?[−+]?${FRACTION}[).,:;?]*`, 'g');
/** Words with math in them, as text or HTML, where a line never ends between a sign and its number. */
export const keepSigns = (words) => String(words ?? '')
  .replace(SIGNED_FRACTION, (m) => `<span class="v4-together">${m}</span>`) // a line can end beside a stacked fraction, whatever is there
  .replace(/([−+]) (?=[\w(<])/g, '$1\u00a0');

/** Delta's two hints for a step to come: a question, then the move. */
export function hintsFor(step) {
  if (!step) return [];
  return [step.hint?.ask, step.hint?.tell].filter(Boolean).map(plain);
}

export const OUT_OF_HINTS = 'That\'s all my hints for this step. Give it a try!';
export const ALL_DONE = 'This one\'s finished, every step! Press New problem for another one.';

/** What the problem asks for, written at the top of the board. */
export const taskFor = (eq) => `Solve for ${eq.solveFor}.`;

/** Delta's hello for a new problem. first: the first step. mode: 'pick' or 'read'. */
export function greeting(eq, first, mode, fractions, rng = Math.random) {
  const x = eq.solveFor;
  let look;
  if (first?.id === 'distribute') look = 'I see parentheses. What could you do about those first?';
  else if (first?.id === 'combine') look = 'Before moving anything, see if a side can be made simpler.';
  else if (first?.id === 'clear') look = 'Fractions! You can clear them out, or keep them and work with them. Either way works.';
  else if (first?.id === 'add-x') look = `${x} is on both sides. The goal is to get ${x} on one side, by itself.`;
  else look = `The goal is to get ${x} by itself. What's being done to ${x}?`;
  if (eq.literal) look = `The other letters stand for numbers, so treat them the same way. ${look}`;
  if (fractions && first?.id !== 'clear') look += ' There are fractions here: you can keep them, or clear them at any step.';
  const how = mode === 'pick' ? 'Pick a move for each step, and I\'ll write it out.' : 'Press Next step to see each line.';
  return `${pick(rng, ['New problem!', 'Here\'s a fresh one.', 'Let\'s try this one.'])} ${look} ${how}`;
}

/** What Delta says to a pick. choice: { kind, why }; others: the labels of other good moves. */
export function answerPick(choice, others, rng = Math.random) {
  if (choice.kind === 'wrong') return `Not quite. ${plain(choice.why)} Pick again.`;
  if (choice.kind === 'meh') return `${plain(choice.why)} Press Undo to take it back, or keep going.`;
  const yes = pick(rng, ['Good move!', 'Yes, that works.', 'Nice choice.', 'That\'s a good one.']);
  return others.length ? `${yes} ${plain(others.join(' or '))} would work too.` : yes;
}

/** Something to say once a step is written, or '' for nothing. */
export function cheer(step, hinted, i, rng = Math.random) {
  if (!step) return '';
  if (step.check) return pick(rng, ['Both sides match, so the answer is right. Great work!', 'It checks out! Solved and checked.']);
  if (step.solution) return pick(rng, ['Not every equation has one answer. You found out what this one does!', 'When the variable cancels out, what\'s left tells you.']);
  if (step.id === 'clear') return 'No more fractions! The rest is whole numbers.';
  if (hinted) return pick(rng, ['You got it!', 'That\'s the move!', 'Nice, just like the hint!']);
  if (i % 3 === 0) return pick(rng, ['Keep going, you\'re doing great.', 'One step at a time. Nice and neat.']);
  return '';
}

export const SHOW_ALL = 'Here\'s the whole thing. Read it from the top: can you say why each line follows from the one above?';
export const START_OVER = 'Back to the start. Want to try it on paper first, then check each step?';
export const UNDONE = 'Taken back. Pick another move.';
export const UNWIPED = 'Your work is back, right where you left it.';
export const SWITCHED = 'Clearing the fractions from here. Multiply every term by the LCD and the rest is whole numbers.';
