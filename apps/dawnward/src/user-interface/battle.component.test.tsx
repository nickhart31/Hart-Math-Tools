// @vitest-environment jsdom
import {act, cleanup, fireEvent, render, screen} from '@testing-library/react';
import BattleBuilder from '../engine/battle/BattleBuilder';
import {Phase} from '../engine/battle/IBattle';
import {CardType, ITargetedCard} from '../engine/battle/ICard';
import {CharacterType} from '../engine/battle/ICharacter';
import {EffectType} from '../engine/battle/IEffect';
import {InitialHistory} from '../engine/battle/IHistory';
import BattleComponent from './battle.component';

const card = (name: string, amount: number): ITargetedCard => ({
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [{amount, effectType: EffectType.DAMAGE_TARGET}],
  name,
});

// hero 1, enemies 2 and 3, cards 4 (Jab, 5 damage) and 5 (Kick, 7 damage)
const battle = BattleBuilder.initial()
  .withHero({characterType: CharacterType.HERO, name: 'Hero', health: 50, maxHealth: 50})
  .withEnemy({characterType: CharacterType.ENEMY, name: 'Enemy 1', health: 50, maxHealth: 50})
  .withEnemy({characterType: CharacterType.ENEMY, name: 'Enemy 2', health: 50, maxHealth: 50})
  .withMana(3, 3)
  .withPhase(Phase.PLAYER_ACTION)
  .putCardInHand(card('Jab', 5))
  .putCardInHand(card('Kick', 7))
  .build();

const cardElement = (name: string) => screen.getByText(name).closest('[data-card-id]') as HTMLElement;
const dropTarget = (id: number) => document.querySelector(`[data-drop-target="${id}"]`) as HTMLElement;
const healthOf = (name: string) =>
  screen.getByText(name).parentElement!.querySelector('.health-text')!.textContent;

/** Pretends the pointer is over the given element. jsdom has no layout. */
const pointAt = (element?: Element) => {
  document.elementsFromPoint = () => (element ? [element, document.body] : [document.body]);
};

const down = (el: Element, pointerId: number) =>
  fireEvent.pointerDown(el, {pointerId, pointerType: 'touch', button: 0, clientX: 0, clientY: 0});
const move = (el: Element, pointerId: number) =>
  fireEvent.pointerMove(el, {pointerId, pointerType: 'touch', clientX: 5, clientY: 5});
const up = (el: Element, pointerId: number) =>
  fireEvent.pointerUp(el, {pointerId, pointerType: 'touch', clientX: 5, clientY: 5});

beforeEach(() => {
  vi.useFakeTimers();
  render(<BattleComponent initialState={{battle, history: new InitialHistory(battle)}}/>);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('BattleComponent card dragging', () => {
  it('plays a card dropped on an enemy', () => {
    const jab = cardElement('Jab');
    down(jab, 1);
    // every enemy the card can hit is marked while it is dragged
    expect(screen.getByText('Enemy 1').closest('.character')!.className).toContain('target-available');
    expect(document.querySelector('.play-zone')).toBeNull();
    pointAt(dropTarget(2));
    move(jab, 1);
    expect(screen.getByText('Enemy 1').closest('.character')!.className).toContain('target-locked');
    expect(screen.getByText('Release to play')).toBeTruthy();
    up(jab, 1);

    expect(screen.queryByText('Jab')).toBeNull();
    expect(healthOf('Enemy 1')).toBe('45/50 HP');
  });

  it('returns the card to the hand when dropped on nothing', () => {
    const jab = cardElement('Jab');
    down(jab, 1);
    pointAt(undefined);
    up(jab, 1);
    expect(screen.getAllByText('Jab').length).toBe(1);
    expect(healthOf('Enemy 1')).toBe('50/50 HP');
  });

  it('does not play a card dropped on the hero', () => {
    const jab = cardElement('Jab');
    down(jab, 1);
    pointAt(dropTarget(1));
    up(jab, 1);
    expect(screen.getAllByText('Jab').length).toBe(1);
    expect(healthOf('Hero')).toBe('50/50 HP');
  });

  it('only drags one card at a time when two fingers grab two cards', () => {
    const jab = cardElement('Jab');
    const kick = cardElement('Kick');
    down(jab, 1);
    down(kick, 2);
    pointAt(dropTarget(2));
    up(kick, 2);
    up(jab, 1);

    // only the first card grabbed was played
    expect(screen.queryByText('Jab')).toBeNull();
    expect(screen.getAllByText('Kick').length).toBe(1);
    expect(healthOf('Enemy 1')).toBe('45/50 HP');
  });

  it('lets another card be dragged after the first is released', () => {
    const jab = cardElement('Jab');
    down(jab, 1);
    pointAt(undefined);
    up(jab, 1);

    act(() => { vi.runOnlyPendingTimers(); });
    const kick = cardElement('Kick');
    down(kick, 2);
    pointAt(dropTarget(3));
    up(kick, 2);
    expect(healthOf('Enemy 2')).toBe('43/50 HP');
  });

  it('cancels the drag when the browser cancels the pointer', () => {
    const jab = cardElement('Jab');
    down(jab, 1);
    fireEvent.pointerCancel(jab, {pointerId: 1});
    pointAt(dropTarget(2));
    up(jab, 1);
    expect(healthOf('Enemy 1')).toBe('50/50 HP');
  });
});

describe('BattleComponent targeting', () => {
  it('plays an untargeted card dropped anywhere on the battlefield', () => {
    cleanup();
    const withDefend = BattleBuilder.from(battle).putCardInHand({
      cardType: CardType.UN_TARGETED,
      cost: 1,
      effectList: [{amount: 5, effectType: EffectType.BLOCK_TARGET}],
      name: 'Defend',
    }).build();
    render(<BattleComponent initialState={{battle: withDefend, history: new InitialHistory(withDefend)}}/>);
    const defend = cardElement('Defend');
    down(defend, 1);
    expect(screen.getByText('Drag above this line to play')).toBeTruthy();
    // over an enemy: the enemy is not a valid target, the battlefield behind it is
    document.elementsFromPoint = () => [dropTarget(2), document.querySelector('.battlefield')!, document.body];
    move(defend, 1);
    // no outline on the hero: the play line lights up instead
    expect(screen.getByText('Hero').closest('.character')!.className).not.toContain('target');
    expect(document.querySelector('.play-zone')!.className).toContain('armed');
    expect(screen.getByText('Release to play')).toBeTruthy();
    up(defend, 1);
    expect(screen.queryByText('Defend')).toBeNull();
    expect(screen.getByText('5', {selector: '.tag-block'})).toBeTruthy();
  });

  it('does not play a card dropped back on the hand', () => {
    const jab = cardElement('Jab');
    down(jab, 1);
    document.elementsFromPoint = () =>
      [jab, document.querySelector('.hand')!, document.querySelector('.battlefield')!, document.body];
    up(jab, 1);
    expect(screen.getAllByText('Jab').length).toBe(1);
  });

  it('does not play a card on a defeated enemy', () => {
    cleanup();
    const defeated = {
      ...battle,
      characterMap: {...battle.characterMap, 2: {...battle.characterMap[2], health: 0}},
    };
    render(<BattleComponent initialState={{battle: defeated, history: new InitialHistory(defeated)}}/>);
    const jab = cardElement('Jab');
    down(jab, 1);
    pointAt(dropTarget(2));
    up(jab, 1);
    expect(screen.getAllByText('Jab').length).toBe(1);
  });
});

describe('BattleComponent battle end', () => {
  it('shows victory when the last enemy falls and hands the result back on Continue', () => {
    cleanup();
    const nearlyWon = {
      ...battle,
      characterMap: {
        ...battle.characterMap,
        2: {...battle.characterMap[2], health: 0},
        3: {...battle.characterMap[3], health: 5},
      },
    };
    const onFinish = vi.fn();
    render(<BattleComponent
      initialState={{battle: nearlyWon, history: new InitialHistory(nearlyWon)}}
      onFinish={onFinish}
      timeTravel
    />);
    const jab = cardElement('Jab');
    down(jab, 1);
    pointAt(dropTarget(3));
    up(jab, 1);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.getByText('Victory!')).toBeTruthy();
    expect(screen.getByText('End Turn').hasAttribute('disabled')).toBe(true);

    fireEvent.click(screen.getByText('Continue'));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0][0].battle.outcome).toBe('WON');
  });

  it('leaves the time travel panel out unless the dev settings turn it on', () => {
    expect(screen.queryByText('Rewind')).toBeNull();
    expect(screen.queryByText('Time travel')).toBeNull();
  });

  it('can rewind a won battle from the victory screen and play it out again', () => {
    cleanup();
    const nearlyWon = {
      ...battle,
      characterMap: {
        ...battle.characterMap,
        2: {...battle.characterMap[2], health: 0},
        3: {...battle.characterMap[3], health: 5},
      },
    };
    const onFinish = vi.fn();
    render(<BattleComponent
      initialState={{battle: nearlyWon, history: new InitialHistory(nearlyWon)}}
      onFinish={onFinish}
      timeTravel
    />);
    const winningBlow = () => {
      const jab = cardElement('Jab');
      down(jab, 1);
      pointAt(dropTarget(3));
      up(jab, 1);
      act(() => { vi.advanceTimersByTime(1000); });
    };
    winningBlow();
    expect(screen.getByText('Victory!')).toBeTruthy();

    // the time travel panel still works under the victory screen
    fireEvent.click(screen.getByText('Rewind'));
    expect(screen.queryByText('Victory!')).toBeNull();
    for (let i = 0; i < 20; i++) { fireEvent.click(screen.getByLabelText('Back one step')); }
    fireEvent.click(screen.getByText('Resume'));
    // back before the blow: the enemy is alive again and nothing was handed to the run
    expect(healthOf('Enemy 2')).toBe('5/50 HP');
    expect(screen.queryByText('Victory!')).toBeNull();
    expect(onFinish).not.toHaveBeenCalled();

    winningBlow();
    fireEvent.click(screen.getByText('Continue'));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0][0].battle.outcome).toBe('WON');
  });
});

describe('BattleComponent turn flow', () => {
  it('runs the enemy phases on a timer and returns to the player', () => {
    fireEvent.click(screen.getByText('End Turn'));
    expect(screen.getByText('End Turn').hasAttribute('disabled')).toBe(true);
    // each step schedules the next one once React has rendered it
    for (let i = 0; i < 30; i++) {
      act(() => { vi.advanceTimersByTime(1000); });
    }
    expect(screen.getByText('End Turn').hasAttribute('disabled')).toBe(false);
    expect(screen.getByText(/Turn 2/)).toBeTruthy();
  });
});

describe('BattleComponent piles', () => {
  const withPiles = BattleBuilder.initial()
    .withHero({characterType: CharacterType.HERO, name: 'Hero', health: 50, maxHealth: 50})
    .withEnemy({characterType: CharacterType.ENEMY, name: 'Enemy 1', health: 50, maxHealth: 50})
    .withMana(3, 3)
    .withPhase(Phase.PLAYER_ACTION)
    .putCardInDeck(card('Zap', 1))
    .putCardInDeck(card('Axe', 1))
    .putCardInDeck(card('Zap', 1))
    .putCardInDeck(card('Mace', 1))
    .build();

  beforeEach(() => {
    cleanup();
    render(<BattleComponent initialState={{battle: withPiles, history: new InitialHistory(withPiles)}}/>);
  });

  it('shows the draw pile sorted, so the draw order stays hidden', () => {
    fireEvent.click(screen.getByRole('button', {name: 'Draw pile, 4 cards'}));
    const dialog = screen.getByRole('dialog', {name: 'Draw pile'});
    const names = [...dialog.querySelectorAll('.card-name')].map((title) => title.textContent);
    expect(names).toEqual(['Axe', 'Mace', 'Zap']);
    expect(dialog.querySelector('.deck-viewer-copies')?.textContent).toBe('×2');
  });

  it('says so when the discard pile is empty, and closes', () => {
    fireEvent.click(screen.getByRole('button', {name: 'Discard pile, 0 cards'}));
    expect(screen.getByText('Nothing has been discarded yet.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', {name: 'Close'}));
    expect(screen.queryByRole('dialog', {name: 'Discard pile'})).toBeNull();
  });
});
