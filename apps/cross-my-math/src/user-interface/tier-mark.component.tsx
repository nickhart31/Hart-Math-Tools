import {TIERS} from '../engine/tuning';
import './tier-mark.component.css';
import {tip} from './tooltip';

/** Which tier is being played, short enough to fit beside the clock on a phone. */
export default function TierMark({tier}: {tier: number}) {
  const {max, powers, name} = TIERS[tier];
  return (
    <div className='tier-mark' role='img' aria-label={name} {...tip(name)}>
      Numbers to {max}{powers && <span>x² √</span>}
    </div>
  );
}
