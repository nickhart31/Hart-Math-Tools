import {Weather} from '../data/Backgrounds';
import {ICard} from '../battle/ICard';
import {PotionKind} from '../battle/Potion';

export enum NodeType {
  BATTLE = 'BATTLE',
  ELITE = 'ELITE',
  REST = 'REST',
  /** A shop selling cards, a card removal and a potion, for gold. A map has one, on its middle floors. */
  SHOP = 'SHOP',
  BOSS = 'BOSS',
}

export interface IMapNode {
  readonly id: string;
  readonly floor: number;
  readonly column: number;
  readonly type: NodeType;
  /** Ids of the nodes on the next floor this node leads to. */
  readonly next: string[];
  /** Background id for the place on this node, a fight's, a shop's or a camp's (see data/Backgrounds). */
  readonly background?: string;
  /** Weather falling over this node's battle, if its place has any and it was rolled (see data/Backgrounds). */
  readonly weather?: Weather;
}

export interface IRunMap {
  /** Floor 0 is where the run starts; the last floor is the boss. */
  readonly floors: IMapNode[][];
}

export enum RunScreen {
  /** The tavern's bounty board, choosing which bounty to hunt next. */
  BOARD = 'BOARD',
  MAP = 'MAP',
  BATTLE = 'BATTLE',
  REWARD = 'REWARD',
  /** At a rest stop, choosing to heal or to remove a card. */
  REST = 'REST',
  /** In a shop, buying cards or a card removal. */
  SHOP = 'SHOP',
  /** A bounty's boss has fallen: its payout, gold and a rare card to pick. */
  BOUNTY = 'BOUNTY',
  /**
   * Every bounty on the first board is cleared: back at the board with each one crossed out, where a
   * hero waits to be hired. A finished run can still be loaded back to it, and can go on into endless mode.
   */
  WON = 'WON',
  LOST = 'LOST',
}

/** A bounty as it hangs on a run's board. */
export interface IBountyPosting {
  /** Which bounty (see data/Bounties). */
  readonly id: string;
  /** Gold paid for clearing it, dealt to it when the board was. */
  readonly gold: number;
  readonly cleared: boolean;
}

/**
 * A run that went on past its first board: new boards of bounties, each harder than the last,
 * until the hero falls.
 */
export interface IEndless {
  /** Bounties cleared on earlier boards, the first board's included. */
  readonly cleared: number;
  /** Ids of the bounties left in the current shuffle, dealt onto the next boards before any repeat. */
  readonly undealt: readonly string[];
}

/** A card for sale in a shop. */
export interface IShopOffer {
  readonly card: ICard;
  /** Its price in gold. */
  readonly price: number;
  /** Bought already: the slot stays, marked sold. */
  readonly sold: boolean;
}

/** A potion for sale in a shop. */
export interface IPotionOffer {
  readonly kind: PotionKind;
  /** Bought already: the shop has no more. */
  readonly sold: boolean;
}

/** The shop the player is in: its cards, its potion if it stocks one, and whether its one card removal is used up. */
export interface IShop {
  readonly offers: IShopOffer[];
  readonly removalSold: boolean;
  /** Its one potion. A shop saved before potions has none. */
  readonly potion?: IPotionOffer;
}

/** Everything about a run outside of a single battle. Every change makes a new object. */
export interface IRun {
  /** Which hero the run started with. */
  readonly heroId: string;
  /** The name the player gave the hero. */
  readonly heroName: string;
  /** Seed for the next random result in the run (map, encounters, rewards, battle shuffles). */
  readonly seed: number;
  readonly health: number;
  readonly maxHealth: number;
  readonly deck: ICard[];
  /** Potions on the hero's belt, to drink in a fight. Missing means none. */
  readonly potions?: readonly PotionKind[];
  /** Coins in the hero's purse. */
  readonly gold: number;
  /** The board's bounties, in the order they hang. */
  readonly bounties: IBountyPosting[];
  /** The bounty being hunted, from the moment it's picked until it's cleared. */
  readonly bountyId?: string;
  /** The current bounty's map. There is none at the board. */
  readonly map?: IRunMap;
  /** The node the player is on, or undefined before the first choice. */
  readonly currentNodeId?: string;
  /** Every node visited so far on this map, in order. */
  readonly path: string[];
  readonly screen: RunScreen;
  /** Name of the encounter being fought, while on the battle screen. */
  readonly encounterName?: string;
  /** Seed the current battle starts from. */
  readonly battleSeed?: number;
  /** Cards offered after a won fight, or a bounty's rare cards. */
  readonly rewardChoices?: ICard[];
  /** Gold the fight or bounty just won paid out, shown with its card choices. */
  readonly rewardGold?: number;
  /** Free card removals left on a bounty's payout. */
  readonly bountyRemovalsLeft?: number;
  /** The shop's stock, while on the shop screen. */
  readonly shop?: IShop;
  /** Set once the run goes on into endless mode. */
  readonly endless?: IEndless;
  /** The hero this run hired once every bounty was cleared. A run hires one at most. */
  readonly hiredHeroId?: string;
  /** A short note for the player, such as how much a rest healed. */
  readonly message?: string;
}
