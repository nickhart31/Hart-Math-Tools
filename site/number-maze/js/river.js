// The river scene around the maze: Epsilon hops from stone to stone as boxes are answered, and
// Beta and Delta drift around the open water in boats, jet skis and rafts, swim, or stop to fish.
import { characterSvg, findCharacter } from '../../characters/js/characters.js';
import { jumpPose, JUMP_TIME } from '../../characters/js/motion.js';
import { rideSvg, nextMode, SPEED, WATERLINE, BOX } from './rides.js';
import { waterCells } from './maze.js';

// With Reduce Motion on, the scene still moves (the water, Beta and Delta are part of the game),
// just slower and gentler.
const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const pace = () => (calm() ? 0.55 : 1);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Ride box: 320 x 260 units (x from -20), the character's middle at x = 150.
const RIDE_W = BOX.w + 20;
const RIDE_MID = 170 / RIDE_W;
const RIDE_WATER = WATERLINE / RIDE_W; // as a share of the ride's width

export function createRiver({ river, grid }) {
  const cast = document.createElement('div');
  cast.className = 'nm-cast';
  cast.setAttribute('aria-hidden', 'true');
  river.append(cast);

  // ---- Epsilon ----
  const eps = document.createElement('div');
  eps.className = 'nm-epsilon';
  eps.innerHTML = characterSvg(findCharacter('epsilon'));
  cast.append(eps);
  const epsFig = eps.querySelector('svg');

  // ---- Beta and Delta ----
  const floaters = ['beta', 'delta'].map((id) => {
    const el = document.createElement('div');
    el.className = 'nm-floater';
    const ride = document.createElement('div');
    ride.className = 'nm-ride';
    el.append(ride);
    cast.append(el);
    const inner = characterSvg(findCharacter(id)).replace(/^<svg[^>]*>|<\/svg>\s*$/g, '');
    return { id, el, ride, inner, mode: null, x: 0, y: 0, tx: 0, ty: 0, face: 1 };
  });

  let maze = null;
  let water = [];
  let stone = { x: 0.5, y: 0.5 }; // where Epsilon stands, in grid cells
  let face = 1;
  let jump = null;
  let cheers = 0; // little hops of joy still to do on the END stone
  let last = 0;

  const cellPx = () => (maze ? grid.offsetWidth / maze.cols : 40);

  function setMode(f, mode) {
    f.mode = mode;
    f.ride.innerHTML = rideSvg(f.inner, mode);
    f.el.dataset.mode = mode;
  }

  // A spot of open water away from the other floater's goal (and not where `self` already is).
  function spotAwayFrom(other, self) {
    const far = water.filter(([r, c]) => (!other || Math.hypot(c + 0.5 - other.tx, r + 0.5 - other.ty) > 1.6)
      && (!self || Math.hypot(c + 0.5 - self.x, r + 0.5 - self.y) > 0.5));
    const [r, c] = pick(far.length ? far : water);
    return { x: c + 0.5, y: r + 0.5 };
  }

  /** A new maze: Epsilon back on the start stone, the others somewhere in the water. */
  function reset(newMaze) {
    maze = newMaze;
    // Open water: the grid cells off the path, plus the strip of river below the maze.
    water = [...waterCells(maze), ...Array.from({ length: maze.cols }, (_, c) => [maze.rows, c])];
    stone = standSpot(maze.cells[0]);
    face = 1;
    jump = null;
    cheers = 0;
    floaters.forEach((f, i) => {
      const spot = water.length ? spotAwayFrom(floaters[i - 1]) : { x: maze.cols / 2, y: maze.rows / 2 };
      Object.assign(f, { x: spot.x, y: spot.y, tx: spot.x, ty: spot.y });
      setMode(f, i === 0 ? 'boat' : 'fishing');
    });
    render();
  }

  // Where Epsilon stands on a stone: in the middle, or at its left or right edge when a plank
  // goes up from the stone, so Epsilon never covers an operation.
  function standSpot(cell) {
    const onPath = (r, c) => maze.cells.some((x) => x.row === r && x.col === c);
    let dx = 0;
    if (onPath(cell.row - 1, cell.col)) dx = onPath(cell.row, cell.col - 1) ? 0.42 : -0.42;
    return { x: cell.col + 0.5 + dx, y: cell.row + 0.5 };
  }

  /** Epsilon hops onto the stone of maze cell `index` (just answered). */
  function hopTo(index) {
    const cell = maze?.cells[index];
    if (!cell) return;
    const to = standSpot(cell);
    if (to.x === stone.x && to.y === stone.y && !jump) return;
    const from = jump ? currentEps() : { ...stone };
    if (to.x !== from.x) face = to.x > from.x ? 1 : -1;
    const peak = Math.max(0.8, Math.hypot(to.x - from.x, to.y - from.y) * 0.35);
    jump = { from, to, t: 0, peak: calm() ? peak * 0.5 : peak };
  }

  // Epsilon's position (in cells), height above it (in cells) and squash right now.
  function currentEps() {
    if (!jump) return { ...stone, h: 0, squash: 1 };
    const { from, to, t, peak } = jump;
    const pose = jumpPose(t, peak);
    const u = Math.min(1, Math.max(0, (t - 0.12) / 0.5));
    const e = u * u * (3 - 2 * u);
    return { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, h: pose.y, squash: pose.squash };
  }

  // Beta and Delta never stop: on reaching a spot they head straight for the next one, and now
  // and then switch rides.
  function stepFloater(f, dt, other) {
    const dx = f.tx - f.x;
    const dy = f.ty - f.y;
    const dist = Math.hypot(dx, dy);
    const step = SPEED[f.mode] * pace() * dt;
    if (dist <= step) {
      f.x = f.tx;
      f.y = f.ty;
      if (Math.random() < 0.35) setMode(f, nextMode(f.mode));
      const spot = spotAwayFrom(other, f);
      f.tx = spot.x;
      f.ty = spot.y;
      return;
    }
    f.x += (dx / dist) * step;
    f.y += (dy / dist) * step;
    if (Math.abs(dx) > 0.05) f.face = dx > 0 ? 1 : -1;
  }

  function render() {
    if (!maze) return;
    const cell = cellPx();
    const ox = grid.offsetLeft;
    const oy = grid.offsetTop;

    // Epsilon stands on the top part of the stone, so the number stays readable.
    const w = cell * 0.78;
    const h = w * 1.3;
    const p = currentEps();
    const footX = ox + p.x * cell;
    const footY = oy + (p.y - 0.18 - p.h) * cell;
    eps.style.width = `${w}px`;
    eps.style.transform = `translate(${footX - w / 2}px, ${footY - h * (250 / 260)}px)`;
    epsFig.style.transform = `scaleX(${face}) scaleY(${p.squash})`;

    const rw = cell * 1.1;
    floaters.forEach((f) => {
      f.el.style.width = `${rw}px`;
      f.el.style.transform = `translate(${ox + f.x * cell - rw * RIDE_MID}px, ${oy + (f.y + 0.34) * cell - rw * RIDE_WATER}px)`;
      f.ride.style.transform = `scaleX(${f.face})`;
    });
  }

  function frame(now) {
    const dt = Math.min(0.1, (now - (last || now)) / 1000);
    last = now;
    if (maze) {
      if (jump) {
        jump.t += dt;
        if (jump.t >= JUMP_TIME) {
          stone = jump.to;
          jump = null;
          if (cheers > 0) {
            cheers--;
            jump = { from: { ...stone }, to: { ...stone }, t: 0, peak: 0.45 };
          }
        }
      }
      floaters.forEach((f, i) => stepFloater(f, dt, floaters[1 - i]));
    }
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.addEventListener('resize', render);

  /** The maze is solved: Epsilon hops onto the END stone and jumps for joy. */
  function finish() {
    if (!maze) return;
    hopTo(maze.cells.length - 1);
    cheers = calm() ? 1 : 3;
    if (!jump && cheers) {
      cheers--;
      jump = { from: { ...stone }, to: { ...stone }, t: 0, peak: 0.45 };
    }
  }

  return { reset, hopTo, finish };
}
