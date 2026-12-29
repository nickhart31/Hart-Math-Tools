// @vitest-environment jsdom
import RunService from '../engine/run/RunService';
import {deleteSlot, readSlot, readSlots, SLOT_COUNT, writeSlot} from './saveSlots';

beforeEach(() => localStorage.clear());

describe('save slots', () => {
  it('start empty', () => {
    expect(readSlots()).toEqual(Array(SLOT_COUNT).fill({kind: 'empty'}));
  });

  it('save, load and delete a run in one slot only', () => {
    const run = RunService.create(3);
    expect(writeSlot(1, run, 500)).toBe(true);
    expect(readSlot(0)).toEqual({kind: 'empty'});
    expect(readSlot(1)).toEqual({kind: 'saved', run, savedAt: 500});
    deleteSlot(1);
    expect(readSlot(1)).toEqual({kind: 'empty'});
  });

  it('marks a slot it can\'t read instead of crashing', () => {
    localStorage.setItem('rogue-like-deck-builder/save/2', '{not json');
    expect(readSlot(2)).toEqual({kind: 'unreadable'});
  });

  it('carries on when storage is blocked', () => {
    const blocked = {
      getItem: () => { throw new Error('blocked'); },
      removeItem: () => { throw new Error('blocked'); },
      setItem: () => { throw new Error('full'); },
    } as unknown as Storage;
    expect(writeSlot(0, RunService.create(1), 0, blocked)).toBe(false);
    expect(readSlot(0, blocked)).toEqual({kind: 'unreadable'});
    expect(() => deleteSlot(0, blocked)).not.toThrow();
  });
});
