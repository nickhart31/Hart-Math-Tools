import {CSSProperties, useEffect, useRef, useState} from 'react';
import {VERSION} from '../build';
import {GAME_NAME} from '../name';
import AboutPanel from './about-panel.component';
import GameButton from './game-button.component';
import './title-screen.component.css';

/**
 * The name as a crossword: CROSS and MY across, and MATH down from the M they share. A dot is a
 * black square. If GAME_NAME changes, so must this.
 */
const ROWS = ['CR+SS', '..MY.', '..A..', '..T..', '..H..'];

/** Loose tiles lying around the board: what each says, its place in % of the board, and its lean in degrees. */
const LOOSE = [
  {text: '7', x: 11, y: 58, lean: -14}, {text: '×', x: 23, y: 82, lean: 9}, {text: '12', x: 88, y: 55, lean: 11},
  {text: '=', x: 76, y: 78, lean: -8}, {text: '3', x: 92, y: 91, lean: 17},
];

/** The first screen. */
export default function TitleScreen({onPlay}: {onPlay: () => void}) {
  const [about, setAbout] = useState(false);
  const playRef = useRef<HTMLButtonElement>(null);
  // so Enter plays. The ring stays off until the keyboard is used, as with all focus the game moves itself
  useEffect(() => { playRef.current?.focus({focusVisible: false}); }, []);
  return (
    <main className='title-screen'>
      <h1 className='title-board' aria-label={GAME_NAME}>
        {ROWS.flatMap((row, i) => [...row].map((letter, j) => (
          <span key={`${i} ${j}`} className={letter === '.' ? 'title-square title-square--unused' : 'title-square'} aria-hidden>
            {letter === '+' ? (
              <svg viewBox='0 0 100 100'><circle cx='50' cy='50' r='43'/><path d='M50 27V73M27 50H73'/></svg>
            ) : letter !== '.' && <b>{letter}</b>}
          </span>
        )))}
        {LOOSE.map(({text, x, y, lean}, k) => (
          <span
            key={text} className='title-tile' aria-hidden
            style={{left: `${x}%`, top: `${y}%`, '--lean': `${lean}deg`, '--turn': k} as CSSProperties}
          >
            <span className='tile-face'>{text}</span>
          </span>
        ))}
      </h1>
      <GameButton ref={playRef} variant='primary' size='large' onClick={onPlay}>Play</GameButton>
      <GameButton variant='plain' size='small' className='title-about' onClick={() => setAbout(true)}>About · v{VERSION}</GameButton>
      <a className='game-button game-button--plain game-button--small title-tools' href='../'>← All tools</a>
      {about && <AboutPanel onClose={() => setAbout(false)}/>}
    </main>
  );
}
