// @vitest-environment jsdom
import {act, cleanup, fireEvent, render, screen} from '@testing-library/react';
import FullscreenControl from './fullscreen-control.component';

// jsdom has no full screen, so each test stands in for the browser's
let fullscreenElement: Element | null = null;

function setFullscreen(element: Element | null) {
  fullscreenElement = element;
  document.dispatchEvent(new Event('fullscreenchange'));
}

function stubFullscreen(enabled: boolean) {
  fullscreenElement = null;
  Object.defineProperty(document, 'fullscreenEnabled', {configurable: true, get: () => enabled});
  Object.defineProperty(document, 'fullscreenElement', {configurable: true, get: () => fullscreenElement});
  const request = vi.fn(() => { setFullscreen(document.documentElement); return Promise.resolve(); });
  const exit = vi.fn(() => { setFullscreen(null); return Promise.resolve(); });
  document.documentElement.requestFullscreen = request;
  document.exitFullscreen = exit;
  return {request, exit};
}

afterEach(cleanup);

it('enters and leaves full screen, with the icon and label following', () => {
  const {request, exit} = stubFullscreen(true);
  render(<FullscreenControl/>);

  act(() => { fireEvent.click(screen.getByRole('button', {name: 'Full screen'})); });
  expect(request).toHaveBeenCalledTimes(1);

  act(() => { fireEvent.click(screen.getByRole('button', {name: 'Exit full screen'})); });
  expect(exit).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('button', {name: 'Full screen'})).toBeTruthy();
});

it('follows the browser when the player leaves full screen with Esc', () => {
  stubFullscreen(true);
  render(<FullscreenControl/>);
  act(() => setFullscreen(document.documentElement));
  expect(screen.getByRole('button', {name: 'Exit full screen'})).toBeTruthy();
  // the browser leaves full screen on its own and only reports it
  act(() => setFullscreen(null));
  expect(screen.getByRole('button', {name: 'Full screen'})).toBeTruthy();
});

it('stays as it was when the browser refuses', async () => {
  const {request} = stubFullscreen(true);
  request.mockImplementation(() => Promise.reject(new TypeError('not allowed')));
  render(<FullscreenControl/>);
  await act(async () => { fireEvent.click(screen.getByRole('button', {name: 'Full screen'})); });
  expect(screen.getByRole('button', {name: 'Full screen'})).toBeTruthy();
});

it('is left out where the browser has no full screen, such as Safari on iPhone', () => {
  stubFullscreen(false);
  render(<FullscreenControl/>);
  expect(screen.queryByRole('button')).toBeNull();
});
