// The pieces every Math Meet screen is drawn with.
import { FIGURES } from './figures.js';
import { answerText } from './lib/answers.js';
import { textParts } from './lib/math-text.js';

/** el('p', { class: 'x', onclick: fn }, 'text', child) */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else if (typeof value === 'boolean') node.toggleAttribute(name, value);
    else node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
}

/** Words and math from a problem; see textParts. */
export function mathText(text, props) {
  const box = el('div', props);
  for (const part of textParts(text)) {
    if (part.kind === 'text') box.append(part.text);
    else if (part.kind === 'bold') box.append(el('strong', {}, part.text));
    else {
      const display = part.kind === 'display';
      const span = el('span', { class: display ? 'mm-display' : 'mm-inline' });
      const draw = (tex, node, displayMode) => window.katex.render(tex, node, { displayMode, throwOnError: false });
      if (!window.katex) span.textContent = part.text;
      else if (part.pieces?.length > 1) {
        // {} gives an operator at the start of a piece its usual space.
        span.append(el('span', { class: 'mm-pieces' }, ...part.pieces.map((tex, i) => {
          const piece = el('span', { class: 'mm-piece' });
          draw(`\\displaystyle ${i ? '{}' : ''}${tex}`, piece, false);
          return piece;
        })));
      } else draw(part.text, span, display);
      box.append(span);
    }
  }
  return box;
}

/** Shrinks math lines that are wider than the screen, a little; past that they scroll. */
export function fitMath(root) {
  root.querySelectorAll('.mm-display').forEach((line) => {
    // Pieces that almost fit on one line shrink to fit on it.
    const wide = [...line.querySelectorAll('.mm-piece')].reduce((sum, piece) => sum + piece.getBoundingClientRect().width, 0);
    const one = (line.clientWidth / wide) * 0.98;
    if (wide && one < 1 && one >= 0.8) line.style.fontSize = `${parseFloat(getComputedStyle(line).fontSize) * one}px`;
    if (line.scrollWidth <= line.clientWidth) return;
    const size = parseFloat(getComputedStyle(line).fontSize);
    line.style.fontSize = `${size * Math.max(0.65, (line.clientWidth / line.scrollWidth) * 0.98)}px`;
  });
}

/** A diagram from figures.js, or a new problem's own SVG, as a list to spread (empty when there is none). */
export function figure(name) {
  if (!name) return [];
  const box = el('div', { class: 'mm-figure' });
  box.innerHTML = name.startsWith('<svg') ? name : FIGURES[name]();
  return [box];
}

/** At the top of a relay question: a button that shows the number the seat before passes back. */
export function received(question) {
  if (!question.received) return [];
  const before = String.fromCharCode(question.key.charCodeAt(0) - 1);
  const number = el('p', { class: 'mm-received', role: 'status' });
  const show = el('button', { type: 'button', class: 'secondary', onclick: () => {
    number.replaceChildren('X = ', el('strong', {}, answerText(question.received)), ` (passed back by seat ${before})`);
    show.hidden = true;
  } }, 'Show the number you receive');
  return [el('div', { class: 'mm-relay-top' }, show, number)];
}

/** Under a relay question: what to do with its answer. */
export function relayRule(question) {
  if (question.kind !== 'relay') return [];
  const uses = question.received ? ', and $X$ is the number you receive' : '';
  return [mathText(`**${question.key === 'E' ? 'Pass in' : 'Pass back'}:** $${question.rule}$, where $${question.key}$ is your answer to the question${uses}.`, { class: 'mm-rule' })];
}

/** A question's words, diagram and, in a relay, its numbers to receive and pass back. */
export const questionBody = (question) => [
  ...received(question), mathText(question.text, { class: 'mm-question' }), ...figure(question.figure), ...relayRule(question),
];

export const answerLabel = (question) => (question.kind !== 'relay' ? 'Your answer'
  : `The number you ${question.key === 'E' ? 'pass in' : 'pass back'}`);

/** When a relay answer is right for the question, but the rule still has to be used. */
export const ownMessage = (question) => `${question.key} is right. Now use the rule to find the number to ${question.key === 'E' ? 'pass in' : 'pass back'}.`;

export const heading = (text) => el('h1', { tabindex: '-1' }, text);
export const lede = (text) => el('p', { class: 'lede' }, text);
export const tagList = (...tags) => el('p', { class: 'mm-tags' }, ...tags.map((tag) => el('span', {}, tag)));

/** The box for an answer; its help line has the id `${id}-help`. */
export const answerInput = (id) => el('input', {
  id, type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-describedby': `${id}-help`,
});

const HELP = {
  number: 'You can type a whole number, a decimal like 3.5, or a fraction like 7/2 or 3 1/2.',
  letter: 'Type one letter.',
  ratio: 'Type it like 3:4, 3 to 4 or 3/4.',
  date: 'Type a month and a day, like Mar 5.',
  pair: 'Type an ordered pair like (3, 5).',
  values: 'If there is more than one value, type them all, like 3 or 7/2.',
  order: 'Type the letters in order, like C, A, B.',
  complex: 'Type it like 3 + 4i. If there is more than one value, type them all, like 2i or 1 - sqrt(3)i. You can type ± as +/-.',
  angle: 'Type degrees as a decimal, or type degrees and minutes like 12°34\'. You can type deg for °.',
  matrix: 'Type each row from left to right, with a semicolon between rows, like 1, 2; 3, 4.',
  time: 'Type it like 3:45 PM.',
  length: 'Type it like 6 ft 2 in.',
  interval: 'Type it like x < 3 or 5 < x < 7. For ≤, type <=. For ≠, type !=.',
  points: 'Type each point like (3, 5). If there are two, type both.',
  equation: 'Type a whole equation with an = sign, like y = 3x + 2 or x^2/4 + y^2/9 = 1.',
  equations: 'Type each whole equation with an = sign, with "and" between them, like y = x + 2 and y = 3x.',
  expression: 'Type a square root like 3sqrt(5), a power like x^2, and π as pi.',
};

/** The line under an answer box that says how to type the answer. */
export const helpFor = (answer) => answer.help ?? HELP[answer.type];

/** The solution, opened one step at a time. `onOpen` runs when the first step shows. */
export function solution(question, onOpen) {
  const { steps } = question;
  let shown = 0;
  const list = el('ol', { class: 'mm-steps' });
  const next = el('button', { type: 'button', class: 'secondary', onclick: () => reveal(1) }, 'Show solution');
  const all = el('button', { type: 'button', class: 'secondary', hidden: true, onclick: () => reveal(steps.length) }, 'Show all steps');

  function reveal(count) {
    if (!shown) onOpen();
    const first = shown;
    shown = Math.min(steps.length, shown + count);
    steps.slice(first, shown).forEach((step) => {
      list.append(el('li', { tabindex: '-1' }, el('h3', {}, step.title), mathText(step.body), ...figure(step.figure)));
    });
    fitMath(list);
    next.textContent = `Next step (${shown} of ${steps.length} shown)`;
    next.hidden = shown === steps.length;
    all.hidden = next.hidden;
    list.children[first].focus({ preventScroll: true });
    list.children[first].scrollIntoView({ block: 'nearest' });
  }
  return el('section', { class: 'mm-solution', 'aria-label': 'Solution' }, list, el('div', { class: 'mm-actions' }, next, all));
}

/** A box of text to copy and paste in the chat with Claude. */
export function copyBox(id, name, text, button) {
  const box = el('textarea', { id, rows: String(Math.min(10, text.split('\n').length + 1)), readonly: true });
  box.value = text;
  const status = el('p', { class: 'mm-feedback', role: 'status' });
  return [
    el('label', { for: id }, name), box,
    el('button', { type: 'button', onclick: async () => {
      try {
        await navigator.clipboard.writeText(box.value);
        status.textContent = '✓ Copied. Now paste it in the chat.';
      } catch {
        box.select();
        status.textContent = 'The text is selected. Copy it, then paste it in the chat.';
      }
    } }, button), status,
  ];
}
