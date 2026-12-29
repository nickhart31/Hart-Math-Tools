import {useEffect, useRef} from 'react';
import IBattle, {BattleOutcome} from '../engine/battle/IBattle';
import {EffectType, IEffect} from '../engine/battle/IEffect';
import {blockSound, defeatSound, drawSound, healSound, hitSound, poisonSound, victorySound} from './sound';

export type EffectSound = 'hit' | 'block' | 'draw' | 'poison' | 'heal';

/**
 * The sound for an effect as it plays: a hit for damage that got through, a
 * clank for damage block soaked up or for gaining block, a sizzle for a
 * poison tick, and a shimmer for health gained. Statuses, a heal at full
 * health and other effects stay quiet.
 */
export function effectSound(effect?: IEffect): EffectSound | undefined {
  if (!effect) { return undefined; }
  // each card drawn is its own short step, so draws come out staggered
  if (effect.effectType === EffectType.DRAW_EFFECT) { return 'draw'; }
  if (effect.effectType === EffectType.BLOCK_TARGET) { return 'block'; }
  if (effect.effectType === EffectType.HEAL_TARGET) { return (effect.dealt ?? 0) > 0 ? 'heal' : undefined; }
  if (effect.effectType !== EffectType.DAMAGE_TARGET) { return undefined; }
  // poison ignores block; so does a sacrifice, which lands like a hit
  if (effect.ignoresBlock && !effect.self) { return 'poison'; }
  if ((effect.dealt ?? 0) > 0) { return 'hit'; }
  if ((effect.blocked ?? 0) > 0) { return 'block'; }
  return undefined;
}

/**
 * Plays the battle's sounds as effects resolve and when it ends. Nothing plays
 * while time traveling, so stepping through history stays quiet.
 */
export function useBattleSounds(battle: IBattle, showOutcome: boolean, timeTraveling: boolean): void {
  const {activeEffect} = battle;
  const stepCount = battle.effectLog.length;
  useEffect(() => {
    if (timeTraveling) { return; }
    const sound = effectSound(activeEffect);
    // damage lands as the attacker's lunge reaches its target
    if (sound === 'hit') { hitSound(0.12); }
    if (sound === 'draw') { drawSound(); }
    // poison has no lunge, so it sizzles straight away, with the portrait's green pulse
    if (sound === 'poison') { poisonSound(); }
    // a heal has no lunge either: it shimmers as the green number rises
    if (sound === 'heal') { healSound(); }
    if (sound === 'block') { blockSound(activeEffect?.effectType === EffectType.DAMAGE_TARGET ? 0.12 : 0); }
  // the step count matters too: the five opening draws share one effect object
  }, [activeEffect, stepCount, timeTraveling]);

  // once per showing of the outcome screen: rewinding hides it, so a replayed
  // ending (perhaps a different one) gets its own fanfare
  const played = useRef(false);
  useEffect(() => {
    if (!showOutcome) { played.current = false; return; }
    if (played.current) { return; }
    played.current = true;
    if (battle.outcome === BattleOutcome.WON) { victorySound(); } else { defeatSound(); }
  }, [showOutcome, battle.outcome]);
}
