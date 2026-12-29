import {IEncounter} from '../engine/data/Encounters';
import {backgroundStyle} from './battleBackgrounds';
import {enemyArt, portraitStyle} from './enemyArt';
import Icon from './icon.component';
import './boss-portrait.component.css';
import {tip} from './tooltip';

interface IProps {
  readonly boss: IEncounter;
  /** Where you'll fight him, behind his portrait. */
  readonly background?: string;
  /** Leave out the bounty tooltip, where the bounty is already spelled out, as on its poster. */
  readonly plain?: boolean;
  /** His bounty is cleared: a red X is painted across him. */
  readonly crossed?: boolean;
  /** What his bounty pays, told in his tooltip, as on the map, where the poster is out of sight. */
  readonly reward?: number;
}

/**
 * A bounty's boss: a round portrait of him in the place you'll fight him, with
 * the map's boss crown set on its rim.
 */
export default function BossPortrait({boss, background, plain = false, crossed = false, reward}: IProps) {
  // his name is already on the plaque, so the tooltip is the bounty: what to do, what it pays, and what you'll face
  const pays = reward === undefined ? '' : ` for ${reward} gold`;
  const bounty = [`Defeat ${boss.name} at the end of the road${pays}.`, boss.hint].filter(Boolean).join(' ');
  return (
    <figure className='boss-portrait' {...(plain ? {} : tip(bounty, 'Bounty'))}>
      <span className='boss-portrait-window' style={backgroundStyle(background)}>
        <img src={enemyArt(boss.enemies[0].name)} style={portraitStyle(boss.enemies[0].name)} alt='' draggable={false}/>
      </span>
      {crossed && (
        <svg className='boss-portrait-cross' viewBox='0 0 100 100' aria-hidden='true'>
          <path d='M18 16 L84 86' pathLength={100}/>
          <path d='M82 14 L16 84' pathLength={100}/>
        </svg>
      )}
      <span className='boss-portrait-crown' aria-hidden='true'><Icon name='boss'/></span>
      <figcaption>{boss.name}</figcaption>
    </figure>
  );
}
