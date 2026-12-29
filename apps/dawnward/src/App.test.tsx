// @vitest-environment jsdom
import {act, cleanup, fireEvent, render, screen, within} from '@testing-library/react';
import {vi} from 'vitest';
import App from './App';
import {RunScreen} from './engine/run/IRun';
import RunService, {HIRE_PRICE} from './engine/run/RunService';
import {readSlot, writeSlot} from './user-interface/saveSlots';
import {readHeroesHired} from './user-interface/unlocks';
import {TITLE_EXIT_MS} from './user-interface/title-screen.component';

// jsdom lays nothing out, so it has no scrollIntoView of its own
const scrollIntoView = vi.fn();
Element.prototype.scrollIntoView = scrollIntoView;

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

/** Opens the game and goes past the title screen to the save slots. */
const renderAtSlots = () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', {name: /Start/}));
};

const startNewGame = (name?: string) => {
  fireEvent.click(screen.getByRole('button', {name: 'New game in Slot 2'}));
  if (name !== undefined) {
    fireEvent.change(screen.getByRole('textbox', {name: /Hero name/}), {target: {value: name}});
  }
  fireEvent.click(screen.getByRole('button', {name: /Start run/}));
};

it('opens on the title screen, whose start button leads to the save slots', () => {
  render(<App />);
  expect(screen.getByRole('heading', {level: 1}).textContent).toBe('Dawnward');
  expect(screen.queryByText('Choose a save slot')).toBeNull();
  // not focused on load, so the first hover or tab still plays the button's lift
  expect(document.activeElement).not.toBe(screen.getByRole('button', {name: /Start/}));
  fireEvent.click(screen.getByRole('button', {name: /Start/}));
  expect(screen.getByText('Choose a save slot')).toBeTruthy();
});

it('plays the sunrise flash before the save slots when motion is allowed', () => {
  vi.useFakeTimers();
  const matchMedia = vi.fn(() => ({matches: false}));
  vi.stubGlobal('matchMedia', matchMedia);
  try {
    render(<App />);
    fireEvent.click(screen.getByRole('button', {name: /Start/}));
    fireEvent.click(screen.getByRole('button', {name: /Start/}));
    expect(screen.queryByText('Choose a save slot')).toBeNull();
    expect(document.querySelector('.title-screen-leaving')).not.toBeNull();
    act(() => { vi.advanceTimersByTime(TITLE_EXIT_MS); });
    expect(screen.getByText('Choose a save slot')).toBeTruthy();
    expect(document.querySelector('.sunrise-reveal')).not.toBeNull();
  } finally {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});

it('opens on three empty save slots', () => {
  renderAtSlots();
  expect(screen.getByText('Choose a save slot')).toBeTruthy();
  expect(screen.getAllByRole('button', {name: /New game in Slot/})).toHaveLength(3);
});

it('starts a named hero in a slot, previews their deck, and saves on arriving at a fight', () => {
  // the first name left to choose from each time
  vi.spyOn(Math, 'random').mockReturnValue(0);
  renderAtSlots();
  fireEvent.click(screen.getByRole('button', {name: 'New game in Slot 2'}));
  expect(screen.getByRole('region', {name: 'Starting deck'}).textContent).toContain('×4');
  const nameField = screen.getByRole('textbox', {name: /Hero name/}) as HTMLInputElement;
  expect(nameField.value).toBe('Fiona');
  expect(nameField.maxLength).toBe(16);
  // picking another hero swaps in one of their default names
  expect(screen.getByRole('region', {name: 'Starting deck'}).textContent).toContain('Fighter deck');
  fireEvent.click(screen.getByRole('button', {name: /Rogue/}));
  expect(nameField.value).toBe('Rowan');
  // a clicked hero is scrolled fully into view, and one already in view stays put
  expect(scrollIntoView).toHaveBeenCalledWith({block: 'nearest'});
  // the deck preview follows the chosen hero's class
  expect(screen.getByRole('region', {name: 'Starting deck'}).textContent).toContain('Rogue deck');
  // picking the same hero again offers a different one
  fireEvent.click(screen.getByRole('button', {name: /Rogue/}));
  expect(nameField.value).toBe('Wren');
  // a typed name stays when the hero changes
  fireEvent.change(nameField, {target: {value: 'Pip'}});
  fireEvent.click(screen.getByRole('button', {name: /Sorceress/}));
  expect(nameField.value).toBe('Pip');
  // an emptied field gets a default name again on the next pick
  fireEvent.change(nameField, {target: {value: '   '}});
  expect((screen.getByRole('button', {name: /Start run/}) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole('button', {name: /Rogue/}));
  expect(nameField.value).toBe('Rowan');
  fireEvent.change(nameField, {target: {value: '  Ada  '}});
  fireEvent.click(screen.getByRole('button', {name: /Start run/}));

  // a run starts at the bounty board
  expect(screen.getByRole('img', {name: 'Bounties'})).toBeTruthy();
  const saved = readSlot(1);
  expect(saved.kind === 'saved' && saved.run.heroName).toBe('Ada');
  expect(saved.kind === 'saved' && saved.run.heroId).toBe('rogue');
  fireEvent.click(screen.getAllByRole('button', {name: /^Hunt: /})[0]);
  expect(screen.getByText('Choose your path')).toBeTruthy();
  expect(screen.getByRole('img', {name: 'Ada'})).toBeTruthy();

  fireEvent.click(screen.getAllByRole('button', {name: /Battle, stage 1/})[0]);
  expect(screen.getByText('End Turn')).toBeTruthy();
  expect(screen.getAllByText('Ada').length).toBeGreaterThan(0);
  const atFight = readSlot(1);
  expect(atFight.kind === 'saved' && atFight.run.screen).toBe('BATTLE');
});

it('continues a saved run, showing its summary in the slot', () => {
  renderAtSlots();
  startNewGame('Ada');
  fireEvent.click(screen.getByText('Save & quit'));
  const slot = screen.getByText('Slot 2').closest('li')!;
  expect(within(slot).getByText('Ada')).toBeTruthy();
  expect(within(slot).getByText('80/80 HP')).toBeTruthy();
  expect(within(slot).getByText('10 cards')).toBeTruthy();
  expect(within(slot).getByText(/Last played/)).toBeTruthy();
  expect(within(slot).getByText('At the bounty board')).toBeTruthy();
  expect(within(slot).getByText('0/3 bounties cleared')).toBeTruthy();
  fireEvent.click(within(slot).getByRole('button', {name: 'Continue Slot 2'}));
  expect(screen.getByRole('img', {name: 'Bounties'})).toBeTruthy();
});

it('asks before deleting a save', () => {
  renderAtSlots();
  startNewGame('Ada');
  fireEvent.click(screen.getByText('Save & quit'));
  fireEvent.click(screen.getByRole('button', {name: 'Delete Slot 2'}));
  expect(screen.getByText("Delete this save? This can't be undone.")).toBeTruthy();
  fireEvent.click(screen.getByRole('button', {name: 'Cancel'}));
  expect(readSlot(1).kind).toBe('saved');
  fireEvent.click(screen.getByRole('button', {name: 'Delete Slot 2'}));
  fireEvent.click(screen.getByRole('button', {name: /Yes, delete/}));
  expect(readSlot(1).kind).toBe('empty');
  expect(screen.getAllByRole('button', {name: /New game in Slot/})).toHaveLength(3);
});

const heroChoices = () => screen.getAllByRole('button', {pressed: undefined})
  .filter((button) => button.classList.contains('new-game-hero'))
  .map((button) => button.querySelector('strong')!.textContent);

it('offers only the starting heroes until more are hired', () => {
  renderAtSlots();
  fireEvent.click(screen.getByRole('button', {name: 'New game in Slot 2'}));
  expect(heroChoices()).toEqual(['Fighter', 'Rogue', 'Sorceress']);
});

it('loads a run that cleared every bounty back to its board, where hiring a hero unlocks them for every slot', () => {
  const run = RunService.create(1, undefined, 'Ada');
  const won = {
    ...run,
    bounties: run.bounties.map((posting) => ({...posting, cleared: true})),
    gold: HIRE_PRICE + 10,
    screen: RunScreen.WON,
  };
  writeSlot(0, won);
  renderAtSlots();
  const slot = screen.getByText('Slot 1').closest('li')!;
  expect(within(slot).getByText('Cleared every bounty')).toBeTruthy();
  fireEvent.click(within(slot).getByRole('button', {name: 'Continue Slot 1'}));
  const spot = screen.getByRole('complementary', {name: 'Hero for hire'});
  fireEvent.click(within(spot).getByRole('button', {name: /Hire/}));
  expect(readHeroesHired()).toBe(1);
  const saved = readSlot(0);
  expect(saved.kind === 'saved' && saved.run.hiredHeroId).toBe('brawler');

  fireEvent.click(screen.getByText('Save & quit'));
  fireEvent.click(screen.getByRole('button', {name: 'New game in Slot 2'}));
  expect(heroChoices()).toEqual(['Fighter', 'Rogue', 'Sorceress', 'Brawler']);
});
