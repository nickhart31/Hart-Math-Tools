import {useEffect, useRef, useState} from 'react';
import {reducedMotion} from './motion';

/** m:ss, however long it gets. */
export function clockText(seconds: number): string {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

/** The four digits on the clock face. It has no room past 99:59, so there it starts over from 00:00. */
export function clockDigits(seconds: number): number[] {
  const whole = Math.floor(seconds) % 6000;
  const minutes = Math.floor(whole / 60);
  return [Math.floor(minutes / 10), minutes % 10, Math.floor((whole % 60) / 10), whole % 10];
}

/** Seconds spent with `running` true and the page visible, on top of those a saved board had already taken. */
export function useClock(running: boolean, before = 0): number {
  const [elapsed, setElapsed] = useState(before);
  const [visible, setVisible] = useState(!document.hidden);

  useEffect(() => {
    const onChange = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);

  useEffect(() => {
    if (!running || !visible) { return undefined; }
    let last = performance.now();
    const tick = () => {
      const now = performance.now();
      // a longer gap means the computer slept
      const step = Math.min(now - last, 1000) / 1000;
      last = now;
      setElapsed((sum) => sum + step);
    };
    const timer = window.setInterval(tick, 200);
    return () => {
      window.clearInterval(timer);
      tick();
    };
  }, [running, visible]);

  return elapsed;
}

const ROLL_MS = 1000;

/** Follows `target`, but rolls up to a new value over a second or so, so a jump can be seen. */
export function useRolling(target: number, ms = ROLL_MS): number {
  const [shown, setShown] = useState(target);
  const shownRef = useRef(target);

  useEffect(() => {
    const from = shownRef.current;
    if (from === target) { return undefined; }
    const start = performance.now();
    const length = reducedMotion() ? 1 : ms;
    let frame = requestAnimationFrame(function roll(now) {
      const t = Math.min(1, Math.max(0, (now - start) / length));
      shownRef.current = t < 1 ? from + (target - from) * (1 - (1 - t) ** 2) : target;
      setShown(shownRef.current);
      if (t < 1) { frame = requestAnimationFrame(roll); }
    });
    return () => cancelAnimationFrame(frame);
  }, [target, ms]);

  return shown;
}
