// The three math helper characters, drawn as SVG so their parts can move.
// Every character uses the same 200 x 260 box with the feet on y = 250. The parts that move are
// groups with a data-part name: legs turn at the hip, arms at the shoulder, and the mouth and
// eyes swap or squash while the character talks or blinks.

const WHITE = '#ffffff';
const GLOVE_LINE = '#3b3b3b';

// A cartoon glove: a round hand with a thumb.
function glove(x, y, { r = 11, thumbUp = false, line = GLOVE_LINE } = {}) {
  const thumb = thumbUp
    ? `<rect x="${x - 5}" y="${y - r - 10}" width="10" height="16" rx="5" fill="${WHITE}" stroke="${line}" stroke-width="2.5"/>`
    : `<ellipse cx="${x - r + 2}" cy="${y - 3}" rx="5" ry="4" fill="${WHITE}" stroke="${line}" stroke-width="2.5"/>`;
  return `${thumb}<circle cx="${x}" cy="${y}" r="${r}" fill="${WHITE}" stroke="${line}" stroke-width="2.5"/>
    <path d="M${x + 2},${y - r + 3} q-3,${r - 3} 0,${2 * r - 6}" fill="none" stroke="#c9c9c9" stroke-width="1.6"/>`;
}

function leg(name, hx, hy, footY, { color, line, shoe, sole = WHITE }) {
  return `<g data-part="${name}" data-pivot="${hx},${hy}">
    <path d="M${hx},${hy} L${hx},${footY - 6}" stroke="${line}" stroke-width="12" stroke-linecap="round"/>
    <path d="M${hx},${hy} L${hx},${footY - 6}" stroke="${color}" stroke-width="7" stroke-linecap="round"/>
    <path d="M${hx - 11},${footY} q0,-14 13,-14 q14,0 17,11 q1,4 -4,4 z" fill="${shoe}" stroke="${line}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M${hx - 12},${footY} h32" stroke="${line}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M${hx - 10},${footY - 1.5} h28" stroke="${sole}" stroke-width="2"/>
  </g>`;
}

function arm(name, sx, sy, hx, hy, { color, line }, hand) {
  const mx = (sx + hx) / 2, my = (sy + hy) / 2 + 6;
  return `<g data-part="${name}" data-pivot="${sx},${sy}">
    <path d="M${sx},${sy} Q${mx},${my} ${hx},${hy}" fill="none" stroke="${line}" stroke-width="11" stroke-linecap="round"/>
    <path d="M${sx},${sy} Q${mx},${my} ${hx},${hy}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
    ${hand}
  </g>`;
}

// Cartoon eyes: white, an iris, a pupil and a shine. data-part="eyes" squashes for a blink.
function eyes(cx, cy, gap, { rx = 7, ry = 9, iris = '#5a3b26', line, pivotY = cy } = {}) {
  const one = (x) => `<ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${WHITE}" stroke="${line}" stroke-width="2.2"/>
    <g data-part="pupil"><circle cx="${x + 1}" cy="${cy + 1.5}" r="${rx * 0.62}" fill="${iris}"/>
    <circle cx="${x + 1}" cy="${cy + 1.5}" r="${rx * 0.32}" fill="#1a1a1a"/>
    <circle cx="${x + 3}" cy="${cy - 1.5}" r="${rx * 0.22}" fill="${WHITE}"/></g>`;
  return `<g data-part="eyes" data-pivot="${cx},${pivotY}">${one(cx - gap / 2)}${one(cx + gap / 2)}</g>`;
}

// Two mouths: a smile, shown at rest, and an open mouth that takes turns with it while talking.
function mouths(cx, cy, w, line) {
  const h = w * 0.55;
  return `<g data-part="mouth-closed">
      <path d="M${cx - w / 2},${cy} Q${cx},${cy + h} ${cx + w / 2},${cy}" fill="none" stroke="${line}" stroke-width="2.8" stroke-linecap="round"/>
    </g>
    <g data-part="mouth-open" style="display:none">
      <path d="M${cx - w / 2},${cy - 1} Q${cx},${cy - 3} ${cx + w / 2},${cy - 1} Q${cx + w / 2},${cy + h * 1.5} ${cx},${cy + h * 1.5} Q${cx - w / 2},${cy + h * 1.5} ${cx - w / 2},${cy - 1} z" fill="#7a2230" stroke="${line}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M${cx - w / 4},${cy + h * 1.1} Q${cx},${cy + h * 0.65} ${cx + w / 4},${cy + h * 1.1} Q${cx},${cy + h * 1.45} ${cx - w / 4},${cy + h * 1.1} z" fill="#ef6f7f"/>
      <path d="M${cx - w / 2 + 3},${cy} h${w - 6}" stroke="${WHITE}" stroke-width="3"/>
    </g>`;
}

const delta = {
  id: 'delta',
  name: 'Delta',
  symbol: 'Δ',
  blurb: 'The coach: cap, whistle and clipboard.',
  color: '#2a9d8f',
  waveArm: 'arm-front',
  waveLift: 80,
  build() {
    const c = { color: '#2a9d8f', line: '#174a44', shoe: '#2a9d8f' };
    return `
      ${leg('leg-back', 78, 196, 250, c)}
      ${leg('leg-front', 122, 196, 250, c)}
      ${arm('arm-back', 146, 134, 176, 148, c, `
        <g transform="rotate(8 178 150)">
          <rect x="163" y="122" width="34" height="44" rx="3" fill="#b07a45" stroke="#5c3b1c" stroke-width="2.5"/>
          <rect x="167" y="128" width="26" height="34" fill="#fffaf0"/>
          <path d="M171,136 h18 M171,143 h18 M171,150 h12" stroke="#9aa4ad" stroke-width="2"/>
          <path d="M172,137 l2,2 l4,-4" fill="none" stroke="#2a9d8f" stroke-width="2"/>
          <rect x="173" y="118" width="14" height="8" rx="2" fill="#c9ccd1" stroke="#5c3b1c" stroke-width="2"/>
        </g>
        ${glove(176, 152, { line: c.line })}`)}
      <g data-part="body">
        <path d="M100,40 L186,198 L14,198 Z M100,94 L48,184 L152,184 Z" fill-rule="evenodd" fill="#2a9d8f" stroke="#174a44" stroke-width="4" stroke-linejoin="round"/>
        <path d="M100,94 L48,184 L152,184 Z" fill="#fffdf6" stroke="#174a44" stroke-width="3" stroke-linejoin="round"/>
        <path d="M100,52 L28,190" stroke="#6fd0c3" stroke-width="4" stroke-linecap="round" opacity="0.7"/>
        <path d="M78,158 L100,172 L122,158" fill="none" stroke="#8a8f96" stroke-width="1.8"/>
        <g transform="rotate(-8 100 176)">
          <rect x="93" y="171" width="15" height="9" rx="4" fill="#d9dde2" stroke="#4d545c" stroke-width="2"/>
          <circle cx="95" cy="180" r="2.5" fill="#d9dde2" stroke="#4d545c" stroke-width="1.5"/>
        </g>
        ${eyes(100, 135, 22, { rx: 6.5, ry: 8.5, iris: '#2b4a46', line: '#174a44' })}
        ${mouths(100, 152, 16, '#174a44')}
        <!-- cap -->
        <path d="M76,48 Q76,16 101,16 Q126,16 126,48 Z" fill="#2fb3a3" stroke="#174a44" stroke-width="3" stroke-linejoin="round"/>
        <path d="M101,16 L101,48 M88,20 Q84,34 86,48 M114,20 Q118,34 116,48" fill="none" stroke="#174a44" stroke-width="1.6" opacity="0.6"/>
        <path d="M118,44 Q142,38 152,48 Q138,56 116,50 Z" fill="#2fb3a3" stroke="#174a44" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="101" cy="15" r="4" fill="#2fb3a3" stroke="#174a44" stroke-width="2.5"/>
      </g>
      ${arm('arm-front', 56, 128, 26, 116, c, glove(24, 114, { thumbUp: true, line: c.line }))}`;
  },
};

const epsilon = {
  id: 'epsilon',
  name: 'Epsilon',
  symbol: 'ε',
  blurb: 'Full of energy, with a backpack and a tablet.',
  color: '#f07f2a',
  waveArm: 'arm-back',
  waveLift: 15,
  build() {
    const c = { color: '#f07f2a', line: '#7a3510', shoe: '#f07f2a' };
    const eps = 'M146,88 C136,58 66,56 66,100 C66,124 92,128 108,128 C80,128 56,142 58,170 C60,208 124,214 148,186';
    return `
      ${leg('leg-back', 84, 200, 250, c)}
      ${leg('leg-front', 118, 200, 250, c)}
      <!-- backpack -->
      <g>
        <rect x="28" y="92" width="40" height="66" rx="14" fill="#4f8fc9" stroke="#1f4a73" stroke-width="3"/>
        <rect x="33" y="122" width="30" height="24" rx="7" fill="#6aa7dd" stroke="#1f4a73" stroke-width="2.5"/>
        <path d="M37,108 h22" stroke="#1f4a73" stroke-width="2.5" stroke-linecap="round"/>
      </g>
      <g data-part="body">
        <path d="${eps}" fill="none" stroke="#7a3510" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${eps}" fill="none" stroke="#f07f2a" stroke-width="33" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M78,70 C92,58 120,58 134,70" fill="none" stroke="#ffb27a" stroke-width="6" stroke-linecap="round" opacity="0.8"/>
        <path d="M70,160 C70,150 76,144 84,142" fill="none" stroke="#ffb27a" stroke-width="6" stroke-linecap="round" opacity="0.8"/>
        <path d="M58,96 C52,120 60,140 74,150" fill="none" stroke="#1f4a73" stroke-width="7" stroke-linecap="round"/>
        ${eyes(92, 104, 24, { rx: 8, ry: 10, iris: '#6b3a1a', line: '#7a3510' })}
        <ellipse cx="74" cy="120" rx="6" ry="3.5" fill="#ff5a5a" opacity="0.35"/>
        <ellipse cx="112" cy="120" rx="6" ry="3.5" fill="#ff5a5a" opacity="0.35"/>
        ${mouths(93, 120, 20, '#7a3510')}
      </g>
      ${arm('arm-back', 142, 112, 170, 72, c, glove(172, 68, { line: c.line }))}
      ${arm('arm-front', 102, 148, 116, 162, c, `
        <g transform="rotate(-14 120 160)">
          <rect x="108" y="138" width="28" height="38" rx="4" fill="#5b6470" stroke="#2c3239" stroke-width="2.5"/>
          <rect x="112" y="142" width="20" height="28" rx="2" fill="#bfe3ff"/>
          <circle cx="122" cy="173" r="1.6" fill="#2c3239"/>
        </g>
        ${glove(112, 162, { line: c.line })}`)}`;
  },
};

const beta = {
  id: 'beta',
  name: 'Beta',
  symbol: 'β',
  blurb: 'The thinker: round glasses, a bow tie and a pencil.',
  color: '#7b3fd1',
  waveArm: 'arm-back',
  waveLift: 125,
  build() {
    const c = { color: '#7b3fd1', line: '#3a1772', shoe: '#7b3fd1' };
    const b = 'M64,214 L64,74 C64,24 148,22 148,72 C148,102 122,112 104,112 C150,112 168,134 162,168 C156,204 108,210 82,192';
    return `
      ${leg('leg-back', 92, 204, 250, c)}
      ${leg('leg-front', 128, 204, 250, c)}
      ${arm('arm-back', 160, 166, 182, 196, c, glove(184, 198, { line: c.line }))}
      <g data-part="body">
        <path d="M80,132 C110,120 146,128 146,160 C146,190 110,196 82,184 Z" fill="#fffdf6"/>
        <path d="${b}" fill="none" stroke="#3a1772" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${b}" fill="none" stroke="#7b3fd1" stroke-width="31" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M80,132 C110,120 146,128 146,160 C146,190 110,196 82,184" fill="#fffdf6" stroke="#3a1772" stroke-width="2.5"/>
        <path d="M58,190 L58,84 C58,50 80,38 100,36" fill="none" stroke="#a77ef0" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
        ${eyes(114, 146, 26, { rx: 6.5, ry: 8, iris: '#4b2a86', line: '#3a1772' })}
        <!-- glasses -->
        <circle cx="101" cy="146" r="12.5" fill="#cfe7ff" fill-opacity="0.25" stroke="#3a1772" stroke-width="3"/>
        <circle cx="127" cy="146" r="12.5" fill="#cfe7ff" fill-opacity="0.25" stroke="#3a1772" stroke-width="3"/>
        <path d="M113.5,144 Q114,140 114.5,144" fill="none" stroke="#3a1772" stroke-width="3"/>
        <path d="M89,144 L80,140 M139,144 L148,140" stroke="#3a1772" stroke-width="3" stroke-linecap="round"/>
        ${mouths(114, 165, 14, '#3a1772')}
        <!-- bow tie -->
        <path d="M114,182 L100,175 L100,189 Z M114,182 L128,175 L128,189 Z" fill="#e53935" stroke="#7f1414" stroke-width="2" stroke-linejoin="round"/>
        <rect x="110" y="178" width="8" height="8" rx="2" fill="#e53935" stroke="#7f1414" stroke-width="2"/>
      </g>
      ${arm('arm-front', 54, 130, 30, 118, c, `
        <g transform="rotate(-14 30 110)">
          <rect x="25" y="68" width="10" height="46" fill="#f4c430" stroke="#6b4c00" stroke-width="2"/>
          <path d="M25,68 L30,56 L35,68 Z" fill="#f1d3a2" stroke="#6b4c00" stroke-width="2" stroke-linejoin="round"/>
          <path d="M28.5,60 L30,56 L31.5,60 Z" fill="#333"/>
          <rect x="25" y="114" width="10" height="5" fill="#c0c4c9" stroke="#6b4c00" stroke-width="1.5"/>
          <rect x="25" y="119" width="10" height="7" rx="2" fill="#f28da3" stroke="#6b4c00" stroke-width="2"/>
        </g>
        ${glove(30, 120, { line: c.line })}`)}`;
  },
};

export const CHARACTERS = [delta, epsilon, beta];

export function findCharacter(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}

// The SVG markup for one character, facing right. "inner" is the group the page flips and squashes.
export function characterSvg(ch) {
  return `<svg viewBox="0 0 200 260" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <ellipse data-part="shadow" cx="100" cy="251" rx="58" ry="7" fill="#000" opacity="0.15"/>
    <g data-part="inner">${ch.build()}</g>
  </svg>`;
}
