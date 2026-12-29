// @vitest-environment jsdom
import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import packageJson from '../../package.json';
import CreditsControl from './credits.component';

afterEach(cleanup);

const open = () => fireEvent.click(screen.getByRole('button', {name: 'Credits'}));

it('opens the credits from the info button', () => {
  render(<CreditsControl/>);
  expect(screen.queryByRole('dialog')).toBeNull();
  open();
  const dialog = screen.getByRole('dialog', {name: 'Dawnward'});
  expect(dialog.textContent).toContain('Jesse Hart');
  expect(dialog.textContent).not.toContain('foundation');
  expect(screen.getByRole('link', {name: /@JESShEart/}).getAttribute('href')).toBe('https://github.com/JESShEart');
  expect(dialog.textContent).toContain('Flux 3 Klein 5.6B');
  expect(screen.getByRole('link', {name: /Source code/}).getAttribute('href'))
    .toBe('https://github.com/JESShEart/rogue-like-deck-builder');
  expect(document.activeElement).toBe(screen.getByRole('button', {name: 'Close credits'}));
});

it('shows the version from package.json', () => {
  render(<CreditsControl/>);
  open();
  expect(screen.getByRole('dialog').textContent).toContain(`Version ${packageJson.version}`);
});

it('closes with the close button and gives focus back to the info button', () => {
  render(<CreditsControl/>);
  open();
  fireEvent.click(screen.getByRole('button', {name: 'Close credits'}));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole('button', {name: 'Credits'}));
});

it('closes with Escape', () => {
  render(<CreditsControl/>);
  open();
  fireEvent.keyDown(window, {key: 'Escape'});
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('closes on a click outside the panel, but not inside it', () => {
  render(<CreditsControl/>);
  open();
  fireEvent.click(screen.getByRole('heading', {name: 'Dawnward'}));
  expect(screen.queryByRole('dialog')).not.toBeNull();
  fireEvent.click(screen.getByRole('dialog'));
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('credits every track in full, grouped by where it plays', () => {
  render(<CreditsControl/>);
  open();
  const headings = screen.getAllByRole('heading', {level: 3}).map((h) => h.textContent);
  expect(headings).toEqual([
    'Menus and map', 'Battles', 'The Overlord', 'The Bog Witch', 'The Frost Giant',
    'The Drowned Captain', 'The Clockwork Tyrant', 'The Tomb King',
  ]);
  const overlord = screen.getByRole('heading', {name: 'The Overlord'}).parentElement!;
  expect(overlord.textContent).toContain('Elite: Call to War by Umplix');
  expect(overlord.textContent).toContain('Boss: Army of Darkness (Castle) by KarateStudios');
  const battles = screen.getByRole('heading', {name: 'Battles'}).parentElement!;
  expect(battles.textContent).toContain('Hope (Orchestral battle music) by MintoDog');
  expect(battles.textContent).toContain('Battle Theme B for RPG by cynicmusic');
  expect(screen.getByRole('link', {name: 'Winter Courtyard Battle'}).getAttribute('href'))
    .toBe('https://opengameart.org/content/winter-courtyard-battle');
  expect(screen.getAllByRole('listitem')).toHaveLength(17);
});
