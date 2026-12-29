import {ICard, IIdentifiedCardMap} from './ICard';
import {IIdentifiedCharacterMap} from './ICharacter';
import {IEffect} from './IEffect';
import {PotionKind} from './Potion';

export enum Phase {
  UPKEEP = 0,
  ENEMY_CHOOSE_ACTION = 1,
  DRAW = 2,
  PLAYER_ACTION = 3,
  ENEMY_ACTION = 4,
}

export enum BattleOutcome {
  WON = 'WON',
  LOST = 'LOST',
}

export default interface IBattle {
  readonly phase: Phase;
  readonly turn: number;

  readonly mana: number;
  readonly maxMana: number;

  readonly hero: number;
  readonly enemyList: number[];
  readonly characterMap: IIdentifiedCharacterMap;

  readonly deck: number[];
  readonly hand: number[];
  readonly discardPile: number[];
  readonly cardMap: IIdentifiedCardMap;

  readonly activeEffect?: IEffect;
  readonly effectQueue: IEffect[];
  readonly effectLog: IEffect[];

  readonly nextId: number;

  /** Seed for the next random result. Kept in state so history replays the same. */
  readonly seed: number;
  /** Cards played so far this turn. Missing means 0. */
  readonly cardsPlayed?: number;
  /**
   * A duo hero: the partner whose card was played last this turn, for Teamwork. Missing at the start
   * of a turn, or when the last card belongs to neither partner. A swap (Trade Places) leaves it as it was.
   */
  readonly lastPartner?: string;
  /** Set once Foresight is played: each enemy's plan for the turn after this one shows too. */
  readonly foresight?: boolean;

  /** Potions on the hero's belt, carried in from the run. Missing means none. */
  readonly potions?: readonly PotionKind[];

  /** Cards the player is picking one of (Bag of Tricks). The battle waits until they choose. */
  readonly choice?: readonly ICard[];

  /** Set once every enemy or the hero is defeated. */
  readonly outcome?: BattleOutcome;
}
