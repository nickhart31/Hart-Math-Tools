import {CSSProperties} from 'react';
import GameButton from './game-button.component';
import Icon from './icon.component';
import './music-control.component.css';
import {setMusicMuted, setMusicVolume, useMusicSettings} from './music';
import {clickSound} from './sound';
import {tip} from './tooltip';
import {ABOVE_OVERLAY_ATTRIBUTE} from './useModal';

/**
 * The music button in the stage's top right corner, on every screen. Pressing
 * it mutes or unmutes the music; the sound effects keep playing either way.
 * Hovering or focusing it drops a vertical volume slider down below it.
 */
export default function MusicControl() {
  const {muted, volume} = useMusicSettings();
  return (
    <div className={`music-control${muted ? ' music-control-muted' : ''}`} {...{[ABOVE_OVERLAY_ATTRIBUTE]: ''}}>
      <GameButton
        variant='icon'
        className='music-toggle'
        aria-pressed={muted}
        aria-label={muted ? 'Unmute music' : 'Mute music'}
        {...tip(
          muted ? 'Muted. Press to play it again.' : 'Press to mute. Effects stay on.',
          'Music',
          {place: 'side'},
        )}
        onClick={() => { clickSound(); setMusicMuted(!muted); }}
      >
        <Icon name={muted ? 'musicOff' : 'music'}/>
      </GameButton>
      <div className='music-volume-panel'>
        <div className='music-volume-plate'>
          <input
            className='music-volume'
            type='range'
            min={0}
            max={100}
            value={Math.round(volume * 100)}
            aria-label='Music volume'
            aria-orientation='vertical'
            style={{'--level': volume} as CSSProperties}
            onChange={(e) => {
              setMusicVolume(Number(e.target.value) / 100);
              if (muted) { setMusicMuted(false); }
            }}
          />
        </div>
      </div>
    </div>
  );
}
