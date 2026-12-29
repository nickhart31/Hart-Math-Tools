import BattleBuilder from './BattleBuilder';
import {BattleService, MAX_ENEMIES} from './BattleService';
import IBattle, {BattleOutcome, Phase} from './IBattle';
import {CharacterType, IdentifiedEnemy, IEnemyCharacter} from './ICharacter';
import {EffectType, IEffect} from './IEffect';
import {cogwisp, overlord, raider, tombKing, warlord} from '../data/Enemies';

const hero = {characterType: CharacterType.HERO, name: 'Hero', health: 50, maxHealth: 50} as const;
const battleWith = (...enemies: IEnemyCharacter[]): IBattle => {
  let builder = BattleBuilder.initial().withHero(hero).withMana(3, 3);
  enemies.forEach((enemy) => { builder = builder.withEnemy(enemy); });
  return builder.build();
};

const resolve = (battle: IBattle, ...effects: IEffect[]): IBattle => {
  battle = {...battle, effectQueue: [...battle.effectQueue, ...effects]};
  while (battle.activeEffect || battle.effectQueue.length) {
    battle = BattleService.completeActiveEffect(battle);
    if (battle.effectQueue.length) { battle = BattleService.activateNextEffect(battle); }
  }
  return battle;
};

const summon = (enemy: IEnemyCharacter, amount: number, sourceId: number, boundToSummoner?: boolean): IEffect =>
  ({amount, boundToSummoner, effectType: EffectType.SUMMON, enemy, sourceId});
const kill = (battle: IBattle, id: number): IEffect =>
  ({amount: battle.characterMap[id].health, effectType: EffectType.DAMAGE_TARGET, ignoresBlock: true, sourceId: battle.hero, targetId: id});
const enemies = (battle: IBattle) => battle.enemyList.map((id) => battle.characterMap[id] as IdentifiedEnemy);

describe('summoning', () => {
  it('adds the enemies at the end of the row, numbered, acting from the next turn', () => {
    const battle = {...battleWith(overlord), turn: 4};
    const boss = battle.enemyList[0];
    const result = resolve(battle, summon(cogwisp, 2, boss, true));
    expect(enemies(result).map((e) => e.name)).toEqual(['Overlord', 'Cogwisp 1', 'Cogwisp 2']);
    expect(enemies(result).slice(1).every((e) => e.arrivedOnTurn === 5 && e.boundTo === boss)).toBe(true);
    expect(result.nextId).toBe(battle.nextId + 2);
  });

  it('stops at the most enemies the screen holds, counting only the living', () => {
    const boss = battleWith(overlord).enemyList[0];
    let battle = resolve(battleWith(overlord), summon(cogwisp, 2, boss));
    battle = resolve(battle, summon(cogwisp, 2, boss));
    expect(BattleService.livingEnemies(battle)).toHaveLength(MAX_ENEMIES);
    battle = resolve(battle, kill(battle, battle.enemyList[1]));
    battle = resolve(battle, summon(cogwisp, 2, boss));
    // one fell, so one more comes, numbered after every Cogwisp so far
    expect(BattleService.livingEnemies(battle).map((e) => e.name)).toEqual(['Overlord', 'Cogwisp 2', 'Cogwisp 3']);
  });

  it('a single newcomer of a new kind keeps its plain name', () => {
    const battle = battleWith(warlord);
    const result = resolve(battle, summon(raider, 1, battle.enemyList[0]));
    expect(enemies(result)[1].name).toBe('Raider');
  });

  it('a summoned enemy starts from its first move on the turn it arrives', () => {
    const wisp = {...cogwisp, arrivedOnTurn: 6};
    expect(BattleService.intentFor(wisp, 5)).toBeUndefined();
    expect(BattleService.intentFor(wisp, 6)).toBe(cogwisp.intents![0]);
    expect(BattleService.intentFor(wisp, 7)).toBe(cogwisp.intents![1]);
  });

  it('the summon effect plays through the enemy turn', () => {
    let battle = {...battleWith(overlord), phase: Phase.PLAYER_ACTION};
    const boss = battle.enemyList[0];
    const planning: IdentifiedEnemy = {...(battle.characterMap[boss] as IdentifiedEnemy), intent: overlord.intents![0]};
    battle = {...battle, characterMap: {...battle.characterMap, [boss]: planning}};
    battle = resolve(BattleService.endTurn(battle));
    expect(BattleService.livingEnemies(battle).map((e) => e.name)).toEqual(['Overlord', 'Hellpup 1', 'Hellpup 2']);
    expect(battle.characterMap[boss].block).toBe(8);
  });
});

describe('moves used once', () => {
  it('the Warlord calls his Raider the first time through his moves only', () => {
    const moves = [1, 2, 3, 4, 5, 6, 7, 8].map((turn) => BattleService.intentFor(warlord, turn)!.name);
    expect(moves).toEqual(['Rally', 'Call to Arms', 'Cleave', 'Hamstring', 'Rally', 'Cleave', 'Hamstring', 'Rally']);
  });

  it('the Overlord calls the swarm every time round', () => {
    expect(BattleService.intentFor(overlord, 1)!.name).toBe('Call the Swarm');
    expect(BattleService.intentFor(overlord, 6)!.name).toBe('Call the Swarm');
  });

  it('the Tomb King raises his first Mummy on his third move, then again every time round', () => {
    const raises = [1, 2, 3, 4, 5, 6, 7, 8].filter((turn) => BattleService.intentFor(tombKing, turn)!.name === 'Raise the Guard');
    expect(raises).toEqual([3, 7]);
  });
});

describe('winning with summoned enemies about', () => {
  it('beating the summoner wins while its tethered summons still stand', () => {
    let battle = battleWith(overlord);
    const boss = battle.enemyList[0];
    battle = resolve(battle, summon(cogwisp, 2, boss, true));
    battle = resolve(battle, kill(battle, boss));
    expect(battle.outcome).toBe(BattleOutcome.WON);
  });

  it('beating the tethered summons alone does not win', () => {
    let battle = battleWith(overlord);
    const boss = battle.enemyList[0];
    battle = resolve(battle, summon(cogwisp, 2, boss, true));
    battle = resolve(battle, kill(battle, battle.enemyList[1]), kill(battle, battle.enemyList[2]));
    expect(battle.outcome).toBeUndefined();
  });

  it('a summon that is not tethered must be beaten too', () => {
    let battle = battleWith(warlord);
    const lord = battle.enemyList[0];
    battle = resolve(battle, summon(raider, 1, lord));
    battle = resolve(battle, kill(battle, lord));
    expect(battle.outcome).toBeUndefined();
    battle = resolve(battle, kill(battle, battle.enemyList[1]));
    expect(battle.outcome).toBe(BattleOutcome.WON);
  });
});
