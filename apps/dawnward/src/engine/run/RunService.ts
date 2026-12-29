import BattleBuilder from '../battle/BattleBuilder';
import {BattleService} from '../battle/BattleService';
import IBattle, {BattleOutcome} from '../battle/IBattle';
import IBattleHistory from '../battle/IBattleHistory';
import {ICard} from '../battle/ICard';
import {CharacterType, IEnemyCharacter} from '../battle/ICharacter';
import {InitialHistory} from '../battle/IHistory';
import {POTION_BELT, POTION_KINDS, PotionKind, POTIONS} from '../battle/Potion';
import {nextInt, shuffled, weightedPicks} from '../battle/Random';
import {findHero, heroClassPool, HEROES, heroRarePool, heroRewardPool, IHero} from '../data/Heroes';
import {BOUNTIES, dealBoard, dealNextBoard, findBounty, IBounty} from '../data/Bounties';
import {EASY_ENCOUNTERS, IEncounter, NORMAL_ENCOUNTERS} from '../data/Encounters';
import {BattleMusic, battleMusic} from '../data/Music';
import {difficultyTier, IDifficultyTier, scaleEnemy} from './Difficulty';
import {IMapNode, IRun, IShop, NodeType, RunScreen} from './IRun';
import {findNode, generateMap} from './MapService';

export const HERO_HEALTH = HEROES[0].maxHealth;
/** Longest hero name, so it always fits in the save slots and the battle name plate. */
export const HERO_NAME_MAX_LENGTH = 16;

/** Trims a typed name, squeezes repeated spaces, and cuts it to the longest allowed. */
export function cleanHeroName(name: string): string {
  return name.replace(/\s+/g, ' ').trim().slice(0, HERO_NAME_MAX_LENGTH).trim();
}
export const ENERGY = 3;
/** Share of max health a rest stop heals. */
export const REST_HEAL = 0.3;
export const REWARD_CHOICES = 3;
/** A card can't be removed once the deck is this small. */
export const MIN_DECK_SIZE = 10;
/** A card can't be added once the deck is this big: the player has to remove one first. */
export const MAX_DECK_SIZE = 40;
/**
 * Cards a bounty's payout lets the player remove for free. Capped, so a lean deck is still
 * earned at rest stops and shops.
 */
export const BOUNTY_FREE_REMOVALS = 2;

/** Gold a won fight pays, from the first number up to the second. */
export const BATTLE_GOLD: readonly [number, number] = [10, 20];
export const ELITE_GOLD: readonly [number, number] = [25, 35];
/** Gold for passing on a card reward, so skipping is still worth something. */
export const SKIP_GOLD = 10;
/** Gold for passing on a bounty's rare cards: more, as a rare is worth more. */
export const RARE_SKIP_GOLD = 25;

/** How many of the hero's class cards a shop sells, beside its one rare card. */
export const SHOP_CLASS_CARDS = 3;
/**
 * Shop prices in gold: a class card, a rare card, and taking one card out of the deck.
 * A map's fights pay about 45 to 90 gold before its shop, so on the first bounty a class card
 * is all most paths can buy. A bounty pays 100 to 150 more, so later shops can afford a rare,
 * or a removal and a card or two, but not everything.
 */
export const SHOP_CARD_PRICE = 45;
export const SHOP_RARE_PRICE = 150;
export const SHOP_REMOVAL_PRICE = 75;
/**
 * A potion of any kind. Most runs pass one shop a bounty, so a run that buys one at every shop it
 * finds still saves up to hire a hero (HirePrice.test.ts plays it).
 */
export const SHOP_POTION_PRICE = 50;

/**
 * What hiring a hero costs once every bounty is cleared. A run that wins its fights earns about
 * 500 to 680 gold if it never shops, but ends with about 150 to 450 if it buys most of what two or
 * three shops sell (HirePrice.test.ts plays both). So a player has to hold back at the shops to hire.
 */
export const HIRE_PRICE = 400;

/**
 * The most gold the purse holds: gold past it is lost. Three digits keep the status bar steady.
 * A run that wins every fight, never shops and skips every card ends with about 660 to 890
 * (HirePrice.test.ts plays it), so only a dev start or a hoarder ever reaches it.
 */
export const MAX_GOLD = 999;
/** Gold after some comes in, up to what the purse holds. */
const earn = (gold: number, amount: number): number => Math.min(MAX_GOLD, gold + amount);

/** Floors (counting from 0) that use the easy fights. */
export const EASY_FLOORS = 2;

/**
 * Which fights a node on a bounty's map can lead to. Elites and the boss are the bounty's own, and
 * past the easy floors so are some of its everyday fights.
 */
export function encounterPool(node: IMapNode, bounty: IBounty): IEncounter[] {
  switch (node.type) {
    case NodeType.ELITE:
      return bounty.elites;
    case NodeType.BOSS:
      return [bounty.boss];
    case NodeType.BATTLE:
      if (node.floor < EASY_FLOORS) { return EASY_ENCOUNTERS; }
      return bounty.fights ? [...NORMAL_ENCOUNTERS, ...bounty.fights] : NORMAL_ENCOUNTERS;
    default:
      return [];
  }
}

/** Numbers repeated names, so three Cogwisps become Cogwisp 1, Cogwisp 2 and Cogwisp 3. */
export function nameEnemies(enemies: IEnemyCharacter[]): IEnemyCharacter[] {
  return enemies.map((enemy, i) => {
    const same = enemies.filter((e) => e.name === enemy.name);
    if (same.length < 2) { return enemy; }
    const position = enemies.slice(0, i + 1).filter((e) => e.name === enemy.name).length;
    return {...enemy, name: `${enemy.name} ${position}`};
  });
}

/** Whether a node is one of a map's everyday battles past the easy floors, where a bounty's own fights are dealt. */
const isLaterBattle = (node: IMapNode): boolean => node.type === NodeType.BATTLE && node.floor >= EASY_FLOORS;

/**
 * The fights a step onto this node can deal, on the run's current map. The first battle past the easy
 * floors is always one of the bounty's own, so every path meets its signature enemy at least once:
 * most paths cross only one or two of those battles. After that, the whole pool.
 */
export function fightsFor(run: IRun, node: IMapNode, bounty: IBounty): IEncounter[] {
  const crossedOne = run.map !== undefined && run.path.some((id) => {
    const visited = findNode(run.map!, id);
    return visited !== undefined && isLaterBattle(visited);
  });
  return isLaterBattle(node) && !crossedOne && bounty.fights?.length ? bounty.fights : encounterPool(node, bounty);
}

/** Picks a fight from a pool, the heavier ones more often. Returns the next seed too. */
export function pickEncounter(pool: readonly IEncounter[], seed: number): [IEncounter, number] {
  const [[encounter], next] = weightedPicks(pool, 1, (e) => e.weight ?? 1, seed);
  return [encounter, next];
}

/** How often rewards offer a card compared with the others in its pool. */
const rewardWeight = (card: ICard): number => card.rewardWeight ?? 1;

/** Whether rewards can offer a card to this deck: a Unique card is left out while the deck has a copy. */
const offerable = (deck: readonly ICard[]) => (card: ICard): boolean =>
  !card.unique || !deck.some((owned) => owned.name === card.name);

/** The deck without one copy of a card (the last one), or undefined if it has none. */
function withoutCard(deck: readonly ICard[], cardName: string): ICard[] | undefined {
  const index = deck.map((c) => c.name).lastIndexOf(cardName);
  return index < 0 ? undefined : [...deck.slice(0, index), ...deck.slice(index + 1)];
}

export default class RunService {
  /**
   * A new run for a hero, at a bounty board dealt from the pool (see dealBoard). An empty name
   * falls back to the hero's default name.
   */
  public static create(seed: number, hero: IHero = HEROES[0], name: string = hero.defaultNames[0]): IRun {
    const [bounties, afterBoard] = dealBoard(seed);
    return {
      bounties,
      deck: [...hero.deck],
      gold: 0,
      health: hero.maxHealth,
      heroId: hero.id,
      heroName: cleanHeroName(name) || hero.defaultNames[0],
      maxHealth: hero.maxHealth,
      path: [],
      screen: RunScreen.BOARD,
      seed: afterBoard,
    };
  }

  /** Every bounty the run has cleared: on this board, and in endless mode on the boards before it. */
  public static bountiesCleared(run: IRun): number {
    return (run.endless?.cleared ?? 0) + run.bounties.filter((posting) => posting.cleared).length;
  }

  /** How tough the run's enemies are now: one step tougher for each bounty cleared (see DIFFICULTY_STEP). */
  public static difficulty(run: IRun): IDifficultyTier {
    return difficultyTier(RunService.bountiesCleared(run));
  }

  /** The bounty being hunted. */
  public static currentBounty(run: IRun): IBounty | undefined {
    return findBounty(run.bountyId);
  }

  /** What the bounty being hunted pays, as dealt to its poster on the board. */
  public static bountyGold(run: IRun): number {
    return run.bounties.find((posting) => posting.id === run.bountyId)?.gold ?? 0;
  }

  /** What the fight on the current node plays: its bounty's elite or boss music, or one of the everyday battle tracks. */
  public static battleMusic(run: IRun): BattleMusic {
    return battleMusic(RunService.currentNode(run)?.type, RunService.currentBounty(run)?.music, run.battleSeed);
  }

  /** The bounties still to clear, in the order they hang on the board. */
  public static openBounties(run: IRun): IBounty[] {
    return run.bounties.filter((posting) => !posting.cleared)
      .map((posting) => findBounty(posting.id))
      .filter((bounty): bounty is IBounty => !!bounty);
  }

  /** Takes a bounty off the board: a new map, ending in its boss. */
  public static chooseBounty(run: IRun, bountyId: string): IRun {
    if (run.screen !== RunScreen.BOARD) { return run; }
    const bounty = RunService.openBounties(run).find((open) => open.id === bountyId);
    if (!bounty) { return run; }
    const [map, seed] = generateMap(run.seed, bounty.places);
    return {
      ...run,
      bountyId,
      currentNodeId: undefined,
      map,
      message: undefined,
      path: [],
      screen: RunScreen.MAP,
      seed,
    };
  }

  public static currentNode(run: IRun): IMapNode | undefined {
    return run.map && findNode(run.map, run.currentNodeId);
  }

  /** The nodes the player may pick next. */
  public static availableNodes(run: IRun): IMapNode[] {
    const map = run.map;
    if (run.screen !== RunScreen.MAP || !map) { return []; }
    const current = RunService.currentNode(run);
    if (!current) { return map.floors[0]; }
    return current.next.map((id) => findNode(map, id)).filter((n): n is IMapNode => !!n);
  }

  /** Moves to a node: a rest offers a choice, a shop opens its stock, anything else starts a fight. */
  public static chooseNode(run: IRun, nodeId: string): IRun {
    const node = RunService.availableNodes(run).find((n) => n.id === nodeId);
    if (!node) { return run; }

    if (node.type === NodeType.SHOP) {
      const [shop, seed] = RunService.shopStock(findHero(run.heroId) ?? HEROES[0], run.deck, run.seed);
      return {
        ...run,
        currentNodeId: node.id,
        message: undefined,
        path: [...run.path, node.id],
        screen: RunScreen.SHOP,
        seed,
        shop,
      };
    }

    if (node.type === NodeType.REST) {
      return {
        ...run,
        currentNodeId: node.id,
        message: undefined,
        path: [...run.path, node.id],
        screen: RunScreen.REST,
      };
    }

    const bounty = RunService.currentBounty(run);
    if (!bounty) { return run; }
    const pool = fightsFor(run, node, bounty);
    const [encounter, afterPick] = pickEncounter(pool, run.seed);
    const [battleSeed, next] = nextInt(afterPick, 2 ** 31);
    return {
      ...run,
      battleSeed,
      currentNodeId: node.id,
      encounterName: encounter.name,
      message: undefined,
      path: [...run.path, node.id],
      screen: RunScreen.BATTLE,
      seed: next,
    };
  }

  /** How much resting would heal right now. */
  public static restHealAmount(run: IRun): number {
    return Math.min(run.maxHealth - run.health, Math.floor(run.maxHealth * REST_HEAL));
  }

  /** Whether the deck is big enough to lose a card. */
  public static canRemoveCard(run: IRun): boolean {
    return run.deck.length > MIN_DECK_SIZE;
  }

  /** Whether a reward card would push the deck over the cap. */
  public static deckFull(run: IRun): boolean {
    return run.deck.length >= MAX_DECK_SIZE;
  }

  /**
   * Where a card can be removed: at a rest stop (instead of healing), on a bounty's payout
   * (up to BOUNTY_FREE_REMOVALS), and on the reward screen when the deck is full. Not for free
   * after the last bounty: a lean deck going into endless mode is earned like any other.
   */
  public static removalAllowed(run: IRun): boolean {
    if (!RunService.canRemoveCard(run)) { return false; }
    switch (run.screen) {
      case RunScreen.REST:
        return true;
      case RunScreen.BOUNTY:
        return RunService.bountyRemovalsLeft(run) > 0;
      case RunScreen.REWARD:
        return RunService.deckFull(run);
      default:
        return false;
    }
  }

  /** Free removals left on a bounty's payout, or 0 anywhere else. */
  public static bountyRemovalsLeft(run: IRun): number {
    return run.screen === RunScreen.BOUNTY ? run.bountyRemovalsLeft ?? 0 : 0;
  }

  /** Rest stop choice: heal, then back to the map. */
  public static rest(run: IRun): IRun {
    if (run.screen !== RunScreen.REST) { return run; }
    const healed = RunService.restHealAmount(run);
    return {...run, health: run.health + healed, message: `You rest and recover ${healed} HP.`, screen: RunScreen.MAP};
  }

  /**
   * Removes one copy of a card. A rest stop then goes back to the map; other screens stay put.
   * A bounty's payout uses up one of its free removals.
   */
  public static removeCard(run: IRun, cardName: string): IRun {
    if (!RunService.removalAllowed(run)) { return run; }
    const deck = withoutCard(run.deck, cardName);
    if (!deck) { return run; }
    const screen = run.screen === RunScreen.REST ? RunScreen.MAP : run.screen;
    const removed = {...run, deck, message: `${cardName} removed from your deck.`, screen};
    return run.screen === RunScreen.BOUNTY
      ? {...removed, bountyRemovalsLeft: RunService.bountyRemovalsLeft(run) - 1}
      : removed;
  }

  /**
   * A shop's stock: a few of the hero's class cards and one rare card, all different,
   * leaving out Unique cards the deck has. Picked like rewards are, by reward weight.
   */
  public static shopStock(hero: IHero, deck: readonly ICard[], seed: number): [IShop, number] {
    const canOffer = offerable(deck);
    const [classCards, afterClass] = weightedPicks(heroClassPool(hero).filter(canOffer), SHOP_CLASS_CARDS, rewardWeight, seed);
    const [rares, next] = weightedPicks(heroRarePool(hero).filter(canOffer), 1, rewardWeight, afterClass);
    const offers = [
      ...classCards.map((card) => ({card, price: SHOP_CARD_PRICE, sold: false})),
      ...rares.map((card) => ({card, price: SHOP_RARE_PRICE, sold: false})),
    ];
    // the potion is rolled after the cards, so a seed stocks the same cards it did before potions
    const [potion, afterPotion] = RunService.potionStock(next);
    return [{offers, potion: {kind: potion, sold: false}, removalSold: false}, afterPotion];
  }

  /** The one potion a shop stocks: any kind as likely as another. */
  public static potionStock(seed: number): [PotionKind, number] {
    const [pick, next] = nextInt(seed, POTION_KINDS.length);
    return [POTION_KINDS[pick], next];
  }

  /** Whether the shop's card in this slot can be bought: still for sale, affordable, and the deck has room. */
  public static canBuyCard(run: IRun, index: number): boolean {
    const offer = run.screen === RunScreen.SHOP ? run.shop?.offers[index] : undefined;
    return !!offer && !offer.sold && run.gold >= offer.price && !RunService.deckFull(run);
  }

  /** Buys the shop's card in this slot: it joins the deck and its slot shows sold. */
  public static buyCard(run: IRun, index: number): IRun {
    if (!RunService.canBuyCard(run, index) || !run.shop) { return run; }
    const offer = run.shop.offers[index];
    const offers = run.shop.offers.map((o, i) => (i === index ? {...o, sold: true} : o));
    return {
      ...run,
      deck: [...run.deck, offer.card],
      gold: run.gold - offer.price,
      message: `${offer.card.name} added to your deck for ${offer.price} gold.`,
      shop: {...run.shop, offers},
    };
  }

  /** Whether the shop's card removal can be bought: once per shop, if affordable and the deck can lose a card. */
  public static canBuyRemoval(run: IRun): boolean {
    return run.screen === RunScreen.SHOP && !!run.shop && !run.shop.removalSold
      && run.gold >= SHOP_REMOVAL_PRICE && RunService.canRemoveCard(run);
  }

  /** Pays the shop to take one copy of a card out of the deck. */
  public static buyRemoval(run: IRun, cardName: string): IRun {
    if (!RunService.canBuyRemoval(run) || !run.shop) { return run; }
    const deck = withoutCard(run.deck, cardName);
    if (!deck) { return run; }
    return {
      ...run,
      deck,
      gold: run.gold - SHOP_REMOVAL_PRICE,
      message: `${cardName} removed from your deck for ${SHOP_REMOVAL_PRICE} gold.`,
      shop: {...run.shop, removalSold: true},
    };
  }

  /** Potions on the hero's belt. */
  public static potions(run: IRun): readonly PotionKind[] {
    return run.potions ?? [];
  }

  /**
   * The potion buying the shop's would pour out to make room: the last one on a full belt.
   * Undefined while the belt has room.
   */
  public static potionReplaced(run: IRun): PotionKind | undefined {
    const belt = RunService.potions(run);
    return belt.length >= POTION_BELT ? belt[belt.length - 1] : undefined;
  }

  /**
   * Whether the shop's potion can be bought: it has one in stock and it's affordable. A full belt
   * swaps its last potion for it, unless that is the same kind, which would only waste the gold.
   */
  public static canBuyPotion(run: IRun): boolean {
    const potion = run.screen === RunScreen.SHOP ? run.shop?.potion : undefined;
    return !!potion && !potion.sold && run.gold >= SHOP_POTION_PRICE && RunService.potionReplaced(run) !== potion.kind;
  }

  /** Buys the shop's potion: it goes on the hero's belt, in place of the last one if the belt is full. */
  public static buyPotion(run: IRun): IRun {
    const potion = run.shop?.potion;
    if (!RunService.canBuyPotion(run) || !run.shop || !potion) { return run; }
    const replaced = RunService.potionReplaced(run);
    const belt = RunService.potions(run);
    const name = POTIONS[potion.kind].name;
    return {
      ...run,
      gold: run.gold - SHOP_POTION_PRICE,
      message: replaced
        ? `${name} replaces your ${POTIONS[replaced].name.toLowerCase()}, for ${SHOP_POTION_PRICE} gold.`
        : `${name} added to your belt for ${SHOP_POTION_PRICE} gold.`,
      potions: [...(replaced ? belt.slice(0, -1) : belt), potion.kind],
      shop: {...run.shop, potion: {...potion, sold: true}},
    };
  }

  /** Leaves the shop for the map. */
  public static leaveShop(run: IRun): IRun {
    if (run.screen !== RunScreen.SHOP) { return run; }
    return {...run, message: undefined, screen: RunScreen.MAP, shop: undefined};
  }

  public static encounter(run: IRun): IEncounter | undefined {
    const node = RunService.currentNode(run);
    const bounty = RunService.currentBounty(run);
    if (!node || !bounty) { return undefined; }
    return encounterPool(node, bounty).find((e) => e.name === run.encounterName);
  }

  /**
   * Sets up the fight for the current node, with the run's deck and the hero's current health.
   * Its enemies are as tough as the run's difficulty. In everyday fights each enemy starts at a
   * random point in its moves. Elites and bosses always open the same way, as they were designed to.
   */
  public static createBattle(run: IRun): IBattleHistory {
    const encounter = RunService.encounter(run);
    const tier = RunService.difficulty(run);
    const enemies: IEnemyCharacter[] = nameEnemies(encounter ? encounter.enemies : [])
      .map((enemy) => scaleEnemy(enemy, tier));
    const partners = findHero(run.heroId)?.partners?.map((partner) => partner.id);
    let builder = BattleBuilder.initial()
      .withSeed(run.battleSeed || 1)
      .withHero({
        characterType: CharacterType.HERO,
        health: run.health,
        // a duo's first partner leads the first turn
        ...(partners && {lead: partners[0], partners}),
        maxHealth: run.maxHealth,
        name: run.heroName,
      })
      .withMana(ENERGY, ENERGY)
      .withPotions(RunService.potions(run));
    enemies.forEach((enemy) => { builder = builder.withEnemy(enemy); });
    encounter?.tethers?.forEach(({enemy, to}) => { builder = builder.tetherEnemy(enemy, to); });
    run.deck.forEach((card) => { builder = builder.putCardInDeck(card); });
    const started = BattleService.startBattle(builder.build());
    // staggered after the deck is shuffled, so a seed still deals the same opening hand
    const battle = RunService.currentNode(run)?.type === NodeType.BATTLE ? BattleService.staggerRotations(started) : started;
    return {battle, history: new InitialHistory(battle)};
  }

  /** Carries the hero's health and unused potions out of the fight, then offers rewards, or ends the run. */
  public static finishBattle(run: IRun, battle: IBattle): IRun {
    if (run.screen !== RunScreen.BATTLE || !battle.outcome) { return run; }
    const health = battle.characterMap[battle.hero].health;
    const potions = battle.potions ?? [];
    if (battle.outcome === BattleOutcome.LOST) {
      return {...run, health: 0, screen: RunScreen.LOST};
    }
    const node = RunService.currentNode(run);
    const hero = findHero(run.heroId) ?? HEROES[0];
    const bounty = RunService.currentBounty(run);
    if (node && node.type === NodeType.BOSS && bounty) {
      const [rewardChoices, seed] = RunService.rareCards(hero, run.deck, run.seed);
      return {
        ...run,
        bountyRemovalsLeft: BOUNTY_FREE_REMOVALS,
        encounterName: undefined,
        gold: earn(run.gold, RunService.bountyGold(run)),
        health,
        potions,
        rewardChoices,
        rewardGold: RunService.bountyGold(run),
        screen: RunScreen.BOUNTY,
        seed,
      };
    }
    const elite = node?.type === NodeType.ELITE;
    const [rewardChoices, afterCards] = RunService.rewardCards(hero, run.deck, elite, run.seed);
    // rolled after the cards, so a seed still offers the same cards it did before gold
    const [min, max] = elite ? ELITE_GOLD : BATTLE_GOLD;
    const [roll, seed] = nextInt(afterCards, max - min + 1);
    const rewardGold = min + roll;
    return {
      ...run,
      encounterName: undefined,
      gold: earn(run.gold, rewardGold),
      health,
      potions,
      rewardChoices,
      rewardGold,
      screen: RunScreen.REWARD,
      seed,
    };
  }

  /** A bounty's payout offers a choice of rare cards, all different, leaving out Unique cards the deck has. */
  public static rareCards(hero: IHero, deck: readonly ICard[], seed: number): [ICard[], number] {
    return weightedPicks(heroRarePool(hero).filter(offerable(deck)), REWARD_CHOICES, rewardWeight, seed);
  }

  /**
   * Takes the chosen rare card, or passes on it for some gold, and crosses the
   * bounty off the board. Its own gold was paid when the boss fell. The hero
   * heals fully and heads back to the board, or wins the run if it was the last bounty
   * on the first board. In endless mode a cleared board waits for the next to be dealt.
   */
  public static collectBounty(run: IRun, card?: ICard): IRun {
    const bounty = RunService.currentBounty(run);
    if (run.screen !== RunScreen.BOUNTY || !bounty) { return run; }
    const valid = card && run.rewardChoices && run.rewardChoices.includes(card) && !RunService.deckFull(run);
    if (card && !valid) { return run; }
    const bounties = run.bounties.map((posting) => (posting.id === bounty.id ? {...posting, cleared: true} : posting));
    const done = bounties.every((posting) => posting.cleared);
    const taken = valid ? ` and ${card.name}` : '';
    const passed = valid ? '' : `, ${RARE_SKIP_GOLD} more for passing on the card`;
    const paid = run.rewardGold ?? RunService.bountyGold(run);
    return {
      ...run,
      bounties,
      bountyId: undefined,
      bountyRemovalsLeft: undefined,
      currentNodeId: undefined,
      deck: valid ? [...run.deck, card] : run.deck,
      gold: valid ? run.gold : earn(run.gold, RARE_SKIP_GOLD),
      health: run.maxHealth,
      map: undefined,
      message: `You collected ${paid} gold${taken} for ${bounty.boss.name}${passed}, and rested to full health.`,
      path: [],
      rewardChoices: undefined,
      rewardGold: undefined,
      screen: done && !run.endless ? RunScreen.WON : RunScreen.BOARD,
    };
  }

  /** Whether a new board can be posted, in endless mode: every bounty on this one is cleared. */
  public static canPostNewBoard(run: IRun): boolean {
    const between = run.screen === RunScreen.WON || (run.screen === RunScreen.BOARD && !!run.endless);
    return between && run.bounties.every((posting) => posting.cleared);
  }

  /**
   * Takes the cleared posters down and pins up a new board. From the won board this goes on into
   * endless mode: the hero for hire won't wait, so hiring is over for this run. The first endless
   * board is the bounties the run hasn't seen yet. After that, see dealNextBoard.
   */
  public static postNewBoard(run: IRun): IRun {
    if (!RunService.canPostNewBoard(run)) { return run; }
    let undealt = run.endless?.undealt;
    let seed = run.seed;
    if (!undealt) {
      const posted = run.bounties.map((posting) => posting.id);
      [undealt, seed] = shuffled(BOUNTIES.map((bounty) => bounty.id).filter((id) => !posted.includes(id)), seed);
    }
    const [bounties, left, next] = dealNextBoard(undealt, seed);
    return {
      ...run,
      bounties,
      endless: {cleared: RunService.bountiesCleared(run), undealt: left},
      screen: RunScreen.BOARD,
      seed: next,
    };
  }

  /** Whether this run can hire a hero now: every bounty cleared, no hero hired yet, and enough gold. */
  public static canHire(run: IRun): boolean {
    return run.screen === RunScreen.WON && !run.hiredHeroId && run.gold >= HIRE_PRICE;
  }

  /** Hires the hero for HIRE_PRICE. Unlocking them for every run is up to whoever keeps the player's unlocks. */
  public static hire(run: IRun, hero: IHero): IRun {
    if (!RunService.canHire(run)) { return run; }
    return {
      ...run,
      gold: run.gold - HIRE_PRICE,
      hiredHeroId: hero.id,
      message: `The ${hero.title} joins you for ${HIRE_PRICE} gold. Start a new run to play them.`,
    };
  }

  /**
   * The cards a won fight offers, all different: always at least one of the hero's
   * own class cards, and after an elite fight one rare card too. The rest come
   * from the hero's class cards and the cards any hero can win, then the order is
   * shuffled so the class card isn't always first. Every card is as likely as the
   * others in its pool, unless its reward weight says otherwise. A Unique card
   * the deck already has is never offered.
   */
  public static rewardCards(hero: IHero, deck: readonly ICard[], elite: boolean, seed: number): [ICard[], number] {
    const picks: ICard[] = [];
    const canOffer = offerable(deck);
    const take = (pool: readonly ICard[], count = 1) => {
      const candidates = pool.filter((card) => !picks.includes(card) && canOffer(card));
      const [chosen, next] = weightedPicks(candidates, count, rewardWeight, seed);
      seed = next;
      picks.push(...chosen);
    };
    if (elite) { take(heroRarePool(hero)); }
    take(heroClassPool(hero));
    take(heroRewardPool(hero), REWARD_CHOICES - picks.length);
    return shuffled(picks, seed);
  }

  /** Adds the chosen card to the deck, or skips it for a little gold, and goes back to the map. */
  public static chooseReward(run: IRun, card?: ICard): IRun {
    if (run.screen !== RunScreen.REWARD) { return run; }
    const valid = card && run.rewardChoices && run.rewardChoices.includes(card) && !RunService.deckFull(run);
    if (card && !valid) { return run; }
    return {
      ...run,
      deck: valid ? [...run.deck, card] : run.deck,
      gold: valid ? run.gold : earn(run.gold, SKIP_GOLD),
      message: valid ? `${card.name} added to your deck.` : `You skipped the card for ${SKIP_GOLD} gold.`,
      rewardChoices: undefined,
      rewardGold: undefined,
      screen: RunScreen.MAP,
    };
  }
}
