import {createContext} from 'react';

/** The game is laid out at this size, then scaled as a whole to fit the window. */
export const STAGE_WIDTH = 1600;
export const STAGE_HEIGHT = 900;

/** How much the stage is scaled on screen (1 = design size). */
export const StageScaleContext = createContext(1);

export interface IStageFit {
  scale: number;
  left: number;
  top: number;
}

/** The largest 16:9 fit for a window of this size, centered with bars on the sides that don't fit. */
export function fitStage(width: number, height: number): IStageFit {
  const scale = Math.min(width / STAGE_WIDTH, height / STAGE_HEIGHT);
  return {
    left: (width - STAGE_WIDTH * scale) / 2,
    scale,
    top: (height - STAGE_HEIGHT * scale) / 2,
  };
}
