import {ReactNode} from 'react';
import {COMMIT, VERSION} from '../build';
import {GAME_NAME} from '../name';
import './about-panel.component.css';
import Clipboard from './clipboard.component';
import GameButton from './game-button.component';

const SOURCE = 'https://github.com/JESShEart/math-crossword-game';

/** Opens in a new tab, so the game stays where it is. */
const Link = ({to, children}: {to: string; children: ReactNode}) => <a href={to} target='_blank' rel='noopener'>{children}</a>;

/** The version, the credits, and where the player's progress is kept. */
export default function AboutPanel({onClose}: {onClose: () => void}) {
  return (
    <Clipboard
      title={GAME_NAME} label={`About ${GAME_NAME}`} onClose={onClose}
      buttons={<GameButton variant='primary' onClick={onClose}>Close</GameButton>}
    >
      <div className='about'>
        <p>
          Based on <Link to='https://nickhart31.github.io/Hart-Math-Tools/math-crossword/'>Math Crossword</Link>, designed
          by my brother <b>Nick Hart</b>. It&apos;s one of his
          free <Link to='https://github.com/nickhart31/Hart-Math-Tools'>Hart Math Tools</Link>.
        </p>
        <p>
          This version is by <b>Jesse Hart</b>. It&apos;s free and <Link to={SOURCE}>open source</Link>, under
          the <Link to={`${SOURCE}/blob/main/LICENSE`}>MIT license</Link>.
        </p>
        <p>No ads and no accounts. Your progress is kept in this browser, so clearing its data erases it.</p>
        <p className='about-version'>Version {VERSION}{COMMIT && ` · ${COMMIT}`}</p>
      </div>
    </Clipboard>
  );
}
