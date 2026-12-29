import {ReactNode, useEffect, useState} from 'react';
import './game-stage.component.css';
import {allowsContextMenu} from './contextMenu';
import {fitStage, STAGE_HEIGHT, STAGE_WIDTH, StageScaleContext} from './stageScale';

const currentFit = () => fitStage(window.innerWidth, window.innerHeight);

/** Keeps the browser's right-click menu out of the game, everywhere but text fields. */
function blockContextMenu(event: MouseEvent) {
  if (!allowsContextMenu(event.target)) { event.preventDefault(); }
}

/**
 * A fixed 1600x900 stage scaled as a whole to the largest size that fits the
 * window. Browser zoom changes the window's size in CSS pixels, so zooming
 * rescales the stage instead of squeezing its contents.
 */
export default function GameStage({children}: {children: ReactNode}) {
  const [fit, setFit] = useState(currentFit);

  useEffect(() => {
    const onResize = () => setFit(currentFit());
    window.addEventListener('resize', onResize);
    // on the whole document, so it also covers what is drawn outside the stage, such as a dragged card
    document.addEventListener('contextmenu', blockContextMenu);
    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('contextmenu', blockContextMenu);
    };
  }, []);

  return (
    <div className='stage-frame'>
      <div
        className='stage'
        style={{
          height: STAGE_HEIGHT,
          left: fit.left,
          top: fit.top,
          transform: `scale(${fit.scale})`,
          width: STAGE_WIDTH,
        }}
      >
        <StageScaleContext.Provider value={fit.scale}>
          {children}
        </StageScaleContext.Provider>
      </div>
    </div>
  );
}
