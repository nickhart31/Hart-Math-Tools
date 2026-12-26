// The three math helper characters, drawn as SVG so their parts can move.
// Every character uses the same 200 x 260 box with the feet on y = 250. The parts that move are
// groups with a data-part name: legs turn at the hip, arms at the shoulder. Faces come in
// expressions (data-expr: happy, think, oops), each with its own brows and mouth, plus one open
// mouth (mouth-talk) that takes turns with the expression's mouth while the character talks.

const WHITE = '#ffffff';
const CREASE = '#c9ccd3';

// ---- Gloves ----
// A cartoon glove drawn around its wrist at (0, 0) with the hand pointing up (-y). The shapes
// are drawn twice: once with a wide outline, then again filled on top, so the fingers, thumb
// and palm read as one white glove with a single outline.

function capsule(x, y, w, h, turn = '') {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2}"${turn ? ` transform="${turn}"` : ''}/>`;
}

const GLOVE_SHAPES = {
  // A fist with the thumb across the top, for holding things.
  grip: {
    shapes: `<rect x="-11" y="-27" width="22" height="22" rx="9"/>
      <circle cx="10" cy="-22" r="4"/><circle cx="10.5" cy="-15.5" r="4"/><circle cx="10" cy="-9.5" r="3.8"/>
      ${capsule(-7, -32, 16, 8.5, 'rotate(-8 1 -28)')}`,
    creases: 'M2,-19 h7 M2,-12.5 h7',
  },
  // A fist with the thumb straight up.
  thumb: {
    shapes: `${capsule(-6, -47, 11, 26)}<rect x="-11" y="-27" width="22" height="22" rx="9"/>
      <circle cx="10" cy="-22" r="4"/><circle cx="10.5" cy="-15.5" r="4"/><circle cx="10" cy="-9.5" r="3.8"/>`,
    creases: 'M1,-21 h8 M1,-14.5 h8 M1,-8.5 h7',
  },
  // An open hand with the fingers spread, for waving.
  open: {
    shapes: `<ellipse cx="0" cy="-15" rx="11.5" ry="11"/>
      ${[[-27, 13], [-9, 16], [9, 15], [27, 12]].map(([a, len]) => capsule(-3.6, -(19 + len), 7.2, len + 6, `rotate(${a} 0 -14)`)).join('')}
      ${capsule(-3.8, -26, 7.6, 17, 'rotate(-64 -4 -10)')}`,
    creases: 'M-4.5,-21 l-1,-5 M0,-22 v-6 M4.5,-21 l1,-5',
  },
  // The same with longer fingers held wide apart, so it still reads as a wave when it is small.
  wide: {
    shapes: `<ellipse cx="0" cy="-16" rx="12.5" ry="12"/>
      ${[[-34, 19], [-11, 24], [12, 23], [34, 18]].map(([a, len]) => capsule(-4, -(19 + len), 8, len + 8, `rotate(${a} 0 -12)`)).join('')}
      ${capsule(-4, -32, 8, 24, 'rotate(-80 -3 -10)')}`,
    creases: 'M-6,-9 q6,-5 12,0',
  },
};

// mirror: the thumb on the other side.
function glove(kind, x, y, angle = 0, { line = '#333', scale = 1, mirror = false } = {}) {
  const g = GLOVE_SHAPES[kind];
  const turned = mirror ? ' transform="scale(-1 1)"' : '';
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
    <g fill="${WHITE}" stroke="${line}" stroke-width="5" stroke-linejoin="round"${turned}>${g.shapes}</g>
    <g fill="${WHITE}"${turned}>${g.shapes}</g>
    <path d="${g.creases}"${turned} fill="none" stroke="${CREASE}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M-8,-23 q3,-4 7,-4" fill="none" stroke="#eef1f6" stroke-width="2" stroke-linecap="round"/>
    <rect x="-10" y="-7" width="20" height="10" rx="4.5" fill="${WHITE}" stroke="${line}" stroke-width="2.5"/>
    <path d="M-7,-2 h14" stroke="${CREASE}" stroke-width="1.5" stroke-linecap="round"/>
  </g>`;
}

// A cowboy hat, tipped a little to one side, for the point of Delta's triangle at (100, 20).
function cowboyHat(band) {
  const edge = '#4a2c14';
  return `<g transform="translate(0 -2) rotate(-6 100 40)">
          <path d="M72,40 C73,24 77,8 85,4 C92,1 96,8 101,9 C106,8 110,1 117,4 C125,8 129,24 130,40 Z" fill="#a9713c" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M101,10 Q99,17 101,24 M88,12 Q86,18 87,24 M114,12 Q116,18 115,24" fill="none" stroke="${edge}" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/>
          <path d="M80,22 Q81,13 86,9" fill="none" stroke="#dcae78" stroke-width="3" stroke-linecap="round"/>
          <path d="M73.4,28 Q101,35 128.6,28 L130,40 Q101,45 72,40 Z" fill="#2fb3a3" stroke="${band}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M45,25 C52,38 76,37 101,40 C126,37 150,38 157,25 C163,41 134,52 101,52 C68,52 39,41 45,25 Z" fill="#b87d45" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M53,37 C64,43 80,44 96,45" fill="none" stroke="#dcae78" stroke-width="2.6" stroke-linecap="round"/>
        </g>`;
}

// A hair bow around its knot at (0, 0), for the outer curve at the top left of Beta's head. The colors are the bow tie's.
function hairBow(x, y, angle) {
  const paint = 'fill="#e53935" stroke="#7f1414" stroke-width="2.6" stroke-linejoin="round"';
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
          <path d="M-3,3 L-13,19 L-6,17 L-3,23 L2,5 Z M3,3 L13,19 L6,17 L3,23 L-2,5 Z" ${paint}/>
          <path d="M0,0 C-8,-13 -21,-17 -25,-12 C-28,-6 -28,6 -25,11 C-21,15 -8,11 0,0 Z M0,0 C8,-13 21,-17 25,-12 C28,-6 28,6 25,11 C21,15 8,11 0,0 Z" ${paint}/>
          <path d="M-8,-2 L-17,-5 M-8,2 L-16,5 M8,-2 L17,-5 M8,2 L16,5" stroke="#7f1414" stroke-width="1.7" stroke-linecap="round" opacity="0.55"/>
          <path d="M-22,-9 Q-19,-12 -14,-10 M22,-9 Q19,-12 14,-10" fill="none" stroke="#ff8a80" stroke-width="2.4" stroke-linecap="round"/>
          <rect x="-5.5" y="-6.5" width="11" height="13" rx="4" ${paint}/>
        </g>`;
}

// Glove fingers drawn as thick round strokes: an outline pass, then white on top.
function fingerStrokes(list, line) {
  const seg = ([x1, y1, x2, y2, w = 7], width) => `<path d="M${x1},${y1} L${x2},${y2}" stroke-width="${width}" stroke-linecap="round"/>`;
  return `<g fill="none" stroke="${line}">${list.map((f) => seg(f, (f[4] || 7) + 5)).join('')}</g>
    <g fill="none" stroke="${WHITE}">${list.map((f) => seg(f, f[4] || 7)).join('')}</g>`;
}

// A relaxed hand with a pencil resting across its curled fingers and the thumb on top, around
// (200, 200). The fingers go behind the pencil, the thumb in front of it.
function restingPencilHand(pencil, line) {
  const palm = '<ellipse cx="200" cy="200" rx="11" ry="10"/>';
  return `${fingerStrokes([[200, 198, 213, 204], [200, 203, 212, 210], [199, 208, 209, 214]], line)}
    <g fill="${WHITE}" stroke="${line}" stroke-width="5">${palm}</g><g fill="${WHITE}">${palm}</g>
    <g transform="translate(206 206) rotate(-118) scale(1.05) translate(0 36)">${pencil}</g>
    ${fingerStrokes([[196, 194, 208, 200, 7.5]], line)}
    <g transform="translate(190 192) rotate(-20)">
      <rect x="-6" y="-9" width="11" height="18" rx="4.5" fill="${WHITE}" stroke="${line}" stroke-width="2.5"/>
      <path d="M-0.5,-6 v12" stroke="${CREASE}" stroke-width="1.5" stroke-linecap="round"/>
    </g>`;
}

// The other hand with a chalk holder, around (22, 204): a metal tube that grips a stick of chalk. It is
// held like the pencil, with the thumb on top. The end of the chalk is CHALK_TIP. The hand turns at the wrist.
export const CHALK_TIP = { x: 23, y: 247 };
function chalkHolderHand(line) {
  const palm = '<ellipse cx="23" cy="205" rx="11" ry="10.5"/>';
  return `<g data-part="hand-front" data-pivot="23,194">${fingerStrokes([[23, 202, 9, 205], [23, 207, 9, 212], [24, 212, 12, 218]], line)}
    <g fill="${WHITE}" stroke="${line}" stroke-width="5">${palm}</g><g fill="${WHITE}">${palm}</g>
    <g transform="translate(13 208) rotate(-14.5) scale(1.2)">
      <path d="M-3.8,20 h7.6 v10 q0,3 -3.8,3 q-3.8,0 -3.8,-3 z" fill="#fffdf2" stroke="#8f8a78" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M-6,8 h12 v7 l-2,7 h-8 l-2,-7 z" fill="#aeb6be" stroke="#4d545c" stroke-width="2" stroke-linejoin="round"/>
      <rect x="-6" y="-31" width="12" height="40" rx="3.5" fill="#dfe4e9" stroke="#4d545c" stroke-width="2"/>
      <path d="M-2.4,-20 v26" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M3.2,-20 v26" stroke="#b4bcc5" stroke-width="2" stroke-linecap="round"/>
      <path d="M-6,-24 h12 M-6,-1 h12" stroke="#4d545c" stroke-width="1.6"/>
    </g>
    ${fingerStrokes([[27, 199, 13, 207, 7.5]], line)}
    <g transform="translate(23 194) rotate(-78)">
      <rect x="-6" y="-9" width="11" height="18" rx="4.5" fill="${WHITE}" stroke="${line}" stroke-width="2.5"/>
      <path d="M-0.5,-6 v12" stroke="${CREASE}" stroke-width="1.5" stroke-linecap="round"/>
    </g></g>`;
}

// ---- Limbs ----

function leg(name, hx, hy, footY, { color, line, shoe }) {
  // A sneaker: a coloured upper, a white toe cap, laces and a thick white sole.
  const x = hx - 13, y = footY;
  return `<g data-part="${name}" data-pivot="${hx},${hy}">
    <path d="M${hx},${hy} L${hx},${footY - 8}" stroke="${line}" stroke-width="14" stroke-linecap="round"/>
    <path d="M${hx},${hy} L${hx},${footY - 8}" stroke="${color}" stroke-width="9" stroke-linecap="round"/>
    <path d="M${x + 1},${y - 5} q0,-15 12,-16 q7,0 9,5 q11,1 15,9 v2 z" fill="${shoe}" stroke="${line}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M${x + 25},${y - 11} q8,1 12,6 v1 h-13 z" fill="${WHITE}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M${x + 13},${y - 15} l4,4 M${x + 17},${y - 16} l4,4" stroke="${WHITE}" stroke-width="2" stroke-linecap="round"/>
    <path d="M${x + 4},${y - 15} q3,-4 7,-4" fill="none" stroke="${WHITE}" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>
    <rect x="${x - 1}" y="${y - 6}" width="${40}" height="7" rx="3.5" fill="${WHITE}" stroke="${line}" stroke-width="2.5"/>
  </g>`;
}

// An arm from the shoulder to the wrist, bent a little, with whatever the hand holds.
// `elbow` bends it more (a point the arm curves toward).
function armPath(sx, sy, hx, hy, elbow) {
  const [mx, my] = elbow || [(sx + hx) / 2, (sy + hy) / 2 + 6];
  return `M${sx},${sy} Q${mx},${my} ${hx},${hy}`;
}

function arm(name, sx, sy, hx, hy, { color, line }, hand, { elbow, hidden = false } = {}) {
  const d = armPath(sx, sy, hx, hy, elbow);
  return `<g data-part="${name}" data-pivot="${sx},${sy}"${hidden ? ' style="display:none"' : ''}>
    <path d="${d}" fill="none" stroke="${line}" stroke-width="12" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round"/>
    ${hand}
  </g>`;
}

// ---- Faces ----

function eyes(cx, cy, gap, { rx, ry, iris, line, lashes = false }) {
  const one = (x) => `<ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${WHITE}" stroke="${line}" stroke-width="2.4"/>
    <g data-part="pupil">
      <circle cx="${x + 1}" cy="${cy + 1.5}" r="${rx * 0.64}" fill="${iris}"/>
      <circle cx="${x + 1}" cy="${cy + 1.5}" r="${rx * 0.34}" fill="#141414"/>
      <circle cx="${x + rx * 0.38}" cy="${cy - ry * 0.22}" r="${rx * 0.26}" fill="${WHITE}"/>
      <circle cx="${x - rx * 0.12}" cy="${cy + ry * 0.38}" r="${rx * 0.12}" fill="${WHITE}"/>
    </g>`;
  // Lashes: three flicks over the outer top of each eye.
  const lash = (x, side) => [0.25, 0.55, 0.85].map((u, i) => {
    const a = Math.PI * (1.5 + side * (0.12 + u * 0.32));
    const x0 = x + rx * Math.cos(a), y0 = cy + ry * Math.sin(a);
    const len = 12 + i * 2;
    return `<path d="M${x0.toFixed(1)},${y0.toFixed(1)} q${(side * len * 0.2).toFixed(1)},${(-len * 0.6).toFixed(1)} ${(side * len * 0.7).toFixed(1)},${(-len * 0.75).toFixed(1)}" fill="none" stroke="${line}" stroke-width="2.8" stroke-linecap="round"/>`;
  }).join('');
  const lashLines = lashes ? `${lash(cx - gap / 2, -1)}${lash(cx + gap / 2, 1)}` : '';
  return `<g data-part="eyes" data-pivot="${cx},${cy}">${one(cx - gap / 2)}${one(cx + gap / 2)}${lashLines}</g>`;
}

// Brows for each expression over eyes at cx +- gap/2, with the brow line at y.
function brows(expr, cx, y, gap, line) {
  const l = cx - gap / 2, r = cx + gap / 2;
  const w = 8;
  const stroke = `fill="none" stroke="${line}" stroke-width="3.4" stroke-linecap="round"`;
  if (expr === 'happy') {
    return `<path d="M${l - w},${y + 2} Q${l},${y - 4} ${l + w},${y + 1}" ${stroke}/>
      <path d="M${r - w},${y + 1} Q${r},${y - 4} ${r + w},${y + 2}" ${stroke}/>`;
  }
  if (expr === 'think') {
    return `<path d="M${l - w},${y - 1} Q${l},${y - 9} ${l + w},${y - 4}" ${stroke}/>
      <path d="M${r - w},${y + 3} L${r + w},${y + 1}" ${stroke}/>`;
  }
  return `<path d="M${l - w},${y + 1} Q${l},${y - 1} ${l + w},${y - 4}" ${stroke}/>
    <path d="M${r - w},${y - 4} Q${r},${y - 1} ${r + w},${y + 1}" ${stroke}/>`;
}

// An open grin: a wide D shape with teeth and a tongue.
function grin(cx, cy, w, line) {
  const h = w * 0.62;
  return `<path d="M${cx - w / 2},${cy} Q${cx},${cy + 3} ${cx + w / 2},${cy} Q${cx + w / 2 - 2},${cy + h} ${cx},${cy + h} Q${cx - w / 2 + 2},${cy + h} ${cx - w / 2},${cy} Z" fill="#6e1f2c" stroke="${line}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M${cx - w / 2 + 3},${cy + 1.5} Q${cx},${cy + 4.5} ${cx + w / 2 - 3},${cy + 1.5} L${cx + w / 2 - 4.5},${cy + 5} Q${cx},${cy + 8} ${cx - w / 2 + 4.5},${cy + 5} Z" fill="${WHITE}"/>
    <path d="M${cx - w * 0.24},${cy + h * 0.86} Q${cx},${cy + h * 0.42} ${cx + w * 0.24},${cy + h * 0.86} Q${cx},${cy + h * 1.02} ${cx - w * 0.24},${cy + h * 0.86} Z" fill="#f2707f"/>`;
}

function mouth(expr, cx, cy, w, line) {
  if (expr === 'happy') return grin(cx, cy, w, line);
  if (expr === 'think') {
    // A small "hmm" mouth pushed to one side.
    return `<path d="M${cx - w * 0.1},${cy + 5} Q${cx + w * 0.15},${cy + 2} ${cx + w * 0.4},${cy + 4}" fill="none" stroke="${line}" stroke-width="3" stroke-linecap="round"/>`;
  }
  // Oops: a wobbly, teeth-showing grimace.
  const h = w * 0.36;
  return `<path d="M${cx - w * 0.42},${cy + 2} Q${cx - w * 0.21},${cy - 1} ${cx},${cy + 2} Q${cx + w * 0.21},${cy - 1} ${cx + w * 0.42},${cy + 2} L${cx + w * 0.42},${cy + h} Q${cx},${cy + h + 3} ${cx - w * 0.42},${cy + h} Z" fill="${WHITE}" stroke="${line}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M${cx - w * 0.42},${cy + h * 0.62} Q${cx},${cy + h * 0.5} ${cx + w * 0.42},${cy + h * 0.62} M${cx - w * 0.14},${cy + 1} v${h} M${cx + w * 0.14},${cy + 1} v${h}" fill="none" stroke="${CREASE}" stroke-width="1.5"/>`;
}

function talkMouth(cx, cy, w, line) {
  const h = w * 0.7;
  return `<g data-part="mouth-talk" style="display:none">
    <ellipse cx="${cx}" cy="${cy + h / 2}" rx="${w * 0.36}" ry="${h / 2}" fill="#6e1f2c" stroke="${line}" stroke-width="2.6"/>
    <path d="M${cx - w * 0.2},${cy + h * 0.78} Q${cx},${cy + h * 0.48} ${cx + w * 0.2},${cy + h * 0.78} Q${cx},${cy + h * 0.98} ${cx - w * 0.2},${cy + h * 0.78} Z" fill="#f2707f"/>
    <path d="M${cx - w * 0.22},${cy + 3} Q${cx},${cy + 1} ${cx + w * 0.22},${cy + 3}" fill="none" stroke="${WHITE}" stroke-width="3" stroke-linecap="round"/>
  </g>`;
}

// The whole face. A sweat drop goes with "oops", at (dropX, dropY).
function face({ cx, eyeY, gap, eye, browY, mouthX = cx, mouthY, mouthW, line, cheeks, drop, blushColor = '#ff5f6d', blushOpacity = 0.45 }) {
  const exprs = ['happy', 'think', 'oops'].map((expr) => `<g data-expr="${expr}"${expr === 'happy' ? '' : ' style="display:none"'}>
      ${brows(expr, cx, browY, gap, line)}
      <g data-role="mouth">${mouth(expr, mouthX, mouthY, mouthW, line)}</g>
      ${expr === 'oops' && drop ? `<path d="M${drop[0]},${drop[1]} q-6,9 0,12 q6,-3 0,-12 z" fill="#8fd3ff" stroke="#2b6b9a" stroke-width="1.8"/>` : ''}
    </g>`).join('');
  const blush = cheeks
    ? cheeks.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4.2" fill="${blushColor}" opacity="${blushOpacity}"/>`).join('')
    : '';
  return `${blush}${eyes(cx, eyeY, gap, { ...eye, line })}${exprs}${talkMouth(mouthX, mouthY, mouthW, line)}`;
}

// A body gradient: lighter at the top left, deeper at the bottom right, for a glossy look.
function gradient(id, light, base, deep) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0.8" y2="1">
    <stop offset="0" stop-color="${light}"/><stop offset="0.45" stop-color="${base}"/><stop offset="1" stop-color="${deep}"/>
  </linearGradient>`;
}

// ---- Delta: the coach ----

const delta = {
  id: 'delta',
  name: 'Delta',
  symbol: 'Δ',
  blurb: 'The coach: cap, whistle and clipboard.',
  catchphrase: 'Small changes, big gains!',
  color: '#2a9d8f',
  voice: 330,
  bounce: 1,
  waveArm: 'arm-front',
  waveLift: 0,
  waveHand: 'open',
  // look 'coach' (the chalkboard pages): a cowboy hat, the clipboard held in front on a longer arm, and the other
  // hand is open, ready to wave.
  build(look) {
    const c = { color: '#2a9d8f', line: '#164a44', shoe: '#2a9d8f' };
    const L = c.line;
    const coach = look === 'coach';
    const board = `
          <rect x="146" y="104" width="52" height="68" rx="4" fill="#b9814a" stroke="#5c3b1c" stroke-width="2.6"/>
          <rect x="152" y="113" width="40" height="53" rx="1.5" fill="#fffaf0" stroke="#d9c9a8" stroke-width="1"/>
          <path d="M167,125 h19 M167,136 h19 M167,147 h19 M167,158 h12" stroke="#9aa4ad" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M156,124 l3,3 l5,-5.5 M156,135 l3,3 l5,-5.5 M156,146 l3,3 l5,-5.5" fill="none" stroke="#2a9d8f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="156" y="157" width="7" height="7" rx="1" fill="none" stroke="#9aa4ad" stroke-width="1.8"/>
          <path d="M160,101 h24 v8 q0,4 -4,4 h-16 q-4,0 -4,-4 z" fill="url(#cs-steel)" stroke="#4d545c" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="172" cy="104" r="2.4" fill="#fff" stroke="#4d545c" stroke-width="1.6"/>`;
    const clipboardArm = coach
      ? arm('arm-back', 151, 124, 190, 188, c, `
        <g transform="translate(-9 27) rotate(8 172 138)">${board}</g>
        ${glove('grip', 188, 188, -72, { line: L })}`, { elbow: [226, 130] })
      : arm('arm-back', 160, 134, 172, 150, c, `
        <g transform="rotate(6 180 150)">${board}
        </g>
        ${glove('grip', 170, 158, 180 + 12, { line: L })}`);
    const cap = `<!-- cap, tipped a little to one side -->
        <g transform="translate(0 -6) rotate(-7 100 40)">
        <path d="M74,40 Q74,6 101,6 Q128,6 128,40 Z" fill="url(#cs-delta-cap)" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M101,6 L101,40 M88,10 Q83,25 85,40 M114,10 Q119,25 117,40" fill="none" stroke="${L}" stroke-width="1.6" opacity="0.5"/>
        <path d="M82,16 Q88,10 96,10" fill="none" stroke="#c6fbf3" stroke-width="3" stroke-linecap="round"/>
        <path d="M120,35 Q146,28 158,40 Q142,50 118,43 Z" fill="url(#cs-delta-cap)" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M72,40 H128" stroke="${L}" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="101" cy="6" r="4.2" fill="#2fb3a3" stroke="${L}" stroke-width="2.5"/>
        </g>`;
    return `
      <defs>${gradient('cs-delta-body', '#5fd1c2', '#2a9d8f', '#1d7a6f')}${gradient('cs-delta-cap', '#6fdccd', '#2fb3a3', '#22897c')}
        <linearGradient id="cs-delta-face" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eef6f3"/></linearGradient>
        <linearGradient id="cs-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset="0.5" stop-color="#c3cad2"/><stop offset="1" stop-color="#8d96a0"/></linearGradient>
      </defs>
      ${leg('leg-back', 76, 198, 250, c)}
      ${leg('leg-front', 124, 198, 250, c)}
      ${coach ? '' : clipboardArm}
      <g data-part="body">
        <path d="M100,20 L196,206 L4,206 Z M92.1,59.2 L23.6,192 L160.6,192 Z" fill-rule="evenodd" fill="url(#cs-delta-body)" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
        <!-- the thick right side is a shade darker, like the side of a block -->
        <path d="M100,20 L196,206 L160.6,192 L92.1,59.2 Z" fill="#1f8174" opacity="0.45"/>
        <path d="M100,20 L196,206 L4,206 Z" fill="none" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M92.1,59.2 L23.6,192 L160.6,192 Z" fill="url(#cs-delta-face)" stroke="#1d6f65" stroke-width="7" stroke-linejoin="round"/>
        <path d="M92.1,59.2 L23.6,192 L160.6,192 Z" fill="none" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M96,34 L14,192" stroke="#a6efe6" stroke-width="3.5" stroke-linecap="round" opacity="0.75"/>
        <path d="M108,40 L178,174" stroke="#a6efe6" stroke-width="3.5" stroke-linecap="round" opacity="0.45"/>
        <path d="M12,203 H188" stroke="#13534c" stroke-width="3" opacity="0.35"/>
        <!-- lanyard and whistle -->
        <path d="M48,162 Q68,182 92,182 Q116,182 136,162" fill="none" stroke="#e4572e" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M48,162 Q68,182 92,182 Q116,182 136,162" fill="none" stroke="#ff9b72" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="3 4"/>
        <g transform="translate(-8 5) rotate(-10 100 177)">
          <circle cx="100" cy="171" r="3" fill="none" stroke="#5d6670" stroke-width="2"/>
          <path d="M88,174 h18 q6,0 6,6 q0,6 -6,6 h-10 q-8,0 -8,-6 z" fill="url(#cs-steel)" stroke="#4d545c" stroke-width="2.2" stroke-linejoin="round"/>
          <rect x="78" y="174" width="12" height="6" rx="1.5" fill="url(#cs-steel)" stroke="#4d545c" stroke-width="2"/>
          <circle cx="104" cy="180" r="2.6" fill="#4d545c"/>
          <path d="M92,176.5 h10" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>
        </g>
        ${face({
          cx: 92, eyeY: 133, gap: 28, eye: { rx: 10, ry: 12.5, iris: '#2b5a54' }, browY: 113,
          mouthY: 150, mouthW: 32, line: L, cheeks: [[64, 153], [120, 153]], drop: [124, 100],
        })}
        ${coach ? cowboyHat(L) : cap}
      </g>
      ${coach
        ? arm('arm-front', 50, 122, 14, 112, c, glove('wide', 12, 110, -8, { line: L, mirror: true }), { elbow: [30, 140] })
        : arm('arm-front', 50, 122, 24, 114, c, glove('thumb', 22, 118, 0, { line: L }))}
      ${coach ? clipboardArm : ''}
      ${arm('arm-think', 50, 124, 76, 174, c, glove('grip', 78, 178, 20, { line: L }), { elbow: [18, 184], hidden: true })}`;
  },
};

// ---- Epsilon's hairstyles ----
// Each sits on the top curve of the ε, behind the body so its base tucks in. Only one shows at a
// time (data-hair); the page switches between them.

// Mint green: it reads clearly against Epsilon's orange.
const HAIR = '#2ec4a0', HAIR_LINE = '#0f5c4b', HAIR_SHINE = '#a6f2df';

function outlined(shapes, fill = HAIR) {
  return `<g fill="${fill}" stroke="${HAIR_LINE}" stroke-width="5" stroke-linejoin="round">${shapes}</g><g fill="${fill}">${shapes}</g>`;
}

const AFRO_PUFFS = '<circle cx="80" cy="44" r="11"/><circle cx="88" cy="33" r="12"/><circle cx="100" cy="26" r="13"/><circle cx="113" cy="25" r="13"/><circle cx="125" cy="31" r="12"/><circle cx="134" cy="40" r="10"/><circle cx="94" cy="38" r="11"/><circle cx="108" cy="36" r="12"/><circle cx="121" cy="38" r="11"/>';

export const EPSILON_HAIR = [
  {
    // Three swept-back spikes: a triangle shape, which reads as quick and energetic.
    id: 'spiky', label: 'Spiky tuft',
    svg: `${outlined('<path d="M82,52 C80,40 84,30 90,24 C92,32 94,36 98,38 C98,26 104,14 114,8 C113,20 114,28 118,34 C122,26 130,20 140,18 C136,28 134,38 134,52 Z"/>')}
      <path d="M92,30 q3,6 6,8 M108,18 q-1,9 4,16 M128,26 q-3,6 -4,12" fill="none" stroke="${HAIR_SHINE}" stroke-width="3" stroke-linecap="round"/>`,
  },
  {
    // Two round puffs with orange ties: round shapes read as friendly and playful.
    id: 'puffs', label: 'Two puffs',
    svg: `${outlined('<circle cx="80" cy="36" r="14"/><circle cx="72" cy="30" r="9"/><circle cx="130" cy="36" r="14"/><circle cx="138" cy="30" r="9"/>')}
      ${outlined('<path d="M84,50 Q106,36 128,50 L128,56 L84,56 Z"/>')}
      <rect x="83" y="42" width="9" height="7" rx="2.5" fill="#ffd34d" stroke="${HAIR_LINE}" stroke-width="2" transform="rotate(30 87 45)"/>
      <rect x="118" y="42" width="9" height="7" rx="2.5" fill="#ffd34d" stroke="${HAIR_LINE}" stroke-width="2" transform="rotate(-30 122 45)"/>
      <path d="M72,28 q4,-6 10,-5 M126,28 q4,-6 10,-5" fill="none" stroke="${HAIR_SHINE}" stroke-width="3" stroke-linecap="round"/>`,
  },
  {
    // One big curl on top: the smallest change, so the ε shape stays easiest to read.
    id: 'curl', label: 'One curl',
    svg: `<path d="M98,50 C92,30 106,14 120,18 C132,22 130,38 118,38 C110,38 110,28 118,28" fill="none" stroke="${HAIR_LINE}" stroke-width="12" stroke-linecap="round"/>
      <path d="M98,50 C92,30 106,14 120,18 C132,22 130,38 118,38 C110,38 110,28 118,28" fill="none" stroke="${HAIR}" stroke-width="7" stroke-linecap="round"/>
      <path d="M104,28 q4,-8 12,-8" fill="none" stroke="${HAIR_SHINE}" stroke-width="2.5" stroke-linecap="round"/>`,
  },
  {
    id: 'afro', label: 'Mini afro',
    svg: `${outlined(AFRO_PUFFS)}
      <path d="M86,30 q5,-6 12,-6 M104,20 q6,-3 12,0 M122,27 q5,1 8,6" fill="none" stroke="${HAIR_SHINE}" stroke-width="3" stroke-linecap="round"/>
      <path d="M82,42 q3,-3 6,-2 M112,32 q3,-2 6,0 M96,32 q2,-2 5,-1" fill="none" stroke="#1f8f74" stroke-width="2" stroke-linecap="round"/>`,
  },
];
export const DEFAULT_HAIR = 'spiky';

function hairStyles() {
  return EPSILON_HAIR.map((h) => `<g data-hair="${h.id}"${h.id === DEFAULT_HAIR ? '' : ' style="display:none"'}>${h.svg}</g>`).join('');
}

// Show one hairstyle in every Epsilon inside `root`.
export function setHair(root, id) {
  root.querySelectorAll('[data-hair]').forEach((g) => { g.style.display = g.dataset.hair === id ? '' : 'none'; });
}

// ---- Epsilon's carrot ----
// The carrot is drawn with its middle in the fist at (0, 0), its tip at (0, -CARROT.length) and
// its leaves below the hand. Each bite takes CARROT.piece off the tip; after the last bite a
// fresh carrot comes out. The arm that holds it has two parts, upper arm and forearm, so the
// page can bend it at the elbow and bring the carrot up to the mouth like a person would.

export const CARROT = {
  length: 46, piece: 10, bites: 3,
  shoulder: [126, 130], fore: 30, fist: 16,
  // The arm is posed by where its elbow is, which way the forearm points (degrees, 0 = up,
  // clockwise) and how far the wrist tips the carrot away from the forearm's line.
  rest: { elbow: [148, 174], fore: 62, tilt: -56 },
  bite: { elbow: [160, 182], tilt: -62 },
  mouth: [104, 121],          // where the tip goes for a bite
};

const CARROT_FILL = '#ff7a00', CARROT_LINE = '#5e2200';

function carrotSvg(bites) {
  const L = CARROT.length;
  const half = (y) => 1.2 + (10 * (L + y)) / (L + 4);
  const top = -(L - bites * CARROT.piece);
  const ht = half(top);
  const body = `M${-ht.toFixed(2)},${top} L-11,4 Q0,12 11,4 L${ht.toFixed(2)},${top} Z`;
  const leaves = [-32, 0, 30].map((a) => `<path d="M0,5 C-6,12 -5,22 0,28 C5,22 6,12 0,5 Z" transform="rotate(${a} 0 5)"/>`).join('');
  const ridges = [-36, -27, -18, -9, 0].filter((y) => y > top + 4)
    .map((y, i) => {
      const side = i % 2 ? 1 : -1, x = side * half(y);
      return `M${x.toFixed(1)},${y} l${(-side * 3.5).toFixed(1)},1.6`;
    }).join(' ');
  const cut = bites
    ? `<ellipse cx="0" cy="${top}" rx="${ht.toFixed(2)}" ry="${(ht * 0.4).toFixed(2)}" fill="#ffd39a" stroke="${CARROT_LINE}" stroke-width="1.6"/>
       <ellipse cx="0" cy="${top}" rx="${(ht * 0.45).toFixed(2)}" ry="${(ht * 0.18).toFixed(2)}" fill="#ffb25e"/>`
    : '';
  return `<g fill="#4cb84f" stroke="#1f6b2a" stroke-width="2" stroke-linejoin="round">${leaves}</g>
    <path d="${body}" fill="${CARROT_FILL}" stroke="${CARROT_LINE}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M${(-ht * 0.45).toFixed(1)},${top + 5} L-3.5,0" stroke="#ffc786" stroke-width="2.2" stroke-linecap="round" opacity="0.85"/>
    <path d="${ridges}" fill="none" stroke="#c4560c" stroke-width="1.6" stroke-linecap="round"/>
    ${cut}`;
}

const rad = (deg) => (deg * Math.PI) / 180;
const toward = ([x, y], deg, len) => [x + len * Math.sin(rad(deg)), y - len * Math.cos(rad(deg))];

// Where the wrist, the fist and the carrot's tip are for an arm pose.
export function carrotHold({ elbow, fore, tilt }, bites = 0) {
  const wrist = toward(elbow, fore, CARROT.fore);
  const fist = toward(wrist, fore, CARROT.fist);
  const tip = toward(fist, fore + tilt, CARROT.length - bites * CARROT.piece);
  return { wrist, fist, tip };
}

// The arm pose that puts the carrot's tip in the mouth for a bite. With each bite the carrot is
// shorter, so the elbow comes up just high enough to bring it close.
export function bitePose(bites = 0) {
  const { elbow, tilt } = CARROT.bite;
  const [mx, my] = CARROT.mouth;
  const len = Math.hypot(mx - elbow[0], my - elbow[1]) || 1;
  const ux = (mx - elbow[0]) / len, uy = (my - elbow[1]) / len;
  let pose;
  for (let rise = 0; rise <= 40; rise += 0.5) {
    const e = [elbow[0] + ux * rise, elbow[1] + uy * rise];
    // Turn the forearm until the tip comes closest to the mouth.
    let best = 0, bestD = Infinity;
    for (let f = -90; f <= 60; f += 0.25) {
      const { tip } = carrotHold({ elbow: e, fore: f, tilt }, bites);
      const d = Math.hypot(tip[0] - mx, tip[1] - my);
      if (d < bestD) { bestD = d; best = f; }
    }
    pose = { elbow: e, fore: best, tilt };
    if (bestD < 1) break;
  }
  return pose;
}

// The inside of the carrot arm: upper arm, forearm, the carrot and the fist around it.
export function carrotArm(pose, bites, { color, line }) {
  const [sx, sy] = CARROT.shoulder;
  const { wrist, fist } = carrotHold(pose, bites);
  const [ex, ey] = pose.elbow;
  const f = (n) => n.toFixed(1);
  const bend = `M${sx},${sy} Q${f(ex + 3)},${f(ey - 4)} ${f(ex)},${f(ey)} L${f(wrist[0])},${f(wrist[1])}`;
  return `<path d="${bend}" fill="none" stroke="${line}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${bend}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(${f(fist[0])} ${f(fist[1])}) rotate(${f(pose.fore + pose.tilt)})">${carrotSvg(bites)}</g>
    ${glove('grip', +f(wrist[0]), +f(wrist[1]), +f(pose.fore), { line })}`;
}

// ---- Epsilon: the energetic one ----

const epsilon = {
  id: 'epsilon',
  name: 'Epsilon',
  symbol: 'ε',
  blurb: 'Full of energy: a tablet in one hand, a carrot in the other.',
  catchphrase: "Let's go, let's go!",
  color: '#f07f2a',
  voice: 520,
  bounce: 1.55,
  waveArm: 'arm-back',
  waveLift: 80,
  carrot: { color: '#f07f2a', line: '#7a3510' },
  build() {
    const c = { color: '#f07f2a', line: '#7a3510', shoe: '#f07f2a' };
    const L = c.line;
    const eps = 'M146,86 C136,56 66,54 66,98 C66,124 92,128 110,128 C80,128 56,142 58,170 C60,210 126,214 150,186';
    return `
      <defs>
        <linearGradient id="cs-eps-body" gradientUnits="userSpaceOnUse" x1="40" y1="50" x2="150" y2="220">
          <stop offset="0" stop-color="#ffab5e"/><stop offset="0.5" stop-color="#f07f2a"/><stop offset="1" stop-color="#cf5f12"/>
        </linearGradient>
      </defs>
      ${hairStyles()}
      ${leg('leg-back', 86, 200, 250, c)}
      ${leg('leg-front', 118, 200, 250, c)}
      <g data-part="body">
        <path d="${eps}" fill="none" stroke="${L}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${eps}" fill="none" stroke="url(#cs-eps-body)" stroke-width="35" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M80,66 C94,56 120,56 134,68" fill="none" stroke="#ffd2a8" stroke-width="6" stroke-linecap="round" opacity="0.9"/>
        <path d="M70,160 C70,150 76,143 86,141" fill="none" stroke="#ffd2a8" stroke-width="6" stroke-linecap="round" opacity="0.85"/>
        <path d="M150,184 C136,200 112,204 92,200" fill="none" stroke="#b9500c" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
        ${face({
          cx: 96, eyeY: 100, gap: 26, eye: { rx: 10, ry: 12.5, iris: '#6b3a1a' }, browY: 80,
          mouthY: 116, mouthW: 30, line: L, cheeks: [[72, 120], [121, 118]], drop: [128, 80],
        })}
      </g>
      <g data-part="arm-back" data-pivot="${CARROT.shoulder}">${carrotArm(CARROT.rest, 0, c)}</g>
      ${arm('arm-front', 48, 134, 26, 150, c, `
        <g transform="rotate(-12 20 150)">
          <rect x="4" y="124" width="30" height="40" rx="5" fill="#4b535d" stroke="#2c3239" stroke-width="2.5"/>
          <rect x="8" y="128" width="22" height="30" rx="2" fill="#bfe3ff"/>
          <path d="M10,131 l8,0 l-8,10 z" fill="#ffffff" opacity="0.6"/>
          <circle cx="19" cy="161" r="1.6" fill="#9aa3ad"/>
        </g>
        ${glove('grip', 27, 154, -150, { line: L })}`)}
      ${arm('arm-think', 124, 132, 112, 146, c, glove('grip', 110, 148, -30, { line: L }), { elbow: [168, 168], hidden: true })}
      <g data-part="arm-bite" style="display:none"></g>
      <g data-part="crumbs"></g>`;
  },
};

// ---- Beta: the thinker ----

const beta = {
  id: 'beta',
  name: 'Beta',
  symbol: 'β',
  blurb: 'The thinker: big round glasses, long lashes, a bow tie and a pencil.',
  catchphrase: "Let's think it through.",
  color: '#7b3fd1',
  voice: 260,
  bounce: 0.8,
  waveArm: 'arm-front',
  waveLift: 150,
  // look 'chalk' (the chalkboard pages): a chalk holder in the front hand, no pencil, and a hair bow.
  build(look) {
    const c = { color: '#7b3fd1', line: '#3a1772', shoe: '#7b3fd1' };
    const L = c.line;
    const b = 'M64,216 L64,74 C64,22 150,20 150,72 C150,102 124,112 106,112 C160,112 178,138 172,174 C166,212 108,216 82,198';
    const bowl = 'M82,128 C116,118 160,126 160,166 C160,200 116,206 82,190 Z';
    const pencil = `
      <rect x="-5" y="-62" width="10" height="48" fill="#f4c430" stroke="#6b4c00" stroke-width="2"/>
      <path d="M-1.5,-62 v48" stroke="#fde38a" stroke-width="2"/>
      <path d="M-5,-62 L0,-75 L5,-62 Z" fill="#f1d3a2" stroke="#6b4c00" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-1.6,-71 L0,-75 L1.6,-71 Z" fill="#333"/>
      <rect x="-5" y="-14" width="10" height="5" fill="#c0c4c9" stroke="#6b4c00" stroke-width="1.5"/>
      <rect x="-5" y="-9" width="10" height="8" rx="2.5" fill="#f28da3" stroke="#6b4c00" stroke-width="2"/>`;
    const chalk = look === 'chalk';
    return `
      <defs>
        <linearGradient id="cs-beta-body" gradientUnits="userSpaceOnUse" x1="40" y1="20" x2="180" y2="220">
          <stop offset="0" stop-color="#a982f0"/><stop offset="0.5" stop-color="#7b3fd1"/><stop offset="1" stop-color="#5a26a8"/>
        </linearGradient>
        <radialGradient id="cs-beta-face" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stop-color="#b996f5"/><stop offset="1" stop-color="#8d55dc"/>
        </radialGradient>
      </defs>
      ${leg('leg-back', 94, 206, 250, c)}
      ${leg('leg-front', 132, 206, 250, c)}
      <g data-part="body">
        <path d="${bowl}" fill="url(#cs-beta-face)"/>
        <path d="${b}" fill="none" stroke="${L}" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${b}" fill="none" stroke="url(#cs-beta-body)" stroke-width="33" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${bowl}" fill="url(#cs-beta-face)"/>
        <path d="M58,196 L58,84 C58,50 80,36 100,33" fill="none" stroke="#c9adf7" stroke-width="5.5" stroke-linecap="round" opacity="0.85"/>
        <path d="M122,40 C134,44 140,54 140,64" fill="none" stroke="#c9adf7" stroke-width="4" stroke-linecap="round" opacity="0.7"/>
        <path d="M176,170 C172,200 140,214 108,212" fill="none" stroke="#4a1b8f" stroke-width="5" stroke-linecap="round" opacity="0.45"/>
        ${face({
          cx: 121, eyeY: 152, gap: 36, eye: { rx: 9, ry: 10.5, iris: '#3f1f80', lashes: true }, browY: 127,
          mouthY: 174, mouthW: 22, line: L, cheeks: [[96, 172], [146, 172]], drop: [156, 124],
          blushColor: '#ff6fa8', blushOpacity: 0.6,
        })}
        <!-- big round glasses -->
        <g>
          <circle cx="103" cy="152" r="17" fill="#e6f3ff" fill-opacity="0.22" stroke="#24104a" stroke-width="4"/>
          <circle cx="139" cy="152" r="17" fill="#e6f3ff" fill-opacity="0.22" stroke="#24104a" stroke-width="4"/>
          <path d="M120,149 Q121,143 122,149" fill="none" stroke="#24104a" stroke-width="3.5"/>
          <path d="M86,150 L72,145 M156,150 L166,145" stroke="#24104a" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M93,143 q5,-6 12,-6 M129,143 q5,-6 12,-6" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>
        </g>
        <!-- bow tie -->
        <g transform="translate(0 2)">
          <path d="M121,198 L104,189 L104,207 Z M121,198 L138,189 L138,207 Z" fill="#e53935" stroke="#7f1414" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M107,193 l5,3 M135,193 l-5,3" stroke="#ff8a80" stroke-width="2" stroke-linecap="round"/>
          <rect x="116.5" y="193.5" width="9" height="9" rx="2.5" fill="#e53935" stroke="#7f1414" stroke-width="2.2"/>
        </g>
        ${chalk ? hairBow(70, 28, -40) : ''}
      </g>
      ${arm('arm-back', 182, 160, 190, 190, c, chalk ? glove('open', 191, 193, -168, { line: L }) : restingPencilHand(pencil, L), { elbow: [196, 170] })}
      ${arm('arm-front', 46, 158, 24, 194, c, chalk ? chalkHolderHand(L) : glove('open', 23, 197, 168, { line: L }), { elbow: [26, 168] })}
      ${arm('arm-think', 46, 158, 98, 204, c, glove('grip', 100, 206, 20, { line: L }), { elbow: [40, 222], hidden: true })}`;
  },
};

export const CHARACTERS = [delta, epsilon, beta];

export const EXPRESSIONS = ['happy', 'think', 'oops'];

export function findCharacter(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}

// The SVG markup for one character. "inner" is the group the page squashes and stretches.
// look: another way to draw the character, if it has one (Delta's 'coach').
export function characterSvg(ch, look = '') {
  return `<svg viewBox="0 0 200 260" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <ellipse data-part="shadow" cx="100" cy="251" rx="58" ry="7" fill="#000" opacity="0.15"/>
    <g data-part="inner">${ch.build(look)}</g>
  </svg>`;
}
