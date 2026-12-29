import {CSSProperties, useCallback, useState} from 'react';
import {emptyPlacement} from './engine/board';
import {newGame} from './engine/game';
import {findSolutions} from './engine/hint';
import {cashIn, IProfile, newProfile} from './engine/profile';
import {newSeed} from './engine/random';
import {clearBoard, isCleared, nextBoard, runTotal, startRun} from './engine/run';
import {RUN_BOARDS, TIERS} from './engine/tuning';
import {TUTORIAL_FRUITS, TUTORIAL_PUZZLE} from './engine/tutorial';
import {IProgress, ISession, Lesson, loadLearned, loadProfile, loadRun, saveLearned, saveProfile, saveRun} from './save';
import DevBar from './user-interface/dev-bar.component';
import Game from './user-interface/game.component';
import HomeScreen from './user-interface/home-screen.component';
import {FirstTimePanel} from './user-interface/lesson-panels.component';
import {reducedMotion} from './user-interface/motion';
import {fullRack, syncRack} from './user-interface/rack';
import {sounds} from './user-interface/sound';
import {nextTableTop, TABLE_TOPS} from './user-interface/tableTops';
import TitleScreen from './user-interface/title-screen.component';
import TooltipLayer from './user-interface/tooltip.component';

/**
 * ?tier=1 to 8, ?board=1 to 5 and ?seed=<number> open a given board, for a look or a test: it isn't
 * saved and earns nothing, so it can't disturb the player's own run. ?dev shows the developer bar.
 */
const params = new URLSearchParams(window.location.search);
const LINKED = ['tier', 'board', 'seed'].some((name) => params.has(name));

/** A number counted from 1 in the address, as an index into a list of this length. */
const indexParam = (name: string, length: number) => Math.min(Math.max(Math.trunc(Number(params.get(name))) || 1, 1), length) - 1;

function linkedRun(): ISession {
  const seed = params.get('seed');
  const run = startRun(
    indexParam('tier', TIERS.length), seed !== null && Number.isFinite(Number(seed)) ? Number(seed) : newSeed(),
    indexParam('board', RUN_BOARDS.length),
  );
  return {run, table: nextTableTop()};
}

/** How long it takes to sweep the table. index.css has the same number. */
const SWEEP_MS = 480;

type Screen = 'title' | 'home' | 'game' | 'tutorial';

/** The tutorial isn't saved or scored. */
const ignore = () => {};

export default function App() {
  const [profile, setProfile] = useState(loadProfile);
  /** The run in play, or waiting to be resumed or collected. */
  const [session, setSession] = useState(() => (LINKED ? linkedRun() : loadRun()));
  /** Whether the run is the player's own, and so is saved and earns XP. */
  const [counts, setCounts] = useState(!LINKED);
  const [screen, setScreen] = useState<Screen>(LINKED ? 'game' : 'title');
  /** What the player has been taught, so each thing is explained once. */
  const [learned, setLearned] = useState(loadLearned);
  /** Asking a new player whether they want the tutorial. */
  const [offering, setOffering] = useState(false);
  /** Whether the player chose to finish the run. */
  const [ended, setEnded] = useState(false);
  const [table, setTable] = useState(() => (session && session.table in TABLE_TOPS ? session.table : nextTableTop()));
  /** Whether the table is being swept for the next screen. */
  const [leaving, setLeaving] = useState(false);
  /** Changes to start a screen afresh. */
  const [visit, setVisit] = useState(0);
  const top = TABLE_TOPS[table];
  const run = session?.run;

  const keep = (next: ISession | undefined, own = counts) => {
    setSession(next);
    if (own) { saveRun(next); }
  };
  const play = (next: ISession, own = counts) => {
    keep(next, own);
    setCounts(own);
    setTable(next.table);
    setEnded(false);
    setVisit(visit + 1);
    setScreen('game');
  };
  const start = (tier: number, board = 0, seed = newSeed()) => play({run: startRun(tier, seed, board), table: nextTableTop(table)}, true);
  const save = useCallback((progress: IProgress) => {
    if (counts && run) { saveRun({run, table, progress}); }
  }, [counts, run, table]);

  /** From a board opened by the address, back to the player's own run, if there is one. */
  const leaveLinked = () => {
    setSession(loadRun());
    setCounts(true);
  };
  /** Shoves whatever is on the table off to the left, then puts the next screen on it. */
  const sweep = (then: () => void) => {
    if (reducedMotion()) {
      then();
      return;
    }
    sounds.sweep();
    setLeaving(true);
    window.setTimeout(() => {
      setLeaving(false);
      then();
    }, SWEEP_MS);
  };
  /** Ends the run, and goes home to collect its XP. */
  const endRun = () => sweep(() => {
    // with no board cleared, there is nothing to collect
    if (run?.results.length) { setEnded(true); } else if (counts) { keep(undefined); } else { leaveLinked(); }
    setVisit(visit + 1);
    setScreen('home');
  });
  const resume = () => {
    if (!session) { return; }
    // closed on its scorecard, so on to the next one
    const next = isCleared(session.run) ? {run: nextBoard(session.run), table} : session;
    sweep(() => {
      sounds.boardDown();
      play(next);
    });
  };
  const startFromHome = (tier: number) => sweep(() => {
    sounds.boardDown();
    start(tier);
  });
  const learn = (lesson: Lesson) => {
    if (learned.includes(lesson)) { return; }
    const next = [...learned, lesson];
    setLearned(next);
    saveLearned(next);
  };
  const goHome = () => sweep(() => {
    setVisit(visit + 1);
    setScreen('home');
  });
  const startTutorial = () => {
    setOffering(false);
    sweep(() => {
      sounds.boardDown();
      setVisit(visit + 1);
      setScreen('tutorial');
    });
  };
  /** Finished or skipped, it isn't offered again. Home still has it. */
  const leaveTutorial = () => {
    setOffering(false);
    learn('tutorial');
    goHome();
  };
  const isNewPlayer = !learned.includes('tutorial') && !session && profile.xp === 0;
  /** What this board has that the player hasn't met. Boards opened by the address are only for a look. */
  const news = !run || !counts ? undefined
    : TIERS[run.puzzle.tier].powers && !learned.includes('powers') ? 'powers'
      : RUN_BOARDS[run.board].mystery && !learned.includes('mystery') ? 'mystery' : undefined;
  const changeProfile = (next: IProfile) => {
    setProfile(next);
    saveProfile(next);
  };
  const collect = () => {
    if (counts && run) {
      changeProfile(cashIn(profile, run.puzzle.tier, run.results));
      keep(undefined);
    } else { leaveLinked(); }
    setEnded(false);
  };

  /** Fills all but the last square, for testing. */
  const fillBoard = () => {
    if (!run) { return; }
    const {puzzle, fruits, board} = run;
    const placement = findSolutions(puzzle, emptyPlacement(puzzle))[0].map((tile, blank, all) => (blank < all.length - 1 ? tile : null));
    const {history, pinned, spoiled, hintsUsed} = newGame(puzzle, RUN_BOARDS[board].hints, fruits);
    const rack = syncRack(fullRack(puzzle.tiles.length), placement);
    // without this board's result, in case it was already solved
    const results = run.results.filter((result) => result.board < board);
    play({run: {...run, results}, table, progress: {placement, history, pinned, spoiled, hintsUsed, rack, seconds: 0}});
  };

  return (
    <div
      className={`app table--${top.kind}`} style={{'--table': top.color, '--check': top.check} as CSSProperties} inert={leaving}
    >
      <div key={screen} className={`screen screen--${screen} ${leaving ? 'screen--leaving' : ''}`}>
        {screen === 'title' && (
          <>
            <TitleScreen onPlay={() => { if (isNewPlayer) { setOffering(true); } else { goHome(); } }}/>
            {offering && <FirstTimePanel onShow={startTutorial} onSkip={leaveTutorial} onClose={() => setOffering(false)}/>}
          </>
        )}
        {screen === 'tutorial' && (
          <Game
            key={`tutorial ${visit}`} tutorial puzzle={TUTORIAL_PUZZLE} board={0} fruits={TUTORIAL_FRUITS} earlier={0}
            onSave={ignore} onSolved={ignore} onNext={ignore} onEnd={leaveTutorial}
          />
        )}
        {screen === 'home' && (
          <HomeScreen
            key={`home ${visit}`} profile={profile} run={run} ended={ended} counts={counts}
            onPlay={startFromHome} onResume={resume} onCollect={collect} onTutorial={startTutorial}
          />
        )}
        {screen === 'game' && session && run && (
          <Game
            key={`${run.puzzle.tier}-${run.puzzle.seed}-${run.board}-${visit}`}
            puzzle={run.puzzle}
            board={run.board}
            fruits={run.fruits}
            earlier={runTotal(run.results.filter(({board}) => board < run.board))}
            progress={session.progress}
            onSave={save}
            onSolved={(score) => keep({run: clearBoard(run, score), table})}
            onNext={() => keep({run: nextBoard(run), table})}
            onEnd={endRun}
            news={news}
            onNewsRead={() => { if (news) { learn(news); } }}
          />
        )}
      </div>
      {params.has('dev') && (
        <DevBar
          xp={profile.xp} run={screen === 'game' ? run : undefined} table={table}
          onStart={start} onFill={fillBoard} onTable={() => setTable((table + 1) % TABLE_TOPS.length)}
          onXp={(xp) => {
            changeProfile({...profile, xp});
            // home starts afresh, but a board in play is left alone
            if (screen === 'home') { setVisit(visit + 1); }
          }}
          onReset={() => {
            changeProfile(newProfile());
            setSession(undefined);
            saveRun(undefined);
            setLearned([]);
            saveLearned([]);
            setCounts(true);
            setVisit(visit + 1);
            setScreen('title');
          }}
        />
      )}
      <TooltipLayer />
    </div>
  );
}
