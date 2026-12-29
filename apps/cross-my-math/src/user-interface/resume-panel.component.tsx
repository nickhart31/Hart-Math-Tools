import {useRef} from 'react';
import {IRun, isCleared, runTotal} from '../engine/run';
import {RUN_BOARDS, TIERS} from '../engine/tuning';
import Clipboard from './clipboard.component';
import GameButton from './game-button.component';
import {pointsText} from './points';
import RunMark from './run-mark.component';

interface IProps {
  readonly run: IRun;
  readonly onResume: () => void;
  readonly onEnd: () => void;
}

/** Offers a run left part way: go on with it, or end it and collect its XP. One or the other, so it can't be closed. */
export default function ResumePanel({run, onResume, onEnd}: IProps) {
  const resumeRef = useRef<HTMLButtonElement>(null);
  const {board, results, puzzle} = run;
  const cleared = results.length;
  // a cleared board is behind you: the next one is waiting
  const next = isCleared(run) ? board + 1 : board;
  return (
    <Clipboard
      title='Run in progress' label='Run in progress' initialFocus={resumeRef}
      picture={<div className='run-mark-large'><RunMark board={next}/></div>}
      buttons={
        <>
          <GameButton variant='plain' onClick={onEnd}>End run</GameButton>
          <GameButton ref={resumeRef} variant='primary' onClick={onResume}>Resume</GameButton>
        </>
      }
    >
      <p>
        <b>{TIERS[puzzle.tier].name}</b><br/>
        Board {next + 1} of {RUN_BOARDS.length}{cleared > 0 && ` · ${pointsText(runTotal(results))} points`}
      </p>
      <p>Pick up where you left off, or end it {cleared > 0 ? 'and collect your XP' : 'to start another'}.</p>
    </Clipboard>
  );
}
