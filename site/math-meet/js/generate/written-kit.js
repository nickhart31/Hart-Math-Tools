// What the files of pre-made problems share: w(category, code, type, year and month of the paper it is like, text, answer, steps).
export const w = (topic, code, type, like, text, answer, solution) => ({ topic, code, points: Number(code[0]), type, real: [`${like}/${code[0]}`], text, answer, steps: solution });
/** Takes a problem out: off(w(...)). It is no longer picked, but old links to it still work. */
export const off = (problem) => ({ ...problem, off: true });
