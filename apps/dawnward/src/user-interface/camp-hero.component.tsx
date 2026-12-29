import {CSSProperties} from 'react';
import {CampBackground, isCampBackground} from '../engine/data/Backgrounds';
import {IRun} from '../engine/run/IRun';
import RunService from '../engine/run/RunService';
import {fitStyle} from './artFit';
import {useArtFade} from './artFade';
import './art-fade.css';
import './camp-hero.component.css';
import './character.component.css';
import './character-effect.component.css';
import {artAtHealth, heroArt, heroFit} from './heroArt';
import HeroImage from './hero-image.component';
import Icon from './icon.component';

/** How long a rest's heal plays on the hero at the camp, before the map shows. */
export const REST_HEAL_MS = 1600;

/** Where the hero stands in a camp, in stage pixels: the middle of their feet, on the floor left of the fire. */
interface ICampSpot {
  readonly x: number;
  readonly ground: number;
}

/** Each camp's floor sits at its own height, so each camp places the hero; every hero stands on the same spot. */
const CAMP_SPOT: Record<CampBackground, ICampSpot> = {
  'overlord-camp': {x: 560, ground: 545},
  'bog-camp': {x: 560, ground: 540},
  // the cave's back wall comes down low on the left: the hero stands out on the open floor
  'frost-camp': {x: 580, ground: 590},
  'beach-camp': {x: 560, ground: 560},
  'furnace-camp': {x: 560, ground: 560},
  'desert-camp': {x: 560, ground: 560},
};

/** For a rest stop without a camp of its own, shown in front of the tavern. */
const DEFAULT_SPOT: ICampSpot = {x: 560, ground: 540};

function campSpot(run: IRun): CSSProperties {
  const background = RunService.currentNode(run)?.background;
  const {x, ground} = isCampBackground(background) ? CAMP_SPOT[background] : DEFAULT_SPOT;
  return {'--camp-x': `${x}px`, '--camp-ground': `${ground}px`} as CSSProperties;
}

interface IProps {
  readonly run: IRun;
  /** Health a rest just gave back, while it plays. */
  readonly healed?: number;
}

/**
 * The hero standing by the campfire, drawn as in battle: the same art, size and ground shadow,
 * beaten up at low health. A rest heals them there: a green number rises over them while a soft
 * glow washes over them, and the damaged art fades to the healed one once they are past the threshold.
 */
export default function CampHero({run, healed}: IProps) {
  const art = artAtHealth(heroArt(run.heroId), run.health, run.maxHealth);
  const fade = useArtFade(art);
  return (
    <figure className='character-hero camp-hero' style={{...fitStyle(heroFit(art)), ...campSpot(run)}}>
      <div className='portrait'>
        <HeroImage className={healed ? 'camp-hero-healed' : undefined} art={art} alt={run.heroName} grounded/>
        {fade && (
          <span key={`fade-${fade.key}`} className='art-fade-out' aria-hidden='true'>
            <HeroImage art={fade.from} alt=''/>
          </span>
        )}
        {healed && (
          <div className='effect-amount heal camp-heal-pop' role='status'>
            <span className='effect-icon'><Icon name='heal'/></span>+{healed}
          </div>
        )}
      </div>
    </figure>
  );
}
