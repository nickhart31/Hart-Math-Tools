import {CSSProperties, useEffect, useState} from 'react';
import {IProfile, isNewBest, levelAt, levelCost, levelStart, openTiers} from '../engine/profile';
import {IRun, isCleared, isLastBoard} from '../engine/run';
import {TIERS} from '../engine/tuning';
import {useRolling} from './clock';
import {MathNote, Pen, Pencil} from './desk.component';
import EndRunPanel from './end-run-panel.component';
import GameButton from './game-button.component';
import './home-screen.component.css';
import LevelBadge from './level-badge.component';
import LevelPanel from './level-panel.component';
import MedalPicture from './medal.component';
import {reducedMotion} from './motion';
import {pointsText} from './points';
import ResumePanel from './resume-panel.component';
import RunPanel from './run-panel.component';
import {sounds} from './sound';
import SoundButton from './sound-button.component';
import Title from './title.component';
import {tip} from './tooltip';

/** How long the level bar takes to fill. */
const FILL_MS = 1400;
/** When each thing lands on the table, in seconds: the notes, then the menu on top of them, then the pencil and pen. */
const NOTES_AT = [0, 0.13, 0.26];
const MENU_AT = 0.4;
const PENCILS_AT = [0.6, 0.75];
/** When it has all landed, so a panel can cover it. */
const LANDED_MS = 1350;
const landsAt = (at: number) => ({'--at': `${at}s`}) as CSSProperties;

interface IProps {
  readonly profile: IProfile;
  /** A run left part way, or one that has just ended. */
  readonly run?: IRun;
  /** Whether the run has ended, so only its XP is left to collect. */
  readonly ended: boolean;
  /** Whether the run earns XP. */
  readonly counts: boolean;
  readonly onPlay: (tier: number) => void;
  readonly onResume: () => void;
  /** Adds the run to the profile, and puts it away. */
  readonly onCollect: () => void;
  readonly onTutorial: () => void;
}

/** The player's level and the tiers. A run's XP is collected here, where it can be seen filling the bar. */
export default function HomeScreen({profile, run, ended, counts, onPlay, onResume, onCollect, onTutorial}: IProps) {
  /** The level on show. It lags behind the profile's while the bar fills, going up one at a time. */
  const [level, setLevel] = useState(() => levelAt(profile.xp));
  /** The tiers open when the screen did. Any after these are new. */
  const [known] = useState(() => openTiers(level));
  const [ending, setEnding] = useState(ended);
  /** Asking whether to end the run left part way. */
  const [asking, setAsking] = useState(false);
  const [landed, setLanded] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion()) { return undefined; }
    sounds.desk([...NOTES_AT, MENU_AT], PENCILS_AT);
    const timer = window.setTimeout(() => setLanded(true), LANDED_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const start = levelStart(level);
  const full = start + levelCost(level);
  const target = Math.min(profile.xp, full);
  const shown = useRolling(target, FILL_MS);
  const share = Math.min(1, Math.max(0, (shown - start) / (full - start)));
  const levelUp = target === full && shown === full;
  const open = openTiers(level);
  const nextTier = TIERS[open]?.name.toLowerCase().replace(',', ' with');
  /** More levels to celebrate, so starting a run now would miss them. */
  const rising = levelAt(profile.xp) > level;
  const over = run && (ending || (isCleared(run) && isLastBoard(run.board)));

  const fill = () => { if (!reducedMotion()) { sounds.fill(FILL_MS / 1000); } };
  const collect = () => {
    setEnding(false);
    onCollect();
    if (counts && run?.results.length) { fill(); }
  };
  const nextLevel = () => {
    setLevel(level + 1);
    if (profile.xp > full) { fill(); }
  };

  return (
    <main className='home'>
      <header className='home-bar'>
        <Title/>
        <div className='home-buttons'>
          <GameButton variant='icon' aria-label='How to play' {...tip('How to play')} disabled={rising || !!run} onClick={onTutorial}>
            <span className='home-help'>?</span>
          </GameButton>
          <SoundButton/>
        </div>
      </header>
      {/* a run waiting has to be dealt with first */}
      <section className='home-desk' aria-label='Home' inert={!landed && !!run}>
        {NOTES_AT.map((at, k) => <div key={at} className={`desk-item note note--${k}`} style={landsAt(at)}><MathNote which={k}/></div>)}
        <div className='desk-roll desk-roll--pencil' style={landsAt(PENCILS_AT[0])}><Pencil/></div>
        <div className='desk-roll desk-roll--pen' style={landsAt(PENCILS_AT[1])}><Pen/></div>
        <div className='desk-item home-paper' style={landsAt(MENU_AT)}>
          <div className='home-level'>
            <LevelBadge level={level}/>
            <div className='home-progress'>
              <h2>Level {level}</h2>
              <div
                className='level-bar' role='progressbar' aria-label={`Progress to level ${level + 1}`}
                aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)}
              >
                <div style={{width: `${share * 100}%`}}/>
              </div>
              <p>{open < TIERS.length ? `Level ${level + 1} unlocks ${nextTier}` : 'Every tier is unlocked'}</p>
            </div>
          </div>
          <ul className='tiers'>
            {TIERS.map(({name}, tier) => {
              const [numbers, extra] = name.split(', ');
              const best = profile.best[tier];
              const locked = tier >= open;
              const fresh = !locked && tier >= known;
              return (
                <li key={name} className={`tier ${locked ? 'tier--locked' : ''} ${fresh ? 'tier--new' : ''}`}>
                  <div className='tier-name'>
                    <span>{numbers}{fresh && <em>New</em>}</span>
                    {extra && <small>{extra}</small>}
                  </div>
                  {best && (
                    <div className='tier-best' aria-label={`Best run ${pointsText(best.score)}, ${best.medal} medal`} role='img'>
                      {pointsText(best.score)}<MedalPicture medal={best.medal}/>
                    </div>
                  )}
                  {locked ? (
                    <div className='tier-lock'>
                      <svg viewBox='0 0 24 24' aria-hidden>
                        <path d='M7.5 11V8a4.5 4.5 0 0 1 9 0v3' fill='none' stroke='currentColor' strokeWidth='2.4'/>
                        <rect x='5' y='10.5' width='14' height='10' rx='2.5' fill='currentColor'/>
                      </svg>
                      Level {tier + 1}
                    </div>
                  ) : (
                    <GameButton
                      variant={tier === open - 1 ? 'primary' : 'standard'} size='small' aria-label={`Play ${name}`} disabled={rising}
                      onClick={() => onPlay(tier)}
                    >
                      Play
                    </GameButton>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      {landed && (over ? (
        <RunPanel
          key='over' results={run.results} counts={counts} newBest={counts && isNewBest(profile, run.puzzle.tier, run.results)}
          onClose={collect}
        />
      ) : run && (asking ? (
        <EndRunPanel
          key='ask' board={isCleared(run) ? run.board + 1 : run.board} cleared={run.results.length} onCancel={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            // with no board cleared there is nothing to show
            if (run.results.length) { setEnding(true); } else { collect(); }
          }}
        />
      ) : <ResumePanel key='resume' run={run} onResume={onResume} onEnd={() => setAsking(true)}/>))}
      {levelUp && <LevelPanel key={level} level={level + 1} onClose={nextLevel}/>}
    </main>
  );
}
