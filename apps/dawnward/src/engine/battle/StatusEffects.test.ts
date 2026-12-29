import BattleBuilder from './BattleBuilder';
import {BattleService} from './BattleService';
import IBattle, {BattleOutcome, Phase} from './IBattle';
import {CardType, ITargetedCard} from './ICard';
import {CharacterType, IdentifiedEnemy} from './ICharacter';
import {EffectType, IEffect} from './IEffect';
import {StatusType} from './IStatus';
import StatusService from './StatusService';

// hero 1, enemy 2
const base: IBattle = BattleBuilder.initial()
  .withHero({characterType: CharacterType.HERO, name: 'Hero', health: 50, maxHealth: 50})
  .withEnemy({characterType: CharacterType.ENEMY, name: 'Enemy', health: 50, maxHealth: 50})
  .withMana(3, 3)
  .build();
const HERO = base.hero;
const ENEMY = base.enemyList[0];

const withStatus = (battle: IBattle, id: number, status: StatusType, amount: number): IBattle => ({
  ...battle,
  characterMap: {...battle.characterMap, [id]: StatusService.add(battle.characterMap[id], status, amount)},
});

const resolve = (battle: IBattle, ...effects: IEffect[]): IBattle => {
  battle = {...battle, effectQueue: [...battle.effectQueue, ...effects]};
  while (battle.activeEffect || battle.effectQueue.length) {
    battle = BattleService.completeActiveEffect(battle);
    if (battle.effectQueue.length) { battle = BattleService.activateNextEffect(battle); }
  }
  return battle;
};

const hit = (amount: number, sourceId: number, targetId: number): IEffect =>
  ({amount, effectType: EffectType.DAMAGE_TARGET, sourceId, targetId});
const apply = (status: StatusType, amount: number, sourceId: number, targetId: number): IEffect =>
  ({amount, effectType: EffectType.APPLY_STATUS, sourceId, status, targetId});
const health = (battle: IBattle, id: number) => battle.characterMap[id].health;
const status = (battle: IBattle, id: number, s: StatusType) => StatusService.amount(battle.characterMap[id], s);

describe('applying statuses', () => {
  it('a status that does nothing to its target doesn\'t land, and is marked immune', () => {
    const chillOnEnemy = BattleService.activateNextEffect({...base, effectQueue: [apply(StatusType.CHILL, 2, ENEMY, ENEMY)]});
    expect(status(chillOnEnemy, ENEMY, StatusType.CHILL)).toBe(0);
    expect(chillOnEnemy.activeEffect).toMatchObject({immune: true});
    const blastOnHero = resolve(base, apply(StatusType.BLAST, 5, HERO, HERO));
    expect(status(blastOnHero, HERO, StatusType.BLAST)).toBe(0);
    // the side it is for still takes it
    const chillOnHero = BattleService.activateNextEffect({...base, effectQueue: [apply(StatusType.CHILL, 2, ENEMY, HERO)]});
    expect(status(chillOnHero, HERO, StatusType.CHILL)).toBe(2);
    expect(chillOnHero.activeEffect).not.toHaveProperty('immune');
  });

  it('only Chill and Delayed Blast are one-sided', () => {
    const hero = base.characterMap[HERO];
    const enemy = base.characterMap[ENEMY];
    Object.values(StatusType).forEach((s) => {
      const heroOnly = s === StatusType.CHILL;
      const enemyOnly = s === StatusType.BLAST;
      expect(StatusService.affects(hero, s)).toBe(!enemyOnly);
      expect(StatusService.affects(enemy, s)).toBe(!heroOnly);
    });
  });

  it('adds stacks to the target', () => {
    const result = resolve(base, apply(StatusType.VULNERABLE, 2, HERO, ENEMY), apply(StatusType.VULNERABLE, 1, HERO, ENEMY));
    expect(status(result, ENEMY, StatusType.VULNERABLE)).toBe(3);
  });

  it('a card can deal damage and apply a status to the chosen enemy', () => {
    const sunder: ITargetedCard = {
      cardType: CardType.TARGETED,
      cost: 2,
      effectList: [
        {amount: 8, effectType: EffectType.DAMAGE_TARGET},
        {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.VULNERABLE},
      ],
      name: 'Sunder',
    };
    const battle = BattleBuilder.from(base).putCardInHand(sunder).withPhase(Phase.PLAYER_ACTION).build();
    const result = resolve(BattleService.playCard(battle, battle.hand[0], ENEMY));
    expect(health(result, ENEMY)).toBe(42);
    expect(status(result, ENEMY, StatusType.VULNERABLE)).toBe(2);
  });

  it('enemy statuses land on the hero', () => {
    const battle = {
      ...base,
      characterMap: {
        ...base.characterMap,
        [ENEMY]: {
          ...(base.characterMap[ENEMY] as IdentifiedEnemy),
          intent: {name: 'Hex', effectList: [{amount: 2, effectType: EffectType.APPLY_STATUS as const, status: StatusType.WEAK}]},
        },
      },
      phase: Phase.PLAYER_ACTION,
    };
    const result = resolve(BattleService.advanceNonPlayerPhase(battle));
    expect(status(result, HERO, StatusType.WEAK)).toBe(2);
    expect(status(result, ENEMY, StatusType.WEAK)).toBe(0);
  });
});

describe('vulnerable and weak', () => {
  it('vulnerable targets take 50% more attack damage, rounded down', () => {
    const result = resolve(withStatus(base, ENEMY, StatusType.VULNERABLE, 1), hit(7, HERO, ENEMY));
    expect(health(result, ENEMY)).toBe(40);
  });

  it('weak attackers deal 25% less damage, rounded down', () => {
    const result = resolve(withStatus(base, ENEMY, StatusType.WEAK, 1), hit(10, ENEMY, HERO));
    expect(health(result, HERO)).toBe(43);
  });

  it('weak and vulnerable both apply', () => {
    let battle = withStatus(base, HERO, StatusType.WEAK, 1);
    battle = withStatus(battle, ENEMY, StatusType.VULNERABLE, 1);
    // floor(floor(10 * 0.75) * 1.5) = floor(7 * 1.5) = 10
    expect(health(resolve(battle, hit(10, HERO, ENEMY)), ENEMY)).toBe(40);
  });

  it('the changed damage is what block absorbs', () => {
    let battle = withStatus(base, HERO, StatusType.VULNERABLE, 1);
    battle = {...battle, characterMap: {...battle.characterMap, [HERO]: {...battle.characterMap[HERO], block: 5}}};
    const result = resolve(battle, hit(10, ENEMY, HERO));
    expect(health(result, HERO)).toBe(40);
    expect(result.characterMap[HERO].block).toBe(0);
  });

  it("the hero's weak and vulnerable count down when the hero's turn ends", () => {
    let battle = withStatus({...base, phase: Phase.PLAYER_ACTION}, HERO, StatusType.WEAK, 2);
    battle = withStatus(battle, HERO, StatusType.VULNERABLE, 1);
    battle = withStatus(battle, ENEMY, StatusType.WEAK, 2);
    const result = BattleService.advanceNonPlayerPhase(battle);
    expect(status(result, HERO, StatusType.WEAK)).toBe(1);
    expect(status(result, HERO, StatusType.VULNERABLE)).toBe(0);
    expect(status(result, ENEMY, StatusType.WEAK)).toBe(2);
  });

  it("an enemy's weak and vulnerable count down when the enemies' turn ends", () => {
    let battle = withStatus({...base, phase: Phase.ENEMY_ACTION}, ENEMY, StatusType.VULNERABLE, 2);
    battle = withStatus(battle, HERO, StatusType.VULNERABLE, 2);
    const result = BattleService.advanceNonPlayerPhase(battle);
    expect(status(result, ENEMY, StatusType.VULNERABLE)).toBe(1);
    expect(status(result, HERO, StatusType.VULNERABLE)).toBe(2);
  });

  it('a 2 turn vulnerable from the hero lasts through one enemy turn and the next hero turn', () => {
    let battle = withStatus({...base, phase: Phase.PLAYER_ACTION}, ENEMY, StatusType.VULNERABLE, 2);
    battle = resolve(BattleService.advanceNonPlayerPhase(battle)); // enemy turn
    battle = BattleService.advanceNonPlayerPhase(battle); // upkeep
    expect(status(battle, ENEMY, StatusType.VULNERABLE)).toBe(1);
    expect(health(resolve(battle, hit(10, HERO, ENEMY)), ENEMY)).toBe(35);
  });
});

describe('poison', () => {
  it('hurts an enemy at the start of its turn, through block, then goes down by one', () => {
    let battle = withStatus({...base, phase: Phase.PLAYER_ACTION}, ENEMY, StatusType.POISON, 3);
    battle = {...battle, characterMap: {...battle.characterMap, [ENEMY]: {...battle.characterMap[ENEMY], block: 0}}};
    const queued = BattleService.advanceNonPlayerPhase(battle);
    expect(status(queued, ENEMY, StatusType.POISON)).toBe(2);
    expect(health(resolve(queued), ENEMY)).toBe(47);
  });

  it('ignores block and is not changed by vulnerable', () => {
    let battle = withStatus(base, HERO, StatusType.VULNERABLE, 1);
    battle = {...battle, characterMap: {...battle.characterMap, [HERO]: {...battle.characterMap[HERO], block: 10}}};
    const result = resolve(battle, {amount: 4, effectType: EffectType.DAMAGE_TARGET, ignoresBlock: true, targetId: HERO});
    expect(health(result, HERO)).toBe(46);
    expect(result.characterMap[HERO].block).toBe(10);
  });

  it('hurts the hero at upkeep', () => {
    const battle = withStatus({...base, phase: Phase.ENEMY_ACTION}, HERO, StatusType.POISON, 2);
    const result = resolve(BattleService.advanceNonPlayerPhase(battle));
    expect(health(result, HERO)).toBe(48);
    expect(status(result, HERO, StatusType.POISON)).toBe(1);
  });

  it('can win the battle, and an enemy killed by poison does not act', () => {
    let battle = withStatus({...base, phase: Phase.PLAYER_ACTION}, ENEMY, StatusType.POISON, 5);
    battle = {
      ...battle,
      characterMap: {
        ...battle.characterMap,
        [ENEMY]: {
          ...(battle.characterMap[ENEMY] as IdentifiedEnemy),
          health: 5,
          intent: {name: 'Hit', effectList: [{amount: 10, effectType: EffectType.DAMAGE_TARGET as const}]},
        },
      },
    };
    const result = resolve(BattleService.advanceNonPlayerPhase(battle));
    expect(result.outcome).toBe(BattleOutcome.WON);
    expect(health(result, HERO)).toBe(50);
  });

  it('an enemy killed by poison skips its whole move, while the other enemies still act', () => {
    const two = BattleBuilder.from(base)
      .withEnemy({characterType: CharacterType.ENEMY, name: 'Other', health: 50, maxHealth: 50})
      .withPhase(Phase.PLAYER_ACTION)
      .build();
    const [poisoned, other] = two.enemyList;
    const guardAndHit = {name: 'Guard and hit', effectList: [
      {amount: 6, effectType: EffectType.BLOCK_TARGET as const},
      {amount: 4, effectType: EffectType.DAMAGE_TARGET as const},
    ]};
    let battle = withStatus(two, poisoned, StatusType.POISON, 3);
    battle = {
      ...battle,
      characterMap: {
        ...battle.characterMap,
        [poisoned]: {...(battle.characterMap[poisoned] as IdentifiedEnemy), health: 3, intent: guardAndHit},
        [other]: {...(battle.characterMap[other] as IdentifiedEnemy), intent: guardAndHit},
      },
    };

    // step through by hand to see every effect that actually becomes active
    battle = BattleService.advanceNonPlayerPhase(battle);
    const activated: IEffect[] = [];
    while (battle.activeEffect || battle.effectQueue.length) {
      battle = BattleService.completeActiveEffect(battle);
      if (battle.effectQueue.length) {
        battle = BattleService.activateNextEffect(battle);
        if (battle.activeEffect) { activated.push(battle.activeEffect); }
      }
    }

    expect(health(battle, poisoned)).toBe(0);
    expect(activated.some((effect) => 'sourceId' in effect && effect.sourceId === poisoned)).toBe(false);
    expect(battle.characterMap[poisoned].block || 0).toBe(0);
    expect(battle.characterMap[other].block).toBe(6);
    expect(health(battle, HERO)).toBe(46);
    expect(battle.outcome).toBeUndefined();
  });

  it('drops queued effects from a source that has died', () => {
    const dead = {...base, characterMap: {...base.characterMap, [ENEMY]: {...base.characterMap[ENEMY], health: 0}}};
    const battle = BattleService.activateNextEffect({
      ...dead,
      effectQueue: [
        hit(5, ENEMY, HERO),
        {amount: 5, effectType: EffectType.BLOCK_TARGET, sourceId: ENEMY, targetId: ENEMY},
        hit(2, HERO, HERO),
      ],
    });
    expect(battle.activeEffect).toMatchObject({sourceId: HERO});
    expect(battle.effectQueue).toEqual([]);
  });

  it('runs out', () => {
    let battle = withStatus({...base, phase: Phase.ENEMY_ACTION}, HERO, StatusType.POISON, 1);
    battle = resolve(BattleService.advanceNonPlayerPhase(battle));
    expect(status(battle, HERO, StatusType.POISON)).toBe(0);
    const again = resolve(BattleService.advanceNonPlayerPhase({...battle, phase: Phase.ENEMY_ACTION}));
    expect(health(again, HERO)).toBe(49);
  });
});

describe('resolved effects', () => {
  it('record the damage actually dealt and how much block absorbed', () => {
    let battle = withStatus(base, HERO, StatusType.VULNERABLE, 1);
    battle = {...battle, characterMap: {...battle.characterMap, [HERO]: {...battle.characterMap[HERO], block: 4}}};
    battle = BattleService.activateNextEffect({...battle, effectQueue: [hit(10, ENEMY, HERO)]});
    expect(battle.activeEffect).toMatchObject({amount: 10, blocked: 4, dealt: 11});
    battle = BattleService.completeActiveEffect(battle);
    expect(battle.effectLog[battle.effectLog.length - 1]).toMatchObject({dealt: 11});
  });

  it('record the health actually healed', () => {
    const hurt = {...base, characterMap: {...base.characterMap, [HERO]: {...base.characterMap[HERO], health: 47}}};
    const battle = BattleService.activateNextEffect({
      ...hurt,
      effectQueue: [{amount: 10, effectType: EffectType.HEAL_TARGET, targetId: HERO}],
    });
    expect(battle.activeEffect).toMatchObject({dealt: 3});
  });
});
