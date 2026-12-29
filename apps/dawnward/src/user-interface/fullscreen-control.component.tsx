import {useSyncExternalStore} from 'react';
import './fullscreen-control.component.css';
import GameButton from './game-button.component';
import Icon from './icon.component';
import {clickSound} from './sound';
import {tip} from './tooltip';
import {ABOVE_OVERLAY_ATTRIBUTE} from './useModal';

function subscribe(onChange: () => void) {
  document.addEventListener('fullscreenchange', onChange);
  return () => document.removeEventListener('fullscreenchange', onChange);
}

const isFullscreen = () => document.fullscreenElement !== null;

function toggleFullscreen() {
  // a refused request, such as one the browser blocks, leaves the page as it was,
  // and the button follows the browser's own fullscreenchange events either way
  const request = isFullscreen() ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  request.catch(() => undefined);
}

/**
 * The full screen button, just left of the music button on every screen. It
 * follows the browser's state, so it stays right when the player leaves full
 * screen with Esc. It's left out where the browser has no full screen for a
 * page, such as Safari on iPhone.
 */
export default function FullscreenControl() {
  const fullscreen = useSyncExternalStore(subscribe, isFullscreen);
  if (!document.fullscreenEnabled) { return null; }
  return (
    <div className='fullscreen-control' {...{[ABOVE_OVERLAY_ATTRIBUTE]: ''}}>
      <GameButton
        variant='icon'
        className='fullscreen-toggle'
        aria-label={fullscreen ? 'Exit full screen' : 'Full screen'}
        {...tip(fullscreen ? 'Press or use Esc to leave it.' : 'Fill the whole screen.', 'Full screen', {place: 'side'})}
        onClick={() => { clickSound(); toggleFullscreen(); }}
      >
        <Icon name={fullscreen ? 'exitFullscreen' : 'fullscreen'}/>
      </GameButton>
    </div>
  );
}
