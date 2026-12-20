// Prime factorization game: the student builds the factor tree and writes the answer.
import {
  LEVELS, LEVEL_IDS, TIMERS, POINTS, makeNumber, readWhole, checkSplit, checkPrimeMark, hintFor, FINAL_HINT,
  parseAnswer, checkAnswer, scoreProblem, factorText, isPrime, loadSettings, saveSettings, loadScores,
  recordProblem, recordRound, resetScores, accuracy, liveFormat,
} from '../lib/prime-game.js';

const $ = (id) => document.getElementById(id);
const el = {
  level: $('level'), timer: $('timer'), autoPrime: $('auto-prime'), score: $('score'), clock: $('clock'),
  roundStart: $('round-start'), roundText: $('round-text'), startRound: $('start-round'),
  roundEnd: $('round-end'), roundTitle: $('round-title'), roundSummary: $('round-summary'), again: $('again'),
  play: $('play'), target: $('target'), tree: $('tree'),
  splitForm: $('split-form'), prompt: $('prompt'), splitOn: $('split-on'), a: $('factor-a'), b: $('factor-b'),
  markPrime: $('mark-prime'),
  finalForm: $('final-form'), finalN: $('final-n'), finalOn: $('final-on'), answer: $('answer'),
  feedback: $('feedback'), hint: $('hint'), skip: $('skip'), next: $('next'), reset: $('reset'),
};

let settings = loadSettings();
let scores = loadScores();
const recent = [];
let game = null; // { n, root, selected, mistakes, hints, phase: 'tree' | 'final' | 'done' }
let round = null; // { seconds, endsAt, points, solved, problems, timerId }

// Numbers with exponents as superscripts: "2^3 × 5" → 2<sup>3</sup> × 5.
const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pretty = (text) => escape(text)
  .replace(/\s*[*×xX·]\s*/g, ' × ')
  .replace(/\^(\d+)/g, '<sup>$1</sup>')
  .replace(/\^/g, '<sup>□</sup>');

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const clockText = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const timerLabel = (s) => (s === 0 ? 'Off' : s % 60 === 0 ? `${s / 60} minute${s === 60 ? '' : 's'}` : `${s} seconds`);

// ---- Settings ----

for (const id of LEVEL_IDS) el.level.add(new Option(`${LEVELS[id].label} (${LEVELS[id].note})`, id));
for (const t of TIMERS) el.timer.add(new Option(timerLabel(t), String(t)));

function showSettings() {
  el.level.value = settings.level;
  el.timer.value = String(settings.timer);
  el.autoPrime.value = settings.autoPrime ? 'yes' : 'no';
}

function changeSettings() {
  settings = saveSettings({
    level: el.level.value, timer: Number(el.timer.value), autoPrime: el.autoPrime.value === 'yes',
  });
  showScore();
  showMode();
}
[el.level, el.timer, el.autoPrime].forEach((s) => s.addEventListener('change', changeSettings));

// ---- Score line ----

function showScore() {
  const s = scores[settings.level];
  const pct = accuracy(s);
  let html = `<strong>${s.points}</strong> points · <strong>${s.correct}</strong> of ${s.problems} correct`;
  html += pct === null ? '' : ` · <strong>${pct}%</strong>`;
  if (round) html += `<br><span class="pf-round-score">This round: ${plural(round.solved, 'number')} solved · ${round.points} points</span>`;
  else if (settings.timer && s.best[settings.timer]) html += `<br><span class="pf-round-score">Best ${timerLabel(settings.timer)} round: ${s.best[settings.timer]} points</span>`;
  el.score.innerHTML = `${LEVELS[settings.level].label}: ${html}`;
}

// ---- Free play or a timed round ----

function showMode() {
  const timed = settings.timer > 0;
  el.roundEnd.hidden = true;
  el.clock.hidden = !timed;
  if (timed) {
    el.play.hidden = true;
    el.roundStart.hidden = false;
    el.roundText.textContent = `Factor as many numbers as you can in ${timerLabel(settings.timer)}.`;
    el.clock.textContent = clockText(settings.timer);
  } else {
    el.roundStart.hidden = true;
    el.play.hidden = false;
    newProblem();
  }
}

function startRound() {
  round = { seconds: settings.timer, endsAt: Date.now() + settings.timer * 1000, points: 0, solved: 0, problems: 0 };
  round.timerId = setInterval(tick, 250);
  [el.level, el.timer, el.autoPrime].forEach((s) => { s.disabled = true; });
  el.roundStart.hidden = true;
  el.roundEnd.hidden = true;
  el.play.hidden = false;
  tick();
  showScore();
  newProblem();
}

function tick() {
  const left = Math.max(0, Math.ceil((round.endsAt - Date.now()) / 1000));
  el.clock.textContent = clockText(left);
  el.clock.classList.toggle('low', left <= 10);
  if (left === 0) endRound();
}

function endRound() {
  clearInterval(round.timerId);
  const { isBest, scores: saved } = recordRound(settings.level, round.seconds, round.points);
  scores = saved;
  const done = round;
  round = null;
  [el.level, el.timer, el.autoPrime].forEach((s) => { s.disabled = false; });
  el.play.hidden = true;
  el.roundEnd.hidden = false;
  el.clock.classList.remove('low');
  el.roundTitle.textContent = isBest ? 'Time! New best round!' : 'Time!';
  el.roundSummary.textContent = `You solved ${plural(done.solved, 'number')} of ${done.problems} for ${plural(done.points, 'point')}.`
    + (isBest ? '' : ` Your best ${timerLabel(done.seconds)} round on ${LEVELS[settings.level].label} is ${scores[settings.level].best[done.seconds] ?? 0} points.`);
  showScore();
  el.roundTitle.focus();
}

el.startRound.addEventListener('click', startRound);
el.again.addEventListener('click', startRound);

// ---- One number ----

function newProblem() {
  const n = makeNumber(settings.level, Math.random, recent);
  recent.push(n);
  if (recent.length > 25) recent.shift();
  const root = { value: n, kids: null, prime: false };
  game = { n, root, selected: root, mistakes: 0, hints: 0, phase: 'tree' };
  el.target.textContent = n;
  el.finalN.textContent = n;
  el.finalOn.textContent = n;
  el.answer.value = '';
  el.next.hidden = true;
  el.hint.disabled = false;
  el.skip.disabled = false;
  el.answer.disabled = false;
  el.finalForm.querySelector('#check').disabled = false;
  say('');
  render();
}

/** The leftmost leaf that still needs a split or a prime mark. */
function firstOpen(node) {
  if (node.kids) return firstOpen(node.kids[0]) ?? firstOpen(node.kids[1]);
  return node.prime ? null : node;
}

function nodeItem(node) {
  const li = document.createElement('li');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'pf-node';
  btn.textContent = node.value;
  if (node.prime) {
    btn.classList.add('prime');
    btn.setAttribute('aria-label', `${node.value}, prime`);
    btn.disabled = true;
  } else if (node.kids) {
    btn.classList.add('split');
    btn.setAttribute('aria-label', `${node.value}, split into ${node.kids[0].value} and ${node.kids[1].value}`);
    btn.disabled = true;
  } else {
    btn.classList.add('open');
    if (node === game.selected && game.phase === 'tree') {
      btn.classList.add('selected');
      btn.setAttribute('aria-pressed', 'true');
    }
    btn.setAttribute('aria-label', `${node.value}, not finished`);
    btn.disabled = game.phase !== 'tree';
    btn.addEventListener('click', () => {
      game.selected = node;
      say('');
      render();
      el.a.focus();
    });
  }
  li.append(btn);
  if (node.kids) {
    const ul = document.createElement('ul');
    ul.append(nodeItem(node.kids[0]), nodeItem(node.kids[1]));
    li.append(ul);
  }
  return li;
}

function render() {
  const ul = document.createElement('ul');
  ul.append(nodeItem(game.root));
  el.tree.replaceChildren(ul);

  el.splitForm.hidden = game.phase !== 'tree';
  el.finalForm.hidden = game.phase === 'tree' || game.skipped;
  if (game.phase === 'tree') {
    const v = game.selected.value;
    el.splitOn.textContent = v;
    el.prompt.innerHTML = settings.autoPrime
      ? `Split <strong>${v}</strong> into two factors.`
      : `Split <strong>${v}</strong> into two factors, or mark it as prime if it can't be split.`;
    el.markPrime.textContent = `${v} is prime`;
    el.markPrime.hidden = settings.autoPrime;
    el.markPrime.previousElementSibling.hidden = settings.autoPrime;
    el.a.value = '';
    el.b.value = '';
  }
}

function say(text, kind = '') {
  el.feedback.innerHTML = text;
  el.feedback.className = `pf-feedback ${kind}`;
}

function mistake(message) {
  game.mistakes += 1;
  say(`${message} <span class="pf-cost">−${POINTS.mistake}</span>`, 'try');
}

/** Move on to the next open leaf, or to the final answer once every leaf is prime. */
function advance() {
  const open = firstOpen(game.root);
  if (open) {
    game.selected = open;
    render();
    el.a.focus();
  } else {
    game.phase = 'final';
    render();
    el.answer.focus();
  }
}

el.splitForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const node = game.selected;
  const a = readWhole(el.a.value);
  const b = readWhole(el.b.value);
  const result = checkSplit(node.value, a, b);
  if (!result.ok) {
    if (result.mistake) mistake(result.message);
    else say(result.message, 'try');
    (a === null ? el.a : el.b).focus();
    return;
  }
  const [lo, hi] = a <= b ? [a, b] : [b, a];
  node.kids = [lo, hi].map((value) => ({ value, kids: null, prime: settings.autoPrime && isPrime(value) }));
  say(`${node.value} = ${lo} × ${hi} ✓`, 'correct');
  advance();
});

el.markPrime.addEventListener('click', () => {
  const node = game.selected;
  const result = checkPrimeMark(node.value);
  if (!result.ok) {
    mistake(result.message);
    el.a.focus();
    return;
  }
  node.prime = true;
  say(`${node.value} is prime ✓`, 'correct');
  advance();
});

// ---- The final answer ----

// Exponents show as superscripts in the box itself: typing 2^3 turns into 2³.
function tidyAnswer() {
  const { value, caret } = liveFormat(el.answer.value, el.answer.selectionStart ?? el.answer.value.length);
  if (value !== el.answer.value) {
    el.answer.value = value;
    el.answer.setSelectionRange(caret, caret);
  }
}
el.answer.addEventListener('input', tidyAnswer);

for (const key of el.finalForm.querySelectorAll('[data-key]')) {
  key.addEventListener('click', () => {
    const { selectionStart: s, selectionEnd: e, value } = el.answer;
    const text = key.dataset.key;
    el.answer.value = value.slice(0, s) + text + value.slice(e);
    el.answer.focus();
    el.answer.setSelectionRange(s + text.length, s + text.length);
    tidyAnswer();
  });
}

el.finalForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (game.phase !== 'final') return;
  const parsed = parseAnswer(el.answer.value);
  if (parsed.error) {
    say(parsed.error, 'try');
    el.answer.focus();
    return;
  }
  const check = checkAnswer(game.n, parsed.terms);
  const { points, bonus } = scoreProblem({ level: settings.level, correct: check.correct, mistakes: game.mistakes, hints: game.hints, ...check });
  const answer = `${game.n} = ${pretty(factorText(game.n))}`;
  if (check.correct) {
    const parts = [];
    if (check.exponents) parts.push(`+${POINTS.exponents} exponents`);
    if (check.order) parts.push(`+${POINTS.order} smallest to largest`);
    let text = `Correct! ${answer}. <strong>+${points} points</strong>`;
    if (bonus) text += ` (bonus: ${parts.join(', ')})`;
    text += '.';
    const tips = [];
    if (!check.exponents && /\^/.test(factorText(game.n))) tips.push(`write repeated primes with exponents for +${POINTS.exponents}`);
    if (!check.order && factorText(game.n).includes('×')) tips.push(`list the primes from smallest to largest for +${POINTS.order}`);
    if (tips.length) text += `<br><span class="pf-tip">Next time: ${tips.join(', and ')}.</span>`;
    say(text, 'correct');
  } else {
    say(`Not quite: ${check.message} The answer is ${answer}.`, 'try');
  }
  finish(check.correct, points);
});

function finish(correct, points) {
  game.phase = 'done';
  scores = recordProblem(settings.level, correct, points);
  if (round) {
    round.problems += 1;
    round.points += points;
    if (correct) round.solved += 1;
  }
  el.answer.disabled = true;
  el.finalForm.querySelector('#check').disabled = true;
  el.hint.disabled = true;
  el.skip.disabled = true;
  el.next.hidden = false;
  render();
  showScore();
  el.next.focus();
}

// ---- Hint, skip, next, reset ----

el.hint.addEventListener('click', () => {
  if (game.phase === 'done') return;
  game.hints += 1;
  const text = game.phase === 'final' ? FINAL_HINT : hintFor(game.selected.value);
  say(`Hint: ${escape(text)} <span class="pf-cost">−${POINTS.hint}</span>`, 'hint');
  (game.phase === 'final' ? el.answer : el.a).focus();
});

el.skip.addEventListener('click', () => {
  if (game.phase === 'done') return;
  game.skipped = true;
  say(`Skipped. ${game.n} = ${pretty(factorText(game.n))}.`, 'try');
  finish(false, 0);
});

el.next.addEventListener('click', newProblem);

el.reset.addEventListener('click', () => {
  if (!confirm('Reset the scores and best rounds for every level?')) return;
  scores = resetScores();
  showScore();
});

showSettings();
showScore();
showMode();
