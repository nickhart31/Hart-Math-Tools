import {CSSProperties, ReactNode, useEffect, useState} from 'react';
import {IScore} from '../engine/game';
import {isLastBoard} from '../engine/run';
import {Fruit, FRUIT_POINTS, RUN_BOARDS, TIERS} from '../engine/tuning';
import CleanMark from './clean-mark.component';
import Clipboard from './clipboard.component';
import {clockText} from './clock';
import {FRUIT_NAME, fruitWorth} from './fruit';
import FruitPicture from './fruit-picture.component';
import GameButton from './game-button.component';
import {reducedMotion} from './motion';
import {pointsText} from './points';
import './score-panel.component.css';
import {sounds} from './sound';
import Stamp from './stamp.component';
import {tip} from './tooltip';

const FIRST_MS = 350;
/** From one line starting to the next. */
const LINE_MS = 650;
/** How long a line counts up for. */
const COUNT_MS = 450;

/** From one fruit to the next. */
const FRUIT_MS = 340;
/** How long a fruit's points take to fly to the sum. */
const FLY_MS = 480;

interface ILine {
  readonly name: ReactNode;
  readonly points: number;
  /** Added one at a time instead of counted up. */
  readonly fruits?: readonly Fruit[];
}

/** When each line starts, when each sound plays, and when it's all in, in milliseconds. */
function schedule(lines: readonly ILine[]) {
  const starts: number[] = [];
  const beats: number[] = [];
  let at = FIRST_MS;
  for (const {fruits} of lines) {
    starts.push(at);
    for (let k = 0; k < (fruits?.length ?? 1); k++) { beats.push(at + k * FRUIT_MS); }
    at += fruits ? (fruits.length - 1) * FRUIT_MS + FLY_MS + LINE_MS - COUNT_MS : LINE_MS;
  }
  return {starts, beats, end: at};
}

interface IProps {
  readonly score: IScore;
  readonly tier: number;
  /** Which board of the run it was, counting from 0. */
  readonly board: number;
  /** The points from the run's earlier boards. */
  readonly earlier: number;
  /** The final time, hints included. */
  readonly seconds: number;
  /** How much of that time came from hints. */
  readonly penalty: number;
  /** Whether it has been counted up before, so it shows the final score at once. */
  readonly counted: boolean;
  readonly onNext: () => void;
  /** Ends the run here. */
  readonly onFinish: () => void;
}

/** Adds up the score one line at a time. A press anywhere on the panel skips to the end. */
export default function ScorePanel({score, tier, board, earlier, seconds, penalty, counted, onNext, onFinish}: IProps) {
  const last = isLastBoard(board);
  const clean = (
    <>
      <svg className='score-clean' viewBox='-12 -12 24 24' aria-hidden><CleanMark/></svg>
      {score.cleanCount} clean
      <span className='score-equations'> equation{score.cleanCount === 1 ? '' : 's'}</span>
      {' '}× {RUN_BOARDS[board].clean}
    </>
  );
  const lines: ILine[] = [
    ...(score.cleanCount ? [{name: clean, points: score.clean}] : []),
    ...(score.fruits.length ? [{name: 'Fruit', points: score.fruit, fruits: score.fruits}] : []),
    {name: `Time ${clockText(seconds)}${penalty > 0 ? ` (hints +${clockText(penalty)})` : ''}`, points: score.time},
  ];
  // the score never changes while the panel is up
  const [{starts, beats, end}] = useState(() => schedule(lines));
  const [now, setNow] = useState(() => (reducedMotion() ? end : 0));
  const [skipped, setSkipped] = useState(counted);
  const at = skipped ? end : now;
  const moving = !skipped && !reducedMotion();

  useEffect(() => {
    if (skipped || reducedMotion()) {
      if (!counted) { sounds.total(); }
      return undefined;
    }
    const start = performance.now();
    let played = 0;
    let frame = requestAnimationFrame(function tick(time) {
      const passed = Math.max(0, time - start);
      if (passed >= beats[played]) { sounds.tally(played++); }
      setNow(Math.min(passed, end));
      if (passed < end) { frame = requestAnimationFrame(tick); } else { sounds.total(); }
    });
    return () => cancelAnimationFrame(frame);
  }, [skipped, counted, beats, end]);

  const fruitIn = (line: number, k: number) => at >= starts[line] + k * FRUIT_MS;
  const shown = lines.map(({points, fruits}, k) => {
    if (fruits) { return fruits.reduce((sum, fruit, n) => sum + (at >= starts[k] + n * FRUIT_MS + FLY_MS ? FRUIT_POINTS[fruit] : 0), 0); }
    const t = Math.min(1, Math.max(0, (at - starts[k]) / COUNT_MS));
    return Math.round(points * t);
  });
  const done = at >= end;

  return (
    <Clipboard
      title='It all adds up!' label='Board solved'
      subtitle={<><b>Board {board + 1} of {RUN_BOARDS.length}</b> <span className='score-tier'>{TIERS[tier].name}</span></>}
      onPointerDown={() => { if (!done) { setSkipped(true); } }}
      buttons={last ? <GameButton variant='primary' onClick={onFinish}>See your run</GameButton> : (
        <>
          <GameButton variant='plain' onClick={onFinish}>Finish</GameButton>
          <GameButton variant='primary' onClick={onNext}>Next board</GameButton>
        </>
      )}
    >
      <div className='score-card'>
        <dl className='score-lines'>
          {lines.map(({name, fruits}, k) => (
            <div key={k} className={at >= starts[k] ? 'score-line score-line--in' : 'score-line'}>
              <dt>
                {!fruits ? name : fruits.map((fruit, n) => (
                  <span
                    key={fruit} className={`score-fruit ${fruitIn(k, n) ? 'score-fruit--in' : ''}`} role='img'
                    aria-label={`${FRUIT_NAME[fruit]}, ${fruitWorth(fruit)}`} {...tip(fruitWorth(fruit))}
                  >
                    <svg viewBox='0 0 100 100'><FruitPicture fruit={fruit}/></svg>
                  </span>
                ))}
              </dt>
              <dd>{pointsText(shown[k])}</dd>
              {moving && fruits?.map((fruit, n) => fruitIn(k, n) && (
                <b
                  key={fruit} className='score-fly' aria-hidden
                  style={{'--from': `${n * 33}px`, animationDuration: `${FLY_MS}ms`} as CSSProperties}
                >
                  +{FRUIT_POINTS[fruit]}
                </b>
              ))}
            </div>
          ))}
          <div className='score-total' data-done={done}>
            <dt>Total</dt><dd>{pointsText(shown.reduce((a, b) => a + b, 0))}</dd>
          </div>
        </dl>
        {done && score.cleanCount === 8 && <Stamp className='score-stamp'>CLEAN!</Stamp>}
      </div>
      {/* held back until the total is in, so it doesn't give it away */}
      {board > 0 && !last && (
        <p className='score-so-far' data-done={done}>
          Run so far: <b>{pointsText(earlier + score.total)}</b>
        </p>
      )}
    </Clipboard>
  );
}
