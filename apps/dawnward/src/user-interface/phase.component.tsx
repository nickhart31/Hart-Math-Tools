import {Phase} from '../engine/battle/IBattle';
import './phase.component.css';
import Icon from './icon.component';

interface IProps {
  phase: Phase;
}

const PHASES: {phase: Phase, name: string}[] = [
  {name: 'Upkeep', phase: Phase.UPKEEP},
  {name: 'Enemies plan', phase: Phase.ENEMY_CHOOSE_ACTION},
  {name: 'Draw', phase: Phase.DRAW},
  {name: 'Your turn', phase: Phase.PLAYER_ACTION},
  {name: 'Enemies act', phase: Phase.ENEMY_ACTION},
];

/** The turn's phases: done ones are checked off, the current one is marked and bright, later ones are dim. */
export default function PhaseComponent({phase}: IProps) {
  return (
    <ol className='phase-container' aria-label='Turn phases'>
      {PHASES.map(({phase: p, name}) => {
        const state = p < phase ? 'done' : p === phase ? 'current' : 'upcoming';
        return (
          <li key={p} className={`phase ${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className='phase-marker'>
              {state === 'done' ? <Icon name='done'/> : <Icon name='dot' filled={state === 'current'}/>}
            </span>
            {name}
          </li>
        );
      })}
    </ol>
  );
}
