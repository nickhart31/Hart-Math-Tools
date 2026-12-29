import {BattleService, MAX_ENEMIES} from './BattleService';
import IBattle from './IBattle';
import {IdentifiedCharacter, IdentifiedEnemy} from './ICharacter';
import {EffectType, IAddToDrawPileEffect, IStatusEffect, ISummonEffect, ITargetedAmountEffect} from './IEffect';
import {StatusType} from './IStatus';
import {nextInt, shuffled} from './Random';
import StatusService from './StatusService';

export default class EffectService {

  // this is effectively a "factory" that executes a function based on the effect's effectType enum
  public static activate(battle: IBattle): IBattle {
    if (!battle.activeEffect) { return battle; }
    switch (battle.activeEffect.effectType) {

      case EffectType.DAMAGE_TARGET: {
        const rolled = EffectService.rollDamage(battle, battle.activeEffect);
        const aimed = EffectService.pickRandomTarget(rolled, rolled.activeEffect as ITargetedAmountEffect);
        return EffectService.damage(aimed, aimed.activeEffect as ITargetedAmountEffect);
      }

      case EffectType.HEAL_TARGET:
        return EffectService.heal(battle, battle.activeEffect);

      case EffectType.BLOCK_TARGET:
        return EffectService.block(battle, battle.activeEffect);

      case EffectType.APPLY_STATUS:
        return EffectService.applyStatus(battle, battle.activeEffect);

      case EffectType.DRAW_EFFECT:
        return BattleService.draw(battle);

      case EffectType.FORESIGHT:
        return {...battle, foresight: true};

      case EffectType.SUMMON:
        return EffectService.summon(battle, battle.activeEffect);

      case EffectType.ADD_TO_DRAW_PILE:
        return EffectService.addToDrawPile(battle, battle.activeEffect);

      case EffectType.SWAP_LEAD:
        return BattleService.swapLead(battle);

      case EffectType.GAIN_ENERGY:
        return {...battle, mana: battle.mana + battle.activeEffect.amount};

      case EffectType.CHOOSE_CARD: {
        const [cards, seed] = shuffled(battle.activeEffect.from, battle.seed);
        return {...battle, choice: cards.slice(0, battle.activeEffect.choices), seed};
      }

      // these are dummy testing effects that do nothing
      case EffectType.UN_TARGETED:
      case EffectType.TARGETED:
      default:
        return battle;
    }
  }

  /**
   * A hit with a damage range (Brawl's 2 to 5) rolls its damage now, as it lands, using the
   * battle's seed so history replays the same way. The rolled amount replaces the range.
   */
  private static rollDamage(battle: IBattle, effect: ITargetedAmountEffect): IBattle {
    if (effect.maxAmount === undefined) { return battle; }
    const [roll, seed] = nextInt(battle.seed, effect.maxAmount - effect.amount + 1);
    return {...battle, activeEffect: {...effect, amount: effect.amount + roll, maxAmount: undefined}, seed};
  }

  /**
   * A hit marked for a random enemy picks one of the living enemies now, as it
   * lands, using the battle's seed so history replays the same way. The same
   * enemy can be picked by several hits.
   */
  private static pickRandomTarget(battle: IBattle, effect: ITargetedAmountEffect): IBattle {
    if (!effect.randomTarget || effect.targetId !== undefined) { return battle; }
    const enemies = BattleService.livingEnemies(battle);
    if (!enemies.length) { return battle; }
    const [index, seed] = nextInt(battle.seed, enemies.length);
    return {...battle, activeEffect: {...effect, targetId: enemies[index].id}, seed};
  }

  /**
   * Attacks are changed by the attacker's Weak and the target's Vulnerable, then
   * block soaks up damage first; whatever is left comes off health. Damage that
   * ignores block (poison) skips all of that. A vanished character takes none at all.
   */
  private static damage(
    battle: IBattle,
    effect: ITargetedAmountEffect,
  ): IBattle {
    if (!effect.targetId) { return battle; }
    if (effect.amount <= 0) { return battle; }

    const target = battle.characterMap[effect.targetId];
    if (!BattleService.isAlive(target)) { return battle; }
    const source = effect.sourceId === undefined ? undefined : battle.characterMap[effect.sourceId];
    if (effect.sourceId !== undefined && !BattleService.isAlive(source)) {
      return battle;
    }

    const vanished = EffectService.isVanished(target);
    const hit = effect.ignoresBlock ? effect.amount : StatusService.attackDamage(effect.amount, source, target);
    const amount = vanished ? 0 : hit;
    const currentBlock = target.block || 0;
    const blocked = effect.ignoresBlock ? 0 : Math.min(currentBlock, amount);
    const damage = Math.min(amount - blocked, target.health);
    const newCharacter = EffectService.countLossForRegenerate({
      ...target,
      block: currentBlock - blocked,
      health: target.health - damage,
    }, damage);

    // a status the hit carries, such as an arrow's poison, lands with it, unless the target vanished or is immune
    const hitCharacter = effect.onHit && newCharacter.health > 0 && !vanished
      && StatusService.affects(newCharacter, effect.onHit.status)
      ? StatusService.add(newCharacter, effect.onHit.status, effect.onHit.amount)
      : newCharacter;
    const resolved = {...this.updateCharacter(battle, hitCharacter), activeEffect: {...effect, blocked, dealt: damage}};
    return BattleService.checkOutcome(resolved);
  }

  private static heal(battle: IBattle, effect: ITargetedAmountEffect): IBattle {
    if (!effect.targetId) { return battle; }
    if (effect.amount <= 0) { return battle; }

    const target = battle.characterMap[effect.targetId];
    if (effect.toBound && BattleService.isDowned(battle, target)) {
      return EffectService.raise(battle, target, effect);
    }
    if (!BattleService.isAlive(target)) { return battle; }

    const totalHealed = target.health + effect.amount;
    const health =  totalHealed < target.maxHealth ? totalHealed : target.maxHealth;
    const newCharacter = {
      ...target,
      health,
    };

    return {...this.updateCharacter(battle, newCharacter), activeEffect: {...effect, dealt: health - target.health}};
  }

  /**
   * A fallen enemy rises with the heal's amount of health, its block and statuses gone. It has no
   * plan until the enemies next pick their moves, so it acts from the next turn.
   */
  private static raise(battle: IBattle, target: IdentifiedEnemy, effect: ITargetedAmountEffect): IBattle {
    const health = Math.min(effect.amount, target.maxHealth);
    const raised = {...target, block: 0, health, healthLostSinceTurn: undefined, intent: undefined, statuses: undefined};
    return {...this.updateCharacter(battle, raised), activeEffect: {...effect, dealt: health, raised: true}};
  }

  private static block(battle: IBattle, effect: ITargetedAmountEffect): IBattle {
    if (!effect.targetId) { return battle; }
    if (effect.amount <= 0) { return battle; }

    const target = battle.characterMap[effect.targetId];
    if (!BattleService.isAlive(target)) { return battle; }

    return this.updateCharacter(battle, {
      ...target,
      block: (target.block || 0) + effect.amount,
    });
  }

  private static applyStatus(battle: IBattle, effect: IStatusEffect): IBattle {
    if (!effect.targetId) { return battle; }
    if (effect.amount <= 0) { return battle; }

    const target = battle.characterMap[effect.targetId];
    if (!BattleService.isAlive(target)) { return battle; }
    if (effect.sourceId !== undefined && !BattleService.isAlive(battle.characterMap[effect.sourceId])) {
      return battle;
    }
    // a vanished character can't be touched: statuses from anyone else don't land, though their own still do
    if (EffectService.isVanished(target) && effect.sourceId !== target.id) {
      return {...battle, activeEffect: {...effect, resisted: true}};
    }
    if (!StatusService.affects(target, effect.status)) {
      return {...battle, activeEffect: {...effect, immune: true}};
    }

    return this.updateCharacter(battle, StatusService.add(target, effect.status, effect.amount));
  }

  /** A regenerating character keeps count of the health it loses, as a big enough loss stops its next heal. */
  private static countLossForRegenerate(character: IdentifiedCharacter, lost: number): IdentifiedCharacter {
    if (lost <= 0 || StatusService.amount(character, StatusType.REGENERATE) <= 0) {
      return character;
    }
    return {...character, healthLostSinceTurn: (character.healthLostSinceTurn ?? 0) + lost};
  }

  /** Vanished: takes no damage and no statuses from others until the hero's next turn. */
  private static isVanished(character: IdentifiedCharacter): boolean {
    return StatusService.amount(character, StatusType.VANISH) > 0;
  }

  /**
   * Calls in as many of the summoned enemy as there is room for, at the end of
   * the row. They act from the next turn. A group, or a newcomer joining others
   * of its kind, is numbered after every one of that kind already in the fight
   * (Cogwisp 3 after Cogwisps 1 and 2), so names never repeat.
   */
  private static summon(battle: IBattle, effect: ISummonEffect): IBattle {
    const room = MAX_ENEMIES - BattleService.livingEnemies(battle).length;
    const count = Math.min(effect.amount, room);
    if (count <= 0) { return battle; }
    const kind = effect.enemy.name;
    const sameKind = new RegExp(`^${kind}( \\d+)?$`);
    const already = battle.enemyList.filter((id) => sameKind.test(battle.characterMap[id].name)).length;
    const numbered = already + count > 1;
    const characterMap = {...battle.characterMap};
    const enemyList = [...battle.enemyList];
    let nextId = battle.nextId;
    for (let i = 0; i < count; i++) {
      const enemy: IdentifiedEnemy = {
        ...effect.enemy,
        arrivedOnTurn: battle.turn + 1,
        boundTo: effect.boundToSummoner ? effect.sourceId : undefined,
        id: nextId,
        name: numbered ? `${kind} ${already + i + 1}` : kind,
      };
      characterMap[enemy.id] = enemy;
      enemyList.push(enemy.id);
      nextId++;
    }
    return {...battle, characterMap, enemyList, nextId};
  }

  /**
   * Shuffles new copies of a card into the hero's draw pile, using the battle's seed so
   * history replays the same way. They are cards of this fight only.
   */
  private static addToDrawPile(battle: IBattle, effect: IAddToDrawPileEffect): IBattle {
    if (effect.amount <= 0) { return battle; }
    const ids = Array.from({length: effect.amount}, (_, i) => battle.nextId + i);
    const cardMap = {...battle.cardMap};
    ids.forEach((id) => { cardMap[id] = {...effect.card, id}; });
    const [deck, seed] = shuffled([...battle.deck, ...ids], battle.seed);
    return {...battle, cardMap, deck, nextId: battle.nextId + ids.length, seed};
  }

  private static updateCharacter(battle: IBattle, character: IdentifiedCharacter): IBattle {
    const characterMap = {
      ...battle.characterMap,
      [character.id]: character,
    };

    return {
      ...battle,
      characterMap,
    };
  }
}
