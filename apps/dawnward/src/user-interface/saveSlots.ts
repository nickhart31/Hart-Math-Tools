import {IRun} from '../engine/run/IRun';
import {fromSave, toSave} from '../engine/save/SaveFormat';

export const SLOT_COUNT = 3;

export type SlotState =
  | {readonly kind: 'empty'}
  | {readonly kind: 'saved', readonly run: IRun, readonly savedAt: number}
  /** Something is stored but can't be loaded, such as a save from a newer version. */
  | {readonly kind: 'unreadable'};

const slotKey = (slot: number) => `rogue-like-deck-builder/save/${slot}`;

/** localStorage, or nothing when the browser blocks it, so the game still runs without saving. */
export function defaultStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export function readSlot(slot: number, storage = defaultStorage()): SlotState {
  let text: string | null;
  try {
    text = storage ? storage.getItem(slotKey(slot)) : null;
  } catch {
    return {kind: 'unreadable'};
  }
  if (text === null) { return {kind: 'empty'}; }
  try {
    const loaded = fromSave(JSON.parse(text));
    return loaded ? {kind: 'saved', ...loaded} : {kind: 'unreadable'};
  } catch {
    return {kind: 'unreadable'};
  }
}

export function readSlots(storage = defaultStorage()): SlotState[] {
  return Array.from({length: SLOT_COUNT}, (_, slot) => readSlot(slot, storage));
}

/** Saves a run. Returns false if the browser refused, such as when storage is full or blocked. */
export function writeSlot(slot: number, run: IRun, now = Date.now(), storage = defaultStorage()): boolean {
  try {
    if (!storage) { return false; }
    storage.setItem(slotKey(slot), JSON.stringify(toSave(run, now)));
    return true;
  } catch {
    return false;
  }
}

export function deleteSlot(slot: number, storage = defaultStorage()): void {
  try {
    storage?.removeItem(slotKey(slot));
  } catch {
    // nothing to do: the slot stays as it was
  }
}
