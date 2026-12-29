import BattleBuilder from '../engine/battle/BattleBuilder';
import {Phase} from '../engine/battle/IBattle';
import IBattleHistory from '../engine/battle/IBattleHistory';
import {CardType, ITargetedCard} from '../engine/battle/ICard';
import {CharacterType} from '../engine/battle/ICharacter';
import {EffectType} from '../engine/battle/IEffect';
import {InitialHistory} from '../engine/battle/IHistory';
import {PotionKind} from '../engine/battle/Potion';
import {bagOfTricks} from '../engine/data/Cards';
import {AUTO_END_TURN_DELAY, battleReducer, canPlayNow, DRAW_DELAY, EFFECT_DELAY, PHASE_DELAY, tickDelay} from './battleReducer';

const fiveDamage: ITargetedCard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [{amount: 5, effectType: EffectType.DAMAGE_TARGET}],
  name: '5 Damage',
};

// hero is id 1, enemy is id 2, cards in hand are 3 and 4
const initial = (): IBattleHistory => {
  const battle = BattleBuilder.initial()
    .withHero({characterType: CharacterType.HERO, name: 'Hero', health: 10, maxHealth: 10})
    .withEnemy({characterType: CharacterType.ENEMY, name: 'Enemy', health: 20, maxHealth: 20})
    .withMana(3, 3)
    .withPhase(Phase.PLAYER_ACTION)
    .putCardInHand(fiveDamage)
    .putCardInHand(fiveDamage)
    .build();
  return {battle, history: new InitialHistory(battle)};
};

/** Applies TICK until the battle waits for the player again. */
const settle = (state: IBattleHistory): IBattleHistory => {
  let steps = 0;
  while (tickDelay(state) !== undefined) {
    state = battleReducer(state, {type: 'TICK'});
    if (++steps > 100) { throw new Error('battle never settled'); }
  }
  return state;
};

describe('battleReducer', () => {
  it('waits for the player at the start of their turn', () => {
    expect(tickDelay(initial())).toBeUndefined();
  });

  it('plays a card and shows its effect before resolving the next step', () => {
    const played = battleReducer(initial(), {type: 'PLAY_CARD', cardId: 3, targetId: 2});
    expect(played.battle.hand).toEqual([4]);
    expect(played.battle.mana).toBe(2);
    expect(played.battle.characterMap[2].health).toBe(15);
    expect(played.battle.activeEffect).toBeDefined();
    expect(tickDelay(played)).toBe(EFFECT_DELAY);

    const resolved = battleReducer(played, {type: 'TICK'});
    expect(resolved.battle.activeEffect).toBeUndefined();
    expect(tickDelay(resolved)).toBeUndefined();
  });

  it('ignores a second card dropped while the first is still resolving', () => {
    const played = battleReducer(initial(), {type: 'PLAY_CARD', cardId: 3, targetId: 2});
    expect(played.battle.activeEffect).toBeDefined();
    expect(canPlayNow(played)).toBe(false);
    expect(battleReducer(played, {type: 'PLAY_CARD', cardId: 4, targetId: 2})).toBe(played);

    const resolved = settle(played);
    expect(canPlayNow(resolved)).toBe(true);
    expect(battleReducer(resolved, {type: 'PLAY_CARD', cardId: 4, targetId: 2}).battle.hand).toEqual([]);
  });

  it('runs the enemy phases on its own after the turn ends and comes back to the player', () => {
    const ended = battleReducer(initial(), {type: 'END_TURN'});
    expect(ended.battle.phase).toBe(Phase.ENEMY_ACTION);
    expect(tickDelay(ended)).toBe(PHASE_DELAY);

    const next = settle(ended);
    expect(next.battle.phase).toBe(Phase.PLAYER_ACTION);
    expect(next.battle.turn).toBe(2);
    expect(next.battle.hand.sort()).toEqual([3, 4]);
    expect(next.battle.mana).toBe(3);
  });

  it('waits briefly between cards being drawn', () => {
    let state = battleReducer(initial(), {type: 'END_TURN'});
    while (state.battle.phase !== Phase.DRAW) {
      state = battleReducer(state, {type: 'TICK'});
    }
    expect(state.battle.activeEffect?.effectType).toBe(EffectType.DRAW_EFFECT);
    expect(tickDelay(state)).toBe(DRAW_DELAY);
  });

  it('pauses while time traveling and continues after resuming', () => {
    const ended = battleReducer(initial(), {type: 'END_TURN'});
    const traveling = battleReducer(ended, {type: 'TIME_TRAVEL'});
    expect(tickDelay(traveling)).toBeUndefined();
    expect(battleReducer(traveling, {type: 'TICK'})).toBe(traveling);

    const resumed = battleReducer(traveling, {type: 'RESUME'});
    expect(tickDelay(resumed)).toBe(PHASE_DELAY);
  });

  it('steps back and forward through history', () => {
    const played = settle(battleReducer(initial(), {type: 'PLAY_CARD', cardId: 3, targetId: 2}));
    const back = battleReducer(battleReducer(played, {type: 'TIME_TRAVEL'}), {type: 'GO_BACK'});
    expect(back.history.index).toBe(played.history.index - 1);
    const forward = battleReducer(back, {type: 'GO_FORWARD'});
    expect(forward.battle).toBe(played.battle);
  });

  it('ending the turn while time traveling continues from the state being viewed', () => {
    const played = settle(battleReducer(initial(), {type: 'PLAY_CARD', cardId: 3, targetId: 2}));
    let state = battleReducer(played, {type: 'TIME_TRAVEL'});
    while (state.history.index > 0) {
      state = battleReducer(state, {type: 'GO_BACK'});
    }
    const ended = battleReducer(state, {type: 'END_TURN'});
    expect(ended.history.timeTraveling).toBe(false);
    expect(ended.history.timeline).toHaveLength(2);
    expect(ended.battle.characterMap[2].health).toBe(20);
  });

  it('ends the turn on its own once the last energy is spent', () => {
    const lowEnergy = {...initial(), battle: {...initial().battle, mana: 1}};
    const played = settle(battleReducer(lowEnergy, {type: 'PLAY_CARD', cardId: 3, targetId: 2}));
    // settle runs the automatic end of turn and the enemy phases, back to a new turn
    expect(played.battle.turn).toBe(2);
    expect(played.battle.phase).toBe(Phase.PLAYER_ACTION);
  });

  it('waits a moment, then ends the turn, when nothing in hand can be paid for', () => {
    const broke = {...initial(), battle: {...initial().battle, mana: 0}};
    expect(tickDelay(broke)).toBe(AUTO_END_TURN_DELAY);
    const ended = battleReducer(broke, {type: 'TICK'});
    expect(ended.battle.phase).toBe(Phase.ENEMY_ACTION);
    expect(ended.battle.discardPile.sort()).toEqual([3, 4]);
  });

  it('also ends the turn when the hand is empty', () => {
    const empty = {...initial(), battle: {...initial().battle, hand: []}};
    expect(tickDelay(empty)).toBe(AUTO_END_TURN_DELAY);
  });

  it('keeps the turn open while a potion can still be drunk, and drinks it on DRINK_POTION', () => {
    const hurt = (battle: IBattleHistory['battle']) => ({
      ...battle, characterMap: {...battle.characterMap, 1: {...battle.characterMap[1], health: 4}}, hand: [], potions: [PotionKind.HEALTH],
    });
    const waiting = {...initial(), battle: hurt(initial().battle)};
    expect(tickDelay(waiting)).toBeUndefined();
    let drunk = battleReducer(waiting, {type: 'DRINK_POTION', slot: 0});
    while (drunk.battle.activeEffect || drunk.battle.effectQueue.length) { drunk = battleReducer(drunk, {type: 'TICK'}); }
    expect(drunk.battle.characterMap[1].health).toBe(6);
    expect(drunk.battle.potions).toEqual([]);
    // with the potion gone, there's nothing left to do
    expect(tickDelay(drunk)).toBe(AUTO_END_TURN_DELAY);
  });

  it('does not end the turn while energy and a playable card remain', () => {
    const played = battleReducer(initial(), {type: 'PLAY_CARD', cardId: 3, targetId: 2});
    expect(tickDelay(battleReducer(played, {type: 'TICK'}))).toBeUndefined();
  });

  it('does not end the turn on its own while time traveling', () => {
    const broke = {...initial(), battle: {...initial().battle, mana: 0}};
    expect(tickDelay(battleReducer(broke, {type: 'TIME_TRAVEL'}))).toBeUndefined();
  });

  it('ignores a TICK when nothing is pending', () => {
    const state = initial();
    expect(battleReducer(state, {type: 'TICK'})).toBe(state);
  });

  it('waits for the player to pick a trick, then carries on with the pick in hand', () => {
    const battle = BattleBuilder.from(initial().battle).putCardInHand(bagOfTricks).build();
    let state = battleReducer({battle, history: new InitialHistory(battle)}, {type: 'PLAY_CARD', cardId: 5, targetId: -1});
    state = settle(state);
    expect(state.battle.choice).toHaveLength(3);
    expect(tickDelay(state)).toBeUndefined();
    expect(canPlayNow(state)).toBe(false);
    const picked = state.battle.choice![0];
    state = settle(battleReducer(state, {type: 'CHOOSE_CARD', index: 0}));
    expect(state.battle.choice).toBeUndefined();
    expect(state.battle.cardMap[state.battle.hand[0]].name).toBe(picked.name);
    expect(canPlayNow(state)).toBe(true);
  });

  it('puts the card back on cancel, with its energy unspent, and offers the same picks when played again', () => {
    // costs 1 here so the refund shows; a card is played first so the timeline has earlier moments
    const battle = BattleBuilder.from(initial().battle).putCardInHand({...bagOfTricks, cost: 1}).build();
    let state = settle(battleReducer({battle, history: new InitialHistory(battle)}, {type: 'PLAY_CARD', cardId: 3, targetId: 2}));
    const before = state.battle;
    state = settle(battleReducer(state, {type: 'PLAY_CARD', cardId: 5, targetId: -1}));
    const offered = state.battle.choice;
    expect(offered).toHaveLength(3);
    expect(state.battle.mana).toBe(1);

    state = battleReducer(state, {type: 'CANCEL_CHOICE'});
    expect(state.battle).toBe(before);
    expect(state.battle.hand).toContain(5);
    expect(state.battle.mana).toBe(2);
    expect(state.history.timeTraveling).toBe(false);
    expect(state.history.timeline.at(-1)).toBe(before);
    expect(canPlayNow(state)).toBe(true);
    expect(tickDelay(state)).toBeUndefined();

    state = settle(battleReducer(state, {type: 'PLAY_CARD', cardId: 5, targetId: -1}));
    expect(state.battle.choice).toEqual(offered);
  });

  it('ignores a cancel when there is no pick on offer', () => {
    const state = initial();
    expect(battleReducer(state, {type: 'CANCEL_CHOICE'})).toBe(state);
  });

  it('ignores a cancel while time traveling', () => {
    const battle = BattleBuilder.from(initial().battle).putCardInHand(bagOfTricks).build();
    const offered = settle(battleReducer({battle, history: new InitialHistory(battle)}, {type: 'PLAY_CARD', cardId: 5, targetId: -1}));
    const traveling = battleReducer(offered, {type: 'TIME_TRAVEL'});
    expect(battleReducer(traveling, {type: 'CANCEL_CHOICE'})).toBe(traveling);
  });
});
