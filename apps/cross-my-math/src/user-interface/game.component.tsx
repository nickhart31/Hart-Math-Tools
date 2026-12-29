import {CSSProperties, PointerEvent, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {isSolved, judgeBoard, linesOf, lineStates} from '../engine/board';
import {Fruits} from '../engine/fruit';
import {GameAction, gameReducer, IGame, IScore, liveFruits, newGame, scoreGame} from '../engine/game';
import {IPuzzle} from '../engine/generator';
import {findHint} from '../engine/hint';
import {MYSTERY} from '../engine/mystery';
import {isLastBoard} from '../engine/run';
import {RUN_BOARDS, TIERS} from '../engine/tuning';
import {tutorialLesson} from '../engine/tutorial';
import {IProgress} from '../save';
import Board from './board.component';
import {clockText, useClock, useRolling} from './clock';
import ConfirmPanel from './confirm-panel.component';
import GameButton from './game-button.component';
import './game.component.css';
import EndRunPanel from './end-run-panel.component';
import {inside, IPoint, layoutTable, nearest, squareCentre, TILE, tileSpot} from './layout';
import LcdClock from './lcd-clock.component';
import './lesson.component.css';
import {News, NewsPanel, TutorialDonePanel} from './lesson-panels.component';
import {reducedMotion} from './motion';
import {fullRack, moveToSlot, shuffleRack, syncRack} from './rack';
import PausePanel from './pause-panel.component';
import RunMark from './run-mark.component';
import ScorePanel from './score-panel.component';
import SoundButton from './sound-button.component';
import {sounds} from './sound';
import {studLook} from './studs';
import Sticker from './sticker.component';
import TierMark from './tier-mark.component';
import Title from './title.component';
import {tip} from './tooltip';

/** How close to a blank a tile must be let go, in squares. */
const REACH = 0.8;
/** How long a hint's cost flies to the clock. Clashing tiles are back in the rack by then too. */
const HINT_MS = 600;
/** A moment to see the finished board before the score covers it. */
const SCORE_DELAY_MS = 1500;
/** Between one tile and the next as they are dealt. */
const DEAL_MS = 75;
/** A tile leans this many degrees at most as it's dragged, and straightens after resting this long. */
const MAX_TILT = 13;
const TILT_REST_MS = 70;
/** When a lost fruit is squashed flat, after swelling up. The timing of fruit-squash in the CSS. */
const SQUASH_MS = 480;
/** The window counts as changing size until it has been still this long. */
const RESIZE_REST_MS = 150;
const MYSTERY_TIP = 'It turns into the number its row or column needs, once the other numbers are in.';

interface IDrag {
  readonly tile: number;
  readonly pointerId: number;
  /** From the pointer to the middle of the tile. */
  readonly grip: IPoint;
  readonly at: IPoint;
  /** How far it leans into the movement, in degrees. */
  readonly tilt: number;
}

/** Sends the hint's cost from the button to the clock, and shakes the clock when it lands. */
function flyCost(from: Element, clock: Element, text: string): void {
  if (reducedMotion()) { return; }
  const a = from.getBoundingClientRect();
  const b = clock.getBoundingClientRect();
  const chip = document.createElement('div');
  chip.className = 'cost-chip';
  chip.textContent = text;
  document.body.append(chip);
  const spot = (r: DOMRect, scale: number) => (
    `translate(${r.left + r.width / 2}px, ${r.top + r.height / 2}px) translate(-50%, -50%) scale(${scale})`
  );
  chip.animate([
    {transform: spot(a, 0.6), opacity: 0},
    {transform: spot(a, 1.5), opacity: 1, offset: 0.25},
    {transform: spot(b, 1), opacity: 1},
  ], {duration: HINT_MS, easing: 'ease-in', fill: 'forwards'}).onfinish = () => {
    chip.remove();
    clock.animate(
      [{transform: 'scale(1.3)'}, {transform: 'scale(1.18) rotate(-3deg)'}, {transform: 'scale(1.18) rotate(3deg)'}, {transform: 'none'}],
      {duration: 700, easing: 'ease-out'},
    );
  };
}

/** A "?", or the number it has turned into with a small "?" in the corner. A new key makes it flip over. */
function MysteryFace({number}: {number: number | null}) {
  return (
    <>
      <span key={number} className='mystery-number'>{number ?? '?'}</span>
      {number !== null && <i className='mystery-mark'>?</i>}
    </>
  );
}

interface IProps {
  readonly puzzle: IPuzzle;
  /** Which board of the run it is, counting from 0. */
  readonly board: number;
  readonly fruits: Fruits;
  /** The points from the run's earlier boards. */
  readonly earlier: number;
  /** Where a saved board had got to. Only read at the start. */
  readonly progress?: IProgress;
  /** Called after every move, and every second. */
  readonly onSave: (progress: IProgress) => void;
  /** Called once, as soon as the board is solved. */
  readonly onSolved: (score: IScore) => void;
  /** On to the run's next board. */
  readonly onNext: () => void;
  /** Ends the run, or the tutorial. The player has already been asked. */
  readonly onEnd: () => void;
  /** Something to explain before this board starts. */
  readonly news?: News;
  readonly onNewsRead?: () => void;
  /** Walks the player through the board, with no clock, buttons or score. */
  readonly tutorial?: boolean;
}

/** A solved board's score, and the time it was solved in, without what hints added. */
interface IFinal {
  readonly score: IScore;
  readonly seconds: number;
}

/** One board, from first tile to score. Give it a new key for each board. */
export default function Game({
  puzzle, board, fruits, earlier, progress, onSave, onSolved, onNext, onEnd, news, onNewsRead, tutorial = false,
}: IProps) {
  const hintsAllowed = RUN_BOARDS[board].hints;
  const [game, setGame] = useState<IGame>(() => {
    const fresh = newGame(puzzle, hintsAllowed, fruits);
    if (!progress) { return fresh; }
    const {placement, history, pinned, spoiled, hintsUsed} = progress;
    return {...fresh, placement, history, pinned, spoiled, hintsUsed};
  });
  const [rack, setRack] = useState(() => progress?.rack ?? fullRack(puzzle.tiles.length));
  const [drag, setDrag] = useState<IDrag>();
  const [dealt, setDealt] = useState(() => (progress || reducedMotion() ? puzzle.tiles.length : 0));
  const [hinting, setHinting] = useState(false);
  const [paused, setPaused] = useState(false);
  /** Waiting for a yes or no. The clock stops and the board is hidden, as when paused. */
  const [asking, setAsking] = useState<'hint' | 'recall' | 'end'>();
  const [showScore, setShowScore] = useState(false);
  /** Whether the score has been counted up, so coming back to it doesn't start again. */
  const [counted, setCounted] = useState(false);
  const [final, setFinal] = useState<IFinal>();
  const [size, setSize] = useState({width: 0, height: 0});
  const tableRef = useRef<HTMLDivElement>(null);
  const clockRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);
  const tiltTimer = useRef<number>(undefined);

  const {states, mystery} = useMemo(() => judgeBoard(puzzle, game.placement), [puzzle, game.placement]);
  const looks = useMemo(() => states.map((state, line) => studLook(state, game.spoiled[line])), [states, game.spoiled]);
  const mysteryLabel = mystery === null ? 'Mystery tile' : `Mystery tile, now ${mystery}`;
  const live = useMemo(() => liveFruits(game), [game]);
  const solved = isSolved(puzzle, game.placement);
  const stopped = !solved && (paused || !!asking || !!news);
  const allDealt = dealt === puzzle.tiles.length;
  const {hintSeconds} = TIERS[puzzle.tier];
  const running = useClock(!solved && !stopped && allDealt && !tutorial, progress?.seconds);
  const elapsed = final?.seconds ?? running;
  const penalty = game.hintsUsed * hintSeconds;
  const shownPenalty = useRolling(penalty);
  const rushing = shownPenalty !== penalty;
  const lesson = tutorial ? tutorialLesson(game) : undefined;

  const {placement, history, pinned, spoiled, hintsUsed} = game;
  const wholeSeconds = Math.floor(elapsed);
  const now = useMemo<IProgress>(
    () => ({placement, history, pinned, spoiled, hintsUsed, rack, seconds: wholeSeconds}),
    [placement, history, pinned, spoiled, hintsUsed, rack, wholeSeconds],
  );
  // a solved board is saved as a result instead
  useEffect(() => { if (!solved) { onSave(now); } }, [now, solved, onSave]);

  useLayoutEffect(() => {
    const table = tableRef.current!;
    let rest: number | undefined;
    const measure = () => {
      // set on the element itself, so it's there before anything moves
      table.dataset.resizing = '';
      window.clearTimeout(rest);
      rest = window.setTimeout(() => { delete table.dataset.resizing; }, RESIZE_REST_MS);
      setSize({width: table.clientWidth, height: table.clientHeight});
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(table);
    return () => {
      observer.disconnect();
      window.clearTimeout(rest);
    };
  }, []);

  useEffect(() => {
    if (allDealt || paused || news) { return undefined; }
    const timer = window.setTimeout(() => {
      sounds.deal();
      setDealt(dealt + 1);
    }, dealt ? DEAL_MS : 250);
    return () => window.clearTimeout(timer);
  }, [dealt, allDealt, paused, news]);

  // leaving the page pauses the game, so coming back shows the pause panel rather than a running clock
  useEffect(() => {
    if (solved || tutorial) { return undefined; }
    const onChange = () => {
      if (!document.hidden) { return; }
      setDrag(undefined);
      setAsking(undefined);
      setPaused(true);
    };
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, [solved, tutorial]);

  useEffect(() => {
    const list = timers.current;
    return () => {
      list.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(tiltTimer.current);
    };
  }, []);

  const layout = useMemo(() => layoutTable(size.width, size.height), [size]);
  /** The middle and size of a tile on each blank. */
  const blanks = useMemo(() => puzzle.blanks.map(([i, j]) => {
    const {dx, dy, scale} = tileSpot(puzzle.mods[i][j]);
    const centre = squareCentre(layout, i * 2, j * 2);
    return {x: centre.x + dx * layout.cell, y: centre.y + dy * layout.cell, scale};
  }), [layout, puzzle]);
  const later = (run: () => void, ms: number) => { timers.current.push(window.setTimeout(run, ms)); };

  /** Moves the game on, with the sounds that go with the change. */
  const step = (from: IGame, action: GameAction): IGame => {
    const next = gameReducer(from, action);
    if (next === from) { return from; }
    setGame(next);
    setRack((before) => syncRack(before, next.placement));
    const fruitCount = (g: IGame) => liveFruits(g).filter(Boolean).length;
    if (fruitCount(next) < fruitCount(from)) { later(sounds.squish, reducedMotion() ? 0 : SQUASH_MS); }
    const before = lineStates(puzzle, from.placement);
    const after = lineStates(puzzle, next.placement);
    const became = (state: string) => after.some((s, line) => s === state && before[line] !== state);
    if (isSolved(puzzle, next.placement)) {
      sounds.solved();
      const score = scoreGame(next, elapsed + next.hintsUsed * hintSeconds, board);
      setFinal({score, seconds: elapsed});
      onSolved(score);
      later(() => setShowScore(true), SCORE_DELAY_MS);
    } else if (became('bad')) {
      sounds.lineFalse();
    } else if (became('ok')) {
      sounds.lineTrue();
    }
    return next;
  };
  /** The one move the tutorial is asking for. */
  const onlyMove = lesson?.move;
  const onlyBlank = onlyMove?.blank;
  /** The blanks a tile can go on. */
  const openBlanks = useMemo(() => (
    puzzle.blanks.map((_, blank) => blank).filter((blank) => !game.pinned.includes(blank) && (onlyBlank ?? blank) === blank)
  ), [puzzle, game.pinned, onlyBlank]);
  const act = (action: GameAction) => (hinting ? game : step(game, action));

  const targetFor = (at: IPoint) => {
    const blank = nearest(blanks, at, layout.cell * REACH);
    return blank !== undefined && openBlanks.includes(blank) ? blank : undefined;
  };
  const target = drag && targetFor(drag.at);
  const slotFor = (at: IPoint) => (inside(layout.rack, at) ? nearest(layout.slots.slice(0, puzzle.tiles.length), at, Infinity) : undefined);
  // over the rack, the other tiles make room to show where this one would go
  const slot = drag && target === undefined ? slotFor(drag.at) : undefined;
  const shownRack = drag && slot !== undefined ? moveToSlot(rack, drag.tile, slot) : rack;

  const pointerSpot = (e: PointerEvent): IPoint => {
    const rect = tableRef.current!.getBoundingClientRect();
    return {x: e.clientX - rect.left, y: e.clientY - rect.top};
  };
  const homeOf = (tile: number): IPoint => {
    // still to be dealt: waiting off the right edge
    if (tile >= dealt) { return {x: layout.rack.x + size.width, y: layout.slots[tile].y}; }
    const blank = game.placement.indexOf(tile);
    return blank < 0 ? layout.slots[shownRack.slots.indexOf(tile)] : blanks[blank];
  };

  const onDown = (e: PointerEvent<HTMLElement>, tile: number) => {
    const busy = drag || hinting || solved || !allDealt || (onlyMove && onlyMove.tile !== tile);
    if (e.button !== 0 || busy || game.pinned.includes(game.placement.indexOf(tile))) { return; }
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pointer = pointerSpot(e);
    const home = homeOf(tile);
    // under a finger, hold the tile higher so it can be seen
    const raise = e.pointerType === 'mouse' ? 0 : layout.cell * 0.75;
    const grip = {x: home.x - pointer.x, y: home.y - pointer.y - raise};
    setDrag({tile, pointerId: e.pointerId, grip, at: {x: pointer.x + grip.x, y: pointer.y + grip.y}, tilt: 0});
    sounds.lift();
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== drag?.pointerId) { return; }
    const pointer = pointerSpot(e);
    const at = {x: pointer.x + drag.grip.x, y: pointer.y + drag.grip.y};
    const lean = drag.tilt * 0.75 + (at.x - drag.at.x) * 0.5;
    setDrag({...drag, at, tilt: Math.min(MAX_TILT, Math.max(-MAX_TILT, lean))});
    window.clearTimeout(tiltTimer.current);
    tiltTimer.current = window.setTimeout(() => setDrag((held) => held && {...held, tilt: 0}), TILT_REST_MS);
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerId !== drag?.pointerId) { return; }
    setDrag(undefined);
    const pointer = pointerSpot(e);
    const at = {x: pointer.x + drag.grip.x, y: pointer.y + drag.grip.y};
    const {tile} = drag;
    const blank = targetFor(at);
    if (blank !== undefined) {
      sounds.place();
      act({type: 'place', tile, blank});
    } else {
      sounds.rack();
      const to = slotFor(at) ?? slotFor(pointer);
      // anywhere else, the tile just goes back where it came from
      if (to !== undefined && !hinting) {
        act({type: 'return', tile});
        setRack((before) => moveToSlot(before, tile, to));
      }
    }
  };

  const onHint = () => {
    setAsking(undefined);
    const hint = findHint(puzzle, game.placement, game.pinned, liveFruits(game));
    if (!hint || hinting) { return; }
    setHinting(true);
    setDrag(undefined);
    flyCost(hintRef.current!, clockRef.current!, `+${clockText(hintSeconds)}`);
    const lifted = step(game, {type: 'hintLift', hint});
    if (hint.lift.length) { sounds.tumble(hint.lift.length); }
    later(() => {
      sounds.place();
      sounds.clockRush();
      step(lifted, {type: 'hintPlace', hint});
      setHinting(false);
    }, HINT_MS);
  };

  /** How many tiles Recall would send back. */
  const loose = game.placement.filter((tile, blank) => tile !== null && !game.pinned.includes(blank)).length;
  const onRecall = () => {
    setAsking(undefined);
    if (act({type: 'recall'}) !== game) { sounds.tumble(loose); }
  };
  const onUndo = () => {
    if (act({type: 'undo'}) !== game) { sounds.rack(); }
  };

  const onRack = rack.slots.filter((tile) => tile !== null).length;
  const onShuffle = () => {
    setRack((before) => shuffleRack(before));
    sounds.tumble(onRack);
  };

  const hintsLeft = hintsAllowed - game.hintsUsed;
  const tileSize = layout.cell * TILE;
  const box = ({x, y, width, height}: {x: number; y: number; width: number; height: number}) => ({left: x, top: y, width, height});

  return (
    <>
      <main
        ref={tableRef} data-dealt={allDealt}
        className={`table ${stopped ? 'table--hidden' : ''} ${layout.sideways ? 'table--sideways' : ''}`}
      >
        <header className='top-bar' style={box(layout.bar)}>
          <div className='top-left'><Title/>{!tutorial && <><TierMark tier={puzzle.tier}/><RunMark board={board}/></>}</div>
          {tutorial ? <span/> : <LcdClock ref={clockRef} seconds={elapsed + shownPenalty} rushing={rushing} blinking={stopped}/>}
          <div className='top-right'>
            {tutorial ? <GameButton onClick={onEnd} disabled={solved}>Skip</GameButton> : (
              <GameButton
                variant='icon' aria-label='Pause' {...tip('Pause. This hides the board.')} disabled={solved || hinting}
                onClick={() => setPaused(true)}
              >
                <svg viewBox='0 0 24 24' fill='currentColor'><path d='M6 5h4v14H6zM14 5h4v14h-4z'/></svg>
              </GameButton>
            )}
            <SoundButton/>
          </div>
        </header>
        {size.width > 0 && (
          <>
            <Board
              puzzle={puzzle} fruits={live} layout={layout} looks={looks} target={target}
              open={drag || (onlyMove && allDealt) ? openBlanks : undefined}
            />
            <div className='rack' style={box(layout.rack)}>
              {layout.slots.map((slot, k) => (
                <div
                  key={k} className='rack-slot'
                  style={{
                    left: slot.x - layout.rack.x, top: slot.y - layout.rack.y,
                    width: layout.slotSize * TILE, height: layout.slotSize * TILE,
                  }}
                />
              ))}
            </div>
            {puzzle.tiles.map((value, tile) => {
              const held = drag?.tile === tile;
              const blank = game.placement.indexOf(tile);
              const at = held ? drag.at : homeOf(tile);
              const scale = held ? 1.14 : blank < 0 ? layout.slotSize / layout.cell : blanks[blank].scale;
              const wrong = blank >= 0 && linesOf(puzzle, blank).some((line) => states[line] === 'bad');
              const right = blank >= 0 && linesOf(puzzle, blank).some((line) => states[line] === 'ok');
              const wave = blank >= 0 ? puzzle.blanks[blank][0] * 2 + puzzle.blanks[blank][1] * 2 : 0;
              const pinned = blank >= 0 && game.pinned.includes(blank);
              const isMystery = value === MYSTERY;
              return (
                <div
                  key={tile} data-tile={tile} role='img' aria-label={isMystery ? mysteryLabel : `Tile ${value}`}
                  className={[
                    'tile', held && 'tile--held', !held && blank >= 0 && 'tile--placed', !held && wrong && 'tile--wrong',
                    !held && right && 'tile--true',
                    pinned && 'tile--pinned', solved && 'tile--solved', allDealt && onlyMove?.tile === tile && 'tile--wanted',
                  ].filter(Boolean).join(' ')}
                  style={{
                    width: tileSize, height: tileSize, fontSize: layout.cell * 0.47,
                    transform: `translate(${at.x - tileSize / 2}px, ${at.y - tileSize / 2}px) scale(${scale})`,
                  }}
                  onPointerDown={(e) => onDown(e, tile)} onPointerMove={onMove} onPointerUp={onUp}
                  onPointerCancel={() => setDrag(undefined)}
                  {...(isMystery ? tip(MYSTERY_TIP, 'Mystery tile') : {})}
                  {...(pinned ? tip('Placed by a hint, so it stays here.') : {})}
                >
                  <div
                    className={`tile-face ${isMystery ? 'tile-face--mystery' : ''}`}
                    style={{rotate: `${held ? drag.tilt : 0}deg`, '--wave': wave} as CSSProperties}
                  >
                    {isMystery ? <MysteryFace number={mystery}/> : value}
                  </div>
                </div>
              );
            })}
            {fruits.map((fruit, blank) => fruit && (
              <Sticker
                key={blank} fruit={fruit} covered={game.placement[blank] !== null && game.placement[blank] !== drag?.tile}
                lost={!live[blank]}
                slot={blanks[blank]} corner={squareCentre(layout, puzzle.blanks[blank][0] * 2, puzzle.blanks[blank][1] * 2)}
                cell={layout.cell}
              />
            ))}
            {states.map((state, line) => {
              if (state !== 'ok') { return null; }
              const isRow = line < 4;
              const start = squareCentre(layout, isRow ? line * 2 : 0, isRow ? 0 : (line - 4) * 2);
              const long = layout.cell * 7;
              return (
                <div
                  key={line} className={`glint ${isRow ? '' : 'glint--column'}`}
                  style={{
                    left: start.x - layout.cell / 2, top: start.y - layout.cell / 2,
                    width: isRow ? long : layout.cell, height: isRow ? layout.cell : long,
                  }}
                />
              );
            })}
            {lesson && (
              <div className='lesson-note' style={box(layout.actions)} role='status'><p key={lesson.note}>{lesson.note}</p></div>
            )}
            {!tutorial && <div className='actions' style={box(layout.actions)}>
              <GameButton
                onClick={onShuffle} disabled={hinting || solved || !allDealt || !!drag || onRack < 2}
                {...tip('Mixes up the tiles on your rack.')}
              >
                Shuffle
              </GameButton>
              <GameButton onClick={onUndo} disabled={hinting || solved || !game.history.length}>Undo</GameButton>
              <GameButton
                // one tile is no work lost, so it isn't worth a question
                onClick={() => { if (loose > 1) { setAsking('recall'); } else { onRecall(); } }}
                disabled={hinting || solved || !loose} {...tip('Sends your tiles back to the rack.')}
              >
                Recall
              </GameButton>
              <GameButton
                ref={hintRef} variant='primary' onClick={() => setAsking('hint')}
                disabled={hinting || solved || !allDealt || hintsLeft <= 0}
                {...(hintsAllowed === 0 ? tip('This board has no hints.') : tip(
                  `Sends back any tiles that can't stay, then places one for you. Adds ${clockText(hintSeconds)} to the clock.`,
                  `${hintsLeft} of ${hintsAllowed} hints left`,
                ))}
              >
                Hint
                <span className='hint-pips' aria-label={`${hintsLeft} left`}>
                  {Array.from({length: hintsAllowed}, (_, k) => <i key={k} className={k < hintsLeft ? 'on' : ''}/>)}
                </span>
              </GameButton>
            </div>}
          </>
        )}
      </main>

      {news && <NewsPanel key={news} news={news} onClose={() => onNewsRead?.()}/>}
      {paused && !asking && !news && (
        <PausePanel seconds={elapsed + penalty} onResume={() => setPaused(false)} onEnd={() => setAsking('end')}/>
      )}
      {asking === 'end' && (
        <EndRunPanel
          board={board} cleared={solved ? board + 1 : board} onConfirm={onEnd} onCancel={() => setAsking(undefined)}
        />
      )}
      {asking === 'hint' && (
        <ConfirmPanel
          title='Use a hint?' confirm='Use a hint' onConfirm={onHint} onCancel={() => setAsking(undefined)}
          picture={
            <div className='clipboard-cost-clock'>
              <span className='clipboard-plus'>+</span><LcdClock seconds={hintSeconds} rushing/>
            </div>
          }
        >
          <p>Any tiles that can&apos;t stay go back to your rack, and one is placed for you. This can&apos;t be undone.</p>
          <p>
            It adds <span className='clipboard-cost'>+{clockText(hintSeconds)}</span> to the clock.
            You have {hintsLeft} of {hintsAllowed} left on this board.
          </p>
        </ConfirmPanel>
      )}
      {asking === 'recall' && (
        <ConfirmPanel
          title='Recall your tiles?' confirm={`Recall ${loose} tiles`} onConfirm={onRecall} onCancel={() => setAsking(undefined)}
          picture={puzzle.tiles.map((value, tile) => {
            const blank = game.placement.indexOf(tile);
            return blank >= 0 && !game.pinned.includes(blank) && (
              <div key={tile} className={`tile-face ${value === MYSTERY ? 'tile-face--mystery' : ''}`}>
                {value === MYSTERY ? '?' : value}
              </div>
            );
          })}
        >
          <p>This clears the {loose} tiles you&apos;ve placed. Undo can put them back.</p>
        </ConfirmPanel>
      )}
      {tutorial && showScore && <TutorialDonePanel onClose={onEnd}/>}
      {!tutorial && showScore && final && !asking && (
        <ScorePanel
          score={final.score} tier={puzzle.tier} board={board} earlier={earlier} seconds={elapsed + penalty} penalty={penalty}
          counted={counted} onNext={onNext}
          onFinish={() => {
            if (isLastBoard(board)) { onEnd(); } else {
              setCounted(true);
              setAsking('end');
            }
          }}
        />
      )}
    </>
  );
}
