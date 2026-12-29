import {CharacterType, IdentifiedCharacter} from '../engine/battle/ICharacter';
import {EffectType, IEffect} from '../engine/battle/IEffect';

/** How a character's portrait moves while an effect plays. */
export type CharacterMotion =
  | 'lunge-right' // the hero attacking: a quick step toward the enemies and back
  | 'lunge-left' // an enemy attacking the hero
  | 'hit' // took direct damage: a shake
  | 'blocked' // a hit that block fully absorbed: a shield flash, no shake
  | 'poison' // damage over time: a tint pulse, no shake
  | 'sacrifice' // health a hero gives up to play a card: a crimson pulse and a small bow, no shake
  | 'rise'; // a fallen enemy raised by its summoner, such as the Siren's sailor: it gets back up

/**
 * The motion for this character during the active effect, if any. Acting on
 * another character (damage or a status) is a lunge; effects on yourself, such
 * as block, stay put.
 */
export function characterMotion(
  character: IdentifiedCharacter, effect?: IEffect, alreadyLunged = false,
): CharacterMotion | undefined {
  if (!effect || !('targetId' in effect) || effect.targetId === undefined) { return undefined; }
  if (isLunge(effect) && 'sourceId' in effect && effect.sourceId === character.id) {
    // one lunge per strike: a card's status after its hit (Venom Strike) rides the same lunge
    if (alreadyLunged) { return undefined; }
    return character.characterType === CharacterType.ENEMY ? 'lunge-left' : 'lunge-right';
  }
  if (effect.targetId !== character.id) { return undefined; }
  if (effect.effectType === EffectType.HEAL_TARGET && effect.raised) { return 'rise'; }
  if (effect.effectType !== EffectType.DAMAGE_TARGET) { return undefined; }
  if (effect.self) { return 'sacrifice'; }
  if (effect.ignoresBlock) { return 'poison'; }
  if ((effect.dealt ?? 0) > 0) { return 'hit'; }
  if ((effect.blocked ?? 0) > 0) { return 'blocked'; }
  return undefined;
}

/** Damage or a status aimed at someone other than its source. */
function isLunge(effect: IEffect): boolean {
  const actsOnOther = effect.effectType === EffectType.DAMAGE_TARGET || effect.effectType === EffectType.APPLY_STATUS;
  return actsOnOther && 'sourceId' in effect && effect.sourceId !== undefined && effect.targetId !== effect.sourceId;
}

/**
 * True when an earlier effect of the same strike already lunged. A new strike
 * (each hit of Juggling Knives) lunges again; otherwise walks back through the
 * resolved effects to where the action started.
 */
export function strikeAlreadyLunged(effectLog: readonly IEffect[], active?: IEffect): boolean {
  if (!active || active.startsAction || active.startsStrike) { return false; }
  for (let i = effectLog.length - 1; i >= 0; i--) {
    const effect = effectLog[i];
    if (isLunge(effect)) { return true; }
    if (effect.startsAction) { return false; }
  }
  return false;
}
