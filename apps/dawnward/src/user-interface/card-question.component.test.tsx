// @vitest-environment jsdom
import {act, cleanup, fireEvent, render, screen} from '@testing-library/react';
import BattleBuilder from '../engine/battle/BattleBuilder';
import {Phase} from '../engine/battle/IBattle';
import {CardType, ICard} from '../engine/battle/ICard';
import {CharacterType} from '../engine/battle/ICharacter';
import {EffectType} from '../engine/battle/IEffect';
import {InitialHistory} from '../engine/battle/IHistory';
import {bogCurse} from '../engine/data/Cards';
import {BLANK, IMath} from '../math';
import BattleComponent from './battle.component';
import {RIGHT_ANSWER_MS} from './card-question.component';

const jab: ICard = {cardType: CardType.TARGETED, cost: 1, effectList: [{amount: 4, effectType: EffectType.DAMAGE_TARGET}], name: 'Jab'};
const battle = BattleBuilder.initial()
  .withHero({characterType: CharacterType.HERO, name: 'Hero', health: 50, maxHealth: 50})
  .withEnemy({characterType: CharacterType.ENEMY, name: 'Enemy', health: 50, maxHealth: 50})
  .withMana(3, 3)
  .withPhase(Phase.PLAYER_ACTION)
  .putCardInHand(jab)
  .putCardInHand({...jab, name: 'Kick'})
  .putCardInHand(bogCurse)
  .build();

/** A stand-in kind of math, which also shows the battle needs nothing of math facts. Its answers count up: 1, 2, 3. */
function countingMath() {
  let made = 0;
  let settings = 'a';
  const record = vi.fn();
  const math: IMath = {
    Settings: () => null,
    next: () => {
      made += 1;
      const answer = String(made);
      return {
        blankLabel: 'Answer', check: (typed) => (typed ? typed === answer : undefined), parts: [`Q${made}`, BLANK],
        solution: `It is ${answer}`, topic: 'Counting', unreadable: 'Type something.',
      };
    },
    record: (_, right) => record(right),
    settingsId: () => settings,
    summary: () => 'Counting',
  };
  return {math, record, changeSettings: () => { settings += 'a'; }};
}

const enemyHealth = () => screen.getByText('Enemy').parentElement!.querySelector('.health-text')!.textContent;
const drop = (name: string, target = 2) => {
  const element = screen.getAllByText(name)[0].closest('[data-card-id]')!;
  fireEvent.pointerDown(element, {pointerId: 1, pointerType: 'touch', button: 0});
  const zone = document.querySelector(`[data-drop-target="${target}"]`)!;
  document.elementsFromPoint = () => [zone];
  fireEvent.pointerUp(element, {pointerId: 1, pointerType: 'touch'});
};
const answer = (text: string) => {
  fireEvent.change(screen.getByLabelText('Answer'), {target: {value: text}});
  fireEvent.click(screen.getByRole('button', {name: 'Check'}));
};

let counting: ReturnType<typeof countingMath>;
beforeEach(() => {
  vi.useFakeTimers();
  counting = countingMath();
  render(<BattleComponent initialState={{battle, history: new InitialHistory(battle)}} math={counting.math}/>);
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

it('asks before the card plays, and a right answer powers it up', () => {
  drop('Jab');
  expect(enemyHealth()).toBe('50/50 HP');
  answer('1');
  expect(screen.getByText('Correct! Powered up!')).toBeTruthy();
  expect(counting.record.mock.calls).toEqual([[true]]);
  act(() => { vi.advanceTimersByTime(RIGHT_ANSWER_MS); });
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(enemyHealth()).toBe('44/50 HP');
});

it('shows the answer after a wrong one, and the card plays as printed when the student goes on', () => {
  drop('Jab');
  answer('9');
  expect(screen.getByRole('status').textContent).toContain('It is 1');
  act(() => { vi.advanceTimersByTime(RIGHT_ANSWER_MS * 3); });
  expect(enemyHealth()).toBe('50/50 HP');
  fireEvent.click(screen.getByRole('button', {name: 'Play card'}));
  expect(enemyHealth()).toBe('46/50 HP');
  expect(counting.record.mock.calls).toEqual([[false]]);
});

it('does not count text that is not an answer', () => {
  drop('Jab');
  answer('');
  expect(screen.getByText('Type something.')).toBeTruthy();
  expect(counting.record).not.toHaveBeenCalled();
});

it('types with the number pad', () => {
  drop('Jab');
  fireEvent.click(screen.getByRole('button', {name: '7'}));
  fireEvent.click(screen.getByRole('button', {name: '0'}));
  expect(screen.getByLabelText<HTMLInputElement>('Answer').value).toBe('70');
  fireEvent.click(screen.getByRole('button', {name: 'Delete'}));
  expect(screen.getByLabelText<HTMLInputElement>('Answer').value).toBe('7');
});

it('asks the same problem again after a card is put back, whichever card is next', () => {
  drop('Jab');
  fireEvent.click(screen.getByRole('button', {name: 'Put card back'}));
  expect(screen.getAllByText('Jab').length).toBeGreaterThan(0);
  drop('Kick');
  expect(screen.getByText('Q1')).toBeTruthy();
  // new settings need a new problem
  fireEvent.click(screen.getByRole('button', {name: 'Put card back'}));
  counting.changeSettings();
  drop('Kick');
  expect(screen.getByText('Q2')).toBeTruthy();
});

it('plays a curse without asking', () => {
  drop('Bog Curse', 1);
  expect(screen.queryByRole('dialog')).toBeNull();
});
