import BattleHistoryService from '../engine/battle/BattleHistoryService';
import BattleTesterService from '../engine/battle/BattleTesterService';
import IBattleHistory from '../engine/battle/IBattleHistory';
import {EffectType} from '../engine/battle/IEffect';

export type BattleAction =
  | {readonly type: 'PLAY_CARD', readonly cardId: number, readonly targetId: number, readonly powered?: boolean}
  | {readonly type: 'DRINK_POTION', readonly slot: number}
  | {readonly type: 'CHOOSE_CARD', readonly index: number}
  | {readonly type: 'CANCEL_CHOICE'}
  | {readonly type: 'END_TURN'}
  | {readonly type: 'TIME_TRAVEL'}
  | {readonly type: 'GO_BACK'}
  | {readonly type: 'GO_FORWARD'}
  | {readonly type: 'RESUME'}
  | {readonly type: 'TICK'};

/** How long each automatic step is shown before the battle moves on, in milliseconds. */
export const DRAW_DELAY = 200;
export const EFFECT_DELAY = 750;
export const PHASE_DELAY = 350;
/** Pause before ending a turn on its own, so the last card can be seen landing. */
export const AUTO_END_TURN_DELAY = 600;

/**
 * How long to wait before the battle should advance on its own, or undefined when
 * it is waiting for the player (or the player is looking back through history).
 */
export function tickDelay({battle, history}: IBattleHistory): number | undefined {
  if (history.timeTraveling) { return undefined; }
  if (BattleTesterService.waitingForPlayerChoice(battle)) { return undefined; }
  if (BattleTesterService.isOver(battle) && !battle.activeEffect) { return undefined; }
  if (battle.activeEffect) {
    return battle.activeEffect.effectType === EffectType.DRAW_EFFECT ? DRAW_DELAY : EFFECT_DELAY;
  }
  if (battle.effectQueue.length) { return DRAW_DELAY; }
  if (!BattleTesterService.isPlayerTurn(battle)) { return PHASE_DELAY; }
  // with nothing left to pay for, the turn ends on its own, unless a potion can still be drunk
  if (!BattleTesterService.hasPlayableCard(battle) && !BattleTesterService.canDrinkAnyPotion(battle)) { return AUTO_END_TURN_DELAY; }
  return undefined;
}

/**
 * Whether a card may be picked up and played right now: it is the player's turn and
 * the last card (and every effect it queued) has finished resolving. Blocking here,
 * instead of queueing, means a card is only ever played against a settled battle, so
 * its cost and target are checked against the energy and enemies that are really left.
 * While time traveling the player may play from the moment they are looking at,
 * which resumes the battle first.
 */
export function canPlayNow({battle, history}: IBattleHistory): boolean {
  if (!BattleTesterService.isPlayerTurn(battle)) { return false; }
  return history.timeTraveling || BattleTesterService.canPlayCard(battle);
}

function tick(state: IBattleHistory): IBattleHistory {
  if (tickDelay(state) === undefined) { return state; }
  const {battle} = state;
  if (battle.activeEffect || battle.effectQueue.length) {
    return BattleHistoryService.run(state);
  }
  if (BattleTesterService.isPlayerTurn(battle)) {
    // nothing left the player can pay for: end the turn for them
    return BattleHistoryService.endTurn(state);
  }
  return BattleHistoryService.advancePhase(state);
}

function resumeIfTimeTraveling(state: IBattleHistory): IBattleHistory {
  return state.history.timeTraveling ? BattleHistoryService.resume(state) : state;
}

/**
 * Every change to the battle goes through this reducer. React applies dispatched
 * actions one at a time against the latest state, so a click, a drop and an
 * automatic tick can never act on a stale copy of the battle.
 */
export function battleReducer(state: IBattleHistory, action: BattleAction): IBattleHistory {
  switch (action.type) {
    case 'PLAY_CARD':
      // a card dropped while the previous one is still resolving is ignored
      if (!canPlayNow(state)) { return state; }
      return BattleHistoryService.playCard(state, action.cardId, action.targetId, action.powered);
    case 'DRINK_POTION':
      return BattleHistoryService.drinkPotion(state, action.slot);
    case 'CHOOSE_CARD':
      return BattleHistoryService.chooseCard(state, action.index);
    case 'CANCEL_CHOICE':
      return BattleHistoryService.cancelChoice(state);
    case 'END_TURN':
      return BattleHistoryService.endTurn(resumeIfTimeTraveling(state));
    case 'TIME_TRAVEL':
      return BattleHistoryService.timeTravel(state);
    case 'GO_BACK':
      return BattleHistoryService.goBack(state);
    case 'GO_FORWARD':
      return BattleHistoryService.goForward(state);
    case 'RESUME':
      return BattleHistoryService.resume(state);
    case 'TICK':
      return tick(state);
    default:
      return state;
  }
}
