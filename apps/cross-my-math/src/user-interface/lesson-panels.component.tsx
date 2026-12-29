/** The panels that teach: the offer of the tutorial, its last page, and what is new on a board. Each is shown once. */
import {ReactNode, useRef} from 'react';
import {RUN_BOARDS} from '../engine/tuning';
import Clipboard from './clipboard.component';
import GameButton from './game-button.component';
import './lesson.component.css';

const Tile = ({children}: {children: ReactNode}) => <div className='tile-face'>{children}</div>;

/** Asks a new player whether they want the tutorial. Escape goes back to the title. */
export function FirstTimePanel({onShow, onSkip, onClose}: {onShow: () => void; onSkip: () => void; onClose: () => void}) {
  const showRef = useRef<HTMLButtonElement>(null);
  return (
    <Clipboard
      title='First time here?' label='First time here?' onClose={onClose} initialFocus={showRef}
      picture={<div className='lesson-sum'><Tile>2</Tile>+<Tile>3</Tile>=<Tile>5</Tile></div>}
      buttons={
        <>
          <GameButton variant='plain' onClick={onSkip}>Skip</GameButton>
          <GameButton ref={showRef} variant='primary' onClick={onShow}>Show me how</GameButton>
        </>
      }
    >
      <p>Learn to play on a small practice board. It takes about a minute.</p>
    </Clipboard>
  );
}

export function TutorialDonePanel({onClose}: {onClose: () => void}) {
  return (
    <Clipboard
      title='You&apos;ve got it!' label='Tutorial finished' onClose={onClose}
      picture={<div className='lesson-sum'><Tile>1</Tile><Tile>2</Tile><Tile>3</Tile><Tile>4</Tile><Tile>5</Tile></div>}
      buttons={<GameButton variant='primary' onClick={onClose}>Start playing</GameButton>}
    >
      <p>A run is up to {RUN_BOARDS.length} boards, each worth more than the last. Stop after any of them.</p>
      <p>Stuck? A hint places a tile for you, but adds time to the clock.</p>
    </Clipboard>
  );
}

/** Something on this board the player hasn't met before. */
export type News = 'powers' | 'mystery';

const NEWS: Record<News, {title: string; picture: ReactNode; text: ReactNode}> = {
  powers: {
    title: 'Powers and roots',
    picture: <div className='lesson-sum'><Tile>3</Tile><sup>2</sup>= 9</div>,
    text: (
      <>
        <p>Some squares have a power or a root. It works on whatever tile you put there.</p>
        <p>3² = 3 × 3 = 9<br/>2³ = 2 × 2 × 2 = 8<br/>√9 = 3, since 3 × 3 = 9</p>
      </>
    ),
  },
  mystery: {
    title: 'The mystery tile',
    picture: <div className='tile-face tile-face--mystery'>?</div>,
    text: (
      <>
        <p>Once the other numbers in its row or column are in, it turns into the one that&apos;s missing.</p>
        <p>One number has to suit both its row and its column.</p>
      </>
    ),
  },
};

export function NewsPanel({news, onClose}: {news: News; onClose: () => void}) {
  const {title, picture, text} = NEWS[news];
  return (
    <Clipboard
      title={title} label={title} onClose={onClose} picture={picture}
      buttons={<GameButton variant='primary' onClick={onClose}>Got it</GameButton>}
    >
      {text}
    </Clipboard>
  );
}
