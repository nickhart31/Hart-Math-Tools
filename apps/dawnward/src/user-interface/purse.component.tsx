import {COIN_ART, PURSE_ART} from './goldArt';
import {IGoldTally} from './goldTally';
import './purse.component.css';

/**
 * The gold the hero carries, for the status bar. Given a `tally` (from `useGoldTally`), the
 * count runs to new gold, and shines as the purse gives a little hop when gold comes in.
 * Screen readers get the hero's gold straight away. `unit` spells out "gold" after the count.
 */
export default function Purse({gold, tally, unit = false}: {gold: number; tally?: IGoldTally; unit?: boolean}) {
  const shown = tally?.shown ?? gold;
  const gains = tally?.gains ?? 0;
  return (
    <span key={gains} className={gains ? 'purse purse-gained' : 'purse'} aria-label={`${gold} gold`}>
      <img src={PURSE_ART} alt='' draggable={false}/>
      {/* a bare count keeps room for every digit the purse can hold, so the bar doesn't shift as it counts */}
      <span aria-hidden='true' className={unit ? undefined : 'purse-count'}>{unit ? `${shown} gold` : shown}</span>
    </span>
  );
}

/** An amount of gold paid or on offer, such as "+15" beside a coin. */
export function GoldAmount({amount, sign = false}: {amount: number; sign?: boolean}) {
  return (
    <span className='gold-amount' aria-label={`${amount} gold`}>
      <img src={COIN_ART} alt='' draggable={false}/>
      <span aria-hidden='true'>{sign ? `+${amount}` : amount}</span>
    </span>
  );
}
