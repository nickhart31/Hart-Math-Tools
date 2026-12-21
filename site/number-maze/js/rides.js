// What Beta and Delta ride on the river, drawn as SVG around the character. No DOM here.
//
// Every ride is drawn in a 300 x 260 box, pointing right, with the water line at y = 215. The
// character is cut off where the boat (or the water) hides the rest of it.

export const MODES = ['boat', 'fishing', 'jetski', 'raft', 'swim'];

// How fast each ride moves, in grid cells per second. Nobody ever stops: fishing drifts slowly.
export const SPEED = { boat: 0.7, fishing: 0.22, jetski: 1.8, raft: 0.45, swim: 0.5 };

export const WATERLINE = 215;
export const BOX = { w: 300, h: 260 };

// The character from the top down to `cropY` (in its own 200 x 260 box), drawn `width` wide
// with its bottom edge at `bottom`.
function figure(inner, { cropY, width, bottom, x = 150 }) {
  const scale = width / 200;
  const h = cropY * scale;
  return `<svg x="${x - width / 2}" y="${bottom - h}" width="${width}" height="${h}" viewBox="0 0 200 ${cropY}" overflow="hidden">${inner}</svg>`;
}

const ripple = `<ellipse class="nm-ripple" cx="150" cy="226" rx="132" ry="11" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="4"/>`;

const hull = `
  <path d="M18,188 L282,188 Q272,236 232,240 L72,240 Q32,236 18,188 Z" fill="#b5652b" stroke="#6e3a14" stroke-width="5" stroke-linejoin="round"/>
  <path d="M22,190 L278,190" stroke="#e8c27a" stroke-width="9" stroke-linecap="round"/>
  <path d="M60,214 Q150,222 246,214" fill="none" stroke="#8a4a1c" stroke-width="3"/>`;

/** The SVG markup for one character (its inner drawing) on one ride. */
export function rideSvg(inner, mode) {
  let back = '';
  let body = '';
  let front = '';
  switch (mode) {
    case 'fishing':
      back = `<g class="nm-rod">
          <path d="M196,150 L292,34" stroke="#5a3a1a" stroke-width="6" stroke-linecap="round"/>
          <path d="M292,34 L294,204" stroke="#ffffff" stroke-width="2"/>
          <g class="nm-bobber"><circle cx="294" cy="208" r="9" fill="#ffffff" stroke="#333" stroke-width="2"/>
          <path d="M285,208 a9,9 0 0 1 18,0 Z" fill="#e53935"/></g>
        </g>`;
      body = figure(inner, { cropY: 200, width: 140, bottom: 192, x: 140 });
      front = hull;
      break;
    case 'boat':
      back = '<path d="M210,150 L268,236" stroke="#6e3a14" stroke-width="7" stroke-linecap="round"/><ellipse cx="270" cy="238" rx="14" ry="7" fill="#c9874a" stroke="#6e3a14" stroke-width="3"/>';
      body = figure(inner, { cropY: 200, width: 140, bottom: 192 });
      front = `${hull}<path d="M100,160 L40,238" stroke="#6e3a14" stroke-width="7" stroke-linecap="round"/><ellipse cx="38" cy="240" rx="14" ry="7" fill="#c9874a" stroke="#6e3a14" stroke-width="3"/>`;
      break;
    case 'jetski':
      body = figure(inner, { cropY: 204, width: 136, bottom: 186, x: 138 });
      back = `<g class="nm-spray">
          <circle cx="22" cy="204" r="10" fill="#ffffff" opacity="0.9"/><circle cx="6" cy="192" r="7" fill="#ffffff" opacity="0.8"/>
          <circle cx="12" cy="214" r="8" fill="#ffffff" opacity="0.85"/><circle cx="-6" cy="206" r="5" fill="#ffffff" opacity="0.7"/>
        </g>`;
      front = `
        <path d="M34,198 Q56,172 140,176 L226,168 Q276,176 290,204 Q252,234 92,232 Q42,226 34,198 Z" fill="#e63946" stroke="#7a1018" stroke-width="5" stroke-linejoin="round"/>
        <path d="M60,206 Q160,214 276,200" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>
        <path d="M206,170 L222,132" stroke="#333" stroke-width="7" stroke-linecap="round"/>
        <path d="M206,130 L238,134" stroke="#333" stroke-width="8" stroke-linecap="round"/>
        <path d="M232,168 Q248,150 266,170" fill="#9fd8ff" stroke="#7a1018" stroke-width="3"/>`;
      break;
    case 'raft':
      body = figure(inner, { cropY: 196, width: 132, bottom: 204 });
      back = '<path d="M196,140 L256,196" stroke="#555" stroke-width="6" stroke-linecap="round"/><rect x="246" y="186" width="24" height="34" rx="8" fill="#ff8c1a" stroke="#8a4500" stroke-width="3" transform="rotate(-40 258 203)"/>';
      front = `
        <rect x="28" y="188" width="244" height="44" rx="22" fill="#ffcc33" stroke="#9a6b00" stroke-width="5"/>
        <path d="M54,200 Q150,192 246,200" fill="none" stroke="#fff3b0" stroke-width="6" stroke-linecap="round"/>
        <path d="M74,190 v40 M150,188 v44 M226,190 v40" stroke="#9a6b00" stroke-width="3" opacity="0.6"/>`;
      break;
    default: // swim
      body = figure(inner, { cropY: 170, width: 150, bottom: WATERLINE + 4 });
      front = `<path d="M40,${WATERLINE + 2} q 18,-9 36,0 t 36,0 t 36,0 t 36,0 t 36,0 t 36,0" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.85"/>
        <g class="nm-splash"><circle cx="64" cy="200" r="6" fill="#ffffff"/><circle cx="238" cy="198" r="5" fill="#ffffff"/></g>`;
  }
  return `<svg viewBox="-20 0 ${BOX.w + 20} ${BOX.h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" overflow="visible">
    ${ripple}${back}${body}${front}</svg>`;
}

/** The next ride: a different one from now, picked at random. */
export function nextMode(mode, rand = Math.random) {
  const others = MODES.filter((m) => m !== mode);
  return others[Math.floor(rand() * others.length)];
}
