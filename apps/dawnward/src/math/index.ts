import {factFluency} from './factFluency';
import {IMath} from './IMath';

export {BLANK} from './IMath';
export type {IMath, IProblem} from './IMath';

/** The math that powers up the cards. To use another kind, make another IMath and name it here. */
export const MATH: IMath = factFluency;
