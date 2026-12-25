// How the helpers get around: points to go through, and their legs while they walk.
import { walkPose } from '../../../characters/js/motion.js';

/** Where someone is at time now, on the way through points: [{ x, y, s, at }], in order (s: how big). */
export function along(points, now) {
  const next = points.findIndex((p) => p.at > now);
  if (next <= 0) {
    const { x, y, s } = points.at(next); // the first point, or the last
    return { x, y, s, walking: false };
  }
  const a = points[next - 1];
  const b = points[next];
  const f = (now - a.at) / (b.at - a.at);
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, s: a.s + (b.s - a.s) * f, walking: a.y === b.y && a.x !== b.x };
}

/** Seconds to walk that many pixels: a steady pace, but never a long wait. */
export const walkTime = (distance) => (Math.abs(distance) < 1 ? 0 : Math.max(0.25, Math.min(Math.abs(distance) / 500, 0.8)));

/** Turns a part of a helper's drawing (an arm or a leg) that many degrees. */
export function turn(fig, name, degrees) {
  const part = fig.querySelector(`[data-part="${name}"]`);
  part?.setAttribute('transform', `rotate(${degrees} ${part.dataset.pivot.replace(',', ' ')})`);
}

/** Swings a helper's legs for a walk at time now, or stands them still. */
export function step(fig, walking, now) {
  const { leg } = walkPose(walking ? now / 90 : 0);
  turn(fig, 'leg-front', leg);
  turn(fig, 'leg-back', -leg);
}

/** Whether the device asks for less motion: the helpers then stand still. */
export const calm = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
