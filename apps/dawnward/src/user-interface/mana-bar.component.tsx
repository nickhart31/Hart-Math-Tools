import {useState} from 'react';
import './mana-bar.component.css';
import {manaDelay} from './manaStagger';

interface IProps {
  mana: number;
  maxMana: number;
}

/**
 * Energy as a row of segments: bright filled pills for energy left, dark
 * outlined pills for energy spent, plus the count as a number.
 */
export default function ManaBarComponent({mana, maxMana}: IProps) {
  const segments = Math.max(mana, maxMana);
  // remember where the last change started, so pills can fill or drain one after another
  const [current, setCurrent] = useState(mana);
  const [from, setFrom] = useState(mana);
  if (mana !== current) {
    setFrom(current);
    setCurrent(mana);
  }
  return (
    <div
      className='mana-bar'
      role='meter'
      aria-label='Energy'
      aria-valuemin={0}
      aria-valuemax={segments}
      aria-valuenow={mana}
    >
      <div className='mana-header'>
        <span className='mana-title'>Energy</span>
        <span className='mana-count'>{mana}<span className='mana-max'> / {maxMana}</span></span>
      </div>
      <div
        className='mana-segments'
        // tighter gaps once there are many pills, so each stays wide enough to read
        style={{'--mana-gap': segments > 5 ? '4px' : '8px'} as React.CSSProperties}
      >
        {Array.from({length: segments}, (_, i) => (
          <div
            key={i}
            className={i < mana ? 'mana-segment full' : 'mana-segment empty'}
            style={{'--mana-delay': `${manaDelay(i, from, mana)}s`} as React.CSSProperties}
          >
            <div className='mana-fill'/>
          </div>
        ))}
      </div>
    </div>
  );
}
