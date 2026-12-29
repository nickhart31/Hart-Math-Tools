import {useRef} from 'react';
import Clipboard from './clipboard.component';
import {clockText} from './clock';
import GameButton from './game-button.component';
import LcdClock from './lcd-clock.component';

interface IProps {
  readonly seconds: number;
  readonly onResume: () => void;
  readonly onEnd: () => void;
}

export default function PausePanel({seconds, onResume, onEnd}: IProps) {
  const resumeRef = useRef<HTMLButtonElement>(null);
  return (
    <Clipboard
      title='Paused' label='Paused' onClose={onResume} initialFocus={resumeRef} picture={<LcdClock seconds={seconds} rushing={false}/>}
      buttons={
        <>
          <GameButton variant='plain' onClick={onEnd}>End run</GameButton>
          <GameButton ref={resumeRef} variant='primary' onClick={onResume}>Resume</GameButton>
        </>
      }
    >
      <p>The clock is stopped at {clockText(seconds)}, and the board is put away until you&apos;re back.</p>
      <p>Your run is saved, so you can close the page and come back to it later.</p>
    </Clipboard>
  );
}
