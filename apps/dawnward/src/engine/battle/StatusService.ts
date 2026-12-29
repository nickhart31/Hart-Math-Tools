import IBattle from './IBattle';
import {CharacterType, ICharacter, IdentifiedCharacter} from './ICharacter';
import {EffectType, ITargetedAmountEffect} from './IEffect';
import {shuffled} from './Random';
import {IStatusMap, StatusType} from './IStatus';

export const VULNERABLE_MULTIPLIER = 1.5;
export const WEAK_MULTIPLIER = 0.75;

/** Health a regenerating character must lose in one round to stop its heal: this many times its Regenerate. */
export const REGENERATE_BREAK = 2;

/**
 * Statuses that only do anything to one side. Chill chills the hero's hand, and Delayed Blast is
 * only ever checked on enemies. Any other status works on everyone.
 */
const ONLY_AFFECTS: {readonly [status in StatusType]?: CharacterType} = {
  [StatusType.CHILL]: CharacterType.HERO,
  [StatusType.BLAST]: CharacterType.ENEMY,
};

export default class StatusService {
  /**
   * Whether a status does anything to this character. One that doesn't, such as Chill on an
   * enemy (a confused Ice Wraith can aim its move at itself), is immune to it and it never lands.
   */
  public static affects(character: ICharacter, status: StatusType): boolean {
    const only = ONLY_AFFECTS[status];
    return only === undefined || only === character.characterType;
  }

  public static amount(character: ICharacter | undefined, status: StatusType): number {
    return (character && character.statuses && character.statuses[status]) || 0;
  }

  /** Extra damage on each of an attacker's hits, from their Sharpen and Drunk. */
  public static perHitBonus(statuses: IStatusMap = {}): number {
    return (statuses[StatusType.SHARPEN] ?? 0) + (statuses[StatusType.DRUNK] ?? 0);
  }

  /** Attack damage after the attacker's Sharpen, Drunk and Weak and the defender's Vulnerable. */
  public static attackDamage(base: number, attacker?: ICharacter, defender?: ICharacter): number {
    let damage = base + StatusService.perHitBonus(attacker?.statuses);
    if (StatusService.amount(attacker, StatusType.WEAK) > 0) {
      damage = Math.floor(damage * WEAK_MULTIPLIER);
    }
    if (StatusService.amount(defender, StatusType.VULNERABLE) > 0) {
      damage = Math.floor(damage * VULNERABLE_MULTIPLIER);
    }
    return damage;
  }

  public static add<T extends ICharacter>(character: T, status: StatusType, amount: number): T {
    const total = StatusService.amount(character, status) + amount;
    return {...character, statuses: {...character.statuses, [status]: Math.max(0, total)}};
  }

  /** Takes a status off these characters entirely. */
  public static clear(battle: IBattle, ids: number[], status: StatusType): IBattle {
    const characterMap = {...battle.characterMap};
    ids.forEach((id) => {
      const character = characterMap[id];
      const amount = StatusService.amount(character, status);
      if (amount > 0) { characterMap[id] = StatusService.add(character, status, -amount); }
    });
    return {...battle, characterMap};
  }

  /** Counts Weak, Vulnerable, Confuse and Drunk down by one for these characters, at the end of their turn. Sharpen wears off. */
  public static tickDurations(battle: IBattle, ids: number[]): IBattle {
    const characterMap = {...battle.characterMap};
    ids.forEach((id) => {
      let character = characterMap[id];
      if (!character) { return; }
      [StatusType.WEAK, StatusType.VULNERABLE, StatusType.CONFUSE, StatusType.DRUNK].forEach((status) => {
        if (StatusService.amount(character, status) > 0) {
          character = StatusService.add(character, status, -1);
        }
      });
      const sharpen = StatusService.amount(character, StatusType.SHARPEN);
      if (sharpen > 0) { character = StatusService.add(character, StatusType.SHARPEN, -sharpen); }
      characterMap[id] = character;
    });
    return {...battle, characterMap};
  }

  /**
   * At the start of their turn, poisoned characters queue the poison damage
   * (shown like any other hit) and their poison goes down by one.
   */
  public static tickPoison(battle: IBattle, ids: number[]): IBattle {
    const characterMap = {...battle.characterMap};
    const poisonEffects: ITargetedAmountEffect[] = [];
    ids.forEach((id) => {
      const character: IdentifiedCharacter = characterMap[id];
      const poison = StatusService.amount(character, StatusType.POISON);
      if (!character || character.health <= 0 || poison <= 0) { return; }
      poisonEffects.push({amount: poison, effectType: EffectType.DAMAGE_TARGET, ignoresBlock: true, targetId: id});
      characterMap[id] = StatusService.add(character, StatusType.POISON, -1);
    });
    return {...battle, characterMap, effectQueue: [...battle.effectQueue, ...poisonEffects]};
  }

  /**
   * At the start of the hero's turn, each Delayed Blast on these characters lands:
   * an attack for its amount (block and Vulnerable count, as for any hit), and
   * the Blast is used up.
   */
  public static detonateBlasts(battle: IBattle, ids: number[]): IBattle {
    const characterMap = {...battle.characterMap};
    const blasts: ITargetedAmountEffect[] = [];
    ids.forEach((id) => {
      const character: IdentifiedCharacter = characterMap[id];
      const blast = StatusService.amount(character, StatusType.BLAST);
      if (!character || character.health <= 0 || blast <= 0) { return; }
      blasts.push({amount: blast, effectType: EffectType.DAMAGE_TARGET, targetId: id});
      characterMap[id] = StatusService.add(character, StatusType.BLAST, -blast);
    });
    return {...battle, characterMap, effectQueue: [...battle.effectQueue, ...blasts]};
  }

  /**
   * At the start of their turn, regenerating characters (enemies such as the Mire Troll, or the hero
   * after a Regeneration potion) queue a heal of their Regenerate, unless
   * they lost at least REGENERATE_BREAK times that much health since their last turn. Either way
   * the count of health lost starts again.
   */
  public static regenerate(battle: IBattle, ids: number[]): IBattle {
    const characterMap = {...battle.characterMap};
    const heals: ITargetedAmountEffect[] = [];
    ids.forEach((id) => {
      const character = characterMap[id];
      if (!character || character.health <= 0) { return; }
      const regenerate = StatusService.amount(character, StatusType.REGENERATE);
      const lost = character.healthLostSinceTurn ?? 0;
      if (regenerate > 0 && character.health < character.maxHealth && lost < regenerate * REGENERATE_BREAK) {
        heals.push({amount: regenerate, effectType: EffectType.HEAL_TARGET, sourceId: id, targetId: id});
      }
      if (lost) { characterMap[id] = {...character, healthLostSinceTurn: 0}; }
    });
    return {...battle, characterMap, effectQueue: [...battle.effectQueue, ...heals]};
  }

  /**
   * As the hero's turn starts, with the hand drawn, their Chill chills that many cards in it,
   * picked at random with the battle's seed so history replays the same way. The Chill is used up.
   */
  public static chillHand(battle: IBattle): IBattle {
    const hero = battle.characterMap[battle.hero];
    const chill = StatusService.amount(hero, StatusType.CHILL);
    if (chill <= 0) { return battle; }
    const [order, seed] = shuffled(battle.hand.filter((id) => !battle.cardMap[id].chilled), battle.seed);
    const cardMap = {...battle.cardMap};
    order.slice(0, chill).forEach((id) => { cardMap[id] = {...cardMap[id], chilled: true}; });
    const characterMap = {...battle.characterMap, [battle.hero]: StatusService.add(hero, StatusType.CHILL, -chill)};
    return {...battle, cardMap, characterMap, seed};
  }
}
