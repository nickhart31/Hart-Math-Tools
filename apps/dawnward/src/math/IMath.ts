import {ComponentType} from 'react';

/*
 * What the game needs from a kind of math. The battle only knows these types, so a new kind
 * (fractions, equations, anything with a typed answer) is one new file that makes an IMath, and one
 * changed line in src/math/index.ts. Nothing in the engine or the battle screen has to change.
 */

/** The blank the student fills in. */
export const BLANK = Symbol('blank');

export interface IProblem {
  /** What kind of problem it is, such as "Multiplication". Shown above it. */
  readonly topic: string;
  /** The problem in order, with BLANK where the answer goes: ['7', '×', '8', '=', BLANK]. */
  readonly parts: readonly (string | typeof BLANK)[];
  /** What a screen reader calls the box, such as "Answer". */
  readonly blankLabel: string;
  /** The whole problem worked out, shown once it is checked: "7 × 8 = 56". */
  readonly solution: string;
  /** Extra keys on the number pad, beside the digits: '±' or '.' or '/'. At most one. */
  readonly extraKey?: '±' | '.' | '/';
  /** What to say when the typed text can't be read as an answer, such as "Type a whole number." */
  readonly unreadable: string;
  /** Whether the typed text is right, or undefined when it can't be read as an answer. */
  readonly check: (typed: string) => boolean | undefined;
}

export interface IMath {
  /** A new problem, unlike the one before it. */
  readonly next: (previous?: IProblem) => IProblem;
  /** Keeps score of a checked problem, wherever this kind of math keeps it. */
  readonly record: (problem: IProblem, right: boolean) => void;
  /** What is being practiced now, in a few words: "Multiplication". */
  readonly summary: () => string;
  /** Changes whenever a setting does, so a problem made with old settings isn't kept. */
  readonly settingsId: () => string;
  /** The choices for this kind of math, shown in the Math settings dialog. */
  readonly Settings: ComponentType;
}
