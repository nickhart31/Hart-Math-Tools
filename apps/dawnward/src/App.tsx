import {useCallback, useEffect, useState} from 'react';
import './App.css';
import './user-interface/focus-ring.css';
import {IHero, unlockedHeroes} from './engine/data/Heroes';
import {IRun} from './engine/run/IRun';
import RunService from './engine/run/RunService';
import {enableSoundOnFirstGesture} from './user-interface/sound';
import CreditsControl from './user-interface/credits.component';
import FullscreenControl from './user-interface/fullscreen-control.component';
import GameStage from './user-interface/game-stage.component';
import MathControl from './user-interface/math-control.component';
import MusicControl from './user-interface/music-control.component';
import {playMusic, preloadMusic} from './user-interface/music';
import NewGame from './user-interface/new-game.component';
import {preloadImages} from './user-interface/preload';
import RunComponent from './user-interface/run.component';
import {MENU_ART, MENU_NEXT_MUSIC} from './user-interface/runAssets';
import SaveSlots from './user-interface/save-slots.component';
import {reducedMotion} from './user-interface/motion';
import TitleScreen from './user-interface/title-screen.component';
import {deleteSlot, readSlot, readSlots, writeSlot} from './user-interface/saveSlots';
import TooltipLayer from './user-interface/tooltip.component';
import {devStart} from './user-interface/devSettings';
import {useHeroesHired} from './user-interface/unlocks';

enableSoundOnFirstGesture();

const newSeed = (): number => Math.floor(Math.random() * 2 ** 31);

type Screen =
  | {readonly kind: 'title'}
  | {readonly kind: 'slots'}
  | {readonly kind: 'new-game', readonly slot: number}
  | {readonly kind: 'run', readonly slot: number, readonly run: IRun};

/** The screens, and the math settings button, which the title screen shows in its own place. */
function Screens() {
  const [onTitle, setOnTitle] = useState(true);
  return (
    <>
      <ScreenSwitch onTitleChange={setOnTitle}/>
      {!onTitle && <MathControl/>}
    </>
  );
}

function ScreenSwitch({onTitleChange}: {onTitleChange: (onTitle: boolean) => void}) {
  const [screen, setScreen] = useState<Screen>({kind: 'title'});
  const [slots, setSlots] = useState(() => readSlots());
  const [heroesHired, hireHero] = useHeroesHired();
  // the save slots fade in out of the title screen's sunrise flash
  const [sunrise, setSunrise] = useState(false);
  const slot = screen.kind === 'slots' || screen.kind === 'title' ? undefined : screen.slot;

  const toSlots = useCallback(() => {
    setSlots(readSlots());
    setScreen({kind: 'slots'});
  }, []);
  // the menus share one track; a run picks its own for the map and for battles
  useEffect(() => onTitleChange(screen.kind === 'title'), [onTitleChange, screen.kind]);
  const inMenus = screen.kind !== 'run';
  useEffect(() => { if (inMenus) { playMusic('menu'); } }, [inMenus]);
  // while the title shows, quietly fetch the menus and the map ahead of the player
  useEffect(() => {
    preloadImages(MENU_ART);
    preloadMusic(MENU_NEXT_MUSIC);
  }, []);

  const save = useCallback((run: IRun) => {
    if (slot !== undefined) { writeSlot(slot, run); }
  }, [slot]);

  switch (screen.kind) {
    case 'title':
      return (
        <>
          <TitleScreen onStart={() => { setSunrise(!reducedMotion()); toSlots(); }}/>
          {/* only on the title screen, after Start so Tab reaches it after the game's own button */}
          <CreditsControl/>
        </>
      );
    case 'new-game':
      return (
        <NewGame
          slot={screen.slot}
          heroes={unlockedHeroes(heroesHired)}
          onBack={toSlots}
          onStart={(hero: IHero, name: string) => {
            setScreen({kind: 'run', slot: screen.slot, run: devStart(RunService.create(newSeed(), hero, name))});
          }}
        />
      );
    case 'run':
      return (
        <RunComponent
          key={screen.slot}
          initialRun={screen.run}
          onChange={save}
          onExit={toSlots}
          heroesHired={heroesHired}
          onHire={hireHero}
        />
      );
    default:
      return (
        <>
          <SaveSlots
            slots={slots}
            onNewGame={(i) => setScreen({kind: 'new-game', slot: i})}
            onContinue={(i) => {
              const state = readSlot(i);
              if (state.kind === 'saved') { setScreen({kind: 'run', slot: i, run: state.run}); } else { setSlots(readSlots()); }
            }}
            onDelete={(i) => { deleteSlot(i); setSlots(readSlots()); }}
          />
          {sunrise && <div className='sunrise-reveal' aria-hidden onAnimationEnd={() => setSunrise(false)}/>}
        </>
      );
  }
}

export default function App() {
  return (
    <GameStage>
      <Screens/>
      {/* after every screen, so Tab reaches the corner last, left to right, and above every overlay, so they always work */}
      <FullscreenControl/>
      <MusicControl/>
      <TooltipLayer/>
    </GameStage>
  );
}
