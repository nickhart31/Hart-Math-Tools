// The teacher's changes to the recipes and the pre-made problems, before they are in the app. No DOM.
// Saved as { [place]: { numbers: { a: '2 to 9' }, off, often, note } }, with only what is different. A place is a
// category and a code, such as 'matrices/3a' or 'matrices/3w1'. Once a change is in the app it is no longer different,
// so it drops out of the list by itself.
import { RECIPES } from '../recipes/index.js';
import { readRule } from '../recipes/numbers.js';
import { written } from '../generate/index.js';
import { POINTS } from './library.js';

export const OFTEN = [[0.5, 'Half as often'], [1, 'Normal'], [2, 'Twice as often']];

const isObject = (x) => x && typeof x === 'object' && !Array.isArray(x);

export function cleanDrafts(saved) {
  if (!isObject(saved)) return {};
  return Object.fromEntries(Object.entries(saved).filter(([, v]) => isObject(v)).map(([place, v]) => [place, {
    ...(isObject(v.numbers) ? { numbers: Object.fromEntries(Object.entries(v.numbers).filter(([, rule]) => typeof rule === 'string')) } : {}),
    ...(typeof v.off === 'boolean' ? { off: v.off } : {}),
    ...(OFTEN.some(([n]) => n === v.often) ? { often: v.often } : {}),
    ...(typeof v.note === 'string' ? { note: v.note } : {}),
  }]));
}

/** What a draft changes: only the parts that are different from the recipe. */
export function changesOf(item, draft = {}) {
  const numbers = Object.entries(draft.numbers ?? {}).filter(([letter, rule]) => item.numbers?.[letter] !== undefined && rule.trim() !== item.numbers[letter]);
  return {
    ...(numbers.length ? { numbers: Object.fromEntries(numbers.map(([letter, rule]) => [letter, rule.trim()])) } : {}),
    ...(draft.off !== undefined && draft.off !== Boolean(item.off) ? { off: draft.off } : {}),
    ...(draft.often !== undefined && draft.often !== (item.often ?? 1) ? { often: draft.often } : {}),
    ...(draft.note?.trim() ? { note: draft.note.trim() } : {}),
  };
}

/** Saves one change, such as { off: true } or { numbers: { a: '2 to 9' } }. */
export const setDraft = (drafts, place, change) => ({
  ...drafts,
  [place]: { ...drafts[place], ...change, ...(change.numbers ? { numbers: { ...drafts[place]?.numbers, ...change.numbers } } : {}) },
});

/** The recipe with its draft's changes, to try out. */
export const withDraft = (item, draft) => {
  const { numbers, ...rest } = changesOf(item, draft);
  return { ...item, ...rest, numbers: { ...item.numbers, ...numbers } };
};

/** What is wrong with a number rule, in words, or ''. */
export function ruleProblem(rule) {
  try {
    readRule(rule);
    return '';
  } catch (error) {
    return error.message;
  }
}

/** Every recipe and pre-made problem: [[place, item], ...]. */
export const allItems = () => Object.entries(RECIPES).flatMap(([topic, { recipes }]) => [
  ...recipes, ...POINTS.flatMap((p) => written(topic, p)),
].map((item) => [`${topic}/${item.code}`, item]));

/** The changes as text to send, one on each line. */
export function draftText(drafts, items = allItems()) {
  const lines = items.flatMap(([place, item]) => {
    const { numbers = {}, off, often, note } = changesOf(item, drafts[place]);
    return [
      ...Object.entries(numbers).map(([letter, rule]) => `${place}: ${letter} is “${rule}” (was “${item.numbers[letter]}”)`),
      ...(off === undefined ? [] : [`${place}: ${off ? 'TAKE OUT' : 'PUT BACK'}`]),
      ...(often === undefined ? [] : [`${place}: how often ${often} (was ${item.often ?? 1})`]),
      ...(note ? [`${place}: NOTE ${note.replace(/\s+/g, ' ')}`] : []),
    ];
  });
  return ['Math Meet Practice recipes', ...lines].join('\n');
}
