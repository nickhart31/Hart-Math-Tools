import {ICard} from '../battle/ICard';
import {ALL_CARDS} from '../data/Cards';
import {findBounty} from '../data/Bounties';
import {findHero, HEROES} from '../data/Heroes';
import {isPotionKind} from '../battle/Potion';
import {IPotionOffer, IRun, IRunMap, IShop, IShopOffer, RunScreen} from '../run/IRun';
import {assignBackgrounds} from '../run/MapService';
import RunService, {BOUNTY_FREE_REMOVALS} from '../run/RunService';

/**
 * Bump this when the saved shape changes, and add a step to MIGRATIONS that
 * turns the previous version into the new one, so old saves keep loading.
 */
export const SAVE_VERSION = 15;

/** A run as stored: cards are kept by name, so changing a card's numbers updates old saves too. */
export type ISavedRun = Omit<IRun, 'deck' | 'rewardChoices' | 'shop'> & {
  readonly deck: string[];
  readonly rewardChoices?: string[];
  readonly shop?: {
    readonly offers: {readonly card: string; readonly price: number; readonly sold: boolean}[];
    readonly removalSold: boolean;
    readonly potion?: IPotionOffer;
  };
};

export interface ISaveFile {
  readonly version: number;
  /** When the save was written, in milliseconds since 1970. */
  readonly savedAt: number;
  readonly run: ISavedRun;
}

/** What a save slot shows without opening the run. */
export interface ISaveSummary {
  readonly heroName: string;
  /** Which hero the run uses, for their crest and class color. */
  readonly heroId: string;
  /** The hero's class, such as "Fighter". */
  readonly heroClass: string;
  /** The boss of the bounty being hunted, if any. */
  readonly bountyBoss?: string;
  /** Every bounty the run has cleared, on earlier boards too in endless mode. */
  readonly bountiesCleared: number;
  /** Bounties on the board. */
  readonly bounties: number;
  /** Whether the run has gone on into endless mode. */
  readonly endless: boolean;
  readonly health: number;
  readonly maxHealth: number;
  /** Floors of the current map cleared or entered so far, counting from 1. */
  readonly floor: number;
  /** Floors on the current map, or 0 at the board. */
  readonly floors: number;
  readonly deckSize: number;
  readonly gold: number;
  readonly screen: RunScreen;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

type Migration = (save: Record<string, unknown>) => Record<string, unknown>;

/**
 * A migration for a bounty that gets its own boss in place of a copy of the Overlord's. Its
 * posting takes the new id. A run out hunting it keeps its map, and a fight it saved there
 * against the Overlord or the Warlord is against the new boss or elite instead.
 */
const newBoss = (oldId: string, newId: string, boss: string, elite: string, version: number): Migration => (save) => {
  const run = save.run;
  if (!isObject(run) || !Array.isArray(run.bounties)) { return save; }
  const renamed = (id: unknown) => (id === oldId ? newId : id);
  const bounties = run.bounties.map((posting) => (isObject(posting) ? {...posting, id: renamed(posting.id)} : posting));
  const fights: {[name: string]: string} = {'The Overlord': boss, 'The Warlord': elite};
  const encounterName = run.bountyId === oldId && typeof run.encounterName === 'string'
    ? fights[run.encounterName] ?? run.encounterName
    : run.encounterName;
  return {...save, run: {...run, bounties, bountyId: renamed(run.bountyId), encounterName}, version};
};

/**
 * The board every run had before boards were dealt from a pool, as it was when version 6 put runs
 * on it (versions 7 and 8 rename the copies of the Overlord), and what each of them paid.
 */
const FIRST_BOARD = ['overlord-1', 'overlord-2', 'overlord-3'];
const FIXED_PAYOUTS: {[id: string]: number} = {'overlord-1': 100, 'bog-witch': 125, 'frost-giant': 150};

/** MIGRATIONS[n] turns a version n save into version n + 1. */
const MIGRATIONS: {[from: number]: Migration} = {
  // version 2 gives each fight on the map a background
  1: (save) => {
    const run = save.run;
    if (!isObject(run) || !isObject(run.map) || !Array.isArray(run.map.floors)
      || !run.map.floors.every(Array.isArray) || typeof run.seed !== 'number') {
      return save;
    }
    return {...save, run: {...run, map: assignBackgrounds(run.map as unknown as IRunMap, run.seed)}, version: 2};
  },
  // version 3 retires the battle robot: its runs carry on as the fighter, keeping the name the player gave
  2: (save) => {
    const run = save.run;
    if (!isObject(run)) { return save; }
    return {...save, run: run.heroId === 'phoenix' ? {...run, heroId: 'fighter'} : run, version: 3};
  },
  // version 4 renames the Drone to the Cogwisp: a run saved in the middle of a drone swarm keeps its fight
  3: (save) => {
    const run = save.run;
    if (!isObject(run)) { return save; }
    return {...save, run: run.encounterName === 'Drone swarm' ? {...run, encounterName: 'Cogwisp swarm'} : run, version: 4};
  },
  // version 5 adds the purse: runs from before gold start with none
  4: (save) => {
    const run = save.run;
    if (!isObject(run)) { return save; }
    return {...save, run: {...run, gold: 0}, version: 5};
  },
  // version 6 puts runs on the bounty board: a run from before it was hunting the first bounty,
  // and one that had beaten the Overlord has cleared it and is back at the board, rested
  5: (save) => {
    const run = save.run;
    if (!isObject(run)) { return save; }
    const won = run.screen === RunScreen.WON;
    const bounties = FIRST_BOARD.map((id, i) => ({cleared: won && i === 0, id}));
    const hunting = {...run, bounties, bountyId: FIRST_BOARD[0]};
    const atBoard = {
      ...run, bounties, currentNodeId: undefined, health: run.maxHealth, map: undefined, path: [], screen: RunScreen.BOARD,
    };
    return {...save, run: won ? atBoard : hunting, version: 6};
  },
  // version 7 gives the second bounty its own boss, the Bog Witch, and her elite, the Mire Troll
  6: newBoss('overlord-2', 'bog-witch', 'The Bog Witch', 'The Mire Troll', 7),
  // version 8 gives the third bounty its own boss, the Frost Giant, and his elite, the Ice Wraith
  7: newBoss('overlord-3', 'frost-giant', 'The Frost Giant', 'The Ice Wraith', 8),
  // version 9 adds shops. Older saves have none in their stock or on their maps, so only the version changes:
  // a map from before shops plays out without one, and the next bounty's map has its shop
  8: (save) => ({...save, version: 9}),
  // version 10 renames the Oathbound's Blessed Ward to Blessed Aegis, so "Ward" is only the Sorceress's card
  9: (save) => {
    const run = save.run;
    if (!isObject(run)) { return save; }
    const renamed = (name: unknown) => (name === 'Blessed Ward' ? 'Blessed Aegis' : name);
    const names = (list: unknown) => (Array.isArray(list) ? list.map(renamed) : list);
    const shop = isObject(run.shop) && Array.isArray(run.shop.offers)
      ? {...run.shop, offers: run.shop.offers.map((offer) => (isObject(offer) ? {...offer, card: renamed(offer.card)} : offer))}
      : run.shop;
    return {...save, run: {...run, deck: names(run.deck), rewardChoices: names(run.rewardChoices), shop}, version: 10};
  },
  // version 11 caps a bounty's payout at a few free card removals. A run saved on a payout gets them all
  10: (save) => {
    const run = save.run;
    if (!isObject(run) || run.screen !== RunScreen.BOUNTY) { return {...save, version: 11}; }
    return {...save, run: {...run, bountyRemovalsLeft: BOUNTY_FREE_REMOVALS}, version: 11};
  },
  // version 12 lets a run that cleared every bounty hire a hero. Older runs haven't hired one, so only the version changes
  11: (save) => ({...save, version: 12}),
  // version 13 adds potions. Older runs carry none, and a shop saved before them stocks none, so only the version changes
  12: (save) => ({...save, version: 13}),
  // version 14 deals each run's board from a pool, with its payouts dealt out at random. An older run keeps its board,
  // and each bounty on it pays what it always did
  13: (save) => {
    const run = save.run;
    if (!isObject(run) || !Array.isArray(run.bounties)) { return {...save, version: 14}; }
    const bounties = run.bounties.map((posting) =>
      (isObject(posting) ? {...posting, gold: FIXED_PAYOUTS[posting.id as string]} : posting));
    return {...save, run: {...run, bounties}, version: 14};
  },
  // version 15 adds endless mode. Older runs haven't gone on into it, so only the version changes
  14: (save) => ({...save, version: 15}),
};

const cardByName = new Map(ALL_CARDS.map((card) => [card.name, card]));
const toCards = (names: unknown): ICard[] =>
  (Array.isArray(names) ? names : [])
    .map((name) => cardByName.get(String(name)))
    .filter((card): card is ICard => card !== undefined);

/** A saved shop's stock, leaving out any card the game no longer has. */
function toShop(shop: unknown): IShop | undefined {
  if (!isObject(shop) || !Array.isArray(shop.offers)) { return undefined; }
  const offers = shop.offers.flatMap((offer): IShopOffer[] => {
    const card = isObject(offer) ? cardByName.get(String(offer.card)) : undefined;
    return card && isObject(offer) && typeof offer.price === 'number'
      ? [{card, price: offer.price, sold: offer.sold === true}]
      : [];
  });
  const potion = isObject(shop.potion) && isPotionKind(shop.potion.kind)
    ? {potion: {kind: shop.potion.kind, sold: shop.potion.sold === true}}
    : {};
  return {offers, removalSold: shop.removalSold === true, ...potion};
}

export function toSave(run: IRun, savedAt: number): ISaveFile {
  return {
    run: {
      ...run,
      deck: run.deck.map((card) => card.name),
      rewardChoices: run.rewardChoices?.map((card) => card.name),
      shop: run.shop && {
        ...run.shop,
        offers: run.shop.offers.map((offer) => ({...offer, card: offer.card.name})),
      },
    },
    savedAt,
    version: SAVE_VERSION,
  };
}

/** Reads a save written by any version so far. Returns undefined if it can't be used. */
export function fromSave(data: unknown): {run: IRun, savedAt: number} | undefined {
  if (!isObject(data) || typeof data.version !== 'number') { return undefined; }
  // a save from a newer version of the game can't be read safely
  if (data.version < 1 || data.version > SAVE_VERSION) { return undefined; }
  let save = data;
  for (let version = data.version; version < SAVE_VERSION; version++) {
    const migrate = MIGRATIONS[version];
    if (!migrate) { return undefined; }
    save = migrate(save);
  }

  const run = save.run;
  if (!isObject(run)) { return undefined; }
  const map = run.map;
  // at the board between bounties, or back at it with every bounty cleared: no map either way
  const atBoard = run.screen === RunScreen.BOARD || run.screen === RunScreen.WON;
  const valid = typeof run.seed === 'number'
    && typeof run.health === 'number'
    && typeof run.gold === 'number'
    && typeof run.maxHealth === 'number'
    && typeof run.heroName === 'string'
    && HEROES.some((h) => h.id === run.heroId)
    && Object.values(RunScreen).includes(run.screen as RunScreen)
    && Array.isArray(run.path)
    && Array.isArray(run.deck)
    && Array.isArray(run.bounties) && run.bounties.length > 0
    && run.bounties.every((posting) => isObject(posting) && findBounty(posting.id as string)
      && typeof posting.gold === 'number' && typeof posting.cleared === 'boolean')
    && (run.endless === undefined
      || (isObject(run.endless) && typeof run.endless.cleared === 'number' && Array.isArray(run.endless.undealt)))
    // away from the board, the run is out on a bounty's map
    && (atBoard || (!!findBounty(run.bountyId as string) && isObject(map) && Array.isArray(map.floors) && map.floors.length > 0));
  const shop = toShop(run.shop);
  // in a shop, its stock is saved with it
  if (!valid || (run.screen === RunScreen.SHOP && !shop)) { return undefined; }

  const rewardChoices = run.rewardChoices === undefined ? undefined : toCards(run.rewardChoices);
  // a potion the game no longer has drops off the belt
  const potions = Array.isArray(run.potions) ? {potions: run.potions.filter(isPotionKind)} : {};
  // a bounty the game no longer has drops out of endless mode's shuffle
  const endless = isObject(run.endless) && Array.isArray(run.endless.undealt)
    ? {endless: {cleared: run.endless.cleared as number, undealt: run.endless.undealt.filter((id) => !!findBounty(id as string))}}
    : {};
  return {
    run: {...(run as unknown as IRun), deck: toCards(run.deck), rewardChoices, shop, ...potions, ...endless},
    savedAt: typeof save.savedAt === 'number' ? save.savedAt : 0,
  };
}

export function summarize(run: IRun): ISaveSummary {
  return {
    bounties: run.bounties.length,
    bountiesCleared: RunService.bountiesCleared(run),
    bountyBoss: findBounty(run.bountyId)?.boss.name,
    deckSize: run.deck.length,
    endless: !!run.endless,
    floor: run.path.length,
    floors: run.map?.floors.length ?? 0,
    gold: run.gold,
    health: run.health,
    heroClass: findHero(run.heroId)?.title ?? 'Hero',
    heroId: run.heroId,
    heroName: run.heroName,
    maxHealth: run.maxHealth,
    screen: run.screen,
  };
}
