// A small picture for each word problem setting, drawn in SVG so it needs no image files and stays
// sharp at any size. Keyed by the setting ids in ../lib/word-problems.js.

const svg = (label, body) => `<svg viewBox="0 0 200 130" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, sans-serif">${body}</svg>`;

const PICTURES = {
  temperature: svg('A thermometer on a snowy day', `
    <rect width="200" height="130" rx="12" fill="#e7f1fb"/>
    <circle cx="160" cy="30" r="14" fill="#ffd34d"/>
    <path d="M128 52a14 14 0 0 1 26-6a11 11 0 0 1 17 9h-43z" fill="#fff"/>
    <g stroke="#7fb3e3" stroke-width="3" stroke-linecap="round">
      <path d="M40 40v28M28 47l24 14M28 61l24-14"/>
      <path d="M150 85v20M141 90l18 10M141 100l18-10"/>
    </g>
    <rect x="88" y="14" width="24" height="86" rx="12" fill="#fff" stroke="#9aa7b8" stroke-width="3"/>
    <rect x="95" y="50" width="10" height="56" rx="5" fill="#e0443b"/>
    <circle cx="100" cy="108" r="14" fill="#e0443b" stroke="#9aa7b8" stroke-width="3"/>
    <g stroke="#9aa7b8" stroke-width="2"><path d="M112 28h7M112 40h7M112 52h7M112 64h7M112 76h7M112 88h7"/></g>
    <path d="M0 118q50-10 100 0t100 0v12H0z" fill="#fff"/>`),

  elevation: svg('Sea level, with a lighthouse and a gull above and a diver and a fish below', `
    <rect width="200" height="64" rx="12" fill="#dff0ff"/>
    <rect y="60" width="200" height="70" rx="12" fill="#2f78c4"/>
    <rect y="60" width="200" height="20" fill="#2f78c4"/>
    <path d="M0 62q12-6 25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0" fill="none" stroke="#bfe0ff" stroke-width="3"/>
    <path d="M0 64V30l18-6l12 10v30z" fill="#8a6a4a"/>
    <rect x="12" y="6" width="10" height="20" fill="#fff" stroke="#c0392b" stroke-width="2"/>
    <path d="M10 8h14l-7-6z" fill="#c0392b"/><circle cx="17" cy="14" r="3" fill="#ffd34d"/>
    <path d="M120 24q6-6 12 0q6-6 12 0" fill="none" stroke="#333" stroke-width="2.5" stroke-linecap="round"/>
    <text x="192" y="57" font-size="10" font-weight="700" text-anchor="end" fill="#2f5f8f">sea level: 0</text>
    <g transform="translate(70 92)"><ellipse rx="16" ry="6" fill="#ffd34d"/><circle cx="17" cy="-2" r="6" fill="#333"/><rect x="-14" y="-10" width="12" height="6" rx="3" fill="#555"/><path d="M-16 0l-10-5v10z" fill="#ffd34d"/></g>
    <g transform="translate(150 108)"><ellipse rx="12" ry="7" fill="#ff9f43"/><path d="M12 0l9-6v12z" fill="#ff9f43"/><circle cx="-5" cy="-2" r="1.8" fill="#333"/></g>
    <g fill="#bfe0ff"><circle cx="92" cy="82" r="2.5"/><circle cx="96" cy="74" r="2"/></g>`),

  money: svg('A piggy bank with coins', `
    <rect width="200" height="130" rx="12" fill="#eef8ec"/>
    <ellipse cx="95" cy="72" rx="48" ry="34" fill="#f6a6c1"/>
    <path d="M75 42l6-14l12 10z" fill="#ef8fb0"/>
    <ellipse cx="141" cy="74" rx="10" ry="12" fill="#ef8fb0"/>
    <circle cx="138" cy="70" r="2" fill="#a14d6a"/><circle cx="144" cy="78" r="2" fill="#a14d6a"/>
    <circle cx="120" cy="60" r="3.5" fill="#333"/>
    <rect x="85" y="40" width="22" height="5" rx="2.5" fill="#a14d6a"/>
    <g fill="#ef8fb0"><rect x="66" y="98" width="12" height="16" rx="4"/><rect x="108" y="98" width="12" height="16" rx="4"/></g>
    <path d="M47 70q-12-4-8-14" fill="none" stroke="#ef8fb0" stroke-width="4" stroke-linecap="round"/>
    <g stroke="#b8860b" stroke-width="2"><circle cx="96" cy="22" r="11" fill="#ffd34d"/><circle cx="165" cy="110" r="10" fill="#ffd34d"/><circle cx="178" cy="98" r="10" fill="#ffd34d"/></g>
    <text x="96" y="27" font-size="13" font-weight="800" text-anchor="middle" fill="#8a6100">$</text>`),

  golf: svg('A mini golf hole with a flag and a ball', `
    <rect width="200" height="130" rx="12" fill="#e3f4ff"/>
    <path d="M0 86q60-24 120-8t80-4v56H0z" fill="#59b25a"/>
    <path d="M0 104q70-16 200 0v26H0z" fill="#3f9a45"/>
    <ellipse cx="128" cy="86" rx="10" ry="3.5" fill="#1d4d20"/>
    <rect x="127" y="22" width="3" height="64" fill="#666"/>
    <path d="M130 22l34 10l-34 10z" fill="#e0443b"/>
    <circle cx="66" cy="98" r="6" fill="#fff" stroke="#bbb"/>
    <path d="M40 74l22 18" stroke="#555" stroke-width="3" stroke-linecap="round"/>
    <rect x="34" y="68" width="12" height="7" rx="2" fill="#555" transform="rotate(40 40 72)"/>
    <text x="180" y="22" font-size="11" font-weight="800" text-anchor="end" fill="#2f5f8f">par 3</text>`),

  game: svg('A trivia game scoreboard', `
    <rect width="200" height="130" rx="12" fill="#f3ecff"/>
    <rect x="22" y="22" width="156" height="66" rx="10" fill="#2b2140"/>
    <text x="61" y="44" font-size="11" font-weight="700" text-anchor="middle" fill="#cbb8ff">TEAM 1</text>
    <text x="139" y="44" font-size="11" font-weight="700" text-anchor="middle" fill="#cbb8ff">TEAM 2</text>
    <rect x="99" y="30" width="2" height="50" fill="#4a3d6b"/>
    <text x="61" y="76" font-size="24" font-weight="800" text-anchor="middle" fill="#7cff9b">+?</text>
    <text x="139" y="76" font-size="24" font-weight="800" text-anchor="middle" fill="#ff7c7c">−?</text>
    <circle cx="60" cy="108" r="12" fill="#e0443b"/><rect x="48" y="112" width="24" height="8" rx="3" fill="#7a2a24"/>
    <circle cx="140" cy="108" r="12" fill="#2f78c4"/><rect x="128" y="112" width="24" height="8" rx="3" fill="#1d4d80"/>
    <text x="100" y="116" font-size="20" font-weight="800" text-anchor="middle" fill="#6b4fd8">?</text>`),

  floors: svg('A hotel with floors above the lobby and parking levels below it', `
    <rect width="200" height="130" rx="12" fill="#e7f1fb"/>
    <rect y="74" width="200" height="56" rx="12" fill="#a68a6d"/>
    <rect y="74" width="200" height="12" fill="#a68a6d"/>
    <rect x="50" y="10" width="80" height="112" fill="#d9dee8" stroke="#8a94a6" stroke-width="2"/>
    <g fill="#7fb3e3">
      <rect x="58" y="18" width="12" height="10"/><rect x="76" y="18" width="12" height="10"/><rect x="58" y="36" width="12" height="10"/><rect x="76" y="36" width="12" height="10"/><rect x="58" y="54" width="12" height="10"/><rect x="76" y="54" width="12" height="10"/>
    </g>
    <g fill="#6b6f78"><rect x="58" y="84" width="30" height="10"/><rect x="58" y="102" width="30" height="10"/></g>
    <rect x="98" y="10" width="22" height="112" fill="#bcc3cf"/>
    <rect x="100" y="48" width="18" height="18" rx="2" fill="#ffd34d" stroke="#b8860b"/>
    <path d="M30 74h140" stroke="#5a4632" stroke-width="2"/>
    <text x="142" y="70" font-size="10" font-weight="700" fill="#2f5f8f">lobby: 0</text>
    <text x="142" y="96" font-size="10" font-weight="700" fill="#fff">−1</text><text x="142" y="114" font-size="10" font-weight="700" fill="#fff">−2</text>
    <text x="142" y="30" font-size="10" font-weight="700" fill="#2f5f8f">3</text><text x="142" y="48" font-size="10" font-weight="700" fill="#2f5f8f">2</text>`),

  time: svg('A clock with early and late arrows', `
    <rect width="200" height="130" rx="12" fill="#fff4e0"/>
    <circle cx="100" cy="62" r="42" fill="#fff" stroke="#e08a1e" stroke-width="5"/>
    <g stroke="#c9b28f" stroke-width="3" stroke-linecap="round"><path d="M100 26v7M100 91v7M64 62h7M129 62h7"/></g>
    <path d="M100 62V38" stroke="#333" stroke-width="4" stroke-linecap="round"/>
    <path d="M100 62l14 8" stroke="#333" stroke-width="4" stroke-linecap="round"/>
    <circle cx="100" cy="62" r="4" fill="#e0443b"/>
    <path d="M44 116h-26m8-7l-8 7l8 7" fill="none" stroke="#2f78c4" stroke-width="3" stroke-linecap="round"/>
    <text x="48" y="120" font-size="11" font-weight="700" fill="#2f78c4">early −</text>
    <path d="M156 116h26m-8-7l8 7l-8 7" fill="none" stroke="#e0443b" stroke-width="3" stroke-linecap="round"/>
    <text x="152" y="120" font-size="11" font-weight="700" text-anchor="end" fill="#e0443b">+ late</text>`),

  business: svg('A lemonade stand', `
    <rect width="200" height="130" rx="12" fill="#fffbe0"/>
    <g><path d="M40 24h120l-8 22H48z" fill="#fff"/>
      <path d="M40 24h20l-2 22H48zM80 24h20l-1 22H82zM120 24h20l1 22h-14z" fill="#f2c200"/></g>
    <rect x="52" y="46" width="4" height="40" fill="#9b7b55"/><rect x="144" y="46" width="4" height="40" fill="#9b7b55"/>
    <rect x="44" y="84" width="112" height="34" rx="4" fill="#c99a63"/>
    <text x="100" y="106" font-size="13" font-weight="800" text-anchor="middle" fill="#fff">LEMONADE</text>
    <path d="M70 66h14l-2 18H72z" fill="#fff59d" stroke="#d4b100" stroke-width="1.5"/>
    <ellipse cx="118" cy="76" rx="10" ry="7" fill="#ffe14d" stroke="#d4b100" stroke-width="1.5"/>
    <path d="M128 76l4-2" stroke="#6aa84f" stroke-width="3" stroke-linecap="round"/>`),
};

/** The picture's SVG markup for a setting, or '' when there is none. */
export const pictureFor = (setting) => PICTURES[setting] ?? '';
export const PICTURE_IDS = Object.keys(PICTURES);
