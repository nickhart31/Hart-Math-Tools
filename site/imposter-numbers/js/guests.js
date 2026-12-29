// Draws the guests of each room: dancers in the ballroom, vegetables and waiters in the kitchen, and so on.
// Who gets which costume is random, so a costume is never a clue.
const INK = '#23202e';

// ---- Shapes that several guests share, in a 100 × 128 box. The mask covers y 30 to 60, the number y 74 to 101. ----
const BLOB = 'M12,54 A38,34 0 0 1 88,54 V100 Q88,116 72,116 H28 Q12,116 12,100 Z';
const blob = (fill) => `<path d="${BLOB}" fill="${fill}"/>`;
const legs = (color = INK) => `<path d="M36,112 V122 M64,112 V122" stroke="${color}" stroke-width="9" stroke-linecap="round"/>`;
const line = (d, color, width = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const arms = (color, hand, up = 1) => (up
  ? line('M16,78 L3,64 M84,78 L97,92', color, 9) + dot(2, 62, 5.5, hand) + dot(98, 94, 5.5, hand)
  : line('M16,78 L3,92 M84,78 L97,92', color, 9) + dot(2, 94, 5.5, hand) + dot(98, 94, 5.5, hand));
const hairCap = (color) => shape('M12,54 A38,34 0 0 1 88,54 Q82,34 50,34 Q18,34 12,54 Z', color);
const clothes = (color) => shape('M12,68 Q50,80 88,68 V100 Q88,116 72,116 H28 Q12,116 12,100 Z', color);
const bow = (x, y, color, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shape('M0,0 L-13,-7 V7 Z M0,0 L13,-7 V7 Z', color)}${dot(0, 0, 3.6, color)}</g>`;

// ---- The ballroom: dancers ----
const suit = (skin, hair, jacket, tie, hat = '') => legs() + arms(jacket, skin) + blob(skin) + hairCap(hair) + clothes(jacket)
  + shape('M35,73 L50,86 L65,73 Q50,78 35,73 Z', '#fff') + bow(50, 75, tie, 0.8) + hat;
const gown = (skin, hair, dress, trim, top) => arms(skin, skin) + blob(skin) + hairCap(hair)
  + shape('M18,69 Q50,82 82,69 Q84,92 101,112 Q95,122 86,116 Q79,125 68,118 Q59,126 50,118 Q41,126 32,118 Q21,125 14,116 Q5,122 -1,112 Q16,92 18,69 Z', dress)
  + line('M20,71 Q50,83 80,71', trim, 3.5) + line('M2,111 Q50,121 98,111', trim, 2.5) + top;
const topHat = `${shape('M33,23 V1 H67 V23 Z', INK)}${line('M23,23 H77', INK, 6)}${line('M34,17 H66', '#c94761', 4)}`;
const tiara = shape('M33,24 L31,9 L41,17 L50,5 L59,17 L69,9 L67,24 Z', '#ffd34d', 'stroke="#a87a12" stroke-width="1.5" stroke-linejoin="round"') + dot(50, 17, 3, '#e0567a');
const bun = (color) => dot(50, 15, 12, color);
const flower = (x, y, color) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="${y - 5}" r="4.4" fill="${color}" transform="rotate(${a} ${x} ${y})"/>`).join('') + dot(x, y, 3.4, '#ffd34d');

const BALLROOM = [
  suit('#8d5a3b', '#2a1a14', '#2b2a3d', '#c94761', topHat),
  suit('#f0c49a', '#7a4a22', '#27406e', '#ffd34d'),
  suit('#c98d5e', '#1f1a1a', '#5a2440', '#fff'),
  suit('#e3ab7d', '#b8b4ae', '#1f5148', '#ffd34d', topHat),
  gown('#f0c49a', '#a5552a', '#b02f56', '#ffd0dc', tiara),
  gown('#8d5a3b', '#2a1a14', '#7a3fa0', '#ffd34d', bun('#2a1a14') + flower(68, 22, '#ffb3c7')),
  gown('#c98d5e', '#1f1a1a', '#1f6fa0', '#d6f0ff', flower(72, 26, '#fff')),
  gown('#e3ab7d', '#d9a441', '#1f7a5c', '#ffe89a', bun('#d9a441')),
  gown('#6b4028', '#1f1614', '#c0541c', '#ffe89a', tiara),
];

// ---- The kitchen: the staff and the vegetables ----
const leafTop = shape('M50,26 Q36,20 30,8 Q43,8 48,17 Q46,5 53,-1 Q58,8 54,17 Q60,8 71,9 Q65,21 50,26 Z', '#3f8a3a');
const waiter = (skin, hair) => legs() + arms('#fff', skin, 0) + blob(skin) + hairCap(hair) + clothes('#2b2a3d') + shape('M33,73 L50,88 L67,73 Q50,78 33,73 Z', '#fff') + bow(50, 75, '#c94761', 0.8)
  + `<ellipse cx="3" cy="88" rx="17" ry="4" fill="#d9dee6"/><path d="M-8,86 A11,11 0 0 1 14,86 Z" fill="#b9c2cf"/>${dot(3, 74, 2.4, '#b9c2cf')}`;
const KITCHEN = [
  { art: legs() + arms('#fff', '#c98d5e', 0) + blob('#c98d5e') + clothes('#fff') + bow(50, 74, '#c94761', 0.7)
    + shape('M28,29 V17 Q14,15 18,4 Q24,-6 36,-2 Q50,-13 64,-2 Q76,-6 82,4 Q86,15 72,17 V29 Q50,23 28,29 Z', '#fff', 'stroke="#cfd4dc" stroke-width="2"') + dot(22, 84, 2.4, '#8a93a1') + dot(22, 96, 2.4, '#8a93a1') + dot(78, 84, 2.4, '#8a93a1') + dot(78, 96, 2.4, '#8a93a1'), ink: INK },
  waiter('#f0c49a', '#3a2418'),
  waiter('#8d5a3b', '#1f1614') + bun('#1f1614'),
  // Tomato
  legs('#3f8a3a') + shape('M50,24 Q94,14 95,66 Q95,117 50,117 Q5,117 5,66 Q6,14 50,24 Z', '#cc3527') + line('M14,60 Q14,42 23,34', '#f07a62', 4) + leafTop,
  // Eggplant
  legs('#3f7a3a') + shape('M50,16 Q82,16 84,52 Q96,74 92,94 Q84,118 50,118 Q16,118 8,94 Q4,74 16,52 Q18,16 50,16 Z', '#5f2f7f') + line('M17,92 Q14,80 20,66', '#9a68bd', 4)
    + shape('M50,30 Q40,22 24,30 Q28,12 45,12 L46,0 H55 L55,12 Q72,12 76,30 Q60,22 50,30 Z', '#3f8a3a'),
  // Carrot
  line('M50,22 Q36,14 32,-4 M50,22 V-8 M50,22 Q64,14 68,-4', '#4a9a3f', 7) + shape('M50,20 Q90,18 88,52 Q84,96 62,120 Q50,130 38,120 Q16,96 12,52 Q10,18 50,20 Z', '#dd6a17') + line('M15,66 H28 M85,70 H73 M66,112 H56', '#a94a08', 3),
  // Broccoli
  shape('M28,56 H72 L76,108 Q76,120 64,120 H36 Q24,120 24,108 Z', '#6f9f45') + [[20, 40, 19], [80, 40, 19], [34, 22, 19], [66, 22, 19], [50, 16, 18], [50, 44, 26], [24, 56, 13], [76, 56, 13]].map(([x, y, r]) => dot(x, y, r, '#2f7437')).join('') + dot(38, 14, 3, '#5a9f55') + dot(66, 17, 3, '#5a9f55') + dot(16, 34, 3, '#5a9f55') + dot(86, 36, 3, '#5a9f55'),
  // Bell pepper
  legs('#3f8a3a') + shape('M50,26 Q66,14 82,24 Q98,38 92,72 Q90,112 70,117 Q60,120 50,113 Q40,120 30,117 Q10,112 8,72 Q2,38 18,24 Q34,14 50,26 Z', '#b98a00') + line('M16,72 Q12,52 20,38', '#ffe06a', 4) + shape('M36,25 Q50,14 64,25 Q50,31 36,25 Z', '#3f8a3a') + line('M50,20 Q50,8 59,4', '#3f8a3a', 7),
  // Corn
  shape('M50,2 Q86,8 86,58 Q86,118 50,120 Q14,118 14,58 Q14,8 50,2 Z', '#d9a81f') + [16, 26, 68, 110].map((y) => [30, 40, 50, 60, 70].filter((x) => y > 20 || (x > 35 && x < 65)).map((x) => dot(x, y, 3.6, '#f6d25a')).join('')).join('')
    + shape('M10,60 Q2,100 40,124 Q28,98 10,60 Z M90,60 Q98,100 60,124 Q72,98 90,60 Z', '#4a8f3c'),
];

// ---- The library: books, readers and the things on the desk ----
const book = (cover, dark, trim) => legs() + shape('M14,16 H84 Q90,16 90,22 V114 H14 Q8,114 8,108 V22 Q8,16 14,16 Z', cover) + shape('M8,108 V22 Q8,16 14,16 H20 V114 H14 Q8,114 8,108 Z', dark)
  + shape('M22,107 H88 V112 H22 Z', '#f6ecd2') + line('M27,23 H83 V66 M27,23 V66 M27,72 V101 H83 V72', trim, 2);
const LIBRARY = [
  book('#a3352f', '#7a221d', '#f0c866'),
  book('#2c5a94', '#1c3f6c', '#cfe0f5'),
  book('#2f6e49', '#1e4c31', '#f0c866'),
  // Owl
  legs('#c98a1c') + shape('M14,32 L10,2 L34,18 Q50,12 66,18 L90,2 L86,32 Q92,50 90,86 Q88,118 50,118 Q12,118 10,86 Q8,50 14,32 Z', '#7a5230') + dot(33, 47, 21, '#d9b78a') + dot(67, 47, 21, '#d9b78a') + shape('M45,58 H55 L50,70 Z', '#e8a02c') + line('M16,76 Q22,98 18,108 M84,76 Q78,98 82,108', '#5a3a1f', 4),
  // Bookworm
  shape('M24,118 Q4,118 6,102 Q8,92 20,94 V46 A30,30 0 0 1 80,46 V104 Q80,118 66,118 Z', '#5c8f2c') + line('M22,74 Q30,79 38,76 M62,76 Q72,79 78,74 M22,108 Q50,114 78,108', '#3f6a1a', 3) + line('M38,18 Q34,6 28,3 M62,18 Q66,6 72,3', '#3f6a1a', 3.5) + dot(27, 3, 4.5, '#e8b83c') + dot(73, 3, 4.5, '#e8b83c'),
  // Librarian
  legs() + arms('#8a4a63', '#f0c49a', 0) + blob('#f0c49a') + hairCap('#8f8c94') + bun('#8f8c94') + line('M38,8 L63,20', '#e8b83c', 3) + clothes('#8a4a63') + shape('M36,72 L50,84 L64,72 Q50,78 36,72 Z', '#fff'),
  // Graduate
  legs() + arms('#2f3f7a', '#8d5a3b', 0) + blob('#8d5a3b') + hairCap('#1f1614') + clothes('#2f3f7a') + shape('M30,72 L50,88 L70,72 Q50,79 30,72 Z', '#e8b83c') + shape('M28,18 V28 Q50,36 72,28 V18 Z', '#1d2547') + shape('M50,-2 L96,14 L50,28 L4,14 Z', '#2b3666') + line('M50,13 L86,18 V34', '#ffd34d', 2.5) + dot(86, 36, 4, '#ffd34d'),
  // Ink bottle and quill
  shape('M62,22 Q70,-14 96,-12 Q98,10 72,24 Z', '#e9e4f5') + line('M60,30 Q74,6 92,-8', '#8a80a8', 2.5) + shape('M32,16 H68 V30 H32 Z', '#8a6a3c') + shape('M30,28 H70 Q92,34 92,58 V106 Q92,118 80,118 H20 Q8,118 8,106 V58 Q8,34 30,28 Z', '#36507c') + line('M16,98 V62 Q16,48 24,42', '#8fb0dd', 4),
  // Globe
  shape('M30,122 Q50,108 70,122 Z', '#8a5a2c') + line('M88,28 Q108,72 76,108 Q62,120 48,118', '#c98a3c', 5) + dot(50, 62, 44, '#2a6c9c') + shape('M18,34 Q30,20 48,21 Q46,34 32,36 Q26,46 14,46 Z M10,72 Q24,66 28,80 Q26,92 20,92 Q10,84 10,72 Z M74,72 Q88,62 93,68 Q92,86 80,94 Q72,86 74,72 Z M60,20 Q80,26 86,38 L72,36 Z', '#4f9a55'),
];

// ---- The garden: flowers, bugs and the gardener ----
const petals = (n, r, len, fill) => Array.from({ length: n }, (_, i) => `<ellipse cx="50" cy="${46 - r}" rx="${len * 0.62}" ry="${len}" fill="${fill}" transform="rotate(${(360 / n) * i} 50 46)"/>`).join('');
const bloom = (petal, n, center) => line('M50,80 V122', '#3f8a3a', 9) + petals(n, 34, 15, petal) + dot(50, 46, 34, center) + shape('M50,122 Q8,122 6,82 Q30,70 50,82 Q70,70 94,82 Q92,122 50,122 Z', '#2f7437');
const feelers = (color, tip) => line('M38,20 Q34,6 24,1 M62,20 Q66,6 76,1', color, 3.5) + dot(23, 0, 4.5, tip) + dot(77, 0, 4.5, tip);
const GARDEN = [
  bloom('#f2b51c', 14, '#7a4a1c'),
  bloom('#f3eef8', 11, '#d99a1c'),
  bloom('#dd5f95', 9, '#a8386a'),
  // Bee
  '<ellipse cx="4" cy="68" rx="19" ry="12" fill="#e4f3ff" opacity="0.9" transform="rotate(28 4 68)"/><ellipse cx="96" cy="68" rx="19" ry="12" fill="#e4f3ff" opacity="0.9" transform="rotate(-28 96 68)"/>' + legs() + feelers(INK, INK) + blob('#dfa416') + shape('M12,62 H88 V71 H12 Z M12,103 H88 Q86,113 78,115 H22 Q14,113 12,103 Z', INK),
  // Ladybug
  legs() + feelers(INK, '#cc3527') + blob('#c22e2e') + shape('M12,62 V54 A38,34 0 0 1 88,54 V62 Q50,72 12,62 Z', '#4a4458') + dot(20, 80, 6, INK) + dot(80, 80, 6, INK) + dot(20, 103, 6, INK) + dot(80, 103, 6, INK),
  // Frog
  dot(28, 20, 14, '#4a9440') + dot(72, 20, 14, '#4a9440') + blob('#4a9440') + '<ellipse cx="50" cy="94" rx="28" ry="21" fill="#2f6e33"/><ellipse cx="22" cy="119" rx="16" ry="6" fill="#4a9440"/><ellipse cx="78" cy="119" rx="16" ry="6" fill="#4a9440"/>',
  // Mushroom
  shape('M22,50 H78 L82,106 Q82,120 68,120 H32 Q18,120 18,106 Z', '#a98760') + shape('M-1,62 Q0,6 50,4 Q100,6 101,62 Q50,76 -1,62 Z', '#bd3a34') + [[22, 26, 6], [50, 15, 7], [80, 27, 6], [8, 50, 5], [92, 50, 5]].map(([x, y, r]) => dot(x, y, r, '#fff')).join(''),
  // Gardener
  legs('#5a3a1f') + arms('#b5563c', '#e3ab7d', 0) + blob('#e3ab7d') + clothes('#b5563c') + shape('M24,82 H76 V116 H28 Q24,116 24,112 Z', '#2f5a8c') + line('M28,84 L24,71 M72,84 L76,71', '#2f5a8c', 6) + '<ellipse cx="50" cy="27" rx="50" ry="8" fill="#d9b25c"/>' + shape('M26,26 Q28,2 50,2 Q72,2 74,26 Q50,33 26,26 Z', '#e6c475') + line('M27,23 Q50,30 73,23', '#b5563c', 4),
  // Butterfly
  shape('M30,58 Q-10,14 -10,52 Q-8,78 20,80 Q-6,92 6,112 Q22,122 34,96 Z M70,58 Q110,14 110,52 Q108,78 80,80 Q106,92 94,112 Q78,122 66,96 Z', '#e07a2c', `stroke="${INK}" stroke-width="2.5"`) + feelers(INK, '#e07a2c') + shape('M50,16 Q80,16 80,50 V96 Q78,120 50,120 Q22,120 20,96 V50 Q20,16 50,16 Z', '#5a4a8c'),
];

// ---- The attic: old toys, forgotten things and whoever moved in ----
const patch = shape('M72,102 h10 v10 h-10 Z', '#d9a45a') + line('M70,104 h4 M80,110 h4', '#fff', 1.5);
const ATTIC = [
  // Ghost
  { art: shape('M12,54 A38,40 0 0 1 88,54 V120 Q79,108 69,120 Q59,108 50,120 Q41,108 31,120 Q21,108 12,120 Z', '#e8eaf5') + line('M22,82 V104 M78,82 V104', '#c5c9de', 3), ink: '#2b2a3d' },
  // Bat
  shape('M20,62 Q-4,40 -14,58 Q-4,62 -6,74 Q4,72 6,84 Q14,80 20,88 Z M80,62 Q104,40 114,58 Q104,62 106,74 Q96,72 94,84 Q86,80 80,88 Z', '#4d3f6e') + legs('#4d3f6e') + shape('M16,40 L16,0 L40,20 H60 L84,0 L84,40 Z', '#6a588f') + blob('#6a588f'),
  // Spider
  line('M50,-20 V22', '#d5d2e0', 2) + line('M16,72 Q-2,58 -6,78 M14,86 Q-6,80 -8,102 M18,100 Q0,102 -2,120 M84,72 Q102,58 106,78 M86,86 Q106,80 108,102 M82,100 Q100,102 102,120', '#37324a', 5) + dot(50, 46, 32, '#5e5478') + '<ellipse cx="50" cy="92" rx="40" ry="28" fill="#5e5478"/>' + shape('M50,68 l5,-6 h-10 Z', '#c94761'),
  // Teddy bear
  dot(20, 22, 14, '#9a6a3a') + dot(80, 22, 14, '#9a6a3a') + dot(20, 22, 7, '#d9a878') + dot(80, 22, 7, '#d9a878') + legs('#9a6a3a') + arms('#9a6a3a', '#9a6a3a', 0) + blob('#9a6a3a') + bow(50, 71, '#c94761', 0.9) + patch,
  // Mouse
  dot(16, 20, 18, '#7d7f90') + dot(84, 20, 18, '#7d7f90') + dot(16, 20, 10, '#e0a5b4') + dot(84, 20, 10, '#e0a5b4') + line('M86,108 Q108,112 104,90', '#e0a5b4', 4) + legs('#e0a5b4') + blob('#7d7f90') + dot(50, 66, 4.5, '#e0a5b4') + line('M40,66 L24,64 M40,69 L25,72 M60,66 L76,64 M60,69 L75,72', '#d9dae3', 1.5),
  // Alarm clock
  dot(24, 16, 13, '#d9a441') + dot(76, 16, 13, '#d9a441') + line('M50,20 V6 M42,5 H58', '#8a6420', 5) + line('M24,106 L15,121 M76,106 L85,121', '#8a6420', 8) + dot(50, 66, 48, '#b07a24') + dot(50, 66, 41, '#4a6a70') + [0, 90, 180, 270].map((a) => `<path d="M50,28 v5" stroke="#fff" stroke-width="3" transform="rotate(${a} 50 66)"/>`).join(''),
  // Tin robot
  line('M50,20 V6', '#8a93a1', 4) + dot(50, 3, 5.5, '#e0563c') + legs('#5b6474') + line('M12,82 H0 V98 M88,82 H100 V98', '#8a93a1', 7) + shape('M16,18 H84 Q88,18 88,22 V64 Q88,68 84,68 H16 Q12,68 12,64 V22 Q12,18 16,18 Z', '#8a9aac') + shape('M12,71 H88 V110 Q88,116 82,116 H18 Q12,116 12,110 Z', '#b04a34') + [18, 82].map((x) => dot(x, 78, 2.5, '#ffd34d') + dot(x, 109, 2.5, '#ffd34d')).join(''),
  // Travel trunk
  shape('M8,46 Q8,14 34,14 H66 Q92,14 92,46 V64 H8 Z', '#855a34') + shape('M8,67 H92 V112 Q92,118 86,118 H14 Q8,118 8,112 Z', '#6e4826') + line('M8,65 H92', '#d9a441', 5) + line('M18,18 V116 M82,18 V116', '#c08a3c', 5) + shape('M44,60 H56 V73 H44 Z', '#d9a441'),
  // Table lamp
  shape('M26,8 H74 L98,66 Q50,76 2,66 Z', '#c0763c') + line('M12,64 Q50,72 88,64', '#ffe0a0', 3) + shape('M30,72 H70 Q80,96 74,112 H26 Q20,96 30,72 Z', '#3a6a72') + shape('M20,112 H80 V121 H20 Z', '#8a6420'),
];

// ---- The secret room: the gang, five of them ----
const coat = (color, dark, belt = '#e8b83c') => legs() + arms(color, INK, 0) + clothes(color) + shape('M12,66 L36,60 L50,78 L30,84 Z M88,66 L64,60 L50,78 L70,84 Z', dark) + line('M14,108 H86', belt, 4);
const fedora = (color, band) => `<ellipse cx="50" cy="27" rx="48" ry="7.5" fill="${color}"/>${shape('M24,27 Q24,3 38,4 Q50,11 62,4 Q76,3 76,27 Q50,34 24,27 Z', color)}${line('M25,22 Q50,29 75,22', band, 5)}`;
const SECRET = [
  blob('#c98d5e') + coat('#a5814f', '#7d5f36', '#5a4322') + fedora('#6e5230', '#2a1f14'),
  blob('#f0c49a') + coat('#4a5a78', '#33405a') + fedora('#3b4760', '#c94761'),
  // Burglar in a striped jersey
  legs() + arms('#e9e6ef', '#8d5a3b', 0) + blob('#8d5a3b') + clothes('#3a3648') + line('M15,72 Q50,82 85,72 M15,107 H85', '#e9e6ef', 5) + shape('M12,42 Q14,8 50,8 Q86,8 88,42 Q50,28 12,42 Z', '#3a3648') + dot(50, 7, 6, '#e9e6ef'),
  // Caped count
  shape('M12,66 Q-8,96 -4,122 H104 Q108,96 88,66 Z', '#8f2438') + legs() + blob('#d9d2e6') + clothes('#2b2440') + shape('M10,74 L4,44 L34,70 Z M90,74 L96,44 L66,70 Z', '#8f2438') + shape('M12,54 A38,34 0 0 1 88,54 Q72,32 50,46 Q28,32 12,54 Z', '#1f1a28'),
  // Hooded sneak
  legs() + arms('#2f6b5c', INK, 0) + shape('M50,2 Q92,10 90,60 V100 Q90,116 74,116 H26 Q10,116 10,100 V60 Q8,10 50,2 Z', '#2f6b5c') + dot(50, 46, 32, '#b98458') + line('M36,72 Q50,82 64,72', '#e8b83c', 3),
];

const COSTUMES = [BALLROOM, KITCHEN, LIBRARY, GARDEN, ATTIC, SECRET];
const MASKS = ['#fff4dc', '#ffd34d', '#ffb3c7', '#a9e3d6', '#d9ccff'];

export const costumeCount = (room) => COSTUMES[room].length;

export function guestSvg(number, room, costume) {
  const look = COSTUMES[room][costume];
  const { art, ink = '#fff' } = typeof look === 'string' ? { art: look } : look;
  const edge = ink === '#fff' ? INK : '#fff';
  return `<svg viewBox="0 0 100 128" aria-hidden="true" focusable="false">
    ${art}
    <g class="in-bare">
      <circle cx="36" cy="46" r="9" fill="#fff"/><circle cx="64" cy="46" r="9" fill="#fff"/>
      <circle cx="39" cy="48" r="4" fill="${INK}"/><circle cx="67" cy="48" r="4" fill="${INK}"/>
      <path d="M26,32 L42,36 M74,32 L58,36" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M50,60 Q41,67 32,60 Q36,72 50,66 Q64,72 68,60 Q59,67 50,60 Z" fill="${INK}"/>
    </g>
    <g class="in-mask">
      <path d="M16,38 Q32,30 50,39 Q68,30 84,38 Q84,60 66,60 Q56,60 50,52 Q44,60 34,60 Q16,60 16,38 Z" fill="${MASKS[costume % MASKS.length]}" stroke="${INK}" stroke-opacity="0.35" stroke-width="1.5"/>
      <ellipse cx="34" cy="47" rx="8" ry="6" fill="${INK}"/><ellipse cx="66" cy="47" rx="8" ry="6" fill="${INK}"/>
      <circle cx="36" cy="46" r="2.4" fill="#fff"/><circle cx="68" cy="46" r="2.4" fill="#fff"/>
    </g>
    <text x="50" y="103" text-anchor="middle" font-size="36" font-weight="800" fill="${ink}" stroke="${edge}" stroke-opacity="0.75" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${number}</text>
  </svg>`;
}
