import {useState} from 'react';
import {RunScreen} from '../engine/run/IRun';
import {ISaveSummary, summarize} from '../engine/save/SaveFormat';
import HeroCrest from './hero-crest.component';
import {classAccent} from './heroArt';
import GameButton from './game-button.component';
import Icon from './icon.component';
import Purse from './purse.component';
import './save-slots.component.css';
import {SlotState} from './saveSlots';
import {clickSound, pickSound} from './sound';

interface IProps {
  readonly slots: readonly SlotState[];
  readonly onContinue: (slot: number) => void;
  readonly onNewGame: (slot: number) => void;
  readonly onDelete: (slot: number) => void;
}

const lastPlayed = (savedAt: number) =>
  new Date(savedAt).toLocaleString(undefined, {dateStyle: 'medium', timeStyle: 'short'});

/** Where a saved run is, in a few words. */
function whereAt(s: ISaveSummary): string {
  if (s.screen === RunScreen.WON) { return 'Cleared every bounty'; }
  if (s.screen === RunScreen.LOST) {
    return s.endless ? `Fell after ${s.bountiesCleared} bounties` : `Fell at stage ${s.floor} of ${s.floors}`;
  }
  if (s.screen === RunScreen.BOARD || !s.bountyBoss) { return 'At the bounty board'; }
  return `${s.bountyBoss}, stage ${s.floor} of ${s.floors}`;
}

function SlotProgress({slot}: {slot: SlotState & {kind: 'saved'}}) {
  const s = summarize(slot.run);
  const progress = whereAt(s);
  const cleared = s.endless ? `Endless hunt: ${s.bountiesCleared} bounties cleared` : `${s.bountiesCleared}/${s.bounties} bounties cleared`;
  return (
    <>
      <div className='save-slot-hero' style={classAccent(s.heroId)}>
        <HeroCrest heroId={s.heroId}/>
        <div>
          <h2 className='save-slot-name'>{s.heroName}</h2>
          <span className='class-tag'>{s.heroClass}</span>
        </div>
      </div>
      <ul className='save-slot-stats'>
        <li><Icon name='health'/> {s.health}/{s.maxHealth} HP</li>
        <li><Icon name='rest'/> {progress}</li>
        <li><Icon name='boss'/> {cleared}</li>
        <li className='save-slot-stats-pair'>
          <span><Icon name='draw'/> {s.deckSize} cards</span>
          <Purse gold={s.gold} unit/>
        </li>
      </ul>
      <p className='save-slot-time'>Last played {lastPlayed(slot.savedAt)}</p>
    </>
  );
}

/** The first screen: three save slots to continue, start, or delete. */
export default function SaveSlots({slots, onContinue, onNewGame, onDelete}: IProps) {
  const [confirming, setConfirming] = useState<number>();
  const play = (action: (slot: number) => void, slot: number) => () => { pickSound(); action(slot); };

  return (
    <div className='run run-panel save-slots-screen wood-buttons'>
      <h1>Choose a save slot</h1>
      <ol className='save-slots'>
        {slots.map((slot, i) => {
          const label = `Slot ${i + 1}`;
          if (slot.kind === 'empty') {
            return (
              <li key={i} className='save-slot save-slot-empty'>
                <span className='save-slot-label'>{label}</span>
                {/* eslint-disable-next-line no-restricted-syntax -- one-off: an empty save slot tile */}
                <button className='save-slot-new' onClick={play(onNewGame, i)} aria-label={`New game in ${label}`}>
                  <Icon name='add'/>
                  <span>New game</span>
                </button>
              </li>
            );
          }
          // a run that cleared every bounty continues back to its finished board, to hire a hero or go on into
          // endless mode; deleting it frees the slot for a new game
          const lost = slot.kind === 'saved' && slot.run.screen === RunScreen.LOST;
          return (
            <li key={i} className='save-slot'>
              <span className='save-slot-label'>{label}</span>
              {slot.kind === 'saved'
                ? <SlotProgress slot={slot}/>
                : <p className='save-slot-unreadable'>This save can't be loaded. It may be from a newer version of the game.</p>}
              {confirming === i
                ? (
                  <div className='save-slot-confirm' role='group' aria-label='Confirm delete'>
                    <p>Delete this save? This can't be undone.</p>
                    <div className='save-slot-buttons'>
                      <GameButton variant='danger' onClick={() => { clickSound(); setConfirming(undefined); onDelete(i); }}>
                        <Icon name='remove'/> Yes, delete
                      </GameButton>
                      <GameButton onClick={() => { clickSound(); setConfirming(undefined); }}>Cancel</GameButton>
                    </div>
                  </div>
                )
                : (
                  <div className='save-slot-buttons'>
                    {slot.kind === 'saved' && !lost && (
                      <GameButton
                        variant='primary'
                        className='save-slot-primary'
                        onClick={play(onContinue, i)}
                        aria-label={`Continue ${label}`}
                      >
                        <Icon name='play'/> Continue
                      </GameButton>
                    )}
                    {lost && (
                      <GameButton
                        variant='primary'
                        className='save-slot-primary'
                        onClick={play(onNewGame, i)}
                        aria-label={`New game in ${label}`}
                      >
                        <Icon name='add'/> New game
                      </GameButton>
                    )}
                    <GameButton onClick={() => { clickSound(); setConfirming(i); }} aria-label={`Delete ${label}`}>
                      <Icon name='remove'/> Delete
                    </GameButton>
                  </div>
                )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
