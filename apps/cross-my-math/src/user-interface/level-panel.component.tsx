import {useEffect} from 'react';
import {TIERS} from '../engine/tuning';
import Clipboard from './clipboard.component';
import GameButton from './game-button.component';
import LevelBadge from './level-badge.component';
import {sounds} from './sound';

/** Celebrates a new level, and says which tier it unlocked, if any. */
export default function LevelPanel({level, onClose}: {level: number; onClose: () => void}) {
  useEffect(() => { sounds.levelUp(); }, []);
  const tier = level <= TIERS.length ? TIERS[level - 1] : undefined;
  return (
    <Clipboard
      title={`Level ${level}!`} label={`Level ${level}`} onClose={onClose}
      picture={<div className='level-panel'><LevelBadge level={level}/></div>}
      buttons={<GameButton variant='primary' onClick={onClose}>Got it</GameButton>}
    >
      {tier ? <p>You&apos;ve unlocked<br/><b>{tier.name}</b></p> : <p>Every tier is already yours. This one is just for you.</p>}
    </Clipboard>
  );
}
