import {PotionKind, POTIONS} from '../engine/battle/Potion';
import './potion.component.css';
import {POTION_ART, potionHelp} from './potionArt';
import {tip} from './tooltip';

/** A potion's picture. Where it sits sets its height. */
export function PotionImage({kind}: {kind: PotionKind}) {
  return <img className='potion-art' src={POTION_ART[kind]} alt='' draggable={false}/>;
}

/** The potions on the hero's belt, for the status bar, each with what it does in its tooltip. */
export function PotionBelt({potions}: {potions: readonly PotionKind[]}) {
  return (
    <span className='potion-belt'>
      {potions.map((kind, i) => (
        <span key={i} className='potion-belt-slot' {...tip(potionHelp(kind), POTIONS[kind].name)} aria-label={POTIONS[kind].name}>
          <PotionImage kind={kind}/>
        </span>
      ))}
    </span>
  );
}
