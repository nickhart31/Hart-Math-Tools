import {ICard} from './ICard';
import {IEnemyCharacter} from './ICharacter';
import {StatusType} from './IStatus';

export enum EffectType {
  UN_TARGETED,
  TARGETED,
  DAMAGE_TARGET,
  HEAL_TARGET,
  DRAW_EFFECT,
  BLOCK_TARGET,
  APPLY_STATUS,
  /** Reveals each enemy's plan for the turn after this one, for the rest of the fight. */
  FORESIGHT,
  /** An enemy calls more enemies into the fight. */
  SUMMON,
  /** The player picks one of a few cards, drawn at random from a list, to put into their hand. */
  CHOOSE_CARD,
  /** An enemy shuffles cards into the hero's draw pile, such as the Bog Witch's curses. */
  ADD_TO_DRAW_PILE,
  /** A duo hero's partners trade places: the one behind steps in front and leads. */
  SWAP_LEAD,
  /** The hero gains energy to spend this turn, above their usual most if need be. */
  GAIN_ENERGY,
}

/** Damage or block that grows with something in the fight, worked out when the card is played. */
export interface IScaling {
  /**
   * 'block': the hero's block. 'cardPlayed': other cards played this turn before this one.
   * 'enemy': enemies still standing.
   */
  readonly per: 'block' | 'cardPlayed' | 'enemy';
  /** Extra damage or block for each one. */
  readonly amount: number;
}

/** What scaling cards count, as a card is played. */
export interface IFightCounts {
  /** The hero's block. */
  readonly block: number;
  /** Cards played this turn so far. */
  readonly cardsPlayed: number;
  /** Enemies still standing. */
  readonly enemies: number;
  /**
   * A duo hero: the partner whose card was played just before, this turn, looking past a swap (see
   * BattleService.keepsTeamwork). Missing at the start of a turn.
   */
  readonly lastPartner?: string;
}

export interface IUnTargetedEffect {
  readonly effectType: EffectType.UN_TARGETED | EffectType.DRAW_EFFECT | EffectType.FORESIGHT | EffectType.SWAP_LEAD;
}

export interface ITargetedEffect {
  readonly effectType: EffectType.TARGETED;
  readonly targetId?: number;
}

export interface ITargetedAmountEffect {
  readonly effectType: EffectType.DAMAGE_TARGET | EffectType.HEAL_TARGET | EffectType.BLOCK_TARGET;
  readonly amount: number;
  readonly targetId?: number;
  /** Who caused the effect, when it came from a character. */
  readonly sourceId?: number;
  /** Damage that skips block and is not changed by Weak or Vulnerable, such as poison. */
  readonly ignoresBlock?: boolean;
  /** On a card: damage or block that grows with something in the fight, such as the hero's block. */
  readonly scaling?: IScaling;
  /** On a card's damage: each hit rolls its damage, from amount up to this, as it lands. */
  readonly maxAmount?: number;
  /** On a card: happens once for each of this status the hero has as the card is played, such as a hit per Drunk. */
  readonly repeatPer?: StatusType;
  /** On an untargeted card: hits every living enemy instead of one. */
  readonly allEnemies?: boolean;
  /**
   * On a card's damage: the hero who played it takes it instead, such as the Paladin's sacrifice.
   * Mark it ignoresBlock too, as it is health given up, not a blow to stop.
   */
  readonly self?: boolean;
  /** On an untargeted card: hits one living enemy picked at random as it lands. */
  readonly randomTarget?: boolean;
  /**
   * On an enemy's heal: it goes to the enemies tethered to it instead of to itself, and raises any of
   * them that have fallen, with that much health. The Siren's Call mends her sailor this way.
   */
  readonly toBound?: boolean;
  /** A status the hit also applies to whoever it hits, such as 1 Poison per arrow. */
  readonly onHit?: {readonly status: StatusType; readonly amount: number};
  /** Filled in once the effect resolves: health actually lost (damage) or gained (heal). */
  readonly dealt?: number;
  /** Filled in once a heal resolves: it raised a fallen enemy (see toBound). */
  readonly raised?: boolean;
  /** Filled in once damage resolves: how much of it block absorbed. */
  readonly blocked?: number;
}

export interface IStatusEffect {
  readonly effectType: EffectType.APPLY_STATUS;
  readonly status: StatusType;
  readonly amount: number;
  readonly targetId?: number;
  readonly sourceId?: number;
  /** On an untargeted card: applies to every living enemy instead of one. */
  readonly allEnemies?: boolean;
  /** Filled in once it resolves: the target had vanished, so the status didn't land. */
  readonly resisted?: boolean;
  /** Filled in once it resolves: the status does nothing to the target (see StatusService.affects), so it didn't land. */
  readonly immune?: boolean;
}

/**
 * An enemy move that brings more enemies into the fight, as many as there is
 * room for (see MAX_ENEMIES). The newcomers act from the next turn on.
 */
export interface ISummonEffect {
  readonly effectType: EffectType.SUMMON;
  /** Who is called in. */
  readonly enemy: IEnemyCharacter;
  /** How many at most. */
  readonly amount: number;
  /** Set when queued: the enemy doing the summoning. */
  readonly sourceId?: number;
  /** The newcomers are bound to their summoner: they leave the fight when it falls, instead of fighting on. */
  readonly boundToSummoner?: boolean;
}

/**
 * An enemy move that shuffles new cards into the hero's draw pile, such as the Bog
 * Witch's curses. They are cards of this fight only and never join the deck.
 */
export interface IAddToDrawPileEffect {
  readonly effectType: EffectType.ADD_TO_DRAW_PILE;
  /** The card added. */
  readonly card: ICard;
  /** How many copies. */
  readonly amount: number;
  /** Set when queued: the enemy adding them. */
  readonly sourceId?: number;
}

/**
 * Offers the player a pick of cards drawn at random from a list, such as Bag of Tricks.
 * The battle waits for the pick, then the chosen card goes into the hand.
 */
export interface IChooseCardEffect {
  readonly effectType: EffectType.CHOOSE_CARD;
  /** The cards to pick from. */
  readonly from: readonly ICard[];
  /** How many different ones are offered. */
  readonly choices: number;
}

/** The hero gains this much energy, such as from Trade Places. It is gone at the end of the turn like any other. */
export interface IGainEnergyEffect {
  readonly effectType: EffectType.GAIN_ENERGY;
  readonly amount: number;
}

export type IEffect = (
  IUnTargetedEffect |
  ITargetedEffect |
  ITargetedAmountEffect |
  IStatusEffect |
  ISummonEffect |
  IAddToDrawPileEffect |
  IChooseCardEffect |
  IGainEnergyEffect
) & {
  /** Marks the first effect of one card play or one enemy move, so the UI can animate the action once. */
  readonly startsAction?: boolean;
  /**
   * Marks the first hit of each strike, so the attacker lunges once per strike: Juggling Knives
   * lunges three times. One strike can hit several enemies (Chain Lightning), and a volley card's
   * hits all fly as one strike (Twin Shot).
   */
  readonly startsStrike?: boolean;
  /** From a duo's card: the partner whose card it is, so the UI shows them acting, even from behind. */
  readonly partner?: string;
};

/** What a card can do: anything but summon and adding cards to the draw pile, which only enemies do. */
export type ICardEffect = Exclude<IEffect, {readonly effectType: EffectType.SUMMON | EffectType.ADD_TO_DRAW_PILE}>;
