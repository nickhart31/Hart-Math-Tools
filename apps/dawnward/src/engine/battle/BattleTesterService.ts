import {BattleService} from './BattleService';
import IBattle, {Phase} from './IBattle';
import {CardType, costOf} from './ICard';
import {CharacterType} from './ICharacter';
import {POTIONS} from './Potion';

export default class BattleTesterService {
  public static shouldActivateNextEffect(battle: IBattle): boolean {
    if (battle.activeEffect) {return false; }
    return !!battle.effectQueue.length;
  }

  /** An effect finishes on its own, unless it is waiting for the player to pick a card. */
  public static shouldCompleteEffect(battle: IBattle): boolean {
    return !!battle.activeEffect && !BattleTesterService.waitingForPlayerChoice(battle);
  }

  public static canPlayCard(battle: IBattle): boolean {
    if (battle.activeEffect) {return false; }
    return !battle.effectQueue.length;
  }

  public static canAfford(battle: IBattle, cardId: number): boolean {
    return battle.mana >= costOf(battle.cardMap[cardId]);
  }

  /** Whether any card in hand can still be paid for. */
  public static hasPlayableCard(battle: IBattle): boolean {
    return battle.hand.some((id) => BattleTesterService.canAfford(battle, id));
  }

  /**
   * Whether the hero can drink the potion in this belt slot now: it's their turn, nothing is resolving,
   * they have the energy for it, and, for a heal, they are hurt, so it can't be wasted at full health.
   */
  public static canDrinkPotion(battle: IBattle, slot = 0): boolean {
    const kind = battle.potions?.[slot];
    if (!kind) { return false; }
    const potion = POTIONS[kind];
    const hero = battle.characterMap[battle.hero];
    return BattleTesterService.isPlayerTurn(battle)
      && BattleTesterService.canPlayCard(battle)
      && !BattleTesterService.waitingForPlayerChoice(battle)
      && battle.mana >= potion.energy
      && !!hero && (!potion.needsHurt || hero.health < hero.maxHealth);
  }

  /** Whether any potion on the belt can be drunk now. */
  public static canDrinkAnyPotion(battle: IBattle): boolean {
    return (battle.potions ?? []).some((_, slot) => BattleTesterService.canDrinkPotion(battle, slot));
  }

  /**
   * Whether the card can be played on this target. Targeted cards need a living
   * enemy. Untargeted cards are played on the hero (or with no target at all).
   */
  public static isValidTarget(battle: IBattle, cardId: number, targetId?: number): boolean {
    const card = battle.cardMap[cardId];
    if (!card) { return false; }
    if (card.cardType === CardType.UN_TARGETED) {
      return targetId === undefined || targetId === -1 || targetId === battle.hero;
    }
    const target = targetId === undefined ? undefined : battle.characterMap[targetId];
    return !!target && target.characterType === CharacterType.ENEMY && BattleService.isAlive(target);
  }

  public static cardWillSucceed(battle: IBattle, cardId: number, targetId?: number): boolean {
    return BattleTesterService.canAfford(battle, cardId) && BattleTesterService.isValidTarget(battle, cardId, targetId);
  }

  /** Whether the battle is waiting for the player to pick one of the cards on offer (Bag of Tricks). */
  public static waitingForPlayerChoice(battle: IBattle): boolean {
    return !!battle.choice;
  }

  public static isOver(battle: IBattle): boolean {
    return !!battle.outcome;
  }

  public static isPlayerTurn(battle: IBattle): boolean {
    return battle.phase === Phase.PLAYER_ACTION && !battle.outcome;
  }
}
