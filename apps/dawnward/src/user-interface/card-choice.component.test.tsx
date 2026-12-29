// @vitest-environment jsdom
import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {TRICKS} from '../engine/data/Cards';
import CardChoice from './card-choice.component';

afterEach(cleanup);

const setup = () => {
  const onChoose = vi.fn();
  const onCancel = vi.fn();
  render(<CardChoice cards={TRICKS.slice(0, 3)} onChoose={onChoose} onCancel={onCancel}/>);
  return {onCancel, onChoose};
};

it('picks a card without cancelling', () => {
  const {onCancel, onChoose} = setup();
  fireEvent.click(screen.getByRole('button', {name: /Smoke Bomb/}));
  expect(onChoose).toHaveBeenCalledWith(1);
  expect(onCancel).not.toHaveBeenCalled();
});

it('cancels with the Cancel button', () => {
  const {onCancel, onChoose} = setup();
  fireEvent.click(screen.getByRole('button', {name: 'Cancel'}));
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onChoose).not.toHaveBeenCalled();
});

it('cancels with Escape', () => {
  const {onCancel} = setup();
  fireEvent.keyDown(window, {key: 'Escape'});
  expect(onCancel).toHaveBeenCalledTimes(1);
});

it('cancels on a click away from the cards', () => {
  const {onCancel, onChoose} = setup();
  fireEvent.click(screen.getByRole('dialog', {name: 'Pick a trick'}));
  fireEvent.click(screen.getByRole('heading', {name: 'Pick a trick'}));
  expect(onCancel).toHaveBeenCalledTimes(2);
  expect(onChoose).not.toHaveBeenCalled();
});
