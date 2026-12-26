// Showing Work v2: what Delta says, and the words beside each step. No DOM here, so the tests can run
// it in Node. The rules' own messages (work.js) say what is wrong with a step; Delta adds the encouragement.
import { factorOf, hasLetter, isZero, sideText, termText } from '../../js/lib/terms.js';
import { SIDES, columns, current, isolated, resultCells } from '../../showing-work/js/work.js';
import { makeStep, nextMove, solvedState } from '../../equation-steps-v4/js/steps.js';
import { hintsFor as stepHints, praiseFor } from '../../equation-steps-v4/js/coach.js';
import { canceled } from './steps.js';

const pick = (rng, list) => list[Math.floor(rng() * list.length) % list.length];
const list = (words) => (words.length < 3 ? words.join(' and ') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`);
const sideName = (s) => (s === 'L' ? 'left' : 'right');
const signed = (t) => (t.v.p < 0 ? '' : '+') + termText(t);

/** The words beside a finished step: what was done, and why it is allowed. */
export function summaryFor(line) {
  const { op } = line;
  switch (op.move) {
    case 'distribute': {
      const fs = SIDES.flatMap((s) => line[s].filter((t) => t.k === 'g').map((t) => termText(factorOf(t))));
      return `Multiply ${list([...new Set(fs)])} by every term inside the parentheses, signs and all.`;
    }
    case 'combine':
      return op.groups.map((g) => `${list(g.idx.map((i) => termText(line[g.side][i])))} are like terms on the ${sideName(g.side)} side, so they add together.`).join(' ');
    case '*': return 'Every term on both sides is multiplied by the same thing, so the sides stay equal.';
    case '/': return 'Every term on both sides is divided by the same thing, so the sides stay equal.';
    default: {
      const pairs = canceled(line).map(({ side, i }) => {
        const t = columns(line[side], line.literal)[i];
        return `${termText(t)} and ${signed(op.cells[side].find((c) => c.i === i).t)} add to 0.`;
      });
      return `${pairs.join(' ')} The same thing is done to both sides, so they stay equal.`.trim();
    }
  }
}

/** The words beside No solution or Infinitely many solutions. */
export function verdictSummary(w) {
  const line = current(w);
  const left = `${sideText(line.L)} = ${sideText(line.R)}`;
  return line.verdict === 'all' ? `${left} is always true, so every value of ${w.v} works.` : `${left} is never true, so no value of ${w.v} works.`;
}

export const OUT_OF_HINTS = 'That\'s all my hints for this part. Give it a try!';

/** Two hints for what the student is doing now: one that points the way, then one that says what to do. */
export function hintsFor(w) {
  const line = current(w);
  const st = { L: line.L, R: line.R };
  if (w.phase === 'pick') {
    if (isolated(line, w.v)) return [`${w.v} is by itself. Press Check my work.`];
    if (solvedState(st, w.v) === 'gone') {
      return [`${w.v} is gone from both sides. Read what is left: ${sideText(line.L)} = ${sideText(line.R)}. Is that true or false?`,
        'If it is always true, every value works: infinitely many solutions. If it is never true, there is no solution.'];
    }
    const move = nextMove(st, w.v, 'clear');
    return stepHints(move && makeStep(st, w.v, move));
  }
  if (w.phase === 'combine') {
    const like = SIDES.map((s) => [s, line[s].filter((t, i) => t.k !== 'g' && !isZero(t) && line[s].some((q, j) => j !== i && q.k === t.k && !isZero(q)))]).find(([, ts]) => ts.length);
    if (!like) return [];
    const [s, ts] = like;
    const same = ts.filter((t) => t.k === ts[0].k);
    return ['Like terms are on the same side of the = sign and have the same letters. Numbers with no letter go together too.',
      `On the ${sideName(s)} side, ${list(same.map((t) => termText(t)))} are like terms. Click them, then press Next.`];
  }
  if (w.phase === 'place') {
    const sum = w.move === '+' || w.move === '-';
    if (!sum) {
      const x = SIDES.flatMap((s) => line[s]).find((t) => hasLetter(t.k, w.v));
      return [`Pick a number that leaves ${w.v} with no number in front, or gets rid of a fraction.`,
        w.move === '/' && x ? `The ${w.v} term is ${termText(x)}. Divide both sides by the number multiplying ${w.v}, and keep its sign.` : 'Use a number every bottom number divides into. Type the same one on both sides.'];
    }
    const terms = SIDES.flatMap((s) => (line[s].length > 1 ? line[s].map((t) => ({ s, t })) : [])).filter(({ t }) => t.k !== 'g' && !isZero(t));
    const fits = terms.find(({ t }) => (w.move === '+' ? t.v.p < 0 : t.v.p > 0));
    const size = fits && termText({ ...fits.t, v: { ...fits.t.v, p: Math.abs(fits.t.v.p) } });
    return [`Which term do you want to turn into 0? ${w.move === '+' ? 'Adding' : 'Subtracting'} the same amount makes it cancel.`,
      fits ? `${w.move === '+' ? 'Add' : 'Subtract'} ${size}: type ${size} under ${termText(fits.t)}, and under its like term (or in the empty box) on the other side.`
        : `Nothing here cancels when you ${w.move === '+' ? 'add' : 'subtract'}. Press Different move and try the opposite.`];
  }
  if (w.phase === 'result') {
    const asks = SIDES.flatMap((s) => resultCells(line, s).filter((c) => c.ask && c.term).map((c) => ({ ...c, s })));
    const c = asks.find((q) => w.bad.includes(q.id)) ?? asks.find((q) => !String(w.vals[q.id] ?? '').trim()) ?? asks[0];
    if (!c) return [];
    const { op } = line;
    const at = columns(line[c.s], line.literal)[c.i];
    const under = op.cells?.[c.s].find((q) => q.i === c.i)?.t ?? op.cells?.[c.s][0]?.t;
    const work = {
      distribute: () => `${termText(factorOf(at))} times ${termText(at.items[Number(c.id.split('_')[1])])}`,
      combine: () => sideText(op.groups.find((g) => g.side === c.s && g.idx.includes(c.i)).idx.map((i) => line[c.s][i])),
      '*': () => `${termText(c.factor ? factorOf(at) : at)} times ${termText(under)}`,
      '/': () => `${termText(c.factor ? factorOf(at) : at)} divided by ${termText(under)}`,
    }[op.move]?.() ?? (at && !isZero(at) ? sideText([at, under]) : `nothing, with ${signed(under)} under it`);
    return [`Take one box at a time. The ${sideName(c.s)} side has ${work}. What does that make?`, `${work.startsWith('nothing') ? 'That box' : work} is ${termText(c.term)}, so type ${termText(c.term)} there.`];
  }
  return [];
}

/** Delta's hello for a new problem. */
export function greeting(eq, rng = Math.random) {
  const x = eq.solveFor ?? 'x';
  const all = [...eq.left, ...eq.right];
  const look = all.some((t) => t.k === 'g') ? 'I see parentheses.'
    : SIDES.every((s) => eq[s === 'L' ? 'left' : 'right'].some((t) => hasLetter(t.k, x))) ? `${x} is on both sides.` : `The goal is to get ${x} by itself.`;
  return `${pick(rng, ['New problem!', 'Here\'s a fresh one.', 'Let\'s try this one.'])} ${look} Pick a move, then type your work on the board.`;
}

/** What Delta says when a step is right. tries: how many wrong tries it took. streak: steps right first time in a row. */
export function answerRight(line, { tries = 0, streak = 0 } = {}, rng = Math.random) {
  const yes = tries ? pick(rng, ['You stuck with it, and you got it!', 'You worked it out!'])
    : streak >= 3 ? `That's ${streak} in a row!` : pick(rng, ['That line is right!', 'Yes, that works.', 'Nice work.']);
  const id = { '+': 'add', '-': 'add', '/': 'div' }[line.op.move] ?? line.op.move;
  const label = line.op.cells ? SIDES.flatMap((s) => line.op.cells[s].map((c) => termText(c.t))).join(' ')
    : SIDES.flatMap((s) => line[s].filter((t) => t.k === 'g').map((t) => termText(factorOf(t)))).join(' ');
  const useless = (line.op.move === '+' || line.op.move === '-') && !canceled(line).length;
  return `${yes} ${useless ? 'Both sides are still equal, but nothing canceled out. Keep going, or press Undo and try another move.' : praiseFor({ id, label })}`.trim();
}

/** What Delta says to a wrong try. why: what the rules say is wrong with it. */
export function answerWrong(why, tries, rng = Math.random) {
  const start = tries > 1 ? ['This one\'s tricky, and you\'re still at it.', 'Keep going, each try teaches you something.'] : ['Not quite, but good try.', 'So close!'];
  return `${pick(rng, start)} ${why}${tries > 1 ? ' Press Hint if you\'d like some help.' : ''}`;
}

/** What Delta says when the problem is solved. */
export function solvedWords(w, misses, rng = Math.random) {
  const what = current(w).verdict ? 'Not every equation has one answer, and you found out what this one does!'
    : pick(rng, ['Solved, and you showed every step!', 'You did it, with all the work to prove it!']);
  return `${what} ${misses ? 'You kept trying until you got it, and that\'s how people get good at math.' : 'Every step was right the first time!'}`;
}

export const ALL_DONE = 'This one\'s finished, every step! Press New problem for another one.';
export const STILL_THERE = 'Take your time. If you\'d like some help, press Hint.';
export const START_OVER = 'Back to the start. Want to try it a different way this time?';
export const UNWIPED = 'Your work is back, right where you left it.';
