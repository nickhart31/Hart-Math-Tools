// @vitest-environment jsdom
import {act, renderHook} from '@testing-library/react';
import {readHeroesHired, useHeroesHired, writeHeroesHired} from './unlocks';

beforeEach(() => localStorage.clear());

describe('unlocks', () => {
  it('keeps how many heroes are hired, and reads anything broken as none', () => {
    expect(readHeroesHired()).toBe(0);
    writeHeroesHired(2);
    expect(readHeroesHired()).toBe(2);
    localStorage.setItem('rogue-like-deck-builder/unlocks', '{oops');
    expect(readHeroesHired()).toBe(0);
    localStorage.setItem('rogue-like-deck-builder/unlocks', '{"heroesHired": "lots"}');
    expect(readHeroesHired()).toBe(0);
  });

  it('counts a hire for good', () => {
    const {result} = renderHook(() => useHeroesHired(undefined));
    expect(result.current[0]).toBe(0);
    act(() => result.current[1]());
    expect(result.current[0]).toBe(1);
    expect(readHeroesHired()).toBe(1);
  });

  it('with a dev setting, starts from it and leaves what\'s saved alone', () => {
    writeHeroesHired(1);
    const {result} = renderHook(() => useHeroesHired(3));
    expect(result.current[0]).toBe(3);
    act(() => result.current[1]());
    expect(result.current[0]).toBe(4);
    expect(readHeroesHired()).toBe(1);
  });
});
