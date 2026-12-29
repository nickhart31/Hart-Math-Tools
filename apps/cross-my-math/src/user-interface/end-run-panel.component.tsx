import {RUN_BOARDS} from '../engine/tuning';
import ConfirmPanel from './confirm-panel.component';
import RunMark from './run-mark.component';

interface IProps {
  /** The board the run has got to, counting from 0. */
  readonly board: number;
  /** How many boards have been cleared. */
  readonly cleared: number;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

/** Asks before ending a run early. */
export default function EndRunPanel({board, cleared, onConfirm, onCancel}: IProps) {
  return (
    <ConfirmPanel
      title='End this run?' confirm='End run' onConfirm={onConfirm} onCancel={onCancel}
      picture={<div className='run-mark-large'><RunMark board={board}/></div>}
    >
      <p>
        {cleared > 0
          ? `You'll collect the XP from the ${cleared === 1 ? 'board' : `${cleared} boards`} you've cleared.`
          : "You haven't cleared a board yet, so it earns no XP."}
      </p>
      <p>You can&apos;t come back to it, and only a run of all {RUN_BOARDS.length} boards earns a medal.</p>
    </ConfirmPanel>
  );
}
