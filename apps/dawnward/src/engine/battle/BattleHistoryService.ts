import {BattleService} from './BattleService';
import BattleTesterService from './BattleTesterService';
import HistoryService from './HistoryService';
import IBattle from './IBattle';
import IBattleHistory from './IBattleHistory';

export default class BattleHistoryService {

  public static timeTravel({battle, history}: IBattleHistory) {
    return {
      battle,
      history: HistoryService.timeTravel(history),
    };
  }

  public static goBack(battleHistory: IBattleHistory): IBattleHistory {
    const history = HistoryService.goBack(battleHistory.history);
    const battle = history.timeline[history.index];
    return {
      battle,
      history,
    };
  }

  public static goForward(battleHistory: IBattleHistory): IBattleHistory {
    const history = HistoryService.goForward(battleHistory.history);
    const battle = history.timeline[history.index];
    return {
      battle,
      history,
    };
  }

  public static resume(battleHistory: IBattleHistory): IBattleHistory {
    const history = HistoryService.resume(battleHistory.history);
    const battle = history.timeline[history.index];
    return {
      battle,
      history,
    };
  }

  public static reset(battleHistory: IBattleHistory): IBattleHistory {
    const history = HistoryService.reset(battleHistory.history);
    const battle = history.timeline[history.index];
    return {
      battle,
      history,
    };
  }

  public static run({battle, history}: IBattleHistory): IBattleHistory {
    if (BattleTesterService.shouldCompleteEffect(battle)) {
      battle = BattleService.completeActiveEffect(battle);
    }

    if (BattleTesterService.shouldActivateNextEffect(battle)) {
      battle = BattleService.activateNextEffect(battle);
    }

    history = HistoryService.push(history, battle);

    return {
      battle,
      history,
    };
  }

  public static playCard(battleHistory: IBattleHistory, cardId: number, targetId: number = -1, powered = false): IBattleHistory {
    if (!BattleTesterService.isPlayerTurn(battleHistory.battle)) {
      return battleHistory;
    }

    if (BattleTesterService.waitingForPlayerChoice(battleHistory.battle)) {
      return battleHistory;
    }

    if (battleHistory.history.timeTraveling) {
      battleHistory = BattleHistoryService.resume(battleHistory);
    }

    while (!BattleTesterService.canPlayCard(battleHistory.battle)) {
      // basically fast forwarding to let this card get played
      battleHistory = BattleHistoryService.run(battleHistory);
    }

    if (!BattleTesterService.cardWillSucceed(battleHistory.battle, cardId, targetId)) {
      return battleHistory;
    }

    const battle = BattleService.playCard(battleHistory.battle, cardId, targetId, powered);
    battleHistory = {
      battle,
      history: HistoryService.push(battleHistory.history, battle, true),
    };

    return BattleHistoryService.run(battleHistory);
  }

  /** The hero drinks the potion in a belt slot, recorded as a player action like a card, then it plays out. */
  public static drinkPotion(battleHistory: IBattleHistory, slot = 0): IBattleHistory {
    if (battleHistory.history.timeTraveling) {
      battleHistory = BattleHistoryService.resume(battleHistory);
    }
    if (!BattleTesterService.canDrinkPotion(battleHistory.battle, slot)) { return battleHistory; }
    const battle = BattleService.drinkPotion(battleHistory.battle, slot);
    const history = HistoryService.push(battleHistory.history, battle, true);
    return BattleHistoryService.run({battle, history});
  }

  /** The player picks one of the cards on offer; the battle then carries on. */
  public static chooseCard(battleHistory: IBattleHistory, index: number): IBattleHistory {
    if (!BattleTesterService.waitingForPlayerChoice(battleHistory.battle)) { return battleHistory; }
    const battle = BattleService.chooseCard(battleHistory.battle, index);
    const history = HistoryService.push(battleHistory.history, battle, true);
    return BattleHistoryService.run({battle, history});
  }

  /**
   * The player puts back the card that offered the pick: the battle goes back to the moment
   * before it was played, so its energy is unspent and it is in the hand again. That moment
   * holds the seed the offer was drawn with, so playing the card again offers the same cards.
   * The offer is dropped from the timeline, as resuming from that moment would.
   */
  public static cancelChoice(battleHistory: IBattleHistory): IBattleHistory {
    const {battle, history} = battleHistory;
    if (!BattleTesterService.waitingForPlayerChoice(battle) || history.timeTraveling) { return battleHistory; }
    // the card was played on the last settled moment of the player's turn; every step since replaced the one before
    let index = history.timeline.length - 1;
    while (index >= 0 && !BattleHistoryService.isSettledPlayerTurn(history.timeline[index])) { index--; }
    if (index < 0) { return battleHistory; }
    return BattleHistoryService.resume({battle, history: {...history, index}});
  }

  private static isSettledPlayerTurn(battle: IBattle): boolean {
    return BattleTesterService.isPlayerTurn(battle)
      && BattleTesterService.canPlayCard(battle)
      && !BattleTesterService.waitingForPlayerChoice(battle);
  }

  public static advancePhase(battleHistory: IBattleHistory): IBattleHistory {
    const battle = BattleService.advanceNonPlayerPhase(battleHistory.battle);
    const history = HistoryService.push(battleHistory.history, battle);
    battleHistory = {
      battle,
      history,
    };
    return BattleHistoryService.run(battleHistory);
  }

  public static endTurn(battleHistory: IBattleHistory): IBattleHistory {
    const battle = BattleService.endTurn(battleHistory.battle);
    const history = HistoryService.push(battleHistory.history, battle, true);
    return {
      battle,
      history,
    };
  }
}
