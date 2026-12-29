import {EffectType, IStatusEffect, ITargetedAmountEffect} from '../engine/battle/IEffect';
import './character-effect.component.css';
import Icon from './icon.component';
import {IconName} from './icons';
import {STATUS_ICON} from './statusLabels';

interface IProps {
  effect: ITargetedAmountEffect | IStatusEffect;
}

interface IPopUp {
  className: string;
  icon: IconName;
  amount: number;
  /** A smaller second line: how much block soaked up. */
  blocked?: number;
}

/** What to float over a character when an effect lands on them. */
function popUpFor(effect: ITargetedAmountEffect | IStatusEffect): IPopUp {
  switch (effect.effectType) {
    case EffectType.DAMAGE_TARGET: {
      const amount = effect.dealt ?? effect.amount;
      const blocked = effect.blocked || undefined;
      // a sacrifice is health given up: a cracked heart, in the color of a hit
      if (effect.self) { return {amount, className: 'damage', icon: 'sacrifice'}; }
      return effect.ignoresBlock
        ? {amount, className: 'poison', icon: STATUS_ICON.POISON}
        : {amount, blocked, className: 'damage', icon: 'attack'};
    }
    case EffectType.HEAL_TARGET:
      return {amount: effect.dealt ?? effect.amount, className: 'heal', icon: 'heal'};
    case EffectType.BLOCK_TARGET:
      return {amount: effect.amount, className: 'block-gain', icon: 'block'};
    case EffectType.APPLY_STATUS:
      // a vanished hero shrugs it off: nothing lands
      if (effect.resisted) { return {amount: 0, className: 'status', icon: STATUS_ICON.VANISH}; }
      // a status that does nothing to the target, such as Chill on an enemy, doesn't land either
      if (effect.immune) { return {amount: 0, className: 'status', icon: STATUS_ICON[effect.status]}; }
      return {amount: effect.amount, className: 'status', icon: STATUS_ICON[effect.status]};
  }
}

export default function CharacterEffectComponent({effect}: IProps) {
  const popUp = popUpFor(effect);
  return (
    <div className='effect-container'>
      <div className={`effect-amount ${popUp.className}`}>
        <span className='effect-icon'><Icon name={popUp.icon}/></span>{popUp.amount}
        {popUp.blocked && <div className='effect-note'><Icon name='block'/> {popUp.blocked} blocked</div>}
      </div>
    </div>
  );
}
