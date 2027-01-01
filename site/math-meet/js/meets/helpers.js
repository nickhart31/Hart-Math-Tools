// Short names for writing a paper: raw`...` keeps TeX backslashes, and the rest make a problem's `answer`
// (see checkAnswer in ../lib/answers.js).
export const { raw } = String;
export const number = (value, extra) => ({ type: 'number', value, ...extra });
export const expression = (value, extra) => ({ type: 'expression', value, ...extra });
export const interval = (value) => ({ type: 'interval', value });
export const pair = (...value) => ({ type: 'pair', value });
export const complex = (...list) => ({ type: 'complex', values: list });
export const values = (...list) => ({ type: 'values', values: list });
