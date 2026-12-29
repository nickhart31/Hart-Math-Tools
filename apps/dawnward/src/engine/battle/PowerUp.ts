import {ICard} from './ICard';
import {EffectType, ICardEffect} from './IEffect';
import {StatusType} from './IStatus';

/** How much stronger a powered-up card is: half again, rounded up. */
const POWER = 1.5;
const raise = (amount: number) => Math.ceil(amount * POWER);

/** Statuses that do the same whatever their amount, so raising them would do nothing. */
const FIXED_STATUSES: readonly StatusType[] = [StatusType.VANISH];

function powerUpEffect(effect: ICardEffect): ICardEffect {
  switch (effect.effectType) {
    case EffectType.DAMAGE_TARGET:
      // health the hero gives up stays as printed
      if (effect.self) { return effect; }
      return {
        ...effect,
        amount: raise(effect.amount),
        ...(effect.maxAmount === undefined ? {} : {maxAmount: raise(effect.maxAmount)}),
      };
    case EffectType.BLOCK_TARGET:
    case EffectType.HEAL_TARGET:
      return {...effect, amount: raise(effect.amount)};
    case EffectType.APPLY_STATUS:
      return FIXED_STATUSES.includes(effect.status) ? effect : {...effect, amount: raise(effect.amount)};
    default:
      return effect;
  }
}

/** One side's effects, powered up. A side with nothing to raise, such as Foresight, draws a card more instead. */
function powerUpEffects(effectList: ICardEffect[]): ICardEffect[] {
  const raised = effectList.map(powerUpEffect);
  const changed = raised.some((effect, i) => effect !== effectList[i]);
  return changed ? raised : [...effectList, {effectType: EffectType.DRAW_EFFECT}];
}

/** Whether powering up does anything: a curse has no effects to raise. */
export const canPowerUp = (card: ICard): boolean => card.effectList.length > 0;

/**
 * The card as it plays once it is powered up, such as by a right answer: its damage, block, healing
 * and statuses are half again as big, on both sides of a flip card. Its cost and its hits stay the same.
 */
export function powerUp<T extends ICard>(card: T): T {
  if (!canPowerUp(card)) { return card; }
  return {
    ...card,
    effectList: powerUpEffects(card.effectList),
    ...(card.flip ? {flip: {...card.flip, effectList: powerUpEffects(card.flip.effectList)}} : {}),
  };
}
