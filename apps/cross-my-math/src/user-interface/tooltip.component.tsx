import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import CleanMark from './clean-mark.component';
import './tooltip.component.css';
import {
  placeTip, placeTipBeside, TIP_ANCHOR_ATTRIBUTE, TIP_ATTRIBUTE, TIP_CLEAN_ATTRIBUTE, TIP_PLACE_ATTRIBUTE, TIP_TITLE_ATTRIBUTE,
} from './tooltip';

/** How long a finger has to rest on something before its tooltip shows. */
const LONG_PRESS_MS = 400;
/** How long a touch tooltip stays after the finger lifts. */
const TOUCH_LINGER_MS = 1500;
/** Moving further than this cancels a long press, so dragging a card doesn't pop a tooltip. */
const MOVE_TOLERANCE = 8;
const TIP_ID = 'game-tooltip';

interface ITipState {
  target: Element;
  text: string;
  title?: string;
  clean: boolean;
}

function tipTarget(node: EventTarget | null): Element | null {
  return node instanceof Element ? node.closest(`[${TIP_ATTRIBUTE}]`) : null;
}

function stateFor(target: Element): ITipState {
  return {
    target,
    text: target.getAttribute(TIP_ATTRIBUTE) ?? '',
    title: target.getAttribute(TIP_TITLE_ATTRIBUTE) ?? undefined,
    clean: target.hasAttribute(TIP_CLEAN_ATTRIBUTE),
  };
}

/** Renders the one tooltip for the whole game. Mount it once, near the root. */
export default function TooltipLayer() {
  const [tipState, setTipState] = useState<ITipState | null>(null);
  const [position, setPosition] = useState<{left: number; top: number; direction: string} | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let pressTimer: number | undefined;
    let lingerTimer: number | undefined;
    let pressStart: {x: number; y: number} | null = null;
    const clearTimers = () => {
      window.clearTimeout(pressTimer);
      window.clearTimeout(lingerTimer);
    };
    const show = (target: Element | null) => {
      clearTimers();
      setTipState(target ? stateFor(target) : null);
    };

    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.buttons === 0) { show(tipTarget(event.target)); }
    };
    const onPointerOut = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') { return; }
      const from = tipTarget(event.target);
      const to = tipTarget(event.relatedTarget);
      if (from !== to) { show(to); }
    };
    const onPointerDown = (event: PointerEvent) => {
      // pressing (to click or drag) hides the tooltip
      show(null);
      if (event.pointerType === 'mouse') { return; }
      const target = tipTarget(event.target);
      if (!target) { return; }
      pressStart = {x: event.clientX, y: event.clientY};
      pressTimer = window.setTimeout(() => setTipState(stateFor(target)), LONG_PRESS_MS);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (pressStart && Math.hypot(event.clientX - pressStart.x, event.clientY - pressStart.y) > MOVE_TOLERANCE) {
        pressStart = null;
        show(null);
      }
    };
    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') { return; }
      pressStart = null;
      window.clearTimeout(pressTimer);
      lingerTimer = window.setTimeout(() => setTipState(null), TOUCH_LINGER_MS);
    };
    const onFocusIn = (event: FocusEvent) => {
      const target = tipTarget(event.target);
      if (target && (event.target as Element).matches(':focus-visible')) { show(target); }
    };
    const onFocusOut = () => show(null);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { show(null); }
    };

    document.addEventListener('pointerover', onPointerOver);
    document.addEventListener('pointerout', onPointerOut);
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', onPointerUp);
    document.addEventListener('pointercancel', onPointerUp);
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimers();
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerout', onPointerOut);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointercancel', onPointerUp);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Hide the tooltip if its element leaves the page (a card was played, the screen changed).
  useEffect(() => {
    if (!tipState) { return; }
    const timer = window.setInterval(() => {
      if (!tipState.target.isConnected) { setTipState(null); }
    }, 200);
    return () => window.clearInterval(timer);
  }, [tipState]);

  // Link the element to the tooltip for screen readers while it shows.
  useEffect(() => {
    if (!tipState) { return; }
    const {target} = tipState;
    const before = target.getAttribute('aria-describedby');
    target.setAttribute('aria-describedby', TIP_ID);
    return () => {
      if (before === null) { target.removeAttribute('aria-describedby'); } else { target.setAttribute('aria-describedby', before); }
    };
  }, [tipState]);

  useLayoutEffect(() => {
    if (!tipState || !tipRef.current) {
      setPosition(null);
      return;
    }
    const tipBox = tipRef.current.getBoundingClientRect();
    const {target} = tipState;
    const row = target.getBoundingClientRect();
    if (target.getAttribute(TIP_PLACE_ATTRIBUTE) === 'side') {
      const anchorSelector = target.getAttribute(TIP_ANCHOR_ATTRIBUTE);
      const anchor = (anchorSelector && target.closest(anchorSelector)) || target;
      const placed = placeTipBeside(
        anchor.getBoundingClientRect(), row, tipBox.width, tipBox.height, window.innerWidth, window.innerHeight,
      );
      setPosition({left: placed.left, top: placed.top, direction: placed.side});
      return;
    }
    const placed = placeTip(row, tipBox.width, tipBox.height, window.innerWidth, window.innerHeight);
    setPosition({left: placed.left, top: placed.top, direction: placed.below ? 'below' : 'above'});
  }, [tipState]);

  if (!tipState) { return null; }
  return createPortal(
    <div
      ref={tipRef}
      id={TIP_ID}
      role='tooltip'
      className={`game-tooltip ${position?.direction ?? 'above'}`}
      style={position ? {left: position.left, top: position.top} : {left: 0, top: 0, visibility: 'hidden'}}
    >
      {tipState.title && <div className='game-tooltip-title'>{tipState.title}</div>}
      <div className='game-tooltip-text'>
        {tipState.text}
        {tipState.clean && (
          <span className='game-tooltip-clean'><svg viewBox='-12 -12 24 24' aria-hidden><CleanMark/></svg>Clean</span>
        )}
      </div>
    </div>,
    document.body,
  );
}
