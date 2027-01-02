// Showing Work v3: what Delta says, and the words beside each step. No DOM here, so the tests can run
// it in Node. The rules' own messages (work.js) say what is wrong with a step; Delta adds the encouragement.
import { add, factorOf, hasLetter, isZero, minusTerm, sideText, termText } from '../../js/lib/terms.js';
import { SIDES, columns, current, isolated, resultCells } from '../../showing-work/js/work.js';
import { makeStep, nextMove, solvedState } from '../../equation-steps-v4/js/steps.js';
import { hintsFor as stepHints, praiseFor } from '../../equation-steps-v4/js/coach.js';
import { canType, gcd, lcdOf, leftOf, numberAt, scratchWork, size, stageOf } from './build.js';
import { canceled } from './cancels.js';
import { makes, openLines, sumText, touched } from './margin.js';
import { amountFor, amounts, choosing, isWaiting, needsTap, sheetsOf } from './steps.js';
import { doneText, pairText, sumBoxes, termAt } from './sums.js';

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
        if (op.move === '-') return `Taking ${termText(t)} away from ${termText(t)} leaves 0.${t.v.p < 0 ? ` Subtracting ${termText(t)} is the same as adding ${termText(minusTerm(t))}.` : ''}`;
        return `The opposite of ${termText(t)} is ${termText(op.cells[side].find((c) => c.i === i).t)}, and they add to 0.`;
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

const splitOf = (n) => { let d = Math.floor(Math.sqrt(n)); while (n % d) d--; return [n / d, d]; };

// Hints for the in-between work: what the lines v4 writes there are for, then what goes where.
function stageHints(w, stage) {
  const line = current(w);
  switch (stage.kind) {
    case 'one': {
      const { t } = stage.groups.find(({ s, i }) => !String(stage.vals[s + i] ?? '').trim()) ?? stage.groups[0];
      return [`Something is multiplying (${sideText(t.items)}), even with no number written. What number times a term leaves the same size?`,
        `Type 1. ${termText(t)} is the same as ${t.v.p < 0 ? '\u2212' : ''}1(${sideText(t.items)}).`];
    }
    case 'share': {
      const g = stage.groups.find(({ s, i, n }) => !Array.from({ length: n }, (_, j) => `${s}${i}_${j}`).every((id) => stage.done.includes(id)));
      const [f, items] = [factorOf(line[g.s][g.i]), line[g.s][g.i].items];
      const left = items.filter((_, j) => !stage.done.includes(`${g.s}${g.i}_${j}`)).map((t) => termText(t));
      return ['A number right in front of parentheses multiplies every term inside, not only the first one. Its sign goes with it.',
        `Tap ${stage.done.includes(`${g.s}${g.i}f`) ? '' : `${signed(f)}, and then `}${list(left)}.`];
    }
    case 'like': {
      const g = stage.groups.find((q, n) => !stage.found.includes(n));
      return ['Like terms have the same letters, and numbers with no letter are like each other. They have to be on the same side of the = sign.',
        `On the ${sideName(g.s)} side, tap ${list(g.idx.map((i) => termText(line[g.s][i])))}.`];
    }
    case 'spread': {
      const id = Object.keys(stage.wants).find((q) => !String(stage.vals[q] ?? '').trim()) ?? Object.keys(stage.wants)[0];
      const over = line.op.move === '/';
      return [over ? 'Dividing a whole side divides every term in it, not only the one with the variable.' : 'Every term on both sides gets multiplied, even the ones with no fraction, or the sides stop being equal.',
        `Type ${termText(stage.wants[id])} ${over ? 'under' : 'in front of'} ${termText(line[id[0]][Number(id.slice(1))])}.`];
    }
    default: {
      const pair = stage.pairs?.find((p) => !p.cut);
      if (pair) {
        const t = columns(line[pair.s], line.literal)[pair.i];
        const under = line.op.cells[pair.s].find((c) => c.i === pair.i).t;
        return [line.op.move === '-' ? 'A number take away itself is 0. Do you see a pair like that, one above the other?' : 'A number and its opposite add to 0. Do you see a pair like that, one above the other?', `Tap ${termText(t)}, then ${doneText(under, line.op.move)} under it.`];
      }
      if (stage.splitting) {
        const { id, n } = stage.splitting;
        const { c, top } = numberAt(stage, id);
        const shared = Math.max(...c[top ? 'bottoms' : 'tops'].map((f) => gcd(leftOf(f), n)));
        const [a, b] = shared > 1 && shared < n ? [n / shared, shared] : splitOf(n);
        return [`Any numbers that multiply to ${n} will do. One that is also ${top ? 'on the bottom' : 'on the top'} helps most. Type one, and there is a box for the next.`, `${a} \u00b7 ${b} is ${n}, so type ${a} and ${b}.`];
      }
      for (const c of stage.cells) {
        for (const a of c.tops) {
          const b = c.bottoms.find((q) => (a.label ? a.to === undefined : gcd(leftOf(a), leftOf(q)) > 1));
          if (b) {
            // Nothing the same yet: split the one that isn't what they share.
            const [m, n] = [leftOf(a), leftOf(b)];
            const by = gcd(m, n);
            if (c.splits && !a.label && m !== n) {
              const which = m !== by && a.to === undefined ? m : n;
              if ((which === m ? a : b).to === undefined) return [`What number goes into both ${m} and ${n}? Split a number so it shows.`, `Tap ${which} and write it as ${which / by} \u00b7 ${by}.`];
            }
            const [x, y] = a.label ? [termText(a.label), termText(b.label)] : [leftOf(a), leftOf(b)];
            return ['A number on the top cancels with one on the bottom of the same fraction when something goes into both.', `Tap ${x} on the top, then ${y} on the bottom.`];
          }
        }
      }
      return stage.typed ? ['Is there a number bigger than 1 that goes into both the top and the bottom?', 'There isn\u2019t one, so press It\u2019s already simplified.'] : [];
    }
  }
}

// Which term to turn into 0, as v4 would pick it: { s, t }, or undefined.
function bestTerm(w) {
  const line = current(w);
  const move = nextMove({ L: line.L, R: line.R }, w.v, 'clear');
  const step = move && ['add', 'add-x'].includes(move.id) ? makeStep({ L: line.L, R: line.R }, w.v, move) : null;
  if (!step) return undefined;
  const want = termText(minusTerm(step.term));
  const s = move.side ?? move.from;
  return line[s].filter((t) => termText(t) === want).map((t) => ({ s, t }))[0];
}
function sumHints(w) {
  const line = current(w);
  if (!w.tap) {
    const best = bestTerm(w);
    return best ? [`What is keeping ${w.v} from being by itself on one side? Tap that term.`, `Tap ${termText(best.t)} on the ${sideName(best.s)} side.`]
      : ['Is there a term you could turn into 0?', 'Press Undo, and see what else you could do.'];
  }
  const t = termAt(w, w.tap);
  const by = amountFor(w);
  if (!w.zero && w.move === '-') return [`Taking away what is there leaves nothing. What do you take away from ${termText(t)} to get 0?`, `Type ${termText(by)}, with its sign: ${pairText([t, minusTerm(by)], '-')} = 0.`];
  if (!w.zero) return [`Opposites are the same distance from 0, on different sides. What do you add to ${termText(t)} to get 0?`, `The opposite of ${termText(t)} is ${termText(by)}, so type ${termText(by)}.`];
  const other = w.tap[0] === 'L' ? 'R' : 'L';
  const [box] = sumBoxes(w, other);
  return ['An equation stays balanced when you do the same thing to both sides.', `Type ${termText(by)} ${box?.t ? `under ${termText(box.t)}` : 'at the end'} on the ${sideName(other)} side.`];
}

// The hint in the middle: how to start, without the answer. a and b are what is added, multiplied or divided, and how says which.
function startHint(a, b, how) {
  const [p, q] = [a, b].map((t) => termText(size(t)));
  const same = (a.v.p < 0) === (b.v.p < 0);
  if (isZero(a) || isZero(b)) return how === '*' ? 'What is anything times 0?' : how === '/' ? 'What is 0 divided by anything?' : 'Adding 0 changes nothing.';
  if (how === '*' || how === '/') {
    const sign = `${same ? 'The signs are the same, so the answer is positive.' : 'One is negative and one is positive, so the answer is negative.'}`;
    if (how === '*') return `${sign} Now multiply ${p} by ${q}.`;
    const [n, d] = [Math.abs(a.v.p), Math.abs(b.v.p)];
    return `${sign} ${a.v.q === 1 && b.v.q === 1 && n % d && gcd(n, d) > 1 ? `Now look for a number that goes into both ${n} and ${d}.` : `Now divide ${p} by ${q}.`}`;
  }
  return same ? `They have the same sign, so add ${p} and ${q}. Keep the sign.` : `They have different signs, so find how far apart ${p} and ${q} are. Keep the sign of the one further from 0.`;
}

/** Hints for what the student is doing now: one that points the way, one with how to start when there is something to work out, and then one that says what to do. */
export function hintsFor(w) {
  const line = current(w);
  const st = { L: line.L, R: line.R };
  if (w.phase === 'pick') {
    if (isolated(line, w.v)) return [`${w.v} is by itself. Press Check my work.`];
    if (solvedState(st, w.v) === 'gone') {
      if (!choosing(w)) return [`${w.v} is gone from both sides. What does each side add up to?`, 'Pick Combine like terms.'];
      return [`${w.v} is gone from both sides. Read what is left: ${sideText(line.L)} = ${sideText(line.R)}. Is that true or false?`,
        'If it is always true, every value works: infinitely many solutions. If it is never true, there is no solution. It can\u2019t have just one.'];
    }
    const move = nextMove(st, w.v, 'clear');
    const best = bestTerm(w);
    if (best) return [`What is keeping ${w.v} from being by itself on one side? You can turn it into 0.`, `Pick Add to both sides or Subtract from both sides, and then tap ${termText(best.t)}.`];
    return stepHints(move && makeStep(st, w.v, move));
  }
  if (w.phase === 'place') {
    if (w.hidden) return [`Something is multiplying ${w.v}, even with no number written. What number times ${w.v} is still ${w.v}?`, `Type 1. \u2212${w.v} is the same as \u22121${w.v}.`];
    if (w.move === '+' || w.move === '-') return sumHints(w);
    const st = solvedState({ L: line.L, R: line.R }, w.v) ? null : nextMove({ L: line.L, R: line.R }, w.v, 'clear');
    const move = st && ['div', 'clear'].includes(st.id) ? makeStep({ L: line.L, R: line.R }, w.v, st) : null;
    if (!move) return [`Multiplying or dividing works best when ${w.v} is by itself on one side with a number.`, 'Press Undo, and see what else you could do first.'];
    // Multiplying or dividing by −1 both turn −x into x.
    const other = st.id === 'div' ? '/' : '*';
    const minusOne = SIDES.some((s) => line[s].some((t) => t.k === w.v && t.v.p === -1 && t.v.q === 1));
    if (w.move !== other && !minusOne) return [`What would undo what is next to ${w.v}? Dividing undoes multiplying, and multiplying undoes dividing.`, `Go back, and pick ${other === '/' ? 'Divide' : 'Multiply'}.`];
    if (needsTap(w)) {
      const [id, t] = SIDES.flatMap((s) => line[s].flatMap((q, i) => (hasLetter(q.k.split('/')[0], w.v) ? Object.entries(amounts(w, s, i)) : [])))
        .sort(([a], [b]) => (w.move === '*' ? b.endsWith('d') - a.endsWith('d') : a.endsWith('d') - b.endsWith('d')))[0] ?? [];
      if (id) return [`Which number is ${id.endsWith('d') ? 'dividing' : 'multiplying'} ${w.v}?`, `Tap ${termText(t)}.`];
    }
    return stepHints(move);
  }
  if (w.phase === 'result') {
    const stage = stageOf(w);
    if (stage && !(canType(stage) && (w.bad.length || w.offs?.length))) return stageHints(w, stage);
    const given = scratchWork(line).filter((q) => q.given).map((q) => q.id);
    const asks = SIDES.flatMap((s) => resultCells(line, s).filter((c) => c.ask && c.term && !given.includes(c.id)).map((c) => ({ ...c, s })));
    const busy = sheetsOf(w).find((q) => q.id === w.offs?.[0]?.id) ?? sheetsOf(w).find((q) => touched(q) && isWaiting(w, q));
    const c = asks.find((q) => q.id === busy?.id) ?? asks.find((q) => w.bad.includes(q.id)) ?? asks.find((q) => !String(w.vals[q.id] ?? '').trim()) ?? asks[0];
    if (!c) return ['That made 0, and there is nothing else to work out.', 'Press Check this step.'];
    const { op } = line;
    const sheet = sheetsOf(w).find((q) => q.id === c.id);
    const off = w.offs?.find((q) => q.id === c.id);
    if (sheet?.lines.length > 1 && (off || isWaiting(w, sheet))) {
      // The line that is marked, or else the one that is open.
      const open = openLines(sheet, w);
      const now = open[off?.i] ?? open.at(-1);
      if (now.line.over) {
        const terms = sheet.terms.map((q) => q.t);
        const n = lcdOf(terms);
        return ['Fractions can be added when the bottoms match. What number do all of the bottoms go into?',
          `Use ${n} for the bottoms: ${list(terms.map((t) => `${termText(size({ k: 'n', v: t.v }))} is ${Math.abs(t.v.p) * (n / t.v.q)}/${n}`))}.`];
      }
      const made = (q) => termText(makes(sheet, q));
      if (now.a && now.b) return [`Look at ${sumText(sheet, now.a, now.b)} under Show your work. Do they have the same sign, or different signs?`, startHint(now.a.t, now.b.t, '+'), `${sumText(sheet, now.a, now.b)} is ${made(now)}, so type ${made(now)} there.`];
      const two = { a: now.pool[0], b: now.pool[1] };
      return ['There are a lot of numbers there, so add two of them at a time under Show your work. You can start with any two.',
        `Tap ${two.a.text} and ${two.b.text}. Together they make ${made(two)}.`];
    }
    const at = columns(line[c.s], line.literal)[c.i];
    const under = op.cells?.[c.s].find((q) => q.i === c.i)?.t ?? op.cells?.[c.s][0]?.t;
    const work = {
      distribute: () => `${termText(factorOf(at))} times ${termText(at.items[Number(c.id.split('_')[1])])}`,
      combine: () => sideText(op.groups.find((g) => g.side === c.s && g.idx.includes(c.i)).idx.map((i) => line[c.s][i])),
      '*': () => `${termText(c.factor ? factorOf(at) : at)} times ${termText(under)}`,
      '/': () => `${termText(c.factor ? factorOf(at) : at)} divided by ${termText(under)}`,
    }[op.move]?.() ?? (at && !isZero(at) ? sideText([at, under]) : `nothing, with ${signed(under)} under it`);
    const pair = sheet?.terms.length === 2 ? [startHint(...(sheet.how === '*' && op.move === '*' ? [...sheet.terms].reverse() : sheet.terms).map((q) => q.t), sheet.how)] : [];
    return [`Take one box at a time. The ${sideName(c.s)} side has ${work}. What does that make?`, ...pair, `${work.startsWith('nothing') ? 'That box' : work} is ${termText(c.term)}, so type ${termText(c.term)} there.`];
  }
  return [];
}

/** Delta's hello for a new problem. */
export function greeting(eq, rng = Math.random) {
  const x = eq.solveFor ?? 'x';
  const all = [...eq.left, ...eq.right];
  const look = all.some((t) => t.k === 'g') ? 'I see parentheses.'
    : SIDES.every((s) => eq[s === 'L' ? 'left' : 'right'].some((t) => hasLetter(t.k, x))) ? `${x} is on both sides.` : `The goal is to get ${x} by itself.`;
  return `${pick(rng, ['New problem!', 'Here\'s a fresh one.', 'Let\'s try this one.'])} ${look} Pick a move, then show each line on the board.`;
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
