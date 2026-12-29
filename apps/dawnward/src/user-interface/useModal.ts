import {RefObject, useEffect, useRef} from 'react';

/** Marks an element that stays usable above every overlay, like the music button and the dev-only time travel panel. */
export const ABOVE_OVERLAY_ATTRIBUTE = 'data-above-overlay';
const FOCUSABLE = 'button:not(:disabled), a[href], input:not(:disabled), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Makes everything on the stage inert except the dialog, and anything marked
 * with ABOVE_OVERLAY_ATTRIBUTE. A kept element's container stays live, but
 * everything else in it is made inert, so a kept element can sit anywhere.
 * Returns a function that undoes it.
 */
function inertAllBut(root: Element, keep: Element[]): () => void {
  const changed: HTMLElement[] = [];
  const visit = (parent: Element) => {
    for (const child of Array.from(parent.children)) {
      if (!(child instanceof HTMLElement) || keep.includes(child)) { continue; }
      if (keep.some((k) => child.contains(k))) {
        visit(child);
      } else if (!child.inert) {
        child.inert = true;
        changed.push(child);
      }
    }
  };
  visit(root);
  return () => changed.forEach((element) => { element.inert = false; });
}

interface IModalOptions {
  /** Closes it on Escape, or when keyboard focus leaves it. Leave out for a dialog that can't be closed. */
  onClose?: () => void;
  /** Where focus goes when it opens. Defaults to the first thing in it that takes focus. */
  initialFocus?: RefObject<HTMLElement | null>;
  /** Moves focus in without showing the ring (focusVisible: false), for a dialog the game opens on its own. */
  quiet?: boolean;
  /**
   * Where focus goes when it closes, such as the button that opened it. Defaults to
   * whatever had focus before, but Safari doesn't focus a button you click, so pass it.
   */
  returnFocus?: RefObject<HTMLElement | null>;
}

/**
 * The behaviour every overlay shares, so it acts like a modal dialog:
 * - everything behind it is inert, so Tab can't reach it, except the music
 *   button and anything else marked to stay above overlays;
 * - focus moves into it when it opens, and back where it was when it closes;
 * - if it can be closed, Escape closes it, and so does keyboard focus landing
 *   outside it (a click elsewhere, such as on the music button, doesn't).
 */
export function useModal(ref: RefObject<HTMLElement | null>, {onClose, initialFocus, quiet = false, returnFocus}: IModalOptions = {}) {
  // read the latest without reopening the dialog when the parent passes a new function
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; });
  const closable = !!onClose;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) { return undefined; }
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const back = returnFocus?.current ?? before;
    const stage = dialog.closest('.stage') ?? document.body;
    const restoreInert = inertAllBut(stage, [dialog, ...Array.from(stage.querySelectorAll(`[${ABOVE_OVERLAY_ATTRIBUTE}]`))]);

    const target = initialFocus?.current ?? dialog.querySelector<HTMLElement>(FOCUSABLE);
    // focusVisible: false keeps the ring off for focus the game moves on its own, until the player uses the keyboard;
    // otherwise the browser decides, as it does for any focus
    target?.focus(quiet ? {preventScroll: true, focusVisible: false} : {preventScroll: true});

    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && closable) { closeRef.current?.(); } };
    const onFocusIn = (e: FocusEvent) => {
      const next = e.target;
      // keyboard focus landing outside closes it; a click on the music button focuses it without :focus-visible, so it doesn't
      if (closable && next instanceof Element && !dialog.contains(next) && next.matches(':focus-visible')) { closeRef.current?.(); }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('focusin', onFocusIn);

    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('focusin', onFocusIn);
      restoreInert();
      // focus goes back where it was, unless the player already moved it somewhere else
      const active = document.activeElement;
      if (back?.isConnected && (!active || active === document.body || dialog.contains(active))) {
        back.focus({preventScroll: true});
      }
    };
    // opening and closing are the dialog mounting and unmounting
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
