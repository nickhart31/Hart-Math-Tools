import {useCallback, useEffect, useMemo, useReducer, useState} from 'react';
import {IRun, NodeType, RunScreen} from '../engine/run/IRun';
import RunService, {MAX_DECK_SIZE, MIN_DECK_SIZE, SKIP_GOLD} from '../engine/run/RunService';
import {MATH} from '../math';
import BattleComponent from './battle.component';
import {useBoardRefill} from './boardRefill';
import BossPortrait from './boss-portrait.component';
import BountyBoard, {BountiesSign, DangerNote} from './bounty-board.component';
import BountyCleared from './bounty-payout.component';
import CampHero, {REST_HEAL_MS} from './camp-hero.component';
import {backdropStyle, nodeArt} from './battleBackgrounds';
import './card.component.css';
import CardFace from './card-face.component';
import DeckViewer from './deck-viewer.component';
import EncounterTitle from './encounter-title.component';
import {cardClass} from './cardLook';
import {artAtHealth, heroArt} from './heroArt';
import HeroImage from './hero-image.component';
import {findHero, heroForHire} from '../engine/data/Heroes';
import MapComponent from './map.component';
import {useMusic} from './music';
import {NODE_ICON, NODE_LABEL} from './nodeLabels';
import GameButton from './game-button.component';
import HireSpot from './hire-spot.component';
import Icon from './icon.component';
import {IGoldTally, useGoldTally} from './goldTally';
import {PotionBelt} from './potion.component';
import Purse, {GoldAmount} from './purse.component';
import './run.component.css';
import {clickSound, healSound, pickSound} from './sound';
import {RunAction, runReducer} from './runReducer';
import {readEndlessBests, recordEndlessRun} from './records';
import {usePreloadBounty} from './runAssets';
import Shop from './shop.component';
import ShopStage from './shop-stage.component';
import {shopkeeper} from './shopkeepers';

interface IProps {
  readonly initialRun: IRun;
  /** Called with the run each time it changes, to autosave it. */
  readonly onChange?: (run: IRun) => void;
  /** Back to the save slots. */
  readonly onExit: () => void;
  /** How many heroes the player has hired, over every run: the next one waits at the bounty board. */
  readonly heroesHired: number;
  /** Counts one more hero hired, for good. */
  readonly onHire: () => void;
}

/**
 * The health a rest just gave back, while its heal plays on the hero at the camp. Resting sends
 * the run straight to the map, so it is saved healed; the camp stays on screen until the heal has played.
 */
function useRestHeal(run: IRun): number | undefined {
  const [seen, setSeen] = useState(run);
  const [healed, setHealed] = useState<number>();
  if (run !== seen) {
    setSeen(run);
    if (seen.screen === RunScreen.REST && run.screen === RunScreen.MAP && run.health > seen.health) {
      setHealed(run.health - seen.health);
    }
  }
  useEffect(() => {
    if (!healed) { return; }
    const timer = window.setTimeout(() => setHealed(undefined), REST_HEAL_MS);
    return () => window.clearTimeout(timer);
  }, [healed]);
  return healed;
}

/** The hero standing by the map, beaten up at low health. */
function MapHero({run}: {run: IRun}) {
  return (
    <figure className='run-map-hero'>
      <HeroImage art={artAtHealth(heroArt(run.heroId), run.health, run.maxHealth)} alt={run.heroName}/>
    </figure>
  );
}

interface IStatusProps {
  run: IRun;
  onViewDeck: () => void;
  onExit: () => void;
  /** Health a rest just gave back: the readout flashes green. */
  healed?: number;
  /** The purse's count, running up after gold comes in. */
  goldTally: IGoldTally;
}

function RunStatus({run, onViewDeck, onExit, healed, goldTally}: IStatusProps) {
  return (
    <div className='run-status'>
      <span className='run-hero-name'>{run.heroName}</span>
      <span className={healed ? 'run-hp run-hp-healed' : 'run-hp'}>
        <Icon name='health'/> {run.health}/{run.maxHealth} HP
      </span>
      <Purse gold={run.gold} tally={goldTally}/>
      {RunService.potions(run).length > 0 && <PotionBelt potions={RunService.potions(run)}/>}
      <GameButton size='small' className='run-deck-button' onClick={() => { clickSound(); onViewDeck(); }}>
        <Icon name='draw'/> {run.deck.length} cards <span className='run-deck-button-hint'>View deck</span>
      </GameButton>
      {run.map
        ? <span>Stage {run.path.length}/{run.map.floors.length}</span>
        : run.endless
          ? <span className='run-endless'>Endless hunt: {RunService.bountiesCleared(run)} bounties</span>
          : <span>Bounties {RunService.bountiesCleared(run)}/{run.bounties.length}</span>}
      <GameButton size='small' className='run-exit-button' onClick={() => { clickSound(); onExit(); }}>Save &amp; quit</GameButton>
    </div>
  );
}

/**
 * The end of a run. In endless mode falling is how every run ends, so it shows how far the hero got,
 * against the best this hero has done, and keeps the record.
 */
function RunOver({run, onExit}: {readonly run: IRun; readonly onExit: () => void}) {
  const cleared = RunService.bountiesCleared(run);
  // read before this run is kept, to tell a new best
  const [best] = useState(() => readEndlessBests()[run.heroId] ?? 0);
  useEffect(() => { if (run.endless) { recordEndlessRun(run.heroId, cleared); } }, [run.endless, run.heroId, cleared]);
  const heroClass = findHero(run.heroId)?.title ?? 'Hero';
  return (
    <div className='run run-panel run-backdrop run-lost' style={backdropStyle(RunService.currentNode(run)?.background)}>
      <h1>{run.endless ? 'Your hunt is over' : 'Your run is over'}</h1>
      {run.endless
        ? (
          <>
            <p>You cleared {cleared} bounties before you fell.</p>
            <p className='run-lost-best'>
              {cleared > best ? `A new best for the ${heroClass}!` : `Best for the ${heroClass}: ${best} bounties.`}
            </p>
          </>
        )
        : <p>You fell at stage {run.path.length} of {run.map?.floors.length ?? 0}.</p>}
      <div className='run-end-buttons'>
        <GameButton size='large' onClick={() => { clickSound(); onExit(); }}>Back to save slots</GameButton>
      </div>
    </div>
  );
}

export default function RunComponent({initialRun, onChange, onExit, heroesHired, onHire}: IProps) {
  const [run, dispatch] = useReducer(runReducer, initialRun);
  const [deckOpen, setDeckOpen] = useState(false);
  const [removing, setRemoving] = useState(false);
  const owner = {heroClass: findHero(run.heroId)?.title ?? 'Hero', heroId: run.heroId};
  useMusic(run.screen === RunScreen.BATTLE ? RunService.battleMusic(run) : 'map');
  const restHeal = useRestHeal(run);
  // counted here, as each screen draws its own status bar and gold mostly comes in between screens
  const goldTally = useGoldTally(run.gold);
  usePreloadBounty(run);
  // in endless mode, a cleared board comes down by itself; from the won board, when the player goes on
  const postNewBoard = useCallback(() => dispatch({type: 'POST_NEW_BOARD'}), []);
  const [refill, keepHunting] = useBoardRefill(
    run.bounties.length, run.screen === RunScreen.BOARD && RunService.canPostNewBoard(run), postNewBoard,
  );
  const status = <RunStatus run={run} onViewDeck={() => setDeckOpen(true)} onExit={onExit} healed={restHeal} goldTally={goldTally}/>;

  // autosave: every change to the run is a safe point, including arriving at a fight,
  // so reloading during a battle restarts that battle
  useEffect(() => { onChange?.(run); }, [run, onChange]);
  const deckViewer = deckOpen && (
    <DeckViewer cards={run.deck} title='Your deck' owner={owner} onClose={() => setDeckOpen(false)}/>
  );
  /**
   * Picks a card to remove, by default for free. It stays open where several can go, as on a
   * bounty's payout. A shop sells the removal instead.
   */
  const removeForFree = (cardName: string): RunAction => ({type: 'REMOVE_CARD', cardName});
  const remover = (title: string, stayOpen = false, remove = removeForFree) => removing && (
    <DeckViewer
      cards={run.deck}
      title={title}
      owner={owner}
      onClose={() => setRemoving(false)}
      pick={{
        blocked: RunService.canRemoveCard(run) ? undefined : `Your deck is at the ${MIN_DECK_SIZE} card minimum.`,
        onPick: (cardName) => {
          pickSound();
          if (!stayOpen) { setRemoving(false); }
          dispatch(remove(cardName));
        },
        verb: 'Remove',
      }}
    />
  );

  // a new battle each time the player steps onto a fight
  const battleKey = run.screen === RunScreen.BATTLE ? `${run.currentNodeId}:${run.battleSeed}` : undefined;
  const battle = useMemo(
    () => (battleKey ? RunService.createBattle(run) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [battleKey],
  );

  if (run.screen === RunScreen.BATTLE && battle) {
    const node = RunService.currentNode(run);
    return (
      <div className='run'>
        <BattleComponent
          key={battleKey}
          title={<EncounterTitle run={run}/>}
          initialState={battle}
          background={node?.background}
          weather={node?.weather}
          heroArt={heroArt(run.heroId)}
          math={MATH}
          onFinish={(finished) => dispatch({type: 'FINISH_BATTLE', battle: finished.battle})}
        />
      </div>
    );
  }

  if (run.screen === RunScreen.REWARD) {
    const full = RunService.deckFull(run);
    // the spoils of the fight just won, over the place it was fought
    return (
      <div className='run run-panel run-backdrop run-reward-screen' style={backdropStyle(RunService.currentNode(run)?.background)}>
        {status}
        {run.rewardGold !== undefined && (
          <p className='reward-gold'>You found <GoldAmount amount={run.rewardGold}/> gold</p>
        )}
        <h2>Choose a card to add to your deck</h2>
        {full
          ? (
            <div className='deck-full'>
              <p>
                Your deck is full. It can hold at most {MAX_DECK_SIZE} cards.
                Remove a card to make room, or skip this reward.
              </p>
              <GameButton onClick={() => { clickSound(); setRemoving(true); }}><Icon name='remove'/> Remove a card</GameButton>
            </div>
          )
          : run.message && <p className='run-message'>{run.message}</p>}
        <div className={full ? 'reward-choices reward-choices-full' : 'reward-choices'}>
          {(run.rewardChoices || []).map((card, i) => (
            // eslint-disable-next-line no-restricted-syntax -- one-off: a reward card
            <button
              key={i}
              className='reward-card'
              disabled={full}
              onClick={() => { pickSound(); dispatch({type: 'CHOOSE_REWARD', card}); }}
            >
              <div className={cardClass(card)}><CardFace card={card}/></div>
            </button>
          ))}
        </div>
        <GameButton size='large' className='skip' onClick={() => { clickSound(); dispatch({type: 'CHOOSE_REWARD'}); }}>
          Skip <GoldAmount amount={SKIP_GOLD} sign/>
        </GameButton>
        {remover('Make room in your deck')}
        {deckViewer}
      </div>
    );
  }

  const bounty = RunService.currentBounty(run);
  if (run.screen === RunScreen.BOUNTY && bounty) {
    const arena = RunService.currentNode(run)?.background;
    const removalsLeft = RunService.bountyRemovalsLeft(run);
    return (
      <div className='run run-panel run-backdrop bounty-cleared' style={backdropStyle(arena)}>
        {status}
        <BountyCleared
          bounty={bounty}
          background={arena}
          gold={run.rewardGold ?? RunService.bountyGold(run)}
          cards={run.rewardChoices ?? []}
          deckFull={RunService.deckFull(run)}
          removalsLeft={removalsLeft}
          onCollect={(card) => dispatch({type: 'COLLECT_BOUNTY', card})}
          onRemoveCards={() => setRemoving(true)}
        />
        {/* the last free removal closes it */}
        {remover(`Remove ${removalsLeft === 1 ? '1 more card' : `up to ${removalsLeft} cards`} for free`, removalsLeft > 1)}
        {deckViewer}
      </div>
    );
  }

  // the camp stays up after a rest while its heal plays, with the choices out of reach
  if (run.screen === RunScreen.REST || restHeal) {
    const heal = restHeal ?? RunService.restHealAmount(run);
    const canRemove = RunService.canRemoveCard(run);
    return (
      <div className='run run-panel run-backdrop run-rest-screen' style={backdropStyle(RunService.currentNode(run)?.background)}>
        <CampHero run={run} healed={restHeal}/>
        {status}
        <h2>A quiet campfire. Choose one.</h2>
        <div className='rest-choices' inert={!!restHeal}>
          {/* eslint-disable-next-line no-restricted-syntax -- one-off: a campfire choice card */}
          <button
            className='rest-choice'
            // resting heals with the same shimmer as in battle, as the green number rises; at full HP it is just a choice
            onClick={() => { if (heal > 0) { healSound(); } else { pickSound(); } dispatch({type: 'REST'}); }}
          >
            <Icon name='heal'/>
            <strong>Rest</strong>
            <span>{heal > 0 ? `Recover ${heal} HP` : 'Already at full HP'}</span>
          </button>
          {/* eslint-disable-next-line no-restricted-syntax -- one-off: a campfire choice card */}
          <button
            className='rest-choice'
            disabled={!canRemove}
            onClick={() => { clickSound(); setRemoving(true); }}
          >
            <Icon name='remove'/>
            <strong>Remove a card</strong>
            <span>{canRemove ? 'Take one card out of your deck' : `Your deck can't go below ${MIN_DECK_SIZE} cards`}</span>
          </button>
        </div>
        {remover('Remove a card')}
        {deckViewer}
      </div>
    );
  }

  const shopNode = RunService.currentNode(run);
  if (run.screen === RunScreen.SHOP && shopNode) {
    const art = nodeArt(shopNode);
    const keeper = shopkeeper(shopNode.background);
    return (
      <div className='run run-panel shop-screen' style={art ? {backgroundImage: `url('${art}')`} : undefined}>
        {keeper && run.shop && <ShopStage run={run} shop={run.shop} keeper={keeper}/>}
        {status}
        <Shop
          run={run}
          onBuyCard={(index) => dispatch({type: 'BUY_CARD', index})}
          onBuyRemoval={() => setRemoving(true)}
          onBuyPotion={() => dispatch({type: 'BUY_POTION'})}
          onLeave={() => dispatch({type: 'LEAVE_SHOP'})}
        />
        {remover('Remove a card', false, (cardName) => ({type: 'BUY_REMOVAL', cardName}))}
        {deckViewer}
      </div>
    );
  }

  if (run.screen === RunScreen.LOST) {
    return <RunOver run={run} onExit={onExit}/>;
  }

  // the board, between bounties or with every one cleared, where the run can be loaded back to
  if (run.screen === RunScreen.BOARD || run.screen === RunScreen.WON || !run.map || !bounty) {
    const won = run.screen === RunScreen.WON;
    const hero = heroForHire(heroesHired);
    return (
      <div className='run run-panel bounty-board-screen wood-buttons'>
        {status}
        <BountiesSign/>
        <BountyBoard run={run} refill={refill} onChoose={(bountyId) => dispatch({type: 'CHOOSE_BOUNTY', bountyId})}/>
        <HireSpot
          run={run}
          hero={hero}
          onHire={() => {
            if (!hero || !RunService.canHire(run)) { return; }
            dispatch({type: 'HIRE', hero});
            onHire();
          }}
        />
        {won
          ? !refill && (
            <div className='bounty-board-won'>
              <p>Every bounty is cleared! You won with a deck of {run.deck.length} cards.</p>
              {run.message && <p className='run-message'>{run.message}</p>}
              <GameButton onClick={() => { clickSound(); keepHunting(); }}>
                <Icon name='boss'/> Keep hunting
              </GameButton>
              <p className='bounty-board-won-note'>
                Take on new bounties, each harder than the last, until you fall.
                {hero && !run.hiredHeroId && ` The ${hero.title} won't wait for you.`}
              </p>
            </div>
          )
          : (
            <>
              <DangerNote run={run}/>
              {run.message && <p className='run-message'>{run.message}</p>}
            </>
          )}
        {deckViewer}
      </div>
    );
  }

  const map = run.map;
  return (
    <div className='run run-panel run-map-screen'>
      <MapHero run={run}/>
      {status}
      <BossPortrait
        boss={bounty.boss}
        background={map.floors[map.floors.length - 1][0]?.background}
        reward={RunService.bountyGold(run)}
      />
      <h2>{run.path.length ? 'Choose your next stop' : 'Choose your path'}</h2>
      {run.message && <p className='run-message'>{run.message}</p>}
      <MapComponent
        map={map}
        path={run.path}
        available={RunService.availableNodes(run)}
        onChoose={(nodeId) => dispatch({type: 'CHOOSE_NODE', nodeId})}
      />
      <div className='map-legend'>
        {Object.values(NodeType).map((type) => (
          <span key={type}><Icon name={NODE_ICON[type]} className={`node-icon-${type.toLowerCase()}`}/> {NODE_LABEL[type]}</span>
        ))}
      </div>
      {deckViewer}
    </div>
  );
}
