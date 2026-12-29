// @vitest-environment jsdom
import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {findHero} from '../engine/data/Heroes';
import DeckViewer from './deck-viewer.component';

afterEach(cleanup);

const viewer = (heroId: string) => {
  const hero = findHero(heroId)!;
  return render(<DeckViewer cards={hero.deck} title='Starting deck' owner={{heroClass: hero.title, heroId}} inline/>);
};

/** What the first flip card's badge says its other side does. */
const flipTip = (container: HTMLElement) => container.querySelector('.card-flip')?.getAttribute('data-tip');

it('flips a duo\'s cards to the other partner\'s side from their crest, and back', () => {
  const {container} = viewer('oathbound');
  expect(flipTip(container)).toContain('While the Priestess leads');
  fireEvent.click(screen.getByRole('button', {name: 'Flip cards to the Priestess\'s side'}));
  expect(flipTip(container)).toContain('While the Paladin leads');
  fireEvent.click(screen.getByRole('button', {name: 'Flip cards to the Paladin\'s side'}));
  expect(flipTip(container)).toContain('While the Priestess leads');
});

it('shows a solo hero\'s crest as a plain picture', () => {
  const {container} = viewer('fighter');
  expect(container.querySelector('.hero-crest')).not.toBeNull();
  expect(screen.queryByRole('button', {name: /Flip cards/})).toBeNull();
});
