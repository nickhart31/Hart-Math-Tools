import {ICard} from '../battle/ICard';
import {
  BRAWLER_CARDS, BRAWLER_DECK, BRAWLER_RARES, FIGHTER_CARDS, FIGHTER_DECK, FIGHTER_RARES, NEUTRAL_CARDS, NEUTRAL_RARES,
  OATHBOUND_CARDS, OATHBOUND_DECK, OATHBOUND_RARES, ROGUE_CARDS, ROGUE_DECK, ROGUE_RARES,
  SORCERESS_CARDS, SORCERESS_DECK, SORCERESS_RARES, TRICKSTER_CARDS, TRICKSTER_DECK, TRICKSTER_RARES,
} from './Cards';

/** A hero the player can start a run with. */
export interface IHero {
  /** Stable id stored in saves. Never change it once released. */
  readonly id: string;
  /** What kind of hero this is, shown when choosing. */
  readonly title: string;
  /**
   * Names offered when this hero is picked, one at random; the player can change it.
   * The first is the fallback when a run is started without a name.
   */
  readonly defaultNames: readonly string[];
  readonly description: string;
  readonly maxHealth: number;
  /** The deck a run starts with. */
  readonly deck: readonly ICard[];
  /** The hero's own class cards that a won fight can offer. Cards any hero can win are added to these. */
  readonly cardPool: readonly ICard[];
  /** The hero's own rare cards, offered by elite fights along with the rares any hero can win. */
  readonly rareCards: readonly ICard[];
  /**
   * Cards that join the hero's reward pool once unlocked. Nothing unlocks them yet;
   * this is where class cards go when they are added.
   */
  readonly unlockableCards: readonly ICard[];
  /**
   * A duo hero: the two partners who share the hero's health and take turns in front, the first
   * leading on the first turn. A solo hero leaves it out.
   */
  readonly partners?: readonly IPartner[];
}

/** One of a duo hero's two partners. */
export interface IPartner {
  /** Stable id, used on their cards and in battle state. Never change it once released. */
  readonly id: string;
  /** What they are, shown on their cards, such as "Paladin". */
  readonly title: string;
}

/*
 * Each hero starts with their own flavored basics and two signature cards, and
 * wins their own class cards. Any new card must also be added to ALL_CARDS in
 * Cards.ts so saves can find it again. Starting health is a first guess, to tune.
 */

export const fighter: IHero = {
  cardPool: FIGHTER_CARDS,
  deck: FIGHTER_DECK,
  defaultNames: ['Fiona', 'Greta', 'Brynn', 'Hilde', 'Kara'],
  description: 'A sword fighter who meets every blow head on.',
  id: 'fighter',
  maxHealth: 80,
  rareCards: FIGHTER_RARES,
  title: 'Fighter',
  unlockableCards: [],
};

export const rogue: IHero = {
  cardPool: ROGUE_CARDS,
  deck: ROGUE_DECK,
  defaultNames: ['Rowan', 'Wren', 'Jace', 'Corin', 'Finn'],
  description: 'A quick archer who strikes from the shadows.',
  id: 'rogue',
  maxHealth: 70,
  rareCards: ROGUE_RARES,
  title: 'Rogue',
  unlockableCards: [],
};

export const sorceress: IHero = {
  cardPool: SORCERESS_CARDS,
  deck: SORCERESS_DECK,
  defaultNames: ['Seraphina', 'Sable', 'Lyra', 'Mira', 'Nyssa'],
  description: 'A spellcaster who bends battle to her will.',
  id: 'sorceress',
  maxHealth: 65,
  rareCards: SORCERESS_RARES,
  title: 'Sorceress',
  unlockableCards: [],
};

export const trickster: IHero = {
  cardPool: TRICKSTER_CARDS,
  deck: TRICKSTER_DECK,
  defaultNames: ['Tinsel', 'Poppy', 'Kiki', 'Dottie', 'Fizz'],
  description: 'An illusionist with a wand and a bag of tricks.',
  id: 'trickster',
  maxHealth: 70,
  rareCards: TRICKSTER_RARES,
  title: 'Trickster',
  unlockableCards: [],
};

export const brawler: IHero = {
  cardPool: BRAWLER_CARDS,
  deck: BRAWLER_DECK,
  defaultNames: ['Barley', 'Grog', 'Mugsy', 'Rumbold', 'Hamish'],
  description: 'A dwarf bar fighter who brawls best outnumbered and a few ales in.',
  id: 'brawler',
  maxHealth: 75,
  rareCards: BRAWLER_RARES,
  title: 'Brawler',
  unlockableCards: [],
};

/** A paladin and a priestess who share one life and take turns in front. */
export const oathbound: IHero = {
  cardPool: OATHBOUND_CARDS,
  deck: OATHBOUND_DECK,
  defaultNames: ['Osric & Elara', 'Aldric & Lune', 'Bram & Solenne', 'Tobin & Aurel', 'Gideon & Mira'],
  description: 'A paladin and a priestess who share one life and take turns in front.',
  id: 'oathbound',
  maxHealth: 80,
  partners: [{id: 'paladin', title: 'Paladin'}, {id: 'priestess', title: 'Priestess'}],
  rareCards: OATHBOUND_RARES,
  title: 'Oathbound',
  unlockableCards: [],
};

/** The heroes every player starts with. */
export const STARTING_HEROES: readonly IHero[] = [fighter, rogue, sorceress];
/**
 * The heroes a player hires at the bounty board after clearing every bounty, one per run, in
 * this order. A fixed order means replaying can't fish for a favorite, and how many are hired says
 * who they are.
 */
export const HIRED_HEROES: readonly IHero[] = [brawler, trickster, oathbound];
/** Every hero, in the order hero select shows them: the starting three, then the hired ones in the order they join. */
export const HEROES: readonly IHero[] = [...STARTING_HEROES, ...HIRED_HEROES];

/** The heroes a player can start a run with, once they have hired this many. */
export const unlockedHeroes = (hired: number): readonly IHero[] =>
  HEROES.slice(0, STARTING_HEROES.length + Math.max(0, hired));

/** The hero waiting to be hired next, once this many are hired, or undefined when everyone has been. */
export const heroForHire = (hired: number): IHero | undefined => HIRED_HEROES[Math.max(0, hired)];

/** One of a duo hero's partners, found by id. */
export const findPartner = (hero: IHero | undefined, id: string | undefined): IPartner | undefined =>
  hero?.partners?.find((partner) => partner.id === id);

/**
 * One of the hero's default names, chosen at random. Never the name the field already
 * shows, so picking the same hero again offers a new one.
 */
export function randomDefaultName(hero: IHero, current = '', random: () => number = Math.random): string {
  const names = hero.defaultNames.filter((n) => n !== current);
  const pool = names.length ? names : hero.defaultNames;
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
}

export const findHero = (id: string | undefined): IHero | undefined => HEROES.find((h) => h.id === id);

/**
 * The hero's class cards that a fight can offer: their pool plus whichever of
 * their unlockable cards (by name) the player has unlocked.
 */
export function heroClassPool(hero: IHero, unlocked: readonly string[] = []): ICard[] {
  return [...hero.cardPool, ...hero.unlockableCards.filter((card) => unlocked.includes(card.name))];
}

/** Every common card a fight can offer this hero: their class cards and the cards any hero can win. */
export function heroRewardPool(hero: IHero, unlocked: readonly string[] = []): ICard[] {
  return [...heroClassPool(hero, unlocked), ...NEUTRAL_CARDS];
}

/** The rare cards an elite fight can offer this hero: their own and the ones any hero can win. */
export function heroRarePool(hero: IHero): ICard[] {
  return [...hero.rareCards, ...NEUTRAL_RARES];
}
