import {IEnemyCharacter, IEnemyIntent} from '../battle/ICharacter';
import {EffectType} from '../battle/IEffect';

/** How much tougher enemies get: their health and the damage of their attacks, as multipliers. */
export interface IDifficultyTier {
  readonly health: number;
  readonly damage: number;
}

/**
 * How much tougher enemies get for each bounty the run has cleared, so they keep up with a deck
 * that has grown. It goes by the count, not by which bounty, since the player picks the order.
 * Every fight on the map scales, the elite and the boss included, and so do the enemies they
 * summon. The main board's third bounty fights at 1.4x health and 1.3x damage. In endless mode
 * it keeps climbing by the same steps, with no cap, until the hero falls.
 */
export const DIFFICULTY_STEP: IDifficultyTier = {health: 0.2, damage: 0.15};

/** Rounded to hundredths, so a tier's numbers read as written: 1.4, not 1.4000000000000001. */
const hundredths = (value: number): number => Math.round(value * 100) / 100;

/** How tough enemies are for a run that has cleared this many bounties. */
export function difficultyTier(bountiesCleared: number): IDifficultyTier {
  const steps = Math.max(0, bountiesCleared);
  return {
    damage: hundredths(1 + DIFFICULTY_STEP.damage * steps),
    health: hundredths(1 + DIFFICULTY_STEP.health * steps),
  };
}

const scaleIntent = (intent: IEnemyIntent, tier: IDifficultyTier): IEnemyIntent => ({
  ...intent,
  effectList: intent.effectList.map((effect) => {
    switch (effect.effectType) {
      case EffectType.DAMAGE_TARGET:
        return {...effect, amount: Math.round(effect.amount * tier.damage)};
      // the health a summoner restores to its tethered enemies keeps up with their health
      case EffectType.HEAL_TARGET:
        return effect.toBound ? {...effect, amount: Math.round(effect.amount * tier.health)} : effect;
      case EffectType.SUMMON:
        return {...effect, enemy: scaleEnemy(effect.enemy, tier)};
      default:
        return effect;
    }
  }),
});

/** An enemy as it fights at a tier: more health, harder attacks, and its summons scaled the same. */
export function scaleEnemy(enemy: IEnemyCharacter, tier: IDifficultyTier): IEnemyCharacter {
  if (tier.health === 1 && tier.damage === 1) { return enemy; }
  return {
    ...enemy,
    health: Math.round(enemy.health * tier.health),
    intents: enemy.intents?.map((intent) => scaleIntent(intent, tier)),
    maxHealth: Math.round(enemy.maxHealth * tier.health),
  };
}
