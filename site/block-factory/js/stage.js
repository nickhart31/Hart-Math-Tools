// Draws the factory on a canvas: the belt and its pile, the loader, the drawing board with the frame,
// the blocks flying into place, and the leftover bin. It knows nothing about scores or turns.

const C = {
  wall: '#1f5f66', wallLow: '#17494f', pane: '#8fd0cf', paneLow: '#5fb0b3', floor: '#c9b08a', floorLow: '#b2976e',
  belt: '#2b2f36', roller: '#59616d', stripe: '#ffc629', board: '#1d4e89', boardLine: 'rgba(255,255,255,.13)', rim: '#8a5a2b',
  block: '#ff9b3d', blockTop: '#ffbd78', blockSide: '#dd7418', saved: '#35c4b5', savedTop: '#8be6dc', savedSide: '#1c978b',
  gold: '#ffd23f', goldTop: '#fff0a3', goldSide: '#dda30f', edge: 'rgba(70,32,0,.55)', bad: '#ff5a4e', ink: '#1d1d1f', loader: '#e4572e', loaderLow: '#b93d1a',
};
const COLORS = {
  block: [C.block, C.blockTop, C.blockSide], saved: [C.saved, C.savedTop, C.savedSide], gold: [C.gold, C.goldTop, C.goldSide],
};
const FLY = 0.36; // seconds one block is in the air
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const noise = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

export function createStage(canvas, { onSide, onFrame, still }) {
  const ctx = canvas.getContext('2d');
  let W = 0;
  let H = 0;
  let g = {}; // where everything is
  const s = {
    max: { square: 12, cube: 5 }, shape: 'square', side: 2, frame: true, canDrag: false, // the frame
    size: 0, heap: 0, at: 0, golden: false, // the pile: its number, the blocks still loose, and how far along the belt (0 to 1)
    bin: 0, made: 0, saved: 0, missing: false, tag: '', out: 0, // the shape: blocks placed, how many of them came from the bin
    fly: null, spill: [], jams: 0, lamps: true, mood: 'ok', running: false, roll: 0, paused: false,
  };
  const jobs = new Set(); // timed animations

  // ---------- Places ----------

  function resize() {
    W = canvas.clientWidth;
    if (!W) return;
    H = Math.round(W * 0.93);
    canvas.style.height = `${H}px`;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gap = W * 0.03;
    const beltH = W * 0.255;
    const B = H - beltH - gap * 2.2;
    const pad = 20;
    g = {
      beltY: beltH * 0.72, beltH: beltH * 0.24, floorY: beltH, bx: gap, by: beltH + gap * 1.1, B, pad,
      cell: Math.min((B - 2 * pad) / Math.max(1, s.max.square), 42), unit: Math.min((B - 2 * pad) / (2 * Math.max(1, s.max.cube)), 30),
      bin: { x: gap * 2 + B, w: W - B - gap * 3 },
    };
    g.bin.slot = Math.min(g.bin.w * 0.36, (B * 0.62) / 5);
    g.bin.y = g.by + B - g.bin.slot * 5 - g.bin.slot * 0.5;
    g.bin.left = g.bin.x + (g.bin.w - g.bin.slot * 2) / 2;
  }

  const corner = () => [g.bx + g.pad, g.by + g.B - g.pad]; // bottom left of a square frame
  const foot = () => [g.bx + g.B / 2, g.by + g.B - g.pad * 0.8]; // nearest bottom corner of a cube frame
  function iso(n, x, y, z) {
    const [fx, fy] = foot();
    return [fx + (x - y) * 0.866 * g.unit, fy - (2 * n - x - y) * 0.5 * g.unit - z * g.unit];
  }
  function handle() {
    if (s.shape === 'cube') return iso(s.side, s.side, 0, s.side);
    const [x, y] = corner();
    return [x + s.side * g.cell, y - s.side * g.cell];
  }
  /** The middle of block i, counting up from the bottom row or layer. */
  function slotAt(shape, n, i) {
    if (shape === 'square') {
      const [x, y] = corner();
      return [x + ((i % n) + 0.5) * g.cell, y - (Math.floor(i / n) + 0.5) * g.cell, g.cell];
    }
    const k = i % (n * n);
    const [x, y] = iso(n, Math.floor(k / n) + 0.5, (k % n) + 0.5, Math.floor(i / (n * n)) + 0.5);
    return [x, y, g.unit];
  }
  const binAt = (i) => [g.bin.left + ((i % 2) + 0.5) * g.bin.slot, g.bin.y + (4 - Math.floor(i / 2) + 0.5) * g.bin.slot, g.bin.slot * 0.8];

  // A heap with exactly `size` blocks: every row is two shorter than the one under it.
  let heapFor = -1;
  let heapRows = [];
  function heapShape(size) {
    if (heapFor === size) return heapRows;
    let base = 1;
    const fits = (b) => { let sum = 0; for (let r = b; r > 0; r -= 2) sum += r; return sum >= size; };
    while (!fits(base)) base += 1;
    heapRows = [];
    for (let left = size, r = base; left > 0; r = Math.max(1, r - 2)) {
      heapRows.push(Math.min(left, r));
      left -= r;
    }
    heapFor = size;
    return heapRows;
  }
  function heapAt(i) {
    const rows = heapShape(s.size);
    const z = Math.min((g.beltY * 0.82) / rows.length, 15, (W * 0.34) / rows[0]);
    let row = 0;
    let k = i;
    while (row < rows.length - 1 && k >= rows[row]) { k -= rows[row]; row += 1; }
    const loose = z * 0.16;
    return [
      pileX() + (k - (rows[row] - 1) / 2) * z + (noise(i) - 0.5) * loose, g.beltY - (row + 0.5) * z + (noise(i + 9) - 0.5) * loose, z,
    ];
  }
  const pileX = () => lerp(W * 1.2, W * 0.36, s.at);

  // ---------- Drawing ----------

  function box(x, y, z, kind) {
    const [face, light, dark] = COLORS[kind];
    const [left, top] = [x - z / 2, y - z / 2];
    ctx.fillStyle = face;
    ctx.fillRect(left, top, z, z);
    if (z < 4) return;
    ctx.fillStyle = light;
    ctx.fillRect(left, top, z, z * 0.2);
    ctx.fillStyle = dark;
    ctx.fillRect(left, top + z * 0.84, z, z * 0.16);
    ctx.strokeStyle = C.edge;
    ctx.lineWidth = Math.min(1, z / 12);
    ctx.strokeRect(left, top, z, z);
  }
  function poly(points, fill, stroke) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  /** A solid iso box from (x, y, z) up to (x2, y2, z2), ruled into unit blocks. */
  function slab(n, [x, y, z], [x2, y2, z2], kind) {
    const [face, light, dark] = COLORS[kind];
    const p = (...a) => iso(n, ...a);
    ctx.lineWidth = Math.min(1, g.unit / 9);
    poly([p(x, y2, z), p(x2, y2, z), p(x2, y2, z2), p(x, y2, z2)], face, C.edge);
    poly([p(x2, y, z), p(x2, y2, z), p(x2, y2, z2), p(x2, y, z2)], dark, C.edge);
    poly([p(x, y, z2), p(x2, y, z2), p(x2, y2, z2), p(x, y2, z2)], light, C.edge);
    if (x2 - x + z2 - z <= 2) return;
    ctx.beginPath();
    const rule = (a, b) => { ctx.moveTo(...p(...a)); ctx.lineTo(...p(...b)); };
    for (let i = x + 1; i < x2; i += 1) { rule([i, y2, z], [i, y2, z2]); rule([i, y, z2], [i, y2, z2]); }
    for (let i = y + 1; i < y2; i += 1) { rule([x2, i, z], [x2, i, z2]); rule([x, i, z2], [x2, i, z2]); }
    for (let i = z + 1; i < z2; i += 1) { rule([x, y2, i], [x2, y2, i]); rule([x2, y, i], [x2, y2, i]); }
    ctx.stroke();
  }

  const mainKind = () => (s.golden ? 'gold' : 'block');

  function drawFrame() {
    const n = s.side;
    ctx.strokeStyle = s.missing ? C.bad : '#ffffff';
    if (s.shape === 'square') {
      const [x, y] = corner();
      const z = g.cell;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < n; i += 1) {
        ctx.moveTo(x + i * z, y); ctx.lineTo(x + i * z, y - n * z);
        ctx.moveTo(x, y - i * z); ctx.lineTo(x + n * z, y - i * z);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 3;
      ctx.strokeRect(x - 1, y - n * z, n * z + 1, n * z + 1);
    } else {
      const p = (...a) => iso(n, ...a);
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const rule = (a, b) => { ctx.moveTo(...p(...a)); ctx.lineTo(...p(...b)); };
      for (let i = 1; i < n; i += 1) {
        rule([i, n, 0], [i, n, n]); rule([0, n, i], [n, n, i]);
        rule([n, i, 0], [n, i, n]); rule([n, 0, i], [n, n, i]);
        rule([i, 0, n], [i, n, n]); rule([0, i, n], [n, i, n]);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      poly([p(0, n, 0), p(n, n, 0), p(n, 0, 0), p(n, 0, n), p(0, 0, n), p(0, n, n)], null, ctx.strokeStyle);
      ctx.beginPath();
      for (const end of [[n, n, 0], [0, n, n], [n, 0, n]]) rule([n, n, n], end);
      ctx.stroke();
    }
  }

  function drawMade() {
    if (!s.made) return;
    const n = s.side;
    const plain = s.made - s.saved;
    if (s.shape === 'square') {
      for (let i = 0; i < s.made; i += 1) box(...slotAt('square', n, i), i < plain ? mainKind() : 'saved');
      return;
    }
    const layers = Math.floor(plain / (n * n));
    if (layers) slab(n, [0, 0, 0], [n, n, layers], mainKind());
    for (let i = layers * n * n; i < s.made; i += 1) {
      const k = i % (n * n);
      const [x, y, z] = [Math.floor(k / n), k % n, Math.floor(i / (n * n))];
      slab(n, [x, y, z], [x + 1, y + 1, z + 1], i < plain ? mainKind() : 'saved');
    }
  }

  function drawFlying() {
    if (!s.fly) return;
    const { t, list, kind } = s.fly;
    for (const b of list) {
      const p = (t - b.start) / FLY;
      if (p <= 0 || p >= 1) continue;
      const e = ease(p);
      const x = lerp(b.from[0], b.to[0], e);
      const y = lerp(b.from[1], b.to[1], e) - Math.sin(p * Math.PI) * (b.lift ?? W * 0.05);
      box(x, y, lerp(b.from[2], b.to[2], e), b.kind ?? kind);
    }
  }

  function pill(text, x, y, size, fill, color) {
    ctx.font = `800 ${size}px ${FONT}`;
    const w = ctx.measureText(text).width + size * 1.1;
    const h = size * 1.55;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(Math.max(4, Math.min(W - w - 4, x - w / 2)), y - h / 2, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, Math.max(4 + w / 2, Math.min(W - w / 2 - 4, x)), y + size * 0.06);
  }

  function drawRoom() {
    const { floorY, beltY, beltH } = g;
    ctx.fillStyle = C.wall;
    ctx.fillRect(0, 0, W, H);
    // Windows, in from the light.
    for (let i = 0; i < 4; i += 1) {
      const [x, y, w, h] = [W * (0.24 + i * 0.2), W * 0.025, W * 0.14, beltY * 0.62];
      ctx.fillStyle = C.wallLow;
      ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
      ctx.fillStyle = C.pane;
      ctx.fillRect(x, y, w, h);
      poly([[x + w * 0.55, y], [x + w, y], [x + w, y + h], [x + w * 0.2, y + h]], C.paneLow);
      ctx.fillStyle = C.wallLow;
      ctx.fillRect(x + w / 2 - 1.5, y, 3, h);
      ctx.fillRect(x, y + h / 2 - 1.5, w, 3);
    }
    ctx.fillStyle = C.floor;
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = C.floorLow;
    ctx.fillRect(0, floorY, W, W * 0.012);
    // The belt.
    ctx.fillStyle = C.belt;
    ctx.fillRect(W * 0.17, beltY, W, beltH);
    ctx.fillStyle = C.stripe;
    const step = W * 0.06;
    for (let x = W * 0.17 - (s.roll % step); x < W; x += step) {
      if (x > W * 0.14) poly([[x, beltY], [x + step * 0.35, beltY], [x + step * 0.25, beltY + 4], [x - step * 0.1, beltY + 4]], C.stripe);
    }
    ctx.fillStyle = C.roller;
    const r = beltH * 0.26;
    for (let x = W * 0.25; x < W; x += W * 0.105) {
      ctx.beginPath(); ctx.arc(x, beltY + beltH * 0.62, r, 0, 7); ctx.fill();
      ctx.strokeStyle = C.belt; ctx.lineWidth = 2;
      const a = -s.roll / r;
      ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r, beltY + beltH * 0.62 - Math.sin(a) * r);
      ctx.lineTo(x + Math.cos(a) * r, beltY + beltH * 0.62 + Math.sin(a) * r); ctx.stroke();
    }
  }

  // The loader at the end of the belt. It watches the pile, and its lamps count the jams.
  function drawLoader() {
    const [x, y, w, h] = [W * 0.02, g.beltY - W * 0.12, W * 0.16, W * 0.175];
    ctx.fillStyle = C.loaderLow;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, w * 0.12); ctx.fill();
    ctx.fillStyle = C.loader;
    ctx.beginPath(); ctx.roundRect(x, y, w * 0.9, h, w * 0.12); ctx.fill();
    if (s.lamps) {
      for (let i = 0; i < 3; i += 1) {
        ctx.fillStyle = i < s.jams ? '#ff3b30' : '#6d2713';
        ctx.beginPath(); ctx.arc(x + w * (0.24 + i * 0.21), y - w * 0.09, w * 0.085, 0, 7); ctx.fill();
      }
    }
    const look = s.size ? Math.max(0, 1 - s.at) * 0.4 + 0.6 : 0;
    for (const ex of [0.27, 0.63]) {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x + w * ex, y + h * 0.33, w * 0.14, 0, 7); ctx.fill();
      ctx.fillStyle = C.ink;
      ctx.beginPath(); ctx.arc(x + w * (ex + 0.055 * look), y + h * 0.33 + (s.fly ? w * 0.05 : 0), w * 0.07, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = w * 0.045;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (s.mood === 'happy') ctx.arc(x + w * 0.45, y + h * 0.56, w * 0.17, 0.2, Math.PI - 0.2);
    else if (s.mood === 'oops') ctx.arc(x + w * 0.45, y + h * 0.78, w * 0.14, Math.PI + 0.3, -0.3);
    else { ctx.moveTo(x + w * 0.32, y + h * 0.66); ctx.lineTo(x + w * 0.58, y + h * 0.66); }
    ctx.stroke();
    ctx.lineCap = 'butt';
  }

  function drawPile() {
    if (!s.size) return;
    for (let i = 0; i < s.heap; i += 1) box(...heapAt(i), mainKind());
    pill(s.size.toLocaleString('en-US'), pileX(), g.beltY + g.beltH * 0.62, Math.max(20, W * 0.052), s.golden ? C.gold : '#fff', C.ink);
  }

  function drawBoard() {
    const { bx, by, B } = g;
    ctx.fillStyle = C.rim;
    ctx.beginPath(); ctx.roundRect(bx - 5, by - 5, B + 10, B + 10, 10); ctx.fill();
    ctx.fillStyle = C.board;
    ctx.beginPath(); ctx.roundRect(bx, by, B, B, 6); ctx.fill();
    ctx.save();
    ctx.clip();
    if (s.shape === 'square') {
      const [x, y] = corner();
      const n = s.max.square;
      ctx.strokeStyle = C.boardLine;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i <= n; i += 1) {
        ctx.moveTo(x + i * g.cell, y); ctx.lineTo(x + i * g.cell, y - n * g.cell);
        ctx.moveTo(x, y - i * g.cell); ctx.lineTo(x + n * g.cell, y - i * g.cell);
      }
      ctx.stroke();
    }
    ctx.translate(s.out * B * 1.1, 0);
    if (s.frame) {
      if (s.made < s.side ** (s.shape === 'cube' ? 3 : 2) || s.canDrag) drawFrame();
      drawMade();
    }
    ctx.restore();
    if (s.canDrag) {
      const [x, y] = handle().map((v, i) => v + (i ? -8 : 8)); // just outside, so a small frame shows
      ctx.fillStyle = C.gold;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 5, y + 5); ctx.lineTo(x + 5, y - 5);
      ctx.moveTo(x, y - 6); ctx.lineTo(x + 6, y - 6); ctx.lineTo(x + 6, y);
      ctx.moveTo(x, y + 6); ctx.lineTo(x - 6, y + 6); ctx.lineTo(x - 6, y);
      ctx.stroke();
    }
    if (s.tag) pill(s.tag, bx + B / 2, by + W * 0.045, Math.max(19, W * 0.045), s.missing ? C.bad : C.gold, C.ink);
  }

  function drawBin() {
    const { left, y, slot, x, w } = g.bin;
    ctx.fillStyle = C.rim;
    ctx.beginPath(); ctx.roundRect(left - 7, y - 7, slot * 2 + 14, slot * 5 + 14, 7); ctx.fill();
    ctx.fillStyle = '#5b3816';
    ctx.fillRect(left, y, slot * 2, slot * 5);
    ctx.strokeStyle = 'rgba(255,255,255,.22)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 10; i += 1) {
      const [cx, cy, z] = binAt(i);
      ctx.strokeRect(cx - z / 2, cy - z / 2, z, z);
      if (i < s.bin) box(cx, cy, z, 'saved');
    }
    ctx.fillStyle = C.ink;
    ctx.font = `700 ${Math.max(14, W * 0.032)}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('Bin', x + w / 2, y - 14);
  }

  function draw() {
    if (!W) return;
    drawRoom();
    drawBoard();
    drawBin();
    drawPile();
    drawLoader();
    for (const b of s.spill) box(...b, 'block');
    drawFlying();
    if (s.paused) {
      ctx.fillStyle = 'rgba(16,24,32,.88)';
      ctx.fillRect(0, 0, W, H);
      pill('Paused', W / 2, H / 2, W * 0.07, '#fff', C.ink);
    }
  }

  // ---------- Animation ----------

  /** Run `step(t)` every frame for `seconds`. With Reduce Motion on it jumps to the end. */
  function animate(seconds, step) {
    if (still() || !(seconds > 0)) { step(Math.max(0, seconds)); return Promise.resolve(); }
    return new Promise((done) => { jobs.add({ t: 0, seconds, step, done }); });
  }

  let last = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000 || 0);
    last = now;
    if (canvas.clientWidth && canvas.clientWidth !== W) resize();
    if (canvas.clientWidth) {
      if (!s.paused) {
        for (const job of [...jobs]) {
          job.t = Math.min(job.seconds, job.t + dt);
          job.step(job.t);
          if (job.t >= job.seconds) { jobs.delete(job); job.done(); }
        }
        const before = s.at;
        onFrame(dt);
        s.roll += Math.abs(s.at - before) * W * 0.84;
      }
      draw();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  async function fly(list, kind, onTime) {
    if (!list.length) return;
    s.fly = { t: 0, list, kind };
    const end = Math.max(...list.map((b) => b.start)) + FLY;
    await animate(end, (t) => { if (s.fly) s.fly.t = t; onTime?.(t); });
    s.fly = null;
  }

  // ---------- Dragging the frame ----------

  let dragging = null;
  function reach(event) {
    const r = canvas.getBoundingClientRect();
    const [x, y] = [event.clientX - r.left, event.clientY - r.top];
    let n;
    if (s.shape === 'square') {
      const [cx, cy] = corner();
      n = Math.max(x - cx, cy - y) / g.cell;
    } else {
      const [fx, fy] = foot();
      n = Math.max(((x - fx) * 0.866 + (fy - y) * 1.5) / 3, (fy - y) / 2) / g.unit;
    }
    onSide(Math.round(n));
  }
  canvas.addEventListener('pointerdown', (event) => {
    if (!s.canDrag || s.paused || event.button || dragging !== null) return;
    const r = canvas.getBoundingClientRect();
    const [x, y] = [event.clientX - r.left - g.bx, event.clientY - r.top - g.by];
    if (x < -8 || y < -8 || x > g.B + 8 || y > g.B + 8) return;
    event.preventDefault();
    dragging = event.pointerId;
    canvas.setPointerCapture(dragging);
    reach(event);
  });
  canvas.addEventListener('pointermove', (event) => { if (dragging === event.pointerId && s.canDrag) reach(event); });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { dragging = null; });

  return {
    state: s,
    resize,
    animate,
    /** Forget everything that is moving (a game was ended). */
    stop() {
      jobs.clear();
      Object.assign(s, { fly: null, spill: [], made: 0, saved: 0, missing: false, tag: '', out: 0, size: 0, heap: 0, mood: 'ok', golden: false });
    },
    /**
     * Fly blocks into the frame, row by row or layer by layer: `pile` of them from the pile, then
     * `bin` of them from the bin. `onGroup(count)` runs as each row or layer lands.
     */
    async build({ shape, side, pile, bin, onGroup }) {
      Object.assign(s, { shape, side, made: 0, saved: 0, missing: false, tag: '', out: 0, canDrag: false });
      const total = pile + bin;
      const size = shape === 'cube' ? side * side : side;
      const groups = Math.ceil(total / size);
      const step = shape === 'cube' ? Math.max(0.24, Math.min(0.5, 3 / groups)) : Math.max(0.07, Math.min(0.26, 2 / groups));
      const heap = s.size;
      const had = s.bin;
      const list = Array.from({ length: total }, (_, i) => ({
        start: (i / size) * step, to: slotAt(shape, side, i),
        from: i < pile ? heapAt(heap - 1 - i) : binAt(had - 1 - (i - pile)), kind: i < pile ? undefined : 'saved',
      }));
      let landed = 0;
      let left = 0;
      let group = 0;
      await fly(list, mainKind(), (t) => {
        while (left < total && list[left].start <= t) left += 1;
        while (landed < total && list[landed].start + FLY <= t + 1e-6) landed += 1;
        s.heap = heap - Math.min(left, pile);
        s.bin = had - Math.max(0, left - pile);
        s.made = landed;
        s.saved = Math.max(0, landed - pile);
        const full = Math.floor(landed / size);
        if (full > group) {
          group = full;
          s.tag = (full * size).toLocaleString('en-US');
          onGroup?.(full, groups);
        }
      });
    },
    /** Send the last loose blocks to the bin, and any that don't fit onto the floor. */
    async leftovers(count, room) {
      const had = s.bin;
      const inBin = Math.min(count, room);
      const shown = Math.min(count, 60);
      const z = Math.min(g.bin.slot * 0.7, 16);
      const list = Array.from({ length: shown }, (_, i) => ({
        start: i * Math.min(0.09, 1 / shown), from: heapAt(count - 1 - i), lift: W * 0.08, kind: i < inBin ? 'saved' : undefined,
        to: i < inBin ? binAt(had + i)
          : [g.bin.x - 6 + noise(i) * (g.bin.w + 4), H - z * 0.7 - noise(i + 50) * z * 2.6, z],
      }));
      await fly(list, 'block', (t) => {
        s.heap = Math.max(0, count - list.filter((b) => b.start <= t).length);
        const down = list.filter((b) => b.start + FLY <= t + 1e-6);
        s.bin = had + Math.min(inBin, down.length);
        s.spill = down.slice(inBin).map((b) => b.to);
      });
      s.heap = 0;
    },
    /** Slide the finished shape off the board. */
    async ship() {
      await animate(0.4, (t) => { s.out = ease(t / 0.4); });
      Object.assign(s, { made: 0, saved: 0, tag: '', out: 0, size: 0, heap: 0, golden: false, missing: false });
    },
  };
}
