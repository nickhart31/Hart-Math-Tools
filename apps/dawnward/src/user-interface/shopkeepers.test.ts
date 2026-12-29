import {keenEdge} from '../engine/data/Cards';
import {SHOP_BACKGROUNDS} from '../engine/data/Backgrounds';
import {HEROES} from '../engine/data/Heroes';
import {PotionKind} from '../engine/battle/Potion';
import {IShop} from '../engine/run/IRun';
import {SHOP_POTION_PRICE, SHOP_REMOVAL_PRICE} from '../engine/run/RunService';
import {broke, keeperLine, keeperLines, shopkeeper, SHOPKEEPERS, shopMoment, shopTally} from './shopkeepers';
import {LINE_MIN_MS, lineMs} from './speechBubble';

describe('shopkeepers', () => {
  it('keeps every bounty\'s shop, and no shop without a picture of its own', () => {
    SHOP_BACKGROUNDS.forEach((background) => expect(shopkeeper(background)).toBe(SHOPKEEPERS[background]));
    expect(shopkeeper(undefined)).toBeUndefined();
    expect(shopkeeper('tavern')).toBeUndefined();
  });

  it('keeps lines short and punchy', () => {
    Object.values(SHOPKEEPERS).forEach((keeper) => {
      [...Object.values(keeper.lines), ...Object.values(keeper.heroGreet)].flat().forEach((line) => {
        expect(line.length).toBeLessThanOrEqual(52);
      });
    });
  });

  it('greets every hero in words meant for them, and only heroes there are', () => {
    const heroIds = HEROES.map((hero) => hero.id).sort();
    Object.values(SHOPKEEPERS).forEach((keeper) => {
      expect(Object.keys(keeper.heroGreet).sort()).toEqual(heroIds);
      Object.values(keeper.heroGreet).forEach((lines) => expect(lines.length).toBeGreaterThan(0));
    });
  });

  it('greets a hero with their own lines, and anyone else with the usual ones', () => {
    const keeper = SHOPKEEPERS['roadside-shrine'];
    expect(keeperLines(keeper, 'greet', 'brawler')).toBe(keeper.heroGreet.brawler);
    expect(keeperLines(keeper, 'greet', 'nobody')).toBe(keeper.lines.greet);
    expect(keeperLines(keeper, 'buy', 'brawler')).toBe(keeper.lines.buy);
  });

  it('holds a line long enough to read slowly, at least 4 seconds and longer for more words', () => {
    expect(lineMs('')).toBe(LINE_MIN_MS);
    expect(lineMs('Dead weight. Gone.')).toBe(LINE_MIN_MS);
    const long = 'Took it off a frozen corpse up on the pass. Still works, mostly.';
    expect(lineMs(long)).toBeGreaterThan(LINE_MIN_MS);
    expect(lineMs(`${long} And more.`)).toBeGreaterThan(lineMs(long));
    // every line any keeper says gets at least 150 words a minute
    Object.values(SHOPKEEPERS).flatMap((keeper) => [...Object.values(keeper.lines), ...Object.values(keeper.heroGreet)].flat())
      .forEach((line) => expect(lineMs(line)).toBeGreaterThanOrEqual(line.split(' ').length * 400));
  });

  it('notices a card or the potion bought, or a card removed, and nothing else', () => {
    const potion = {kind: PotionKind.BLOCK, sold: false};
    const shop: IShop = {offers: [{card: keenEdge, price: 45, sold: false}], potion, removalSold: false};
    expect(shopMoment(shopTally(shop), shopTally({...shop, potion: {kind: PotionKind.BLOCK, sold: true}}))).toBe('buy');
    expect(shopMoment({sold: 0, removalSold: false}, {sold: 1, removalSold: false})).toBe('buy');
    expect(shopMoment({sold: 1, removalSold: false}, {sold: 1, removalSold: true})).toBe('remove');
    expect(shopMoment({sold: 1, removalSold: true}, {sold: 1, removalSold: true})).toBeUndefined();
  });

  it('goes through all of a moment\'s lines before repeating, from any seed', () => {
    const keeper = SHOPKEEPERS['hunters-lodge'];
    const count = keeper.lines.buy.length;
    [0, -823659253, 376070891].forEach((seed) => {
      const said = Array.from({length: count}, (_, n) => keeperLine(keeper, 'buy', 'fighter', seed + n));
      expect(new Set(said).size).toBe(count);
      expect(keeperLine(keeper, 'buy', 'fighter', seed + count)).toBe(said[0]);
    });
  });

  it('calls a purse broke when it can pay for nothing still for sale', () => {
    const shop: IShop = {offers: [{card: keenEdge, price: 45, sold: false}], removalSold: false};
    expect(broke(shop, 44)).toBe(true);
    expect(broke(shop, 45)).toBe(false);
    const soldOut: IShop = {offers: [{...shop.offers[0], sold: true}], removalSold: false};
    expect(broke(soldOut, SHOP_REMOVAL_PRICE - 1)).toBe(true);
    expect(broke(soldOut, SHOP_REMOVAL_PRICE)).toBe(false);
    // the potion still for sale is something to buy too
    expect(broke({...soldOut, potion: {kind: PotionKind.HEALTH, sold: false}}, SHOP_POTION_PRICE)).toBe(false);
  });
});
