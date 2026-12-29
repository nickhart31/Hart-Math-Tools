import {levelStart} from '../engine/profile';
import {IRun} from '../engine/run';
import {RUN_BOARDS, TIERS} from '../engine/tuning';
import GameButton from './game-button.component';
import {TABLE_TOPS} from './tableTops';

interface IProps {
  readonly xp: number;
  /** The run being played, if one is. */
  readonly run?: IRun;
  readonly table: number;
  readonly onStart: (tier: number, board: number, seed?: number) => void;
  /** Fills all but one square of the board in play. */
  readonly onFill: () => void;
  readonly onTable: () => void;
  readonly onXp: (xp: number) => void;
  readonly onReset: () => void;
}

/** Shortcuts for testing, shown with ?dev. */
export default function DevBar({xp, run, table, onStart, onFill, onTable, onXp, onReset}: IProps) {
  const tier = run?.puzzle.tier ?? 0;
  const board = run?.board ?? 0;
  const askXp = () => {
    const next = Number(window.prompt('XP', String(xp)) ?? NaN);
    if (Number.isFinite(next) && next >= 0) { onXp(Math.round(next)); }
  };
  const askSeed = () => {
    const text = window.prompt('Seed', run ? String(run.puzzle.seed) : '');
    if (text && Number.isFinite(Number(text))) { onStart(tier, board, Number(text)); }
  };
  return (
    <div className='dev-bar'>
      <span>Tier</span>
      {TIERS.map(({name}, k) => (
        <GameButton key={name} size='small' aria-pressed={!!run && k === tier} aria-label={name} onClick={() => onStart(k, 0)}>
          {k + 1}
        </GameButton>
      ))}
      <span>Board</span>
      {RUN_BOARDS.map((_, k) => (
        <GameButton
          key={k} size='small' aria-pressed={!!run && k === board} aria-label={`Board ${k + 1}`} onClick={() => onStart(tier, k)}
        >
          {k + 1}
        </GameButton>
      ))}
      <GameButton size='small' disabled={!run} onClick={onFill}>Fill all but one</GameButton>
      <GameButton size='small' onClick={askSeed}>Seed{run && `: ${run.puzzle.seed}`}</GameButton>
      <GameButton size='small' onClick={onTable}>Table: {TABLE_TOPS[table].name}</GameButton>
      <GameButton size='small' onClick={askXp}>XP: {xp}</GameButton>
      <GameButton size='small' onClick={() => onXp(levelStart(TIERS.length))}>Unlock all</GameButton>
      <GameButton size='small' onClick={() => onXp(0)}>Relock all</GameButton>
      <GameButton size='small' onClick={() => { if (window.confirm('Erase the profile and the saved run?')) { onReset(); } }}>
        Reset profile
      </GameButton>
    </div>
  );
}
