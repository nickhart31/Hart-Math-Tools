export enum StatusType {
  /** Takes 50% more damage from attacks. Counts down at the end of its owner's turn. */
  VULNERABLE = 'VULNERABLE',
  /** Deals 25% less damage with attacks. Counts down at the end of its owner's turn. */
  WEAK = 'WEAK',
  /** Loses this much health at the start of its owner's turn, ignoring block, then goes down by 1. */
  POISON = 'POISON',
  /** Takes this much damage at the start of the hero's next turn, then it is gone. From Delayed Blast. */
  BLAST = 'BLAST',
  /** Each of its attacks deals this much more damage per hit, until the end of its turn. From Sharpen. */
  SHARPEN = 'SHARPEN',
  /**
   * Each of its moves goes to one random target: the hero, another enemy or itself. Everything in
   * the move that would hit the hero, its attacks and the statuses it applies, goes there. Its block
   * and heals are unchanged. A status that does nothing to an enemy, such as Chill, doesn't land on
   * one. Counts down at the end of its owner's turn. From the Trickster.
   */
  CONFUSE = 'CONFUSE',
  /**
   * Takes no damage at all, and no statuses from anyone else, until the hero's next turn starts,
   * then it is gone. Statuses already on it stay. From Vanish.
   */
  VANISH = 'VANISH',
  /**
   * Each of its attacks deals this much more damage per hit. Goes down by 1 at the end of its
   * owner's turn, so it wears off unless the Brawler keeps drinking. From Ale.
   */
  DRUNK = 'DRUNK',
  /**
   * Heals this much at the start of its turn, unless it lost at least twice as much health since
   * its last turn: only a big blow stops it. Never wears off. From the Mire Troll.
   */
  REGENERATE = 'REGENERATE',
  /**
   * As the hero's next turn starts, this many cards in their hand are chilled: each costs 1 more
   * until the end of that turn. Then the Chill is used up. From the Ice Wraith.
   */
  CHILL = 'CHILL',
}

export type IStatusMap = {
  readonly [status in StatusType]?: number;
};
