import {useCallback, useEffect, useMemo, useReducer, useRef, useState} from 'react';
import BattleTesterService from '../engine/battle/BattleTesterService';
import {BattleService} from '../engine/battle/BattleService';
import {incomingDamage} from '../engine/battle/Forecast';
import {BattleOutcome, Phase} from '../engine/battle/IBattle';
import {CardType, playedSide} from '../engine/battle/ICard';
import {IEffect} from '../engine/battle/IEffect';
import IBattleHistory from '../engine/battle/IBattleHistory';
import './battle.component.css';
import './time-travel-overlay.css';
import './drunk-haze.css';
import {battleReducer, canPlayNow, tickDelay} from './battleReducer';
import {useBattleSounds} from './battleSounds';
import {canPowerUp} from '../engine/battle/PowerUp';
import {IMath, IProblem} from '../math';
import CardQuestion from './card-question.component';
import CardChoice from './card-choice.component';
import CharacterComponent from './character.component';
import DeckViewer from './deck-viewer.component';
import {strikeAlreadyLunged} from './characterMotion';
import HandComponent from './hand.component';
import GameButton from './game-button.component';
import Icon from './icon.component';
import ManaBarComponent from './mana-bar.component';
import {clickSound, drinkSound, pickSound, playCardSound} from './sound';
import PhaseComponent from './phase.component';
import {PotionImage} from './potion.component';
import {potionHelp} from './potionArt';
import {POTIONS} from '../engine/battle/Potion';
import TimeTravelComponent from './time-travel.component';
import {DEV_SETTINGS} from './devSettings';
import {DROP_TARGET_ATTRIBUTE, NO_DROP_ATTRIBUTE, useCardDrag} from './useCardDrag';

import {tip} from './tooltip';
import {useModal} from './useModal';
import {BACKGROUND_ART, backgroundStyle} from './battleBackgrounds';
import {useImageReady} from './preload';
import {drunkHaze} from './drunkHaze';
import WeatherComponent from './weather.component';
import {Weather} from '../engine/data/Backgrounds';

type Pile = 'draw' | 'discard';

const PILES: {[pile in Pile]: {name: string, help: string, note: string, empty: string}} = {
  discard: {
    empty: 'Nothing has been discarded yet.',
    help: 'Played cards. They are shuffled back in when the draw pile runs out. Click to see them.',
    name: 'Discard pile',
    note: 'Shuffled back into the draw pile when it runs out.',
  },
  draw: {
    empty: 'The draw pile is empty. The discard pile is shuffled in at your next draw.',
    help: 'Cards left to draw. Click to see them, sorted so the draw order stays hidden.',
    name: 'Draw pile',
    note: 'Sorted, so the order you will draw them in stays hidden.',
  },
};

/** The character an effect came from, if any. */
const sourceOf = (effect?: IEffect): number | undefined => (effect && 'sourceId' in effect ? effect.sourceId : undefined);

interface IProps {
  initialState: IBattleHistory;
  /** Called with the finished battle when the player leaves the victory or defeat screen. */
  onFinish?: (battleHistory: IBattleHistory) => void;
  /** Label for the button on the victory or defeat screen. */
  finishLabel?: string;
  /** Shown in the top bar, such as the encounter's name. */
  title?: React.ReactNode;
  /** Background id from the map node (see data/Backgrounds). Without one the battle shows the field. */
  background?: string;
  /** Rain or snow falling over the background, from the map node. Without it the sky is dry. */
  weather?: Weather;
  /**
   * Shows the time travel panel. It's a developer tool for rewinding and replaying a fight,
   * not part of the game, so it's off unless the dev settings turn it on.
   */
  timeTravel?: boolean;
  /** Art for the hero. Without one the battle shows the fighter. */
  heroArt?: string;
  /** The math a card asks as it is played: a right answer powers it up. Without it, cards just play. */
  math?: IMath;
}

/** A card dropped on its target, waiting for its math problem to be answered. */
interface IPendingPlay { readonly cardId: number; readonly targetId: number; readonly problem: IProblem }

/**
 * The victory or defeat screen over a finished battle. It's a modal: the battle
 * behind it is inert, apart from the music button and, in dev, the time travel
 * panel (to rewind), and its button takes focus without showing the ring.
 * Defeat's button is the standard slate one; gold would look like a win.
 */
function Outcome({won, finishLabel, onFinish, note}: {won: boolean, finishLabel: string, onFinish?: () => void, note?: string}) {
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, {quiet: true});
  return (
    <div ref={ref} className='outcome' role='dialog' aria-modal='true' aria-label='Battle over'>
      <div className='outcome-title'>{won ? 'Victory!' : 'Defeat'}</div>
      {note && <p className='outcome-note'>{note}</p>}
      {onFinish && (
        <GameButton variant={won ? 'primary' : 'standard'} size='large' onClick={onFinish}>
          {finishLabel}
        </GameButton>
      )}
    </div>
  );
}

export default function BattleComponent({
  initialState, onFinish, finishLabel = 'Continue', title, background, weather, heroArt, math,
  timeTravel = DEV_SETTINGS.timeTravel ?? false,
}: IProps) {
  const [state, dispatch] = useReducer(battleReducer, initialState);
  const {battle, history} = state;
  const [openPile, setOpenPile] = useState<Pile>();

  // Advance the battle on its own (effects, enemy phases) one step at a time.
  // Any new state cancels the pending step, so it never acts on stale data.
  const delay = tickDelay(state);
  useEffect(() => {
    if (delay === undefined) { return; }
    const timeout = setTimeout(() => dispatch({type: 'TICK'}), delay);
    return () => clearTimeout(timeout);
  }, [state, delay]);

  const isValidTarget = useCallback(
    (cardId: number, targetId: number) => BattleTesterService.isValidTarget(battle, cardId, targetId),
    [battle],
  );
  const ready = canPlayNow(state);
  // the player's turn, but the last card is still resolving: hold the hand until it lands
  const resolving = BattleTesterService.isPlayerTurn(battle) && !ready;
  const [pending, setPending] = useState<IPendingPlay>();
  const [tally, setTally] = useState({asked: 0, right: 0});
  // the last problem asked: one put back unanswered is asked again, so putting a card back can't fish for an easier one
  const lastProblem = useRef<{problem: IProblem, settingsId: string, answered: boolean}>(undefined);
  const playCard = useCallback(
    (cardId: number, targetId: number) => {
      if (!ready) { return; }
      const succeeds = BattleTesterService.cardWillSucceed(battle, cardId, targetId);
      if (math && succeeds && canPowerUp(battle.cardMap[cardId])) {
        const last = lastProblem.current;
        const settingsId = math.settingsId();
        const problem = last && !last.answered && last.settingsId === settingsId ? last.problem : math.next(last?.problem);
        lastProblem.current = {answered: false, problem, settingsId};
        pickSound();
        setPending({cardId, problem, targetId});
        return;
      }
      if (succeeds) { playCardSound(); }
      dispatch({type: 'PLAY_CARD', cardId, targetId});
    },
    [battle, math, ready],
  );
  const onAnswered = (right: boolean) => {
    if (!pending || !math) { return; }
    lastProblem.current = {answered: true, problem: pending.problem, settingsId: math.settingsId()};
    math.record(pending.problem, right);
    setTally(({asked, right: soFar}) => ({asked: asked + 1, right: soFar + (right ? 1 : 0)}));
  };
  const onPlayPending = (powered: boolean) => {
    if (!pending) { return; }
    playCardSound();
    dispatch({type: 'PLAY_CARD', cardId: pending.cardId, targetId: pending.targetId, powered});
    setPending(undefined);
  };
  const {drag, handlersFor} = useCardDrag(battle.hand, isValidTarget, playCard, ready);
  const isPlayable = (cardId: number) =>
    BattleTesterService.isPlayerTurn(battle) && BattleTesterService.canAfford(battle, cardId);

  const draggedCard = drag ? battle.cardMap[drag.cardId] : undefined;
  const draggingTargeted = draggedCard?.cardType === CardType.TARGETED;
  const draggingAnywhere = draggedCard?.cardType === CardType.UN_TARGETED;
  const targetState = (id: number) => {
    if (!drag || !draggingTargeted || !isValidTarget(drag.cardId, id)) { return undefined; }
    return drag.targetId === id ? 'locked' : 'available';
  };

  const alreadyLunged = strikeAlreadyLunged(battle.effectLog, battle.activeEffect);
  // what the hero stands to lose if the turn ends now, striped on their health bar
  const incoming = useMemo(() => incomingDamage(battle), [battle]);
  // on the enemies' turn: whose plan is firing, and whose fires next
  const actingId = battle.phase === Phase.ENEMY_ACTION ? sourceOf(battle.activeEffect) : undefined;
  const nextId = battle.phase === Phase.ENEMY_ACTION
    ? sourceOf(battle.effectQueue.find((effect) => effect.startsAction && sourceOf(effect) !== actingId))
    : undefined;
  const planCue = (id: number) => (id === actingId ? 'acting' : id === nextId ? 'next' : undefined);
  const summonerOf = (id: number) => {
    const character = battle.characterMap[id];
    return 'boundTo' in character && character.boundTo !== undefined ? battle.characterMap[character.boundTo] : undefined;
  };
  const renderCharacter = (id: number) => (
    <CharacterComponent
      key={id}
      character={battle.characterMap[id]}
      effect={battle.activeEffect}
      actor={id === battle.hero ? BattleService.actingPartner(battle) : undefined}
      hero={battle.characterMap[battle.hero]}
      target={targetState(id)}
      effectKey={battle.effectLog.length}
      alreadyLunged={alreadyLunged}
      art={id === battle.hero ? heroArt : undefined}
      incoming={id === battle.hero ? incoming : undefined}
      planCue={id === battle.hero ? undefined : planCue(id)}
      nextIntent={battle.foresight && id !== battle.hero ? BattleService.nextIntent(battle, battle.characterMap[id]) : undefined}
      summoner={summonerOf(id)}
      downed={BattleService.isDowned(battle, battle.characterMap[id])}
    />
  );

  // The run only hears about the result when the player presses Continue, so until then
  // the dev-only time travel panel (drawn above this screen) can rewind a won or lost battle
  // without touching the save or handing out a reward.
  const showOutcome = battle.outcome && !battle.activeEffect && !history.timeTraveling;
  useBattleSounds(battle, !!showOutcome, history.timeTraveling);
  // a flip card shows the side it would play right now, as it does in the hand
  const pileCards = (pile: Pile) => (pile === 'draw' ? battle.deck : battle.discardPile)
    .map((id) => playedSide(battle.cardMap[id], BattleService.lead(battle)));
  const haze = drunkHaze(battle.characterMap[battle.hero].statuses);
  // a background that wasn't fetched ahead fades in once it arrives, instead of popping in
  const backdropReady = useImageReady(background ? BACKGROUND_ART[background] : undefined);

  const cardContext = {
    ...BattleService.fightCounts(battle),
    lead: BattleService.lead(battle),
    statuses: battle.characterMap[battle.hero].statuses,
  };

  return (
    <div
      className='battlefield'
      // dropping an untargeted card anywhere on the battlefield plays it on the hero
      {...{[DROP_TARGET_ATTRIBUTE]: battle.hero}}
    >
      {/* the background picture, which the hero's Drunk blurs and sways */}
      <div
        className={['battle-backdrop', haze, !backdropReady && 'art-pending'].filter(Boolean).join(' ')}
        style={backgroundStyle(background)}
        aria-hidden='true'
      />
      {weather && <WeatherComponent weather={weather}/>}
      <div className='battle-top-bar'>
        <span className='battle-title'>{title}</span>
        <span className='battle-turn'>Turn {battle.turn}</span>
      </div>
      <div className='characters'>
        <div className='hero-zone'>
          {renderCharacter(battle.hero)}
        </div>
        <div className='enemy-zone'>
          {battle.enemyList.map(renderCharacter)}
        </div>
      </div>
      {/* sepia wash, vignette and scanlines while looking back in time; the bottom strip stays crisp */}
      <div className={history.timeTraveling ? 'time-travel-overlay active' : 'time-travel-overlay'} aria-hidden='true'/>
      {draggingAnywhere && (
        <div className={drag?.targetId !== undefined ? 'play-zone armed' : 'play-zone'} aria-hidden='true'>
          <div className='play-zone-line'>
            <span className='play-zone-label'>
              {drag?.targetId !== undefined ? 'Release to play' : 'Drag above this line to play'}
            </span>
          </div>
        </div>
      )}
      {/* the whole bottom strip is below the play line, so dropping there never plays a card */}
      <div className='battle-bottom' {...{[NO_DROP_ATTRIBUTE]: ''}}>
        <div className='control-panel'>
          {/* top to bottom: glance-only info first, then what you act on, End Turn nearest the hand */}
          <PhaseComponent phase={battle.phase}/>
          <div className='pile-counts'>
            {(['draw', 'discard'] as const).map((pile) => (
              <GameButton
                key={pile}
                size='small'
                className='pile-count'
                aria-label={`${PILES[pile].name}, ${pileCards(pile).length} cards`}
                onClick={() => { clickSound(); setOpenPile(pile); }}
                {...tip(PILES[pile].help, PILES[pile].name)}
              >
                <Icon name={pile}/><span className='pile-count-number'>{pileCards(pile).length}</span>
              </GameButton>
            ))}
          </div>
          <ManaBarComponent
            mana={battle.mana}
            maxMana={battle.maxMana}
          />
          <GameButton
            className='end-turn'
            onClick={() => { clickSound(); dispatch({type: 'END_TURN'}); }}
            disabled={!BattleTesterService.isPlayerTurn(battle) || resolving}
          >
            End Turn
          </GameButton>
          {/*
            * the potions on the belt, out to the right of End Turn and apart from it. They only show
            * once the hero carries one, and sit outside the column, so nothing moves as they come and go
            */}
          {!!battle.potions?.length && (
            <div className='potion-slots'>
              {battle.potions.map((kind, slot) => (
                <GameButton
                  key={slot}
                  className='potion-slot'
                  onClick={() => { drinkSound(); dispatch({type: 'DRINK_POTION', slot}); }}
                  disabled={!BattleTesterService.canDrinkPotion(battle, slot) || resolving}
                  aria-label={`Drink ${POTIONS[kind].name.toLowerCase()}`}
                  {...tip(potionHelp(kind), POTIONS[kind].name)}
                >
                  <PotionImage kind={kind}/>
                </GameButton>
              ))}
            </div>
          )}
        </div>
        {timeTravel && (
          <TimeTravelComponent
            history={history}
            timeTravel={() => dispatch({type: 'TIME_TRAVEL'})}
            goBack={() => dispatch({type: 'GO_BACK'})}
            goForward={() => dispatch({type: 'GO_FORWARD'})}
            resume={() => dispatch({type: 'RESUME'})}
          />
        )}
        <HandComponent
          hand={battle.hand.map((id) => battle.cardMap[id])}
          drag={drag}
          handlersFor={handlersFor}
          isPlayable={isPlayable}
          resolving={resolving}
          context={cardContext}
        />
      </div>
      {pending && (
        <CardQuestion
          card={battle.cardMap[pending.cardId]}
          context={cardContext}
          problem={pending.problem}
          onAnswered={onAnswered}
          onPlay={onPlayPending}
          onCancel={() => setPending(undefined)}
        />
      )}
      {battle.choice && !history.timeTraveling && (
        <CardChoice
          cards={battle.choice}
          onChoose={(index) => dispatch({type: 'CHOOSE_CARD', index})}
          onCancel={() => dispatch({type: 'CANCEL_CHOICE'})}
        />
      )}
      {openPile && (
        <DeckViewer
          // groupDeck sorts the cards, so the draw pile never gives away what comes next
          cards={pileCards(openPile)}
          title={PILES[openPile].name}
          note={PILES[openPile].note}
          empty={PILES[openPile].empty}
          onClose={() => setOpenPile(undefined)}
        />
      )}
      {showOutcome && (
        <Outcome
          won={battle.outcome === BattleOutcome.WON}
          note={tally.asked ? `You got ${tally.right} of ${tally.asked} math problems right in this battle.` : undefined}
          finishLabel={finishLabel}
          onFinish={onFinish && (() => { clickSound(); onFinish(state); })}
        />
      )}
    </div>
  );
}

