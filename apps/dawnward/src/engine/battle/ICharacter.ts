import {IAddToDrawPileEffect, IStatusEffect, ISummonEffect, ITargetedAmountEffect} from './IEffect';
import IIdentified from './IIdentified';
import {IStatusMap} from './IStatus';

export enum CharacterType {
  HERO,
  ENEMY,
}

/**
 * Something an enemy plans to do on its turn. Damage and statuses hit the hero;
 * block and heal effects apply to the enemy itself.
 */
export interface IEnemyIntent {
  readonly name: string;
  readonly effectList: (ITargetedAmountEffect | IStatusEffect | ISummonEffect | IAddToDrawPileEffect)[];
  /** Used the first time through the enemy's moves only, then skipped. */
  readonly once?: boolean;
}

export interface IHeroCharacter {
  readonly characterType: CharacterType.HERO;
  readonly name: string;
  readonly health: number;
  readonly maxHealth: number;
  /** Absorbs damage before health. Missing means 0. */
  readonly block?: number;
  readonly statuses?: IStatusMap;
  /**
   * A duo hero: the two partners who share this health and take turns in front, in the order
   * they lead. A solo hero leaves it out.
   */
  readonly partners?: readonly string[];
  /** A duo hero: the partner in front right now. Their side of each flip card is the one played. */
  readonly lead?: string;
  /** With Regenerate from a potion: health lost since their last turn began, which can stop the heal. */
  readonly healthLostSinceTurn?: number;
}

export interface IEnemyCharacter {
  readonly characterType: CharacterType.ENEMY;
  readonly name: string;
  readonly health: number;
  readonly maxHealth: number;
  readonly block?: number;
  readonly statuses?: IStatusMap;
  /** The enemy's moves, used in order and repeated. */
  readonly intents?: IEnemyIntent[];
  /** Where in its moves the enemy starts, counting from 0, so a pack doesn't act in lockstep. Missing means 0. */
  readonly rotationStart?: number;
  /** What the enemy will do this turn, shown to the player. */
  readonly intent?: IEnemyIntent;
  /** For a summoned enemy: the turn it first acts, so its moves start from the first. Missing means turn 1. */
  readonly arrivedOnTurn?: number;
  /** For a summoned enemy bound to its summoner: the summoner's id. It leaves the fight when the summoner falls. */
  readonly boundTo?: number;
  /** With Regenerate: health lost since its last turn began, which can stop it healing. */
  readonly healthLostSinceTurn?: number;
}

export type ICharacter = IHeroCharacter | IEnemyCharacter;

export type IdentifiedEnemy = IIdentified & IEnemyCharacter;
export type IdentifiedHero = IIdentified & IHeroCharacter;

export type IdentifiedCharacter = IdentifiedEnemy | IdentifiedHero;

export interface IIdentifiedCharacterMap {
  [id: number]: IdentifiedCharacter;
}
