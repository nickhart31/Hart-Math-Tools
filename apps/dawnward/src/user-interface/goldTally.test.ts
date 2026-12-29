// @vitest-environment jsdom
import {act, renderHook} from '@testing-library/react';
import {TALLY_MS, tallyAt, useGoldTally} from './goldTally';

const coinsSound = vi.fn();
const purchaseSound = vi.fn();
vi.mock('./sound', () => ({coinsSound: () => coinsSound(), purchaseSound: () => purchaseSound()}));

let reduce = false;
vi.mock('./motion', () => ({reducedMotion: () => reduce}));

describe('tallyAt', () => {
  it('runs from one amount to the other, easing out', () => {
    expect(tallyAt(10, 110, 0)).toBe(10);
    expect(tallyAt(10, 110, 0.5)).toBe(98);
    expect(tallyAt(10, 110, 1)).toBe(110);
    // past the end it stays put
    expect(tallyAt(10, 110, 1.5)).toBe(110);
  });
});

describe('useGoldTally', () => {
  // frames are driven by hand: each one moves the clock on by the given time
  let frames: FrameRequestCallback[] = [];
  let now = 0;
  const advance = (ms: number) => act(() => {
    now += ms;
    const due = frames;
    frames = [];
    due.forEach((frame) => frame(now));
  });

  beforeEach(() => {
    reduce = false;
    frames = [];
    now = 0;
    coinsSound.mockClear();
    purchaseSound.mockClear();
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) => frames.push(frame));
    vi.stubGlobal('cancelAnimationFrame', () => { frames = []; });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('counts up to new gold over the same time, whatever the amount, with one clink of coins', () => {
    [15, 400].forEach((amount) => {
      const {result, rerender} = renderHook(({gold}) => useGoldTally(gold), {initialProps: {gold: 20}});
      expect(result.current).toEqual({shown: 20, gains: 0});
      expect(coinsSound).not.toHaveBeenCalled();

      rerender({gold: 20 + amount});
      expect(coinsSound).toHaveBeenCalledTimes(1);
      expect(result.current.shown).toBe(20);
      advance(TALLY_MS / 2);
      expect(result.current.shown).toBeGreaterThan(20);
      expect(result.current.shown).toBeLessThan(20 + amount);
      advance(TALLY_MS / 2);
      expect(result.current).toEqual({shown: 20 + amount, gains: 1});
      expect(frames).toHaveLength(0);
      coinsSound.mockClear();
    });
  });

  it('counts down over the same time when gold is spent, with a ka-ching and no hop', () => {
    const {result, rerender} = renderHook(({gold}) => useGoldTally(gold), {initialProps: {gold: 100}});
    rerender({gold: 40});
    expect(purchaseSound).toHaveBeenCalledTimes(1);
    expect(coinsSound).not.toHaveBeenCalled();
    expect(result.current.shown).toBe(100);
    advance(TALLY_MS / 2);
    expect(result.current.shown).toBeGreaterThan(40);
    expect(result.current.shown).toBeLessThan(100);
    advance(TALLY_MS / 2);
    expect(result.current).toEqual({shown: 40, gains: 0});
  });

  it('carries on from where it got to when more gold comes in mid-count', () => {
    const {result, rerender} = renderHook(({gold}) => useGoldTally(gold), {initialProps: {gold: 0}});
    rerender({gold: 100});
    advance(TALLY_MS / 2);
    const halfway = result.current.shown;
    rerender({gold: 110});
    expect(result.current.shown).toBe(halfway);
    advance(TALLY_MS);
    expect(result.current).toEqual({shown: 110, gains: 2});
  });

  it('shows new gold at once when the player asks for less motion, but still plays the sounds', () => {
    reduce = true;
    const {result, rerender} = renderHook(({gold}) => useGoldTally(gold), {initialProps: {gold: 5}});
    rerender({gold: 25});
    expect(result.current).toEqual({shown: 25, gains: 1});
    rerender({gold: 15});
    expect(result.current).toEqual({shown: 15, gains: 1});
    expect(frames).toHaveLength(0);
    expect(coinsSound).toHaveBeenCalledTimes(1);
    expect(purchaseSound).toHaveBeenCalledTimes(1);
  });
});
