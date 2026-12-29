// Draws the room behind the guests, to fit any size: w and h are the size of the party in pixels.
const FLOOR = 66; // how much of the bottom is floor

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" fill="${fill}" ${extra}/>`;
const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d, color, width) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
const circle = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const at = (x, y, inside, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${inside}</g>`;
const times = (n, f) => Array.from({ length: Math.max(0, Math.ceil(n)) }, (_, i) => f(i)).join('');
const some = (i, n) => (i * 7919 + 31 * (i % 13)) % n; // looks random, but is the same every time
// Middles of as many things as fit, spread evenly.
const spread = (w, gap, f) => { const n = Math.max(1, Math.round(w / gap)); return times(n, (i) => f(((i + 0.5) * w) / n, i)); };

function ballroom(w, h, y) {
  const chandelier = line('M0,-6 V10', '#d9a441', 2.5) + line('M-26,20 Q-20,32 0,32 Q20,32 26,20 M-13,20 Q-9,32 0,32 Q9,32 13,20 M0,10 V32', '#d9a441', 2.5)
    + [-26, -13, 0, 13, 26].map((x) => circle(x, 13, 7, '#ffe9a8', 'opacity="0.35"') + path(`M${x - 2.5},20 V13 Q${x},7 ${x + 2.5},13 V20 Z`, '#fff1c4')).join('') + path('M-4,34 L0,43 L4,34 Z', '#cfe6ff');
  const arch = (x) => {
    const top = Math.min(46, y * 0.4);
    return path(`M${x - 30},${y - 12} V${top + 30} A30,30 0 0 1 ${x + 30},${top + 30} V${y - 12} Z`, '#1f2350', 'stroke="#c99a4a" stroke-width="4"') + line(`M${x},${top} V${y - 12} M${x - 30},${top + 38} H${x + 30}`, '#c99a4a', 2.5)
      + circle(x - 14, top + 24, 1.6, '#fff') + circle(x + 12, top + 18, 1.3, '#fff') + circle(x + 17, top + 58, 1.5, '#fff');
  };
  const tile = 44;
  return rect(0, 0, w, h, '#6e2b45') + times(w / 40, (i) => rect(i * 40, 0, 20, y, '#76304c')) + spread(w, 150, (x) => arch(x))
    + rect(0, y - 12, w, 12, '#4d1c30') + rect(0, y - 13, w, 3, '#c99a4a')
    + rect(0, y, w, h - y, '#caa477') + times(w / tile + 1, (i) => times(3, (j) => ((i + j) % 2 ? '' : rect(i * tile, y + j * 22, tile, 22, '#8c5f3c'))))
    + path(`M0,0 H46 Q40,${y * 0.55} 0,${y * 0.8} Z M${w},0 H${w - 46} Q${w - 40},${y * 0.55} ${w},${y * 0.8} Z`, '#a3283f')
    + spread(w, 260, (x) => at(x, 4, chandelier));
}

function kitchen(w, h, y) {
  const pans = [
    line('M0,0 V16', '#3a4650', 4) + circle(0, 28, 14, '#3a4650') + circle(0, 28, 10, '#4d5b66'),
    line('M0,0 V12', '#a8622c', 3) + path('M-14,14 H14 V28 Q14,36 6,36 H-6 Q-14,36 -14,28 Z', '#bf7436') + line('M-17,14 H17', '#8f5122', 4),
    line('M0,0 V26', '#b9c2cf', 3) + '<ellipse cx="0" cy="34" rx="7" ry="9" fill="#b9c2cf"/>',
    line('M0,0 V14', '#8a5a2c', 4) + line('M0,14 Q-12,24 0,40 Q12,24 0,14 M0,14 V40', '#dfe4ea', 2),
  ];
  const stove = rect(-38, -72, 76, 72, '#d5dbe0', 'rx="4"') + rect(-38, -72, 76, 14, '#aab4bc', 'rx="4"') + [-24, -8, 8, 24].map((x) => circle(x, -65, 3.4, '#39434c')).join('') + rect(-28, -48, 56, 36, '#39434c', 'rx="4"') + rect(-22, -42, 44, 24, '#e08a3c', 'rx="3" opacity="0.8"') + rect(-24, -96, 40, 22, '#b8443a', 'rx="4"') + line('M-29,-90 H21', '#8f2f28', 4) + line('M-12,-104 q-5,-7 0,-13 M2,-104 q5,-7 0,-13', '#fff', 2.5);
  const fridge = rect(-30, -122, 60, 122, '#e4e9ea', 'rx="7"') + line('M-30,-80 H30', '#a9b4b8', 2.5) + line('M-20,-108 V-90 M-20,-70 V-44', '#8a979c', 4) + rect(2, -66, 16, 20, '#fff3b0') + circle(10, -67, 2.5, '#c94761');
  return rect(0, 0, w, h, '#4f8a8f') + times(y / 24, (j) => line(`M0,${j * 24} H${w}`, '#5e9a9e', 2)) + times(y / 24, (j) => times(w / 48 + 1, (i) => line(`M${i * 48 + (j % 2) * 24},${j * 24} v24`, '#5e9a9e', 2)))
    + rect(0, 9, w, 5, '#39434c') + spread(w - 20, 62, (x, i) => at(x + 10, 13, pans[i % 4]))
    + rect(0, y, w, h - y, '#d9cdb4') + times(w / 33 + 1, (i) => times(2, (j) => ((i + j) % 2 ? '' : rect(i * 33, y + j * 33, 33, 33, '#8f6a5a'))))
    + (w > 560 ? at(48, y + 14, stove) + at(w - 42, y + 14, fridge) : '');
}

function library(w, h, y) {
  const colors = ['#7d3a34', '#35557d', '#3d6b4a', '#8a6a34', '#5f4478', '#8a4a2c', '#3f6a70'];
  const row = 46;
  const shelves = times(y / row, (j) => {
    const base = Math.min(y, (j + 1) * row);
    let x = 4, i = j * 57, s = '';
    while (x < w) {
      const bw = 8 + some(i + 3, 8), bh = 25 + some(i + 5, 13);
      if (some(i, 11) === 0) x += 12; // a gap where a book is out
      s += rect(x, base - 5 - bh, bw, bh, colors[some(i + 1, 7)], 'rx="1"') + rect(x, base - bh, bw, 2.5, '#d9b56a', 'opacity="0.6"');
      x += bw + 1.5;
      i++;
    }
    return s + rect(0, base - 5, w, 6, '#6b4424');
  });
  const ladder = line(`M-14,0 L-4,${-y - 6} M18,0 L20,${-y - 6}`, '#b98448', 5) + times(y / 26, (i) => line(`M${-13 + i * 1.4},${-16 - i * 26} H${18}`, '#b98448', 4));
  const lamp = line('M0,0 V-90', '#c99a4a', 4) + path('M-14,-112 H14 L26,-84 H-26 Z', '#2f7a52') + path('M-16,3 Q0,-8 16,3 Z', '#c99a4a');
  return rect(0, 0, w, h, '#3a2415') + shelves + spread(w, 190, (x, i) => (i ? rect(x - w / Math.max(1, Math.round(w / 190)) / 2 - 5, 0, 10, y, '#6b4424') : ''))
    + rect(0, 0, w, y, '#1c110a', 'opacity="0.28"')
    + rect(0, y, w, h - y, '#5a3a20') + path(`M${w * 0.06},${y + 12} H${w * 0.94} L${w},${h - 8} H0 Z`, '#2f5a45') + line(`M${w * 0.07 + 6},${y + 19} H${w * 0.93 - 6}`, '#d9b56a', 2.5) + line(`M10,${h - 15} H${w - 10}`, '#d9b56a', 2.5)
    + (w > 560 ? at(44, y + 22, ladder) + at(w - 40, y + 26, lamp) : '');
}

function garden(w, h, y) {
  const cloud = '<g fill="#dff0fb"><circle cx="-18" cy="0" r="11"/><circle cx="0" cy="-6" r="15"/><circle cx="18" cy="0" r="11"/><rect x="-20" y="0" width="40" height="11" rx="5"/></g>';
  const bush = (fill) => `<g fill="${fill}"><circle cx="-26" cy="0" r="24"/><circle cx="4" cy="-12" r="29"/><circle cx="32" cy="1" r="23"/></g>`;
  const colors = ['#ffd34d', '#ff9ec2', '#fff', '#ffa05c', '#c9a8ff'];
  const tree = rect(-7, -70, 14, 74, '#7a5230') + circle(-20, -84, 26, '#357a3d') + circle(20, -86, 26, '#357a3d') + circle(0, -106, 28, '#418a48') + [[-24, -88], [10, -112], [22, -78], [-4, -84]].map(([x, z]) => circle(x, z, 4.5, '#e0503c')).join('');
  return rect(0, 0, w, h, '#4c94c6') + rect(0, y * 0.55, w, y, '#6aabd3') + circle(w * 0.9, 32, 40, '#ffe89a', 'opacity="0.25"') + circle(w * 0.9, 32, 22, '#ffe07a')
    + spread(w * 0.8, 210, (x, i) => at(x, 26 + (i % 2) * 14, cloud))
    + spread(w + 60, 78, (x, i) => at(x - 30, y - 14 - (i % 2) * 8, bush(i % 2 ? '#2f6b3a' : '#397a43')))
    + (w > 560 ? at(46, y + 12, tree) : '')
    + times(w / 22 + 1, (i) => path(`M${i * 22 + 3},${y + 6} V${y - 32} L${i * 22 + 10},${y - 41} L${i * 22 + 17},${y - 32} V${y + 6} Z`, '#e9e4d6')) + rect(0, y - 25, w, 6, '#d5cebb') + rect(0, y - 8, w, 6, '#d5cebb')
    + rect(0, y, w, h - y, '#4f9147') + times(w / 14 + 1, (i) => line(`M${i * 14},${y + 2} l${some(i, 5) - 2},-8`, '#4f9147', 3))
    + times(w / 34, (i) => { const x = i * 34 + 8 + some(i, 18), z = y + 14 + some(i + 2, 44); return line(`M${x},${z} v9`, '#2f6b3a', 2.5) + [0, 90, 180, 270].map((a) => `<circle cx="${x}" cy="${z - 4}" r="3.2" fill="${colors[i % 5]}" transform="rotate(${a} ${x} ${z})"/>`).join('') + circle(x, z, 2.4, '#d98a1c'); });
}

function attic(w, h, y) {
  const web = line('M0,0 L64,10 M0,0 L50,38 M0,0 L12,62', '#d9d5e0', 1.4) + line('M26,4 Q24,16 20,15 Q14,24 5,25 M46,7 Q42,26 36,28 Q26,42 9,45', '#d9d5e0', 1.2);
  const box = rect(-34, -40, 68, 40, '#b08a5a') + rect(-34, -40, 68, 9, '#c79f6c') + rect(-6, -40, 12, 18, '#e0c89a') + rect(-24, -66, 46, 26, '#9a7648') + rect(-24, -66, 46, 7, '#b58d5a') + line('M10,-50 h6', '#5a4322', 2);
  const chair = line('M-20,0 L-16,-34 M20,0 L16,-34 M-16,-34 H16 M-16,-34 L-20,-92 M16,-34 L18,-92 M-19,-88 H18 M-18,-70 H17 M-17,-52 H16', '#a8743c', 5) + line('M-28,2 Q0,14 30,0', '#a8743c', 5);
  const mid = w / 2;
  return rect(0, 0, w, h, '#574a44') + times(y / 26, (j) => line(`M0,${j * 26 + 4} H${w}`, '#4a3e39', 2.5)) + times((y / 26) * (w / 120), (i) => line(`M${some(i, Math.round(w))},${(i % Math.ceil(y / 26)) * 26 + 4} v26`, '#4a3e39', 2))
    + circle(mid, 34, 30, '#3a2c22') + circle(mid, 34, 25, '#26345c') + circle(mid + 7, 29, 9, '#fff1c4') + circle(mid - 10, 42, 1.5, '#fff') + circle(mid - 12, 24, 1.3, '#fff') + line(`M${mid},9 V59 M${mid - 25},34 H${mid + 25}`, '#3a2c22', 3.5)
    + path(`M${mid + 5},56 L${mid + 75},${h} H${mid - 75} Z`, '#fff1c4', 'opacity="0.08"')
    + path(`M0,0 H${w * 0.3} L0,${y * 0.75} Z M${w},0 H${w * 0.7} L${w},${y * 0.75} Z`, '#3f322b') + line(`M${w * 0.3},-4 L-4,${y * 0.75} M${w * 0.7},-4 L${w + 4},${y * 0.75}`, '#8a5f38', 11)
    + at(0, 0, web, 1.2) + `<g transform="translate(${w} 0) scale(-1.2 1.2)">${web}</g>`
    + rect(0, y, w, h - y, '#8a6440') + times(4, (j) => line(`M0,${y + j * 18} H${w}`, '#6a4a2c', 2.5)) + times(w / 45, (i) => line(`M${i * 60 + some(i, 30)},${y + (i % 4) * 18} v18`, '#6a4a2c', 2.5))
    + (w > 560 ? at(44, y + 14, box) + at(w - 42, y + 16, chair) : '');
}

function secret(w, h, y) {
  const torch = circle(0, -14, 40, '#ff9a3c', 'opacity="0.16"') + circle(0, -14, 24, '#ffb84d', 'opacity="0.25"') + path('M-5,2 H5 L3,28 H-3 Z', '#8a5a2c') + path('M0,-32 Q14,-14 8,0 H-8 Q-14,-12 -4,-18 Q-3,-24 0,-32 Z', '#ff8a2c') + path('M0,-19 Q7,-8 4,0 H-4 Q-7,-8 0,-19 Z', '#ffe07a');
  // The gang's plans, joined with red string.
  const board = rect(-92, 0, 184, 58, '#7a5230', 'rx="3"') + rect(-87, 5, 174, 48, '#b98d5c') + rect(-78, 11, 32, 24, '#f3ead2') + line('M-73,18 h18 M-73,24 h22 M-73,30 h14', '#8a80a8', 2) + rect(-28, 20, 30, 28, '#dbe7f3') + line('M-22,42 v-12 h9 v-6 h9', '#5b7ba8', 2.5) + rect(22, 9, 24, 30, '#f3ead2') + circle(34, 20, 6, '#574a70') + path('M24,37 Q34,24 44,37 Z', '#574a70') + rect(58, 22, 22, 24, '#fff3b0') + line('M64,29 q5,-6 9,0 q0,4 -4,6 M69,40 v0.5', '#c0392b', 2.5)
    + line('M-62,13 L-13,22 L34,11 L69,24', '#d8323c', 2) + [[-62, 13], [-13, 22], [34, 11], [69, 24]].map(([x, z]) => circle(x, z, 3, '#d8323c')).join('');
  const barrel = path('M-24,0 Q-32,-28 -24,-56 H24 Q32,-28 24,0 Z', '#6e4826') + line('M-28,-15 H28 M-28,-42 H28', '#a9aeb8', 4) + line('M-9,-1 Q-12,-28 -9,-55 M9,-1 Q12,-28 9,-55', '#54361b', 2);
  const safe = rect(-32, -66, 64, 66, '#566070', 'rx="5"') + rect(-26, -60, 52, 54, '#6b7688', 'rx="3"') + circle(0, -33, 14, '#3f4856') + line('M0,-47 V-19 M-14,-33 H14', '#cfd6e0', 3) + circle(0, -33, 5, '#cfd6e0');
  const small = w < 420;
  return rect(0, 0, w, h, '#37304a') + times(y / 28, (j) => times(w / 62 + 1, (i) => rect(i * 62 - (j % 2) * 31 + 2, j * 28 + 2, 58, 24, ['#443b5a', '#494061', '#3f3754'][some(i + j * 5, 3)], 'rx="5"')))
    + at(w / 2, 6, board, small ? 0.8 : 1) + (small ? at(24, 38, torch, 0.8) + at(w - 24, 38, torch, 0.8) : at(w * 0.2, 42, torch) + at(w * 0.8, 42, torch))
    + rect(0, y, w, h - y, '#2b2539') + times(w / 80 + 1, (i) => times(3, (j) => rect(i * 80 - (j % 2) * 40 + 2, y + j * 23 + 2, 76, 19, '#4d4263', 'rx="4"')))
    + (w > 560 ? at(44, y + 16, barrel) + at(w - 46, y + 16, safe) : '');
}

const SCENES = [ballroom, kitchen, library, garden, attic, secret];

export const sceneSvg = (room, w, h) => SCENES[room](w, h, h - FLOOR);
