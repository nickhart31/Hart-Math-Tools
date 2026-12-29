import BattleBuilder from './BattleBuilder';
import {BattleService} from './BattleService';
import BattleTesterService from './BattleTesterService';
import IBattle, {BattleOutcome, Phase} from './IBattle';
import {CardType, ITargetedCard} from './ICard';
import {CharacterType, IdentifiedEnemy} from './ICharacter';
import {EffectType, IEffect} from './IEffect';
import {StatusType} from './IStatus';
import {enthralledSailor, raider, siren} from '../data/Enemies';
import {THE_SIREN} from '../data/Encounters';
import {difficultyTier, scaleEnemy} from '../run/Difficulty';

const hero = {characterType: CharacterType.HERO, name: 'Hero', health: 80, maxHealth: 80} as const;
const sirensCall = siren.intents!.find((intent) => intent.name === "Siren's Call")!;
const CALL = 10;

/** The Siren's fight as it is dealt: her sailor tethered to her. */
const sirenFight = (): IBattle => BattleBuilder.initial().withHero(hero).withMana(3, 3)
  .withEnemy(siren).withEnemy(enthralledSailor).tetherEnemy(1, 0).build();

const resolve = (battle: IBattle, ...effects: IEffect[]): IBattle => {
  battle = {...battle, effectQueue: [...battle.effectQueue, ...effects]};
  while (battle.activeEffect || battle.effectQueue.length) {
    battle = BattleService.completeActiveEffect(battle);
    if (battle.effectQueue.length) { battle = BattleService.activateNextEffect(battle); }
  }
  return battle;
};
const hurt = (battle: IBattle, id: number, amount: number): IBattle =>
  resolve(battle, {amount, effectType: EffectType.DAMAGE_TARGET, ignoresBlock: true, sourceId: battle.hero, targetId: id});
const kill = (battle: IBattle, id: number): IBattle => hurt(battle, id, battle.characterMap[id].health);
const enemy = (battle: IBattle, id: number) => battle.characterMap[id] as IdentifiedEnemy;

/** Ends the hero's turn with the Siren about to sing her call, and plays out the enemies' turn. */
const sirenCalls = (battle: IBattle): IBattle => {
  const [singer] = battle.enemyList;
  battle = {
    ...battle,
    characterMap: {...battle.characterMap, [singer]: {...enemy(battle, singer), intent: sirensCall}},
    phase: Phase.PLAYER_ACTION,
  };
  return resolve(BattleService.endTurn(battle));
};

describe("the Siren's sailor", () => {
  it('starts the fight tethered to her', () => {
    expect(THE_SIREN.enemies.map((e) => e.name)).toEqual(['Siren', 'Enthralled Sailor']);
    expect(THE_SIREN.tethers).toEqual([{enemy: 1, to: 0}]);
    const battle = sirenFight();
    const [singer, sailor] = battle.enemyList;
    expect(enemy(battle, sailor).boundTo).toBe(singer);
  });

  it('she no longer summons anyone', () => {
    expect(siren.intents!.flatMap((intent) => intent.effectList).some((e) => e.effectType === EffectType.SUMMON)).toBe(false);
  });
});

describe("Siren's Call", () => {
  it('heals her sailor, no higher than his health', () => {
    let battle = sirenFight();
    const [singer, sailor] = battle.enemyList;
    battle = sirenCalls(hurt(battle, sailor, 15));
    expect(enemy(battle, sailor).health).toBe(24 - 15 + CALL);
    battle = sirenCalls(battle);
    expect(enemy(battle, sailor).health).toBe(24);
    expect(enemy(battle, singer).health).toBe(66);
  });

  it('raises her fallen sailor with that much health, his block and statuses gone', () => {
    let battle = sirenFight();
    const [, sailor] = battle.enemyList;
    const poison: IEffect = {
      amount: 3, effectType: EffectType.APPLY_STATUS, sourceId: battle.hero, status: StatusType.POISON, targetId: sailor,
    };
    battle = resolve(battle, poison);
    battle = kill(battle, sailor);
    battle = sirenCalls(battle);
    const raised = enemy(battle, sailor);
    expect(raised.health).toBe(CALL);
    expect(battle.effectLog.some((effect) => 'raised' in effect && effect.raised && effect.targetId === sailor)).toBe(true);
    expect(raised.statuses).toBeUndefined();
    expect(raised.block).toBe(0);
    expect(BattleService.isDowned(battle, raised)).toBe(false);
    expect(BattleService.livingEnemies(battle).map((e) => e.id)).toContain(sailor);
  });

  it('the raised sailor plans a move and acts from the next turn', () => {
    let battle = sirenFight();
    const [, sailor] = battle.enemyList;
    battle = kill(battle, sailor);
    battle = sirenCalls(battle);
    expect(enemy(battle, sailor).intent).toBeUndefined();
    // the enemies' turn ends, then they pick their next moves
    battle = BattleService.advanceNonPlayerPhase(BattleService.advanceNonPlayerPhase(battle));
    expect(enemy(battle, sailor).intent).toBeDefined();
  });

  it('grows with the difficulty, as his health does', () => {
    const tier = difficultyTier(2);
    const call = scaleEnemy(siren, tier).intents!.find((intent) => intent.name === "Siren's Call")!;
    expect(call.effectList[0].amount).toBe(Math.round(CALL * tier.health));
  });

  it('raises only enemies tethered to her', () => {
    let battle = BattleBuilder.initial().withHero(hero).withMana(3, 3).withEnemy(siren).withEnemy(raider).build();
    const [, other] = battle.enemyList;
    battle = sirenCalls(kill(battle, other));
    expect(enemy(battle, other).health).toBe(0);
  });
});

describe('a downed sailor', () => {
  const strike: ITargetedCard = {
    cardType: CardType.TARGETED, cost: 1, effectList: [{amount: 6, effectType: EffectType.DAMAGE_TARGET}], name: 'Strike',
  };

  it('stays down on the field while she stands: not a target, and with no move', () => {
    let battle = BattleBuilder.from(sirenFight()).putCardInHand(strike).build();
    const [, sailor] = battle.enemyList;
    battle = kill(battle, sailor);
    expect(BattleService.isDowned(battle, enemy(battle, sailor))).toBe(true);
    expect(battle.enemyList).toContain(sailor);
    expect(BattleTesterService.isValidTarget(battle, battle.hand[0], sailor)).toBe(false);
    // he has no move to queue
    battle = BattleService.endTurn({...battle, phase: Phase.PLAYER_ACTION});
    expect(battle.effectQueue.some((effect) => 'sourceId' in effect && effect.sourceId === sailor)).toBe(false);
  });

  it('is not down for good, and the fight is not won, until she falls', () => {
    let battle = sirenFight();
    const [singer, sailor] = battle.enemyList;
    battle = kill(battle, sailor);
    expect(battle.outcome).toBeUndefined();
    battle = kill(battle, singer);
    expect(BattleService.isDowned(battle, enemy(battle, sailor))).toBe(false);
    expect(battle.outcome).toBe(BattleOutcome.WON);
  });

  it('beating her wins while her sailor still stands, so her call never stalls the fight', () => {
    let battle = sirenFight();
    battle = kill(battle, battle.enemyList[0]);
    expect(battle.outcome).toBe(BattleOutcome.WON);
  });

  it('an enemy whose summoner cannot raise it is simply defeated', () => {
    let battle = BattleBuilder.initial().withHero(hero).withMana(3, 3)
      .withEnemy(raider).withEnemy(enthralledSailor).tetherEnemy(1, 0).build();
    battle = kill(battle, battle.enemyList[1]);
    expect(BattleService.isDowned(battle, enemy(battle, battle.enemyList[1]))).toBe(false);
  });
});
