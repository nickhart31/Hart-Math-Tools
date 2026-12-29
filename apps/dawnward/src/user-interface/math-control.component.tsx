import {useCallback, useRef, useState} from 'react';
import {MATH} from '../math';
import GameButton from './game-button.component';
import Icon from './icon.component';
import './math-control.component.css';
import {clickSound} from './sound';
import {tip} from './tooltip';
import {useModal} from './useModal';

/** The math settings dialog. What is in it comes from the math in use (see src/math). */
function MathPanel({onClose, returnFocus}: {onClose: () => void, returnFocus: React.RefObject<HTMLElement | null>}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useModal(dialogRef, {initialFocus: closeRef, onClose, returnFocus});
  const close = () => { clickSound(); onClose(); };
  return (
    <div
      ref={dialogRef}
      className='math-panel-backdrop'
      role='dialog'
      aria-modal='true'
      aria-labelledby='math-panel-title'
      onClick={(e) => { if (e.target === e.currentTarget) { onClose(); } }}
    >
      <section className='math-panel'>
        <GameButton ref={closeRef} variant='icon' className='math-panel-close' aria-label='Close math settings' onClick={close}>
          <Icon name='close'/>
        </GameButton>
        <h2 id='math-panel-title'>Math settings</h2>
        <p className='math-panel-lede'>Each card you play asks a problem. Get it right and the card is half again as strong.</p>
        <MATH.Settings/>
        <GameButton variant='primary' size='large' className='math-panel-done' onClick={close}>Done</GameButton>
      </section>
    </div>
  );
}

/**
 * Opens the math settings. On the title screen it is a labelled button that names what is being
 * practiced; on the other screens it is a round icon left of the full screen and music buttons.
 */
export default function MathControl({labelled = false}: {labelled?: boolean}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const show = () => { clickSound(); setOpen(true); };
  return (
    <>
      {labelled
        ? (
          <div className='math-labelled'>
            <GameButton ref={buttonRef} aria-haspopup='dialog' onClick={show}>
              <Icon name='math'/> Math: {MATH.summary()}
            </GameButton>
          </div>
        )
        : (
          <div className='math-control'>
            <GameButton
              ref={buttonRef}
              variant='icon'
              className='math-toggle'
              aria-label='Math settings'
              aria-haspopup='dialog'
              {...tip('Choose the math that powers up your cards.', 'Math settings', {place: 'side'})}
              onClick={show}
            >
              <Icon name='math'/>
            </GameButton>
          </div>
        )}
      {open && <MathPanel onClose={close} returnFocus={buttonRef}/>}
    </>
  );
}
