import {useState} from 'react';
import GameButton from './game-button.component';
import {isMuted, setMuted} from './sound';
import {tip} from './tooltip';

/** Turns the sound on and off. */
export default function SoundButton() {
  const [mute, setMute] = useState(isMuted);
  return (
    <GameButton
      variant='icon' aria-label={mute ? 'Turn sound on' : 'Turn sound off'} {...tip(mute ? 'Sound is off' : 'Sound is on')}
      onClick={() => { setMuted(!mute); setMute(!mute); }}
    >
      <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.2' strokeLinecap='round' strokeLinejoin='round'>
        <path d='M4 9.5v5h3.5L12 19V5L7.5 9.5Z' fill='currentColor'/>
        <path d={mute ? 'm16 9.5 5 5m0-5-5 5' : 'M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11'}/>
      </svg>
    </GameButton>
  );
}
