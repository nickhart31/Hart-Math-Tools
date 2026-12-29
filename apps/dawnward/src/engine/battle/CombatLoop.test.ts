import BattleBuilder from './BattleBuilder';
import BattleHistoryService from './BattleHistoryService';
import {BattleService} from './BattleService';
import BattleTesterService from './BattleTesterService';
import IBattle, {BattleOutcome, Phase} from './IBattle';
import IBattleHistory from './IBattleHistory';
import {CardType, ICard, ITargetedCard, IUnTargetedCard} from './ICard';
import {CharacterType, IEnemyIntent} from './ICharacter';
import {EffectType, ITargetedAmountEffect} from './IEffect';
import {InitialHistory} from './IHistory';

const strike: ITargetedCard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [{amount: 6, effectType: EffectType.DAMAGE_TARGET}],
  name: 'Strike',
};
const defend: IUnTargetedCard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [{amount: 5, effectType: EffectType.BLOCK_TARGET}],
  name: 'Defend',
};
const bash: ITargetedCard = {
  cardType: CardType.TARGETED,
  cost: 2,
  effectList: [
    {amount: 8, effectType: EffectType.DAMAGE_TARGET},
    {amount: 4, effectType: EffectType.BLOCK_TARGET},
  ],
  name: 'Shield Bash',
};
const attack = (amount: number): IEnemyIntent => ({
  effectList: [{amount, effectType: EffectType.DAMAGE_TARGET}],
  name: 'Attack',
});
const guard = (amount: number): IEnemyIntent => ({
  effectList: [{amount, effectType: EffectType.BLOCK_TARGET}],
  name: 'Guard',
});

// hero 1, enemy A 2, enemy B 3
const base: IBattle = BattleBuilder.initial()
  .withHero({characterType: CharacterType.HERO, name: 'Hero', health: 30, maxHealth: 30})
  .withEnemy({characterType: CharacterType.ENEMY, name: 'A', health: 10, maxHealth: 10, intents: [attack(4), guard(3)]})
  .withEnemy({characterType: CharacterType.ENEMY, name: 'B', health: 10, maxHealth: 10, intents: [attack(2)]})
  .withMana(3, 3)
  .build();
const HERO = base.hero;
const [A, B] = base.enemyList;

const withCharacter = (battle: IBattle, id: number, changes: object): IBattle => ({
  ...battle,
  characterMap: {...battle.characterMap, [id]: {...battle.characterMap[id], ...changes}},
});

/** Resolves every queued effect immediately. */
const resolveAll = (battle: IBattle): IBattle => {
  while (battle.activeEffect || battle.effectQueue.length) {
    battle = BattleService.completeActiveEffect(battle);
    if (battle.effectQueue.length) { battle = BattleService.activateNextEffect(battle); }
  }
  return battle;
};

const deckOf = (count: number) => {
  let builder = BattleBuilder.from(base);
  for (let i = 0; i < count; i++) { builder = builder.putCardInDeck(strike); }
  return builder.build();
};

describe('shuffling and drawing', () => {
  it('starts a battle with the deck shuffled from the seed', () => {
    const battle = deckOf(10);
    const started = BattleService.startBattle(battle);
    expect(started.phase).toBe(Phase.UPKEEP);
    expect(started.turn).toBe(1);
    expect(started.mana).toBe(3);
    expect([...started.deck].sort((x, y) => x - y)).toEqual(battle.deck);
    expect(started.deck).not.toEqual(battle.deck);
    expect(started.seed).not.toBe(battle.seed);
    expect(BattleService.startBattle(battle)).toEqual(started);
    expect(BattleService.startBattle({...battle, seed: 2}).deck).not.toEqual(started.deck);
  });

  it('shuffles the discard pile in when the deck runs out mid draw', () => {
    let battle = BattleBuilder.from(base).putCardInDeck(strike).build();
    battle = BattleBuilder.from(battle).putCardInDiscardPile(strike).putCardInDiscardPile(strike).build();
    const result = BattleService.draw(battle, 3);
    expect(result.hand).toHaveLength(3);
    expect(result.deck).toHaveLength(0);
    expect(result.discardPile).toHaveLength(0);
  });

  it('stops drawing when there are no cards anywhere', () => {
    const battle = BattleBuilder.from(base).putCardInDeck(strike).build();
    expect(BattleService.draw(battle, 5).hand).toHaveLength(1);
  });

  it('queues a draw for every card available up to a hand of five', () => {
    const battle = {...deckOf(3), phase: Phase.ENEMY_CHOOSE_ACTION};
    const withDiscard = BattleBuilder.from(battle).putCardInDiscardPile(strike).putCardInDiscardPile(strike)
      .putCardInDiscardPile(strike).build();
    expect(BattleService.advanceNonPlayerPhase(withDiscard).effectQueue).toHaveLength(5);
  });
});

describe('block', () => {
  it('soaks up damage before health', () => {
    let battle = withCharacter(base, HERO, {block: 5});
    battle = resolveAll({...battle, effectQueue: [{amount: 8, effectType: EffectType.DAMAGE_TARGET, targetId: HERO}]});
    expect(battle.characterMap[HERO].block).toBe(0);
    expect(battle.characterMap[HERO].health).toBe(27);
  });

  it('can absorb all of the damage', () => {
    let battle = withCharacter(base, HERO, {block: 10});
    battle = resolveAll({...battle, effectQueue: [{amount: 8, effectType: EffectType.DAMAGE_TARGET, targetId: HERO}]});
    expect(battle.characterMap[HERO].block).toBe(2);
    expect(battle.characterMap[HERO].health).toBe(30);
  });

  it('an untargeted block card gives the hero block', () => {
    const battle = BattleBuilder.from(base).putCardInHand(defend).withPhase(Phase.PLAYER_ACTION).build();
    const result = resolveAll(BattleService.playCard(battle, battle.hand[0]));
    expect(result.characterMap[HERO].block).toBe(5);
  });

  it('a targeted card hits the enemy and blocks for the hero', () => {
    const battle = BattleBuilder.from(base).putCardInHand(bash).withPhase(Phase.PLAYER_ACTION).build();
    const result = resolveAll(BattleService.playCard(battle, battle.hand[0], A));
    expect(result.characterMap[A].health).toBe(2);
    expect(result.characterMap[HERO].block).toBe(4);
  });

  it('marks only the first effect of a card as starting the action', () => {
    const battle = BattleBuilder.from(base).putCardInHand(bash).withPhase(Phase.PLAYER_ACTION).build();
    const played = BattleService.playCard(battle, battle.hand[0], A);
    const effects = [played.activeEffect, ...played.effectQueue].filter((effect) => effect !== undefined);
    expect(effects.map((effect) => !!effect.startsAction)).toEqual([true, false]);
  });

  describe('strikes, one lunge each', () => {
    const queuedEffects = (card: ICard, targetId?: number) => {
      const battle = BattleBuilder.from(base).putCardInHand(card).withPhase(Phase.PLAYER_ACTION).build();
      const played = BattleService.playCard(battle, battle.hand[0], targetId);
      return [played.activeEffect, ...played.effectQueue].filter((effect) => effect !== undefined);
    };
    const hit = {amount: 3, effectType: EffectType.DAMAGE_TARGET} as const;

    it('makes each hit of a multi-hit card its own strike', () => {
      const knives: ITargetedCard = {...strike, effectList: [hit, hit, hit], name: 'Knives'};
      expect(queuedEffects(knives, A).map((effect) => !!effect.startsStrike)).toEqual([true, true, true]);
    });

    it('makes a volley one strike', () => {
      const twin: ICard = {...strike, effectList: [hit, hit], name: 'Twin', volley: true};
      expect(queuedEffects(twin, A).map((effect) => !!effect.startsStrike)).toEqual([true, false]);
    });

    it('makes a hit on every enemy one strike', () => {
      const sweep: IUnTargetedCard = {...defend, effectList: [{...hit, allEnemies: true}], name: 'Sweep'};
      expect(queuedEffects(sweep).map((effect) => !!effect.startsStrike)).toEqual([true, false]);
    });

    it('leaves block and statuses off the strike count', () => {
      expect(queuedEffects(bash, A).map((effect) => !!effect.startsStrike)).toEqual([true, false]);
    });
  });

  it("the hero's block lasts through the enemy turn and wears off at upkeep", () => {
    const battle = withCharacter({...base, phase: Phase.ENEMY_ACTION}, HERO, {block: 5});
    expect(BattleService.advanceNonPlayerPhase(battle).characterMap[HERO].block).toBe(0);
  });

  it("an enemy's block wears off when its next turn starts", () => {
    const battle = withCharacter({...base, phase: Phase.PLAYER_ACTION}, A, {block: 5});
    expect(BattleService.advanceNonPlayerPhase(battle).characterMap[A].block).toBe(0);
  });
});

describe('enemy turns', () => {
  it('each enemy picks its next move in order, repeating', () => {
    const turn1 = BattleService.advanceNonPlayerPhase({...base, phase: Phase.UPKEEP, turn: 1});
    expect(turn1.phase).toBe(Phase.ENEMY_CHOOSE_ACTION);
    expect(turn1.characterMap[A]).toMatchObject({intent: attack(4)});
    expect(turn1.characterMap[B]).toMatchObject({intent: attack(2)});
    const turn2 = BattleService.advanceNonPlayerPhase({...base, phase: Phase.UPKEEP, turn: 2});
    expect(turn2.characterMap[A]).toMatchObject({intent: guard(3)});
    const turn3 = BattleService.advanceNonPlayerPhase({...base, phase: Phase.UPKEEP, turn: 3});
    expect(turn3.characterMap[A]).toMatchObject({intent: attack(4)});
  });

  it('enemies attack the hero and block themselves', () => {
    let battle = withCharacter(base, A, {intent: guard(3)});
    battle = withCharacter(battle, B, {intent: attack(2)});
    const queued = BattleService.advanceNonPlayerPhase({...battle, phase: Phase.PLAYER_ACTION});
    expect(queued.phase).toBe(Phase.ENEMY_ACTION);
    const effects = queued.effectQueue as ITargetedAmountEffect[];
    expect(effects).toEqual([
      // each enemy's move starts its own action
      {amount: 3, effectType: EffectType.BLOCK_TARGET, sourceId: A, targetId: A, startsAction: true},
      {amount: 2, effectType: EffectType.DAMAGE_TARGET, sourceId: B, targetId: HERO, startsAction: true, startsStrike: true},
    ]);
    const done = resolveAll(queued);
    expect(done.characterMap[A].block).toBe(3);
    expect(done.characterMap[HERO].health).toBe(28);
  });

  it('defeated enemies do not pick or carry out moves', () => {
    let battle = withCharacter(base, A, {health: 0, intent: attack(4)});
    battle = withCharacter(battle, B, {intent: attack(2)});
    expect(BattleService.advanceNonPlayerPhase({...battle, phase: Phase.PLAYER_ACTION}).effectQueue).toHaveLength(1);
    expect(BattleService.advanceNonPlayerPhase({...battle, phase: Phase.UPKEEP}).characterMap[A]).toMatchObject({
      intent: attack(4),
    });
  });

  it('an attack queued by an enemy that has since been defeated does nothing', () => {
    const battle = withCharacter(base, A, {health: 0});
    const result = resolveAll({
      ...battle,
      effectQueue: [{amount: 4, effectType: EffectType.DAMAGE_TARGET, sourceId: A, targetId: HERO}],
    });
    expect(result.characterMap[HERO].health).toBe(30);
  });
});

describe('winning and losing', () => {
  it('wins when the last enemy is defeated and drops the rest of the queue', () => {
    const battle = withCharacter({...base, phase: Phase.PLAYER_ACTION}, A, {health: 0});
    const result = resolveAll({
      ...battle,
      effectQueue: [
        {amount: 20, effectType: EffectType.DAMAGE_TARGET, targetId: B},
        {amount: 5, effectType: EffectType.DAMAGE_TARGET, targetId: HERO},
      ],
    });
    expect(result.outcome).toBe(BattleOutcome.WON);
    expect(result.characterMap[HERO].health).toBe(30);
    expect(result.effectQueue).toHaveLength(0);
    expect(BattleTesterService.isPlayerTurn(result)).toBe(false);
    expect(BattleService.advanceNonPlayerPhase(result)).toBe(result);
    expect(BattleService.endTurn(result)).toBe(result);
  });

  it('loses when the hero is defeated', () => {
    const result = resolveAll({
      ...base,
      effectQueue: [{amount: 50, effectType: EffectType.DAMAGE_TARGET, targetId: HERO}],
    });
    expect(result.outcome).toBe(BattleOutcome.LOST);
    expect(result.characterMap[HERO].health).toBe(0);
  });

  it('is not over while anyone is still standing on both sides', () => {
    const result = resolveAll({
      ...base,
      effectQueue: [{amount: 10, effectType: EffectType.DAMAGE_TARGET, targetId: A}],
    });
    expect(result.outcome).toBeUndefined();
  });
});

describe('time travel with randomness', () => {
  const advanceUntilPlayer = (state: IBattleHistory): IBattleHistory => {
    let steps = 0;
    while (!BattleTesterService.isPlayerTurn(state.battle) || state.battle.activeEffect || state.battle.effectQueue.length) {
      state = state.battle.activeEffect || state.battle.effectQueue.length
        ? BattleHistoryService.run(state)
        : BattleHistoryService.advancePhase(state);
      if (++steps > 200) { throw new Error('never reached the player turn'); }
    }
    return state;
  };

  it('replays the same shuffle and draw after going back in time', () => {
    const started = BattleService.startBattle(deckOf(12));
    const first = advanceUntilPlayer({battle: started, history: new InitialHistory(started)});

    let state = BattleHistoryService.endTurn(first);
    state = advanceUntilPlayer(state);
    const handAfter = state.battle.hand;

    state = BattleHistoryService.timeTravel(state);
    while (state.history.index > first.history.index) { state = BattleHistoryService.goBack(state); }
    state = BattleHistoryService.resume(state);
    state = advanceUntilPlayer(BattleHistoryService.endTurn(state));
    expect(state.battle.hand).toEqual(handAfter);
  });
});
