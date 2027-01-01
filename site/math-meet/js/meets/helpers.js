// Short names for writing a paper: raw`...` keeps TeX backslashes, and the rest make a problem's `answer`
// (see checkAnswer in ../lib/answers.js).
export const { raw } = String;
export const number = (value, extra) => ({ type: 'number', value, ...extra });
export const expression = (value, extra) => ({ type: 'expression', value, ...extra });
export const interval = (value) => ({ type: 'interval', value });
export const pair = (...value) => ({ type: 'pair', value });
/** A decimal that never ends: its first 10 or more digits, and how many places to show. */
export const decimal = (value, places = 4, extra = {}) =>
  ({ type: 'number', value, show: Number(value).toFixed(places), ...extra });
/** An expression with sin, cos, tan, sec, csc or cot in it. */
export const trig = (value, form, extra) =>
  ({ type: 'expression', value, trig: true, form, help: 'Type it like 3 sin x. Type a power like cos^2 x.', ...extra });
export const equation = (value, form) => ({ type: 'equation', value, form });
export const points = (list, extra) => ({ type: 'points', values: list, ...extra });
export const complex = (...list) => ({ type: 'complex', values: list });
export const values = (...list) => ({ type: 'values', values: list });
