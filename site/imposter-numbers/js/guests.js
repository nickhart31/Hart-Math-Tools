// Draws the party guests: a number in a costume and a mask. The costume is random, so it is never a clue.
const COLORS = ['#3b5bb5', '#8a3f8f', '#1f7355', '#ac4129', '#75560f', '#286a8d', '#a03763', '#5a4fb0', '#4c671d'];

const HATS = [
  '<path d="M34,24 V5 H66 V24 Z" fill="#23202e"/><path d="M24,24 H76" stroke="#23202e" stroke-width="6" stroke-linecap="round"/><path d="M34,18 H66" stroke="#e8b83c" stroke-width="4"/>',
  '<path d="M34,25 L50,0 L66,25 Z" fill="#e8b83c"/><path d="M41,15 L59,15 M37,21 L63,21" stroke="#fff" stroke-width="3"/><circle cx="50" cy="2" r="4" fill="#fff"/>',
  '<path d="M50,20 L28,8 V30 Z M50,20 L72,8 V30 Z" fill="#f0718a"/><circle cx="50" cy="20" r="5" fill="#c94761"/>',
  '<path d="M30,25 L27,6 L40,15 L50,3 L60,15 L73,6 L70,25 Z" fill="#e8b83c" stroke="#a87a12" stroke-width="2" stroke-linejoin="round"/>',
  '<path d="M62,26 Q60,6 78,1 Q82,14 66,27 Z" fill="#7fd1c0"/><path d="M63,26 Q68,13 76,4" stroke="#33887a" stroke-width="2" fill="none"/>',
];
const MASKS = ['#fff4dc', '#ffd34d', '#ffb3c7', '#a9e3d6', '#d9ccff'];

export function guestSvg(number, look) {
  const mask = MASKS[look % MASKS.length];
  return `<svg viewBox="0 0 100 128" aria-hidden="true" focusable="false">
    <path d="M36,112 V122 M64,112 V122" stroke="#23202e" stroke-width="9" stroke-linecap="round"/>
    <path d="M12,54 A38,34 0 0 1 88,54 V100 Q88,116 72,116 H28 Q12,116 12,100 Z" fill="${COLORS[look % COLORS.length]}"/>
    ${HATS[(look * 2 + (look > 4 ? 1 : 0)) % HATS.length]}
    <g class="in-bare">
      <circle cx="36" cy="46" r="9" fill="#fff"/><circle cx="64" cy="46" r="9" fill="#fff"/>
      <circle cx="39" cy="48" r="4" fill="#23202e"/><circle cx="67" cy="48" r="4" fill="#23202e"/>
      <path d="M26,32 L42,36 M74,32 L58,36" stroke="#23202e" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M50,60 Q41,67 32,60 Q36,72 50,66 Q64,72 68,60 Q59,67 50,60 Z" fill="#23202e"/>
    </g>
    <g class="in-mask">
      <path d="M16,38 Q32,30 50,39 Q68,30 84,38 Q84,60 66,60 Q56,60 50,52 Q44,60 34,60 Q16,60 16,38 Z" fill="${mask}"/>
      <ellipse cx="34" cy="47" rx="8" ry="6" fill="#23202e"/><ellipse cx="66" cy="47" rx="8" ry="6" fill="#23202e"/>
      <circle cx="36" cy="46" r="2.4" fill="#fff"/><circle cx="68" cy="46" r="2.4" fill="#fff"/>
    </g>
    <text x="50" y="${100}" text-anchor="middle" font-size="36" font-weight="800" fill="#fff">${number}</text>
  </svg>`;
}

export const LOOKS = COLORS.length;
