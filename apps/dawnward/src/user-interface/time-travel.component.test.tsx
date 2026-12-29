// @vitest-environment jsdom
import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import IHistory from '../engine/battle/IHistory';
import TimeTravelComponent from './time-travel.component';

afterEach(cleanup);

const noop = () => undefined;
const renderPanel = (history: Partial<IHistory>) => render(
  <TimeTravelComponent history={history as IHistory} timeTravel={noop} goBack={noop} goForward={noop} resume={noop}/>,
);

it('keeps the same rows whether live or time traveling, so the panel does not change size', () => {
  const live = renderPanel({index: 1, timeline: [{}, {}] as IHistory['timeline'], timeTraveling: false});
  const liveRows = [...live.container.querySelector('.time-travel-panel')!.children].map((e) => e.className);
  expect(screen.getByText('Live')).toBeTruthy();
  cleanup();
  const traveling = renderPanel({index: 0, timeline: [{}, {}] as IHistory['timeline'], timeTraveling: true});
  const travelingRows = [...traveling.container.querySelector('.time-travel-panel')!.children].map((e) => e.className);
  expect(screen.getByText('Step 1 of 2')).toBeTruthy();
  expect(travelingRows).toEqual(liveRows);
});

it("shows a button's help in the status line while it is hovered, instead of a floating tooltip", () => {
  renderPanel({index: 1, timeline: [{}, {}] as IHistory['timeline'], timeTraveling: true});
  fireEvent.pointerEnter(screen.getByLabelText('Back one step'), {pointerType: 'mouse'});
  expect(screen.getByText('Back one step', {selector: 'span'})).toBeTruthy();
  expect(screen.queryByText('Step 2 of 2')).toBeNull();
  fireEvent.pointerLeave(screen.getByLabelText('Back one step'));
  expect(screen.getByText('Step 2 of 2')).toBeTruthy();
  expect(document.querySelector('[data-tip]')).toBeNull();
});

it('shows no hint for a disabled button', () => {
  renderPanel({index: 0, timeline: [{}, {}] as IHistory['timeline'], timeTraveling: true});
  fireEvent.pointerEnter(screen.getByLabelText('Back one step'), {pointerType: 'mouse'});
  expect(screen.getByText('Step 1 of 2')).toBeTruthy();
  fireEvent.pointerEnter(screen.getByLabelText('Forward one step'), {pointerType: 'mouse'});
  expect(screen.getByText('Forward one step', {selector: 'span'})).toBeTruthy();
});

it('shows the step count after a click until the pointer leaves and comes back', () => {
  renderPanel({index: 1, timeline: [{}, {}, {}] as IHistory['timeline'], timeTraveling: true});
  const back = screen.getByLabelText('Back one step');
  fireEvent.pointerEnter(back, {pointerType: 'mouse'});
  expect(screen.getByText('Back one step', {selector: 'span'})).toBeTruthy();
  fireEvent.click(back);
  expect(screen.getByText('Step 2 of 3')).toBeTruthy();
  fireEvent.pointerLeave(back);
  fireEvent.pointerEnter(back, {pointerType: 'mouse'});
  expect(screen.getByText('Back one step', {selector: 'span'})).toBeTruthy();
});

it('never shows a hint for a touch tap', () => {
  renderPanel({index: 1, timeline: [{}, {}, {}] as IHistory['timeline'], timeTraveling: true});
  fireEvent.pointerEnter(screen.getByLabelText('Back one step'), {pointerType: 'touch'});
  expect(screen.getByText('Step 2 of 3')).toBeTruthy();
});
