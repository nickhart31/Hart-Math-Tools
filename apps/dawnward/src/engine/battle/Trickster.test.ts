import {bagOfTricks, befuddle, quickJab, TRICKS, vanish} from '../data/Cards';
import BattleBuilder from './BattleBuilder';
import {BattleService} from './BattleService';
import BattleTesterService from './BattleTesterService';
import IBattle, {Phase} from './IBattle';
import {CardType, ICard} from './ICard';
import {CharacterType, IdentifiedEnemy, IEnemyIntent} from './ICharacter';
import {EffectType} from './IEffect';
import {StatusType} from './IStatus';
import StatusService from './StatusService';

const smash: IEnemyIntent = {name: 'Smash', effectList: [{amount: 10, effectType: EffectType.DAMAGE_TARGET}]};
const guard: IEnemyIntent = {name: 'Guard', effectList: [{amount: 3, effectType: EffectType.BLOCK_TARGET}]};

// hero 1, enemies 2 and 3
const base: IBattle = BattleBuilder.initial()
  .withHero({characterType: CharacterType.HERO, name: 'Hero', health: 50, maxHealth: 50})
  .withEnemy({characterType: CharacterType.ENEMY, name: 'A', health: 40, maxHealth: 40, intents: [smash], intent: smash})
  .withEnemy({characterType: CharacterType.ENEMY, name: 'B', health: 40, maxHealth: 40, intents: [guard], intent: guard})
  .withMana(9, 9)
  .build();
const [A, B] = base.enemyList;

const resolve = (battle: IBattle): IBattle => {
  while (battle.activeEffect || battle.effectQueue.length) {
    if (!BattleTesterService.shouldCompleteEffect(battle) && battle.activeEffect) { return battle; }
    battle = BattleService.completeActiveEffect(battle);
    if (battle.effectQueue.length) { battle = BattleService.activateNextEffect(battle); }
  }
  return battle;
};

const withHand = (...cards: ICard[]): IBattle => {
  let builder = BattleBuilder.from(base);
  cards.forEach((card) => { builder = builder.putCardInHand(card); });
  return {...builder.build(), phase: Phase.PLAYER_ACTION, cardsPlayed: 0};
};
const cardId = (battle: IBattle, name: string) => battle.hand.find((h) => battle.cardMap[h].name === name)!;
const play = (battle: IBattle, card: ICard, target?: number): IBattle =>
  resolve(BattleService.playCard(battle, cardId(battle, card.name), target));
/** Ends the turn and plays the enemies' turn, up to the start of the hero's next turn. */
const enemyTurn = (battle: IBattle): IBattle => {
  let next = resolve(BattleService.endTurn(battle));
  while (next.phase !== Phase.UPKEEP) { next = resolve(BattleService.advanceNonPlayerPhase(next)); }
  return next;
};
const health = (battle: IBattle, id: number) => battle.characterMap[id].health;

describe('Trickster', () => {
  it('Befuddle confuses: the enemy\'s attack goes to a random target, and Confuse wears off after its turn', () => {
    const hit = new Set<number>();
    for (let seed = 1; seed <= 40; seed++) {
      const battle = play({...withHand(befuddle), seed}, befuddle, A);
      expect(StatusService.amount(battle.characterMap[A], StatusType.CONFUSE)).toBe(1);
      const after = enemyTurn(battle);
      const hurt = [after.hero, A, B].filter((id) => health(after, id) < health(battle, id));
      // the one smash lands on exactly one of the three
      expect(hurt).toHaveLength(1);
      hit.add(hurt[0]);
      expect(StatusService.amount(after.characterMap[A], StatusType.CONFUSE)).toBe(0);
    }
    expect(hit).toEqual(new Set([base.hero, A, B]));
  });

  it('a confused enemy\'s whole move lands on one target: its hits and its debuffs together', () => {
    const sting: IEnemyIntent = {name: 'Sting', effectList: [
      {amount: 3, effectType: EffectType.DAMAGE_TARGET},
      {amount: 3, effectType: EffectType.APPLY_STATUS, status: StatusType.POISON},
      {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
    ]};
    const hit = new Set<number>();
    for (let seed = 1; seed <= 40; seed++) {
      let battle = play({...withHand(befuddle), seed}, befuddle, A);
      const stinging: IdentifiedEnemy = {...(battle.characterMap[A] as IdentifiedEnemy), intent: sting};
      battle = {...battle, characterMap: {...battle.characterMap, [A]: stinging}};
      const after = enemyTurn(battle);
      const poisoned = [after.hero, A, B].filter((id) => StatusService.amount(after.characterMap[id], StatusType.POISON) > 0);
      const weakened = [after.hero, A, B].filter((id) => StatusService.amount(after.characterMap[id], StatusType.WEAK) > 0);
      expect(poisoned).toHaveLength(1);
      expect(weakened).toEqual(poisoned);
      // the 3 damage landed there too (and the poison ticks there, if it is the hero)
      expect(health(after, poisoned[0])).toBeLessThan(health(battle, poisoned[0]));
      hit.add(poisoned[0]);
    }
    expect(hit).toEqual(new Set([base.hero, A, B]));
  });

  it('a confused enemy\'s Chill only ever lands on the hero: enemies are immune, as it does nothing to them', () => {
    const graveChill: IEnemyIntent = {name: 'Grave Chill', effectList: [
      {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.CHILL},
    ]};
    let chilledHero = 0;
    for (let seed = 1; seed <= 40; seed++) {
      let battle = play({...withHand(befuddle), seed}, befuddle, A);
      const chilling: IdentifiedEnemy = {...(battle.characterMap[A] as IdentifiedEnemy), intent: graveChill};
      battle = {...battle, characterMap: {...battle.characterMap, [A]: chilling}};
      const after = enemyTurn(battle);
      [A, B].forEach((id) => expect(StatusService.amount(after.characterMap[id], StatusType.CHILL)).toBe(0));
      if (StatusService.amount(after.characterMap[after.hero], StatusType.CHILL) > 0) { chilledHero++; }
    }
    // the hero is chilled only when the move goes their way, about a third of the time
    expect(chilledHero).toBeGreaterThan(0);
    expect(chilledHero).toBeLessThan(40);
  });

  it('a confused enemy still guards itself', () => {
    const battle = play(withHand(befuddle), befuddle, B);
    expect(enemyTurn(battle).characterMap[B].block).toBe(3);
  });

  it('Vanish takes no damage until the hero\'s next turn, then wears off, and is used up', () => {
    const battle = play(withHand(vanish), vanish);
    expect(battle.discardPile).toHaveLength(0);
    expect(battle.hand).toHaveLength(0);
    const after = enemyTurn(battle);
    expect(health(after, after.hero)).toBe(50);
    expect(StatusService.amount(after.characterMap[after.hero], StatusType.VANISH)).toBe(0);
  });

  it('Vanish keeps enemy debuffs off too, and the poison already on the hero still ticks once it wears off', () => {
    const sting: IEnemyIntent = {name: 'Sting', effectList: [
      {amount: 4, effectType: EffectType.DAMAGE_TARGET, onHit: {amount: 2, status: StatusType.POISON}},
      {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
    ]};
    let battle = play(withHand(vanish), vanish);
    const stinging: IdentifiedEnemy = {...(battle.characterMap[A] as IdentifiedEnemy), intent: sting};
    battle = {
      ...battle,
      characterMap: {
        ...battle.characterMap,
        [A]: stinging,
        [battle.hero]: StatusService.add(battle.characterMap[battle.hero], StatusType.POISON, 3),
      },
    };
    const after = enemyTurn(battle);
    const hero = after.characterMap[after.hero];
    expect(StatusService.amount(hero, StatusType.WEAK)).toBe(0);
    // only the 3 poison she already had, ticking as her turn starts once Vanish is gone
    expect(hero.health).toBe(50 - 3);
    expect(StatusService.amount(hero, StatusType.POISON)).toBe(2);
  });

  it('Bag of Tricks waits for a pick of three different tricks, then puts the pick in hand as an Ethereal card', () => {
    let battle = play(withHand(bagOfTricks, quickJab), bagOfTricks);
    expect(BattleTesterService.waitingForPlayerChoice(battle)).toBe(true);
    expect(BattleTesterService.canPlayCard(battle)).toBe(false);
    expect(battle.choice).toHaveLength(3);
    expect(new Set(battle.choice!.map((card) => card.name)).size).toBe(3);
    battle.choice!.forEach((card) => expect(TRICKS).toContain(card));
    const picked = battle.choice![1];

    battle = resolve(BattleService.completeActiveEffect(BattleService.chooseCard(battle, 1)));
    expect(battle.choice).toBeUndefined();
    expect(battle.hand.map((id) => battle.cardMap[id].name)).toEqual([picked.name, quickJab.name]);
    expect(battle.cardMap[battle.hand[0]].ethereal).toBe(true);
    // Bag of Tricks itself goes to the discard pile, to be drawn again
    expect(battle.discardPile.map((id) => battle.cardMap[id].name)).toEqual([bagOfTricks.name]);
  });

  it('an Ethereal card is gone once played, and gone at the end of the turn if not', () => {
    const firecracker = TRICKS.find((card) => card.name === 'Firecracker')!;
    const smokeBomb = TRICKS.find((card) => card.name === 'Smoke Bomb')!;
    expect(firecracker.cardType).toBe(CardType.TARGETED);
    const battle = play(withHand(firecracker, smokeBomb, quickJab), firecracker, A);
    expect(health(battle, A)).toBe(32);
    expect(battle.discardPile).toHaveLength(0);
    const ended = BattleService.endTurn(battle);
    expect(ended.hand).toHaveLength(0);
    expect(ended.discardPile.map((id) => ended.cardMap[id].name)).toEqual([quickJab.name]);
  });
});
