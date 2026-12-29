import {ICardEffect} from './IEffect';
import IIdentified from './IIdentified';

export enum CardType {
  TARGETED,
  UN_TARGETED,
}

/** A card played on an enemy. Its effects hit the chosen enemy. */
export interface ITargetedCard {
  readonly name: string;
  readonly cost: number;
  readonly cardType: CardType.TARGETED;
  readonly effectList: ICardEffect[];
}

/** A card played without choosing a target. Its effects that need a target apply to the hero. */
export interface IUnTargetedCard {
  readonly name: string;
  readonly cost: number;
  readonly cardType: CardType.UN_TARGETED;
  readonly effectList: ICardEffect[];
}

/** Rules a card shows as keywords under its effects. Most cards have none. */
interface ICardKeywords {
  /** Used up when played: gone for the rest of the fight instead of going to the discard pile. */
  readonly exhaust?: boolean;
  /**
   * Gone for good once it leaves the hand, played or not: it vanishes when played or when the turn ends.
   * Ethereal cards are made during a fight (Bag of Tricks) and never join the deck.
   */
  readonly ethereal?: boolean;
  /**
   * One copy per deck: card rewards don't offer it while a copy is in the deck.
   * Once it is removed, rewards can offer it again.
   */
  readonly unique?: boolean;
  /**
   * Junk an enemy puts into the draw pile during a fight, such as the Bog Witch's curses. It does
   * nothing, and only playing it (with Exhaust) clears it out. It never joins the deck.
   */
  readonly curse?: boolean;
}

/** How hard a card is to come by. Common cards leave it out. */
export type Rarity = 'rare';

/** The other side of a duo's flip card: what it does while the other partner leads. */
export interface ICardSide {
  /** The partner whose side this is. */
  readonly partner: string;
  readonly effectList: ICardEffect[];
  readonly flavor?: string;
}

/** What every card can carry besides its rules: who it belongs to and how it looks. */
interface ICardLook {
  /** The hero id (such as 'rogue') whose class card this is. Neutral cards leave it out. */
  readonly heroClass?: string;
  /**
   * For a duo's class card: the partner (such as 'paladin') whose card it is. On a flip card, the
   * partner whose side the card's own effects are.
   */
  readonly partner?: string;
  /**
   * A duo's flip card: what it does instead while the other partner leads. It keeps its name, cost
   * and how it is aimed; only its effects change.
   */
  readonly flip?: ICardSide;
  /** Rare cards are stronger, come from elite fights, and get a gold frame. */
  readonly rarity?: Rarity;
  /** The first effect's tooltip in the card's own words, such as "Loose an arrow for 6 damage." */
  readonly flavor?: string;
  /**
   * Its hits fly together, such as arrows loosed at once, so the hero lunges once for them all
   * instead of once per hit.
   */
  readonly volley?: boolean;
  /**
   * How often card rewards offer it compared with the other cards in its pool. Missing means 1;
   * 0.5 comes up about half as often.
   */
  readonly rewardWeight?: number;
}

export type ICard = (ITargetedCard | IUnTargetedCard) & ICardKeywords & ICardLook;

/** What has happened to one card in a fight. */
interface IFightCardState {
  /** Chilled by Chill: costs CHILL_COST more until the end of this turn. */
  readonly chilled?: boolean;
}

export type IdentifiedTargetedCard = IIdentified & ITargetedCard & ICardKeywords & ICardLook & IFightCardState;
export type IdentifiedUnTargetedCard = IIdentified & IUnTargetedCard & ICardKeywords & ICardLook & IFightCardState;

export type IdentifiedCard = IdentifiedTargetedCard | IdentifiedUnTargetedCard;

export interface IIdentifiedCardMap {
  [id: number]: IdentifiedCard;
}

/** How much more a chilled card costs. */
export const CHILL_COST = 1;

/** What a card costs to play right now: more while it is chilled. */
export function costOf(card: ICard | IdentifiedCard): number {
  return card.cost + ('chilled' in card && card.chilled ? CHILL_COST : 0);
}

/**
 * The card as it plays with this partner in front: a flip card shows and plays the leading
 * partner's side. Any other card, or no lead (a solo hero, or outside a fight), is unchanged.
 */
export function playedSide<T extends ICard>(card: T, lead?: string): T {
  if (!card.flip || !lead || card.flip.partner !== lead) { return card; }
  return {...card, effectList: card.flip.effectList, flavor: card.flip.flavor, partner: card.flip.partner};
}

/**
 * A flip card turned over to this partner's side, as if it were printed that way: their side
 * becomes its own, and its own side becomes the flip. Used to preview a duo's deck from either
 * partner outside a fight. Any other card, or the card already on that side, is unchanged.
 */
export function turnedTo<T extends ICard>(card: T, partner: string): T {
  if (!card.flip || !card.partner || card.flip.partner !== partner) { return card; }
  const own: ICardSide = {effectList: card.effectList, flavor: card.flavor, partner: card.partner};
  return {...playedSide(card, partner), flip: own};
}
