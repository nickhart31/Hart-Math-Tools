// @vitest-environment jsdom
import {applyModeFromLink, changeSettings, chooseMode, factFluency, readMode, readSettings, toProblem} from './factFluency';
import {store} from './factFluencyLib';
import {BLANK} from './IMath';

beforeEach(() => localStorage.clear());

const fact = {a: 7, answer: 56, b: 8, c: 56, missing: 'result', op: 'mul'} as const;

it('shows a fact with a blank, checks what is typed and gives the solution', () => {
  const problem = toProblem(fact);
  expect(problem.parts).toEqual(['7', '×', '8', '=', BLANK]);
  expect(problem.topic).toBe('Multiplication');
  expect(problem.solution).toBe('7 × 8 = 56');
  expect(problem.check(' 56 ')).toBe(true);
  expect(problem.check('54')).toBe(false);
  expect(problem.check('')).toBeUndefined();
  expect(toProblem({...fact, answer: 7, missing: 'first'}).parts).toEqual([BLANK, '×', '8', '=', '56']);
});

it('reads a negative answer typed with either minus sign', () => {
  const problem = toProblem({a: -3, answer: -12, b: 4, c: -12, missing: 'result', op: 'mul'}, true);
  expect(problem.extraKey).toBe('±');
  expect(problem.check('−12')).toBe(true);
  expect(problem.check('-12')).toBe(true);
});

it('asks only the operations of the chosen mode', () => {
  chooseMode('add-sub');
  const topics = new Set(Array.from({length: 60}, () => factFluency.next().topic));
  expect([...topics].sort()).toEqual(['Addition', 'Subtraction']);
  expect(factFluency.summary()).toBe('Addition and subtraction');
});

it('takes the mode from a link, and ignores one it does not know', () => {
  applyModeFromLink('?mode=div');
  expect(readMode().id).toBe('div');
  applyModeFromLink('?mode=nonsense');
  expect(readMode().id).toBe('div');
});

it('shares settings and scores with Fact Fluency', () => {
  const before = factFluency.settingsId();
  changeSettings({factorMax: 25, missing: 'all'});
  expect(factFluency.settingsId()).not.toBe(before);
  expect(JSON.parse(localStorage.getItem('ff-settings')!)).toEqual({factorMax: 25, missing: 'all', negatives: false});
  expect(readSettings().factorMax).toBe(25);
  factFluency.record(toProblem(fact), true);
  factFluency.record(toProblem(fact), false);
  expect(store.loadScores().mul).toEqual({done: 2, right: 1});
});
