// Pieces every Fact Fluency page uses.
import { OPS } from '../lib/facts.js';
import { totalOf, accuracy } from '../lib/store.js';

export const $ = (id) => document.getElementById(id);

/** An HTML element with attributes ('class' sets the class name) and children. */
export function make(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') node.className = value;
    else node.setAttribute(key, value);
  }
  node.append(...children);
  return node;
}

const percentText = (score) => {
  const p = accuracy(score);
  return p === null ? '—' : `${p}%`;
};

/**
 * Fill a <tbody> with one row for each operation in `ops`, then the total of those rows.
 * `totalLabel` names the total row.
 */
export function fillScoreTable(tbody, scores, ops, totalLabel = 'Total') {
  const row = (name, score, cls = '') => make('tr', cls ? { class: cls } : {},
    make('th', { scope: 'row' }, ...name),
    make('td', {}, String(score.right)),
    make('td', {}, String(score.done)),
    make('td', { class: 'ff-pct' }, percentText(score)));
  tbody.replaceChildren(
    ...ops.map((op) => row([make('span', { class: 'ff-op-symbol', 'aria-hidden': 'true' }, OPS[op].symbol), OPS[op].name], scores[op])),
    ...(ops.length > 1 ? [row([totalLabel], totalOf(scores, ops), 'ff-total')] : []),
  );
}

/** A short line that says what the settings ask for. */
export function settingsSummary(s) {
  const parts = [s.negatives ? 'Positive and negative numbers' : 'Positive numbers only',
    `× and ÷ factors 1 to ${s.factorMax}`];
  if (s.missing === 'some') parts.push('missing numbers in about half the problems');
  if (s.missing === 'all') parts.push('a missing number in every problem');
  return `${parts.join(' · ')}.`;
}
