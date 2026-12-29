import BattleBuilder from './BattleBuilder';
import {BattleService} from './BattleService';
import {incomingDamage} from './Forecast';
import IBattle, {Phase} from './IBattle';
import {CharacterType, IEnemyIntent} from './ICharacter';
import {EffectType} from './IEffect';
import {StatusType} from './IStatus';

/** What the hero stands to lose: attacks after block, and poison. */
const loss = (attacks: number, poison = 0) => ({attacks, poison});
/** The same loss whatever confused enemies do. */
const both = (attacks: number, poison = 0) => ({sure: loss(attacks, poison), worst: loss(attacks, poison)});

const attack = (amount: number): IEnemyIntent => ({name: 'Attack', effectList: [{amount, effectType: EffectType.DAMAGE_TARGET}]});

const resolveAll = (battle: IBattle): IBattle => {
  while (battle.activeEffect || battle.effectQueue.length) {
    battle = BattleService.completeActiveEffect(battle);
    if (battle.effectQueue.length) { battle = BattleService.activateNextEffect(battle); }
  }
  return battle;
};

/** A battle on the hero's first turn, against enemies that each use the given move. */
function playerTurn(intents: IEnemyIntent[], heroChanges: object = {}): IBattle {
  let builder = BattleBuilder.initial()
    .withHero({characterType: CharacterType.HERO, name: 'Hero', health: 30, maxHealth: 30, ...heroChanges})
    .withMana(3, 3);
  intents.forEach((intent, i) => {
    builder = builder.withEnemy({characterType: CharacterType.ENEMY, name: `E${i}`, health: 10, maxHealth: 10, intents: [intent]});
  });
  let battle = resolveAll(BattleService.startBattle(builder.build()));
  while (battle.phase !== Phase.PLAYER_ACTION) { battle = resolveAll(BattleService.advanceNonPlayerPhase(battle)); }
  return battle;
}

const withHero = (battle: IBattle, changes: object): IBattle => ({
  ...battle,
  characterMap: {...battle.characterMap, [battle.hero]: {...battle.characterMap[battle.hero], ...changes}},
});

describe('incoming damage', () => {
  it('adds up every enemy attack', () => {
    expect(incomingDamage(playerTurn([attack(4), attack(2)]))).toEqual(both(6));
  });

  it('shows the whole damage of a lethal turn, not just the health that is left', () => {
    // the first hit kills a hero on 5, and the second would have landed too
    expect(incomingDamage(withHero(playerTurn([attack(8), attack(4)]), {health: 5}))).toEqual(both(12));
    expect(incomingDamage(withHero(playerTurn([attack(8), attack(4)]), {health: 5, block: 3}))).toEqual(both(9));
  });

  it('still reads as lethal when Regeneration would heal after the killing blow', () => {
    const battle = withHero(playerTurn([attack(5)]), {health: 5, statuses: {[StatusType.REGENERATE]: 3}});
    expect(incomingDamage(battle)).toEqual(both(5));
  });

  it('keeps poison apart from the attacks, since block can\'t stop it', () => {
    const battle = withHero(playerTurn([attack(4)]), {block: 10, statuses: {[StatusType.POISON]: 3}});
    expect(incomingDamage(battle)).toEqual(both(0, 3));
  });

  it('shows the whole poison of a turn the attacks make lethal', () => {
    const battle = withHero(playerTurn([attack(8)]), {health: 5, statuses: {[StatusType.POISON]: 3}});
    expect(incomingDamage(battle)).toEqual(both(8, 3));
  });

  it('takes block off first', () => {
    expect(incomingDamage(withHero(playerTurn([attack(4), attack(2)]), {block: 5}))).toEqual(both(1));
  });

  it('counts Vulnerable (as it stands after ticking down) and the poison that ticks next turn', () => {
    const battle = withHero(playerTurn([attack(4)]), {statuses: {[StatusType.VULNERABLE]: 2, [StatusType.POISON]: 3}});
    expect(incomingDamage(battle)).toEqual(both(6, 3));
  });

  it('is nothing to show outside the player turn, and leaves the battle alone', () => {
    const battle = playerTurn([attack(4)]);
    const health = battle.characterMap[battle.hero].health;
    incomingDamage(battle);
    expect(battle.characterMap[battle.hero].health).toBe(health);
    expect(incomingDamage({...battle, phase: Phase.ENEMY_ACTION})).toBeUndefined();
  });

  it('does not give away where a confused enemy\'s attack will land', () => {
    const battle = playerTurn([attack(4), attack(2)]);
    const [first] = battle.enemyList;
    const confused: IBattle = {
      ...battle,
      characterMap: {...battle.characterMap, [first]: {...battle.characterMap[first], statuses: {[StatusType.CONFUSE]: 1}}},
    };
    // the same for every seed: only the other enemy's 2 is sure, and the 4 might land too
    [1, 2, 3, 4, 5, 6].forEach((seed) => expect(incomingDamage({...confused, seed})).toEqual({sure: loss(2), worst: loss(6)}));
    // block soaks the sure hit first, and then what it can of the rest
    expect(incomingDamage(withHero(confused, {block: 3}))).toEqual({sure: loss(0), worst: loss(3)});
  });

  it('counts a confused enemy\'s debuffs as possible too, not sure', () => {
    const weaken: IEnemyIntent = {name: 'Weaken', effectList: [
      {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.VULNERABLE},
      {amount: 4, effectType: EffectType.DAMAGE_TARGET},
    ]};
    const battle = playerTurn([weaken, attack(2)]);
    const [first] = battle.enemyList;
    const confused: IBattle = {
      ...battle,
      characterMap: {...battle.characterMap, [first]: {...battle.characterMap[first], statuses: {[StatusType.CONFUSE]: 1}}},
    };
    // sure: only the other enemy's 2, with no Vulnerable; worst: Vulnerable lands first, so 6 and 3
    [1, 2, 3, 4].forEach((seed) => expect(incomingDamage({...confused, seed})).toEqual({sure: loss(2), worst: loss(6 + 3)}));
  });
});
