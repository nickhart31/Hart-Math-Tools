import {huntingRun} from '../run/testRuns';
import {ALL_CARDS, blessedAegis, FIGHTER_CARDS as REWARD_POOL, smite, strike} from '../data/Cards';
import {BOUNTIES} from '../data/Bounties';
import {findHero, HEROES} from '../data/Heroes';
import {IMapNode, NodeType, RunScreen} from '../run/IRun';
import RunService, {BOUNTY_FREE_REMOVALS} from '../run/RunService';
import {PotionKind} from '../battle/Potion';
import {fromSave, SAVE_VERSION, summarize, toSave} from './SaveFormat';

const roundTrip = (data: unknown) => fromSave(JSON.parse(JSON.stringify(data)));

describe('save format', () => {
  it('every card has its own name, so saves can find cards by name', () => {
    expect(new Set(ALL_CARDS.map((c) => c.name)).size).toBe(ALL_CARDS.length);
  });

  it('round-trips a run through JSON', () => {
    const run = {...huntingRun(7, HEROES[0], 'Ada'), rewardChoices: REWARD_POOL.slice(0, 3), screen: RunScreen.REWARD};
    const loaded = roundTrip(toSave(run, 1234))!;
    expect(loaded.savedAt).toBe(1234);
    expect(loaded.run).toEqual(run);
    // cards come back as the game's own cards, not copies
    expect(loaded.run.deck[0]).toBe(strike);
  });

  it('round-trips a run in a shop, its stock stored by name', () => {
    const hunting = huntingRun(7);
    const shopNode = hunting.map!.floors.flat().find((n) => n.type === NodeType.SHOP)!;
    const [shop] = RunService.shopStock(HEROES[0], hunting.deck, 5);
    const run = {
      ...hunting, currentNodeId: shopNode.id, path: [shopNode.id], screen: RunScreen.SHOP,
      potions: [PotionKind.STRENGTH],
      shop: {...shop, offers: shop.offers.map((o, i) => ({...o, sold: i === 0})), potion: {kind: PotionKind.BLOCK, sold: true}},
    };
    const save = toSave(run, 0);
    expect(save.run.shop!.offers[0]).toEqual({card: shop.offers[0].card.name, price: shop.offers[0].price, sold: true});
    const loaded = roundTrip(save)!.run;
    expect(loaded).toEqual(run);
    expect(loaded.shop!.offers[1].card).toBe(shop.offers[1].card);
    // a card the game no longer has drops off the shelf
    const offers = [...save.run.shop!.offers, {card: 'Retired Card', price: 50, sold: false}];
    expect(roundTrip({...save, run: {...save.run, shop: {...save.run.shop!, offers}}})!.run.shop).toEqual(run.shop);
  });

  it('loads a version 12 run in a shop with no potions on the belt or in the shop', () => {
    const hunting = huntingRun(7);
    const shopNode = hunting.map!.floors.flat().find((n) => n.type === NodeType.SHOP)!;
    const [shop] = RunService.shopStock(HEROES[0], hunting.deck, 5);
    const run = {...hunting, currentNodeId: shopNode.id, path: [shopNode.id], screen: RunScreen.SHOP, shop: {...shop, potion: undefined}};
    const save = toSave(run, 0);
    const oldShop = {offers: save.run.shop!.offers, removalSold: false};
    const loaded = roundTrip({...save, run: {...save.run, shop: oldShop}, version: 12})!.run;
    expect(loaded).toEqual({...run, shop: {offers: shop.offers, removalSold: false}});
    expect(RunService.potions(loaded)).toEqual([]);
    expect(loaded.shop!.potion).toBeUndefined();
  });

  it('drops a potion the game no longer has, from the belt and the shop', () => {
    const run = {...huntingRun(7), potions: [PotionKind.HEALTH]};
    const save = toSave(run, 0);
    const loaded = roundTrip({...save, run: {...save.run, potions: ['RETIRED', PotionKind.HEALTH]}})!.run;
    expect(loaded.potions).toEqual([PotionKind.HEALTH]);
  });

  it('loads a run from before shops as it was, its map without one', () => {
    const run = huntingRun(4);
    const noShop = (node: IMapNode): IMapNode =>
      (node.type === NodeType.SHOP ? {...node, background: 'field', type: NodeType.BATTLE} : node);
    const floors = run.map!.floors.map((floor) => floor.map(noShop));
    const old = {...run, map: {floors}};
    const loaded = roundTrip({...toSave(old, 0), version: 8})!.run;
    expect(loaded).toEqual(old);
    expect(loaded.shop).toBeUndefined();
  });

  it('finds Blessed Aegis where a version 9 save has Blessed Ward, in the deck, the rewards and the shop', () => {
    const run = {...huntingRun(3, findHero('oathbound')!), rewardChoices: [blessedAegis, smite], screen: RunScreen.REWARD};
    const save = toSave(run, 0);
    const oldName = (name: string) => (name === 'Blessed Aegis' ? 'Blessed Ward' : name);
    const shop = {offers: [{card: 'Blessed Ward', price: 50, sold: false}], removalSold: false};
    const v9 = {
      ...save,
      run: {...save.run, deck: save.run.deck.map(oldName), rewardChoices: save.run.rewardChoices!.map(oldName), shop},
      version: 9,
    };
    expect(v9.run.deck).toContain('Blessed Ward');
    const loaded = roundTrip(v9)!.run;
    expect(loaded.deck).toEqual(run.deck);
    expect(loaded.rewardChoices).toEqual([blessedAegis, smite]);
    expect(loaded.shop!.offers[0].card).toBe(blessedAegis);
  });

  it('gives a version 10 run saved on a bounty\'s payout its free removals, and leaves other runs alone', () => {
    const run = huntingRun(2);
    const payout = {...run, rewardChoices: REWARD_POOL.slice(0, 3), rewardGold: 100, screen: RunScreen.BOUNTY};
    expect(roundTrip({...toSave(payout, 0), version: 10})!.run).toEqual({...payout, bountyRemovalsLeft: BOUNTY_FREE_REMOVALS});
    expect(roundTrip({...toSave(run, 0), version: 10})!.run).toEqual(run);
    const used = {...payout, bountyRemovalsLeft: 1};
    expect(roundTrip(toSave(used, 0))!.run).toEqual(used);
  });

  it('stores cards by name and the version number', () => {
    const save = toSave(huntingRun(1), 0);
    expect(save.version).toBe(SAVE_VERSION);
    expect(save.run.deck).toContain('Strike');
  });

  it('drops cards that no longer exist', () => {
    const save = toSave(huntingRun(1), 0);
    const loaded = roundTrip({...save, run: {...save.run, deck: [...save.run.deck, 'Retired Card']}})!;
    expect(loaded.run.deck).toHaveLength(10);
  });

  it('refuses broken data and saves from a newer game version', () => {
    const save = toSave(huntingRun(1), 0);
    expect(fromSave(undefined)).toBeUndefined();
    expect(fromSave('nonsense')).toBeUndefined();
    expect(roundTrip({...save, version: SAVE_VERSION + 1})).toBeUndefined();
    expect(roundTrip({...save, version: 0})).toBeUndefined();
    expect(roundTrip({...save, run: {...save.run, heroId: 'nobody'}})).toBeUndefined();
    expect(roundTrip({...save, run: {...save.run, map: {floors: []}}})).toBeUndefined();
    expect(roundTrip({...save, run: {...save.run, screen: 'SHOP'}})).toBeUndefined();
  });

  it('summarizes a run for its save slot', () => {
    const run = {...huntingRun(1, HEROES[0], 'Ada'), gold: 35, health: 40, path: ['0-0', '1-1']};
    expect(summarize(run)).toEqual({
      bounties: 3, bountiesCleared: 0, bountyBoss: 'The Overlord',
      deckSize: 10, endless: false, floor: 2, floors: run.map!.floors.length, gold: 35, health: 40,
      heroClass: 'Fighter', heroId: 'fighter', heroName: 'Ada', maxHealth: 80, screen: RunScreen.MAP,
    });
    const board = RunService.create(1);
    const endless = {...board, bounties: board.bounties.map((b, i) => ({...b, cleared: i === 0})), endless: {cleared: 6, undealt: []}};
    expect(summarize(endless)).toMatchObject({bountiesCleared: 7, endless: true});
  });

  it('keeps a run in endless mode, and drops a bounty the game no longer has from its shuffle', () => {
    const run = {...RunService.create(1), endless: {cleared: 3, undealt: ['bog-witch', 'gone']}};
    expect(roundTrip(toSave(run, 0))!.run.endless).toEqual({cleared: 3, undealt: ['bog-witch']});
    expect(roundTrip(toSave(RunService.create(1), 0))!.run.endless).toBeUndefined();
    const broken = toSave(run, 0);
    expect(roundTrip({...broken, run: {...broken.run, endless: {cleared: 'lots'}}} as unknown as typeof broken)).toBeUndefined();
  });

  it('gives a version 1 save backgrounds for its fights, the same each time it loads', () => {
    const save = toSave(huntingRun(4), 0);
    const floors = save.run.map!.floors.map((floor) => floor.map((node) => ({...node, background: undefined})));
    const v1 = {...save, run: {...save.run, map: {floors}}, version: 1};
    const loaded = roundTrip(v1)!;
    const fights = loaded.run.map!.floors.flat().filter((n) => n.type !== NodeType.REST && n.type !== NodeType.SHOP);
    expect(fights.every((n) => n.background)).toBe(true);
    expect(roundTrip(v1)!.run.map!).toEqual(loaded.run.map!);
  });

  it('moves a battle robot run from an older save to the fighter, keeping its name', () => {
    const save = toSave(huntingRun(4, HEROES[0], 'Phoenix'), 0);
    const loaded = roundTrip({...save, run: {...save.run, heroId: 'phoenix'}, version: 2})!;
    expect(loaded.run.heroId).toBe('fighter');
    expect(loaded.run.heroName).toBe('Phoenix');
    expect(roundTrip({...save, run: {...save.run, heroId: 'rogue'}, version: 2})!.run.heroId).toBe('rogue');
  });

  it('carries a run saved in a drone swarm over to the cogwisp swarm', () => {
    const save = toSave(huntingRun(4), 0);
    const loaded = roundTrip({...save, run: {...save.run, encounterName: 'Drone swarm'}, version: 3})!;
    expect(loaded.run.encounterName).toBe('Cogwisp swarm');
    expect(roundTrip({...save, run: {...save.run, encounterName: 'Ambush'}, version: 3})!.run.encounterName).toBe('Ambush');
  });

  it('gives a run from before gold an empty purse', () => {
    const save = toSave(huntingRun(4), 0);
    const before = {...save.run, gold: undefined};
    expect(roundTrip({...save, run: before, version: 4})!.run.gold).toBe(0);
    expect(roundTrip({...save, run: before})).toBeUndefined();
  });

  it('sums up a run at the board', () => {
    const run = RunService.create(1);
    const bounties = run.bounties.map((b, i) => ({...b, cleared: i < 2}));
    expect(summarize({...run, bounties})).toMatchObject({bounties: 3, bountiesCleared: 2, bountyBoss: undefined, floors: 0});
  });

  it('round-trips a run at the board, which has no map', () => {
    const run = RunService.create(3, HEROES[1], 'Rowan');
    expect(roundTrip(toSave(run, 0))!.run).toEqual(run);
  });

  it('round-trips a run that cleared every bounty, back at the board without a map, and one that hired a hero', () => {
    const hunting = huntingRun(3, HEROES[0], 'Ada');
    const onLastPayout = {
      ...hunting, bounties: hunting.bounties.map((posting, i) => ({...posting, cleared: i > 0})), screen: RunScreen.BOUNTY,
    };
    const won = RunService.collectBounty(onLastPayout);
    expect(won.screen).toBe(RunScreen.WON);
    expect(won.map).toBeUndefined();
    expect(roundTrip(toSave(won, 0))!.run).toEqual(won);
    const hired = {...won, hiredHeroId: 'brawler'};
    expect(roundTrip(toSave(hired, 0))!.run).toEqual(hired);
  });

  it('loads a version 11 run that cleared every bounty, which that version saved but could not load', () => {
    const hunting = huntingRun(3);
    const won = RunService.collectBounty({
      ...hunting, bounties: hunting.bounties.map((posting, i) => ({...posting, cleared: i > 0})), screen: RunScreen.BOUNTY,
    });
    expect(roundTrip({...toSave(won, 0), version: 11})!.run).toEqual(won);
  });

  it('refuses a run away from the board without a bounty or a map', () => {
    const save = toSave(huntingRun(3), 0);
    expect(roundTrip({...save, run: {...save.run, bountyId: 'nowhere'}})).toBeUndefined();
    expect(roundTrip({...save, run: {...save.run, map: undefined}})).toBeUndefined();
    expect(roundTrip({...save, run: {...save.run, bounties: [{id: 'nowhere', cleared: false}]}})).toBeUndefined();
  });

  it('keeps a run from before dealt boards on its board, each bounty paying what it always did', () => {
    const save = toSave(RunService.create(3), 0);
    const v13 = {...save.run, bounties: [
      {cleared: true, id: 'frost-giant'}, {cleared: false, id: 'overlord-1'}, {cleared: false, id: 'bog-witch'},
    ]};
    const loaded = roundTrip({...save, run: v13, version: 13})!.run;
    expect(loaded.bounties).toEqual([
      {cleared: true, gold: 150, id: 'frost-giant'},
      {cleared: false, gold: 100, id: 'overlord-1'},
      {cleared: false, gold: 125, id: 'bog-witch'},
    ]);
    expect(roundTrip({...save, run: {...save.run, bounties: [{cleared: false, id: 'bog-witch'}]}})).toBeUndefined();
  });

  it('puts a run from before the bounty board on the first bounty', () => {
    const save = toSave(huntingRun(4), 0);
    const v5 = {...save.run, bounties: undefined, bountyId: undefined};
    const loaded = roundTrip({...save, run: v5, version: 5})!.run;
    expect(loaded.bountyId).toBe(BOUNTIES[0].id);
    expect(loaded.bounties.map((b) => b.cleared)).toEqual([false, false, false]);
    expect(loaded.map).toEqual(save.run.map);
    expect(loaded.screen).toBe(RunScreen.MAP);
  });

  it('brings a run that beat the Overlord before the board back to it, rested, with one bounty cleared', () => {
    const save = toSave({...huntingRun(4), health: 12}, 0);
    const v5 = {...save.run, bounties: undefined, bountyId: undefined};
    const loaded = roundTrip({...save, run: {...v5, screen: RunScreen.WON}, version: 5})!.run;
    expect(loaded.screen).toBe(RunScreen.BOARD);
    expect(loaded.bounties.map((b) => b.cleared)).toEqual([true, false, false]);
    expect(loaded.health).toBe(loaded.maxHealth);
    expect(loaded.map).toBeUndefined();
  });

  describe('a run from before the Bog Witch and the Frost Giant', () => {
    const v6 = (run: object) => {
      const save = toSave(huntingRun(4), 0);
      const bounties = save.run.bounties.map((b, i) => ({...b, id: ['overlord-1', 'overlord-2', 'overlord-3'][i]}));
      return {...save, run: {...save.run, bounties, ...run}, version: 6};
    };

    it('finds her bounty and his where the second and third Overlord bounties were', () => {
      const loaded = roundTrip(v6({}))!.run;
      expect(loaded.bounties.map((b) => b.id)).toEqual(['overlord-1', 'bog-witch', 'frost-giant']);
      expect(loaded.bountyId).toBe('overlord-1');
    });

    it('carries on hunting her on its map, fighting her and her troll in place of the Overlord and the Warlord', () => {
      const boss = roundTrip(v6({bountyId: 'overlord-2', encounterName: 'The Overlord', screen: RunScreen.BATTLE}))!.run;
      expect(boss.bountyId).toBe('bog-witch');
      expect(boss.encounterName).toBe('The Bog Witch');
      const elite = roundTrip(v6({bountyId: 'overlord-2', encounterName: 'The Warlord', screen: RunScreen.BATTLE}))!.run;
      expect(elite.encounterName).toBe('The Mire Troll');
      const fight = roundTrip(v6({bountyId: 'overlord-2', encounterName: 'Ambush', screen: RunScreen.BATTLE}))!.run;
      expect(fight.encounterName).toBe('Ambush');
    });

    it('carries on hunting the Frost Giant on its map, fighting him and his wraith in place of the Overlord and the Warlord', () => {
      const boss = roundTrip(v6({bountyId: 'overlord-3', encounterName: 'The Overlord', screen: RunScreen.BATTLE}))!.run;
      expect(boss.bountyId).toBe('frost-giant');
      expect(boss.encounterName).toBe('The Frost Giant');
      const elite = roundTrip(v6({bountyId: 'overlord-3', encounterName: 'The Warlord', screen: RunScreen.BATTLE}))!.run;
      expect(elite.encounterName).toBe('The Ice Wraith');
    });

    it('leaves a fight with the Overlord on his own bounties alone', () => {
      const loaded = roundTrip(v6({encounterName: 'The Overlord', screen: RunScreen.BATTLE}))!.run;
      expect(loaded.encounterName).toBe('The Overlord');
    });
  });
});
