import {ale, backToTheWall, brawl, chairSwing, hairOfTheDog, kegStand, lastCall, punch} from '../data/Cards';
import BattleBuilder from './BattleBuilder';
import {BattleService} from './BattleService';
import IBattle, {Phase} from './IBattle';
import {ICard} from './ICard';
import {CharacterType, IEnemyCharacter, IEnemyIntent} from './ICharacter';
import {EffectType} from './IEffect';
import {StatusType} from './IStatus';
import StatusService from './StatusService';

const wait: IEnemyIntent = {name: 'Wait', effectList: [{amount: 1, effectType: EffectType.BLOCK_TARGET}]};
const enemy = (name: string): IEnemyCharacter => (
  {characterType: CharacterType.ENEMY, name, health: 200, maxHealth: 200, intents: [wait], intent: wait}
);

/** The hero and three enemies, with these cards in hand. */
const withHand = (...cards: ICard[]): IBattle => {
  let builder = BattleBuilder.initial()
    .withHero({characterType: CharacterType.HERO, name: 'Barley', health: 75, maxHealth: 75})
    .withEnemy(enemy('A'))
    .withEnemy(enemy('B'))
    .withEnemy(enemy('C'))
    .withMana(9, 9);
  cards.forEach((card) => { builder = builder.putCardInHand(card); });
  return {...builder.build(), phase: Phase.PLAYER_ACTION, cardsPlayed: 0};
};

const resolve = (battle: IBattle): IBattle => {
  while (battle.activeEffect || battle.effectQueue.length) {
    battle = BattleService.completeActiveEffect(battle);
    if (battle.effectQueue.length) { battle = BattleService.activateNextEffect(battle); }
  }
  return battle;
};
const play = (battle: IBattle, name: string, target?: number): IBattle => {
  const id = battle.hand.find((h) => battle.cardMap[h].name === name)!;
  return resolve(BattleService.playCard(battle, id, target));
};
const drunk = (battle: IBattle) => StatusService.amount(battle.characterMap[battle.hero], StatusType.DRUNK);
const damageTaken = (before: IBattle, after: IBattle) =>
  after.enemyList.reduce((sum, id) => sum + before.characterMap[id].health - after.characterMap[id].health, 0);
/** The damage of each hit that landed, in order. */
const hits = (battle: IBattle) => battle.effectLog
  .filter((effect) => effect.effectType === EffectType.DAMAGE_TARGET)
  .map((effect) => ('dealt' in effect ? effect.dealt : 0));

describe('Brawler', () => {
  it('Ale makes him Drunk: each Drunk adds 1 to every hit', () => {
    const battle = play(withHand(ale, punch), 'Ale');
    expect(drunk(battle)).toBe(2);
    const [A] = battle.enemyList;
    const after = play(battle, 'Punch', A);
    expect(battle.characterMap[A].health - after.characterMap[A].health).toBe(8);
  });

  it('Drunk goes down by 1 at the end of each of his turns, and more Ale stacks it', () => {
    let battle = play(play(withHand(ale, ale), 'Ale'), 'Ale');
    expect(drunk(battle)).toBe(4);
    battle = resolve(BattleService.endTurn(battle));
    expect(drunk(battle)).toBe(3);
  });

  it('Hair of the Dog gives 1 Drunk and draws a card', () => {
    const battle = BattleBuilder.from(withHand(hairOfTheDog)).putCardInDeck(punch).build();
    const after = play(battle, 'Hair of the Dog');
    expect(drunk(after)).toBe(1);
    expect(after.hand.map((id) => after.cardMap[id].name)).toEqual(['Punch']);
  });

  it('Hair of the Dog is used up once played, so copies cannot draw each other forever', () => {
    // nothing left to draw: without Exhaust the discard pile would shuffle the played copy straight back
    const battle = withHand(hairOfTheDog, hairOfTheDog);
    const after = play(play(battle, 'Hair of the Dog'), 'Hair of the Dog');
    expect(drunk(after)).toBe(2);
    expect(after.hand).toEqual([]);
    expect(after.discardPile).toEqual([]);
    expect(after.deck).toEqual([]);
  });

  it('Back to the Wall gives 4 block plus 3 for each enemy still standing', () => {
    const battle = withHand(backToTheWall, backToTheWall);
    expect(play(battle, 'Back to the Wall').characterMap[battle.hero].block).toBe(13);
    const [A, B] = battle.enemyList;
    const characterMap = {...battle.characterMap, [A]: {...battle.characterMap[A], health: 0}, [B]: {...battle.characterMap[B], health: 0}};
    expect(play({...battle, characterMap}, 'Back to the Wall').characterMap[battle.hero].block).toBe(7);
  });

  it('Brawl lands three hits of 2 to 5 at random enemies, rolled from the seed, and Drunk adds to each', () => {
    const rolls = new Set<number>();
    const struck = new Set<number>();
    for (let seed = 1; seed <= 60; seed++) {
      const battle = {...withHand(brawl), seed};
      const after = play(battle, 'Brawl');
      expect(hits(after)).toHaveLength(3);
      hits(after).forEach((hit) => rolls.add(hit!));
      after.enemyList.filter((id) => after.characterMap[id].health < 200).forEach((id) => struck.add(id));
      // the same seed always rolls the same
      expect(play(battle, 'Brawl')).toEqual(after);
    }
    expect([...rolls].sort()).toEqual([2, 3, 4, 5]);
    expect(struck.size).toBe(3);

    const sober = play({...withHand(brawl), seed: 7}, 'Brawl');
    const tipsy = play({...withHand(ale, brawl), seed: 7}, 'Ale');
    expect(damageTaken(tipsy, play(tipsy, 'Brawl'))).toBe(damageTaken(withHand(brawl), sober) + 6);
  });

  it('Chair Swing hits every enemy, with Drunk on each hit', () => {
    const battle = play(withHand(ale, chairSwing), 'Ale');
    expect(hits(play(battle, 'Chair Swing'))).toEqual([8, 8, 8]);
  });

  it('Last Call hits a random enemy once for each Drunk, and is used up', () => {
    const sober = play(withHand(lastCall), 'Last Call');
    expect(hits(sober)).toEqual([]);

    const battle = play(withHand(kegStand, lastCall), 'Keg Stand');
    expect(drunk(battle)).toBe(5);
    const after = play(battle, 'Last Call');
    expect(hits(after)).toEqual([8, 8, 8, 8, 8]);
    expect(after.discardPile.map((id) => after.cardMap[id].name)).not.toContain('Last Call');
  });
});
