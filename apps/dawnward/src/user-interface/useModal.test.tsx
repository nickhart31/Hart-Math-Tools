// @vitest-environment jsdom
import {act, cleanup, fireEvent, render, screen} from '@testing-library/react';
import {useRef, useState} from 'react';
import {ABOVE_OVERLAY_ATTRIBUTE, useModal} from './useModal';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

function Dialog({onClose, quiet}: {onClose?: () => void, quiet?: boolean}) {
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, {onClose, quiet});
  return (
    <div ref={ref} role='dialog'>
      <button>Inside</button>
    </div>
  );
}

function Screen({closable = true, quiet = false}: {closable?: boolean, quiet?: boolean}) {
  const [open, setOpen] = useState(false);
  return (
    <div className='stage'>
      <main>
        <button onClick={() => setOpen(true)}>Open</button>
        <div>
          <button>Behind</button>
          <div {...{[ABOVE_OVERLAY_ATTRIBUTE]: ''}}><button>Kept</button></div>
        </div>
      </main>
      {open && <Dialog onClose={closable ? () => setOpen(false) : undefined} quiet={quiet}/>}
    </div>
  );
}

const button = (name: string) => screen.getByRole('button', {name});
/** Whether the element or anything around it is inert. */
function isInert(element: HTMLElement) {
  for (let e: HTMLElement | null = element; e; e = e.parentElement) { if (e.inert) { return true; } }
  return false;
}

it('moves focus in, makes everything behind inert except kept elements, and undoes it on close', () => {
  render(<Screen/>);
  button('Open').focus();
  fireEvent.click(button('Open'));
  expect(document.activeElement).toBe(button('Inside'));
  expect(isInert(screen.getByText('Behind'))).toBe(true);
  expect(isInert(screen.getByText('Open'))).toBe(true);
  expect(isInert(screen.getByText('Kept'))).toBe(false);
  fireEvent.keyDown(window, {key: 'Escape'});
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(isInert(screen.getByText('Behind'))).toBe(false);
  expect(document.activeElement).toBe(button('Open'));
});

it('closes when keyboard focus lands outside it', () => {
  render(<Screen/>);
  fireEvent.click(button('Open'));
  // jsdom matches :focus-visible for any focus, as a browser does for Tab
  act(() => button('Kept').focus());
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('stays open when a click focuses something outside it', () => {
  render(<Screen/>);
  fireEvent.click(button('Open'));
  // a browser doesn't match :focus-visible for focus from a click
  const matches = Element.prototype.matches;
  vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, selector: string) {
    return selector === ':focus-visible' ? false : matches.call(this, selector);
  });
  act(() => button('Kept').focus());
  expect(screen.queryByRole('dialog')).not.toBeNull();
});

it('stays open on Escape when it has no way to close', () => {
  render(<Screen closable={false}/>);
  fireEvent.click(button('Open'));
  fireEvent.keyDown(window, {key: 'Escape'});
  expect(screen.queryByRole('dialog')).not.toBeNull();
});

it('can move focus in quietly, without the ring', () => {
  const focus = vi.spyOn(HTMLElement.prototype, 'focus');
  render(<Screen quiet/>);
  fireEvent.click(button('Open'));
  expect(document.activeElement).toBe(button('Inside'));
  expect(focus).toHaveBeenLastCalledWith({preventScroll: true, focusVisible: false});
});
