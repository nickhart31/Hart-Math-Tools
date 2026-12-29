// @vitest-environment jsdom
import {cleanup, render, screen} from '@testing-library/react';
import ManaBarComponent from './mana-bar.component';

afterEach(cleanup);

it('shows one segment per energy, filled for what is left, and the count', () => {
  const {container} = render(<ManaBarComponent mana={2} maxMana={3}/>);
  const segments = [...container.querySelectorAll('.mana-segment')].map((s) => s.className);
  expect(segments).toEqual(['mana-segment full', 'mana-segment full', 'mana-segment empty']);
  expect(screen.getByRole('meter').getAttribute('aria-valuenow')).toBe('2');
  expect(container.querySelector('.mana-count')?.textContent).toBe('2 / 3');
});

it('adds segments when energy goes above the max', () => {
  const {container} = render(<ManaBarComponent mana={4} maxMana={3}/>);
  expect(container.querySelectorAll('.mana-segment.full')).toHaveLength(4);
});
