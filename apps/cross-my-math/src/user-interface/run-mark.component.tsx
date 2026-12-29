import {RUN_BOARDS} from '../engine/tuning';
import CleanMark from './clean-mark.component';
import './run-mark.component.css';
import {tip} from './tooltip';

/** How far into the run this board is, as a dot for each board, and what each clean equation earns on it. */
export default function RunMark({board}: {board: number}) {
  const {clean} = RUN_BOARDS[board];
  const place = `Board ${board + 1} of ${RUN_BOARDS.length}`;
  return (
    <div
      className='run-mark' role='img' aria-label={`${place}, ${clean} points for each clean equation`}
      {...tip(`Each clean equation earns ${clean} points.`, place)}
    >
      {RUN_BOARDS.map((_, k) => <i key={k} className={k < board ? 'done' : k === board ? 'now' : ''}/>)}
      <svg viewBox='-12 -12 24 24'><CleanMark/></svg>
      {clean}
    </div>
  );
}
