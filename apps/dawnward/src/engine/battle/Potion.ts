import {StatusType} from './IStatus';

/**
 * Potions: bought at a shop, carried on the hero's belt, and drunk in a fight on the hero's turn.
 * The belt's one slot and the energy it takes to drink keep a potion a safety net, not a second rest.
 */
export enum PotionKind {
  /** Red: heals a share of max health. */
  HEALTH = 'HEALTH',
  /** Blue: block for this turn. */
  BLOCK = 'BLOCK',
  /** Gold: energy for this turn. Free to drink. */
  ENERGY = 'ENERGY',
  /** Green: Regenerate for the rest of the fight. */
  REGENERATE = 'REGENERATE',
  /** Purple: Sharpen, so every hit this turn deals more. */
  STRENGTH = 'STRENGTH',
}

/** Share of max health the health potion heals. A rest heals a little more (REST_HEAL). */
export const POTION_HEAL = 0.25;
/** Block from the block potion. A Defend gives 5. */
export const POTION_BLOCK = 15;
/** Energy the energy potion gives. */
export const POTION_ENERGY_GAIN = 2;
/** Regenerate from the regeneration potion: a heal at the start of each of the hero's turns for the rest of the fight. */
export const POTION_REGENERATE = 3;
/** Sharpen from the strength potion: more damage on every hit this turn. */
export const POTION_SHARPEN = 4;

/** Potions the hero's belt holds. A full belt can't buy another. */
export const POTION_BELT = 1;

export interface IPotion {
  readonly kind: PotionKind;
  readonly name: string;
  /** Energy it takes to drink. */
  readonly energy: number;
  /** Only worth drinking while hurt, so it can't be drunk at full health. */
  readonly needsHurt?: boolean;
}

export const POTIONS: {readonly [kind in PotionKind]: IPotion} = {
  [PotionKind.HEALTH]: {energy: 1, kind: PotionKind.HEALTH, name: 'Health potion', needsHurt: true},
  [PotionKind.BLOCK]: {energy: 1, kind: PotionKind.BLOCK, name: 'Block potion'},
  [PotionKind.ENERGY]: {energy: 0, kind: PotionKind.ENERGY, name: 'Energy potion'},
  [PotionKind.REGENERATE]: {energy: 1, kind: PotionKind.REGENERATE, name: 'Regeneration potion'},
  [PotionKind.STRENGTH]: {energy: 1, kind: PotionKind.STRENGTH, name: 'Strength potion'},
};

/** Every kind, in the order shops pick from. */
export const POTION_KINDS: readonly PotionKind[] = Object.values(PotionKind);

/** The status a potion gives the hero, if that's what it does. */
export const POTION_STATUS: {readonly [kind in PotionKind]?: readonly [StatusType, number]} = {
  [PotionKind.REGENERATE]: [StatusType.REGENERATE, POTION_REGENERATE],
  [PotionKind.STRENGTH]: [StatusType.SHARPEN, POTION_SHARPEN],
};

/** How much the health potion heals a hero with this max health, before it's capped at the health missing. */
export function potionHealAmount(maxHealth: number): number {
  return Math.floor(maxHealth * POTION_HEAL);
}

export const isPotionKind = (value: unknown): value is PotionKind => POTION_KINDS.includes(value as PotionKind);
