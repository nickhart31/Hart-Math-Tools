// The helpers' short moves: a wave for a new problem, a jump for a good pick, a nod to encourage after a
// wrong one, and three jumps with stars when a problem is solved. They only move the drawing, so a
// helper can be walking or writing somewhere else on the page, and nothing waits for them.
import { JUMP_TIME, jumpPose } from '../../../characters/js/motion.js';
import { turn } from './walk.js';

// How each helper moves its arms, in degrees from where they hang: the arm to wave with, how far up
// it goes to wave, and how far both go up in a jump.
export const ARMS = {
  delta: { wave: 'arm-front', lift: 14, up: { 'arm-front': 48, 'arm-back': -24 } },
  beta: { wave: 'arm-back', lift: -138, up: { 'arm-front': 125, 'arm-back': -140 } },
};
const PEAK = 30; // how high a jump is, in the drawing's units (it is 260 tall)
export const MOVE_TIME = { wave: 1.6, cheer: JUMP_TIME, nod: 1.1, party: 3 * JUMP_TIME };

/**
 * A move at t seconds: { y: how high, squash, lean, arms: { part: degrees }, legs, stars: 0 to 1 }, or
 * null once it is over.
 */
export function movePose(name, t, arms) {
  if (!(t < MOVE_TIME[name])) return null;
  const pose = { y: 0, squash: 1, lean: 0, arms: { 'arm-front': 0, 'arm-back': 0 }, legs: 0, stars: 0 };
  // Eases in and out, so a move starts and ends with the helper standing still.
  const ease = Math.max(0, Math.min(1, t / 0.2, (MOVE_TIME[name] - t) / 0.2));
  if (name === 'wave') {
    pose.arms[arms.wave] = ease * (arms.lift + 17 * Math.sin(t * 13));
    pose.lean = ease * 2.5 * Math.sin(t * 6.5);
  } else if (name === 'nod') {
    const nod = Math.abs(Math.sin((t / MOVE_TIME.nod) * Math.PI * 2));
    pose.squash = 1 - 0.07 * nod;
    pose.lean = -3 * ease;
    pose.arms[arms.wave] = ease * arms.lift * 0.6;
  } else {
    const jump = jumpPose(t % JUMP_TIME, PEAK);
    Object.assign(pose, { y: jump.y, squash: jump.squash, legs: jump.air ? 18 : 0 });
    for (const part of Object.keys(pose.arms)) pose.arms[part] = ease * arms.up[part];
    if (name === 'party') {
      pose.lean = ease * 7 * Math.sin((t / JUMP_TIME) * Math.PI);
      pose.stars = t / MOVE_TIME.party;
    }
  }
  return pose;
}

const STAR = 'M0,-9 L2.6,-3 L9,-2.6 L4,1.6 L5.6,8 L0,4.4 L-5.6,8 L-4,1.6 L-9,-2.6 L-2.6,-3 Z';
const COLOURS = ['#ffd54a', '#ff9b9b', '#a9e8a0', '#9fd0ff'];

/** fig: the element with the helper's drawing. who: 'delta' or 'beta'. */
export function createMoves(fig, who) {
  const svg = fig.querySelector('svg');
  const inner = fig.querySelector('[data-part="inner"]');
  let frame = 0;
  let stars = null;

  function show(pose) {
    const { y, squash, lean, arms, legs } = pose;
    // Squashed and leaning from the feet, which are at (100, 250) in the drawing.
    inner.setAttribute('transform', `translate(100 ${250 - y}) rotate(${lean}) scale(${2 - squash} ${squash}) translate(-100 -250)`);
    for (const [part, degrees] of Object.entries(arms)) turn(fig, part, degrees);
    turn(fig, 'leg-front', -legs);
    turn(fig, 'leg-back', legs);
    if (pose.stars && !stars) {
      svg.insertAdjacentHTML('beforeend', `<g>${Array.from({ length: 10 }, (_, i) => `<path d="${STAR}" fill="${COLOURS[i % COLOURS.length]}"/>`).join('')}</g>`);
      stars = svg.lastElementChild;
    }
    if (stars) {
      const out = 1 - (1 - pose.stars) ** 2;
      stars.setAttribute('opacity', Math.min(1, 2 * (1 - pose.stars)));
      [...stars.children].forEach((star, i) => {
        const a = (i / stars.children.length) * Math.PI * 2 - 1.2;
        const r = 50 + 75 * out;
        star.setAttribute('transform', `translate(${100 + r * Math.cos(a)} ${120 + 1.1 * r * Math.sin(a)}) rotate(${200 * out}) scale(${1.4})`);
      });
    }
  }
  function stop() {
    if (!frame) return;
    cancelAnimationFrame(frame);
    frame = 0;
    inner.removeAttribute('transform');
    for (const part of ['arm-front', 'arm-back', 'leg-front', 'leg-back']) turn(fig, part, 0);
    stars?.remove();
    stars = null;
  }
  return {
    play(name) {
      stop();
      let start = 0;
      const move = (now) => {
        start ||= now;
        const pose = movePose(name, (now - start) / 1000, ARMS[who]);
        if (!pose) { stop(); return; }
        show(pose);
        frame = requestAnimationFrame(move);
      };
      frame = requestAnimationFrame(move);
    },
    stop,
  };
}
