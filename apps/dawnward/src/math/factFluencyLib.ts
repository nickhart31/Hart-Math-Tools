/*
 * The site's Fact Fluency applet, with types. The game uses its very files (site/fact-fluency/js/lib),
 * so its problems, settings and scores are always the same as on the Fact Fluency pages.
 */
import * as factsLib from '../../../../site/fact-fluency/js/lib/facts.js';
import * as storeLib from '../../../../site/fact-fluency/js/lib/store.js';

export type Op = 'add' | 'sub' | 'mul' | 'div';

export interface IMode {
  readonly id: string;
  readonly ops: readonly Op[];
  readonly name: string;
}

export interface IFactSettings {
  readonly negatives: boolean;
  readonly factorMax: number;
  readonly missing: 'off' | 'some' | 'all';
}

export interface IFact {
  readonly op: Op;
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly missing: 'first' | 'second' | 'result';
  readonly answer: number;
}

export interface IScore { readonly done: number; readonly right: number }

interface IFacts {
  readonly OPS: {readonly [op in Op]: {readonly symbol: string, readonly name: string}};
  readonly MODES: readonly IMode[];
  readonly makeProblem: (op: Op, settings: IFactSettings, rng?: () => number, previous?: IFact | null) => IFact;
  readonly pickOp: (ops: readonly Op[]) => Op;
  /** The equation in four pieces, first number, sign, second number, result, with '☐' for the hidden one. */
  readonly equationParts: (fact: IFact) => string[];
  readonly factText: (fact: IFact) => string;
  readonly parseAnswer: (text: string) => number | null;
}

interface IStore {
  readonly DEFAULTS: IFactSettings;
  readonly loadSettings: () => IFactSettings;
  readonly saveSettings: (settings: IFactSettings) => IFactSettings;
  readonly loadScores: () => {readonly [op in Op]: IScore};
  readonly recordAnswer: (op: Op, right: boolean) => void;
  readonly accuracy: (score: IScore) => number | null;
}

export const facts = factsLib as unknown as IFacts;
export const store = storeLib as unknown as IStore;
