import './level-badge.component.css';

/** One for each of the first 8 levels, clockwise from the top. Each is drawn around 0,0. */
const SIGNS = [
  'M-5 0H5M0-5V5', // +
  'M-5 0H5', // −
  'M-4-4 4 4M4-4-4 4', // ×
  'M-5 0H5M0-4.6V-4.5M0 4.5V4.6', // ÷
  'M-5-2.5H5M-5 2.5H5', // =
  'M-6 1-3.5 0-1 5 2-5H6.5', // √
  'M-5-1-1 5M-1-1-5 5M2-4.2C2-6.6 5.5-6.6 5.5-4.4 5.5-3 2-1.6 2 0H5.8', // x²
  'M-5.5-3.5C-4-5-2-4 5.5-4.5M-2.3-4V5M2.3-4.2C2 0 2 4.5 4.5 4.5', // π
];
/** The rim turns from wood to bronze, silver and gold, from the level given. */
const RIMS = [[8, 'gold'], [6, 'silver'], [4, 'bronze'], [1, 'wood']] as const;

const spot = (k: number, radius: number) => {
  const angle = (k * Math.PI) / 4;
  return `translate(${(radius * Math.sin(angle)).toFixed(1)} ${(-radius * Math.cos(angle)).toFixed(1)})`;
};

/**
 * The player's level on a round wooden badge. It is one drawing that grows: each level sets another
 * math sign in the rim, and once the rim is full, at level 8, rays appear behind it.
 */
export default function LevelBadge({level}: {level: number}) {
  const rim = RIMS.find(([from]) => level >= from)![1];
  const full = level >= SIGNS.length;
  return (
    <svg className={`badge badge--${rim}`} viewBox='-60 -60 120 120' role='img' aria-label={`Level ${level}`}>
      {full && Array.from({length: 16}, (_, k) => (
        <path key={k} className='badge-ray' d='M-6-46 0-59 6-46Z' transform={`rotate(${k * 22.5})`}/>
      ))}
      <circle className='badge-edge' cy='2' r='50'/>
      <circle className='badge-rim' r='50'/>
      <circle className='badge-face' r='28'/>
      {SIGNS.map((sign, k) => (
        <g key={sign} transform={spot(k, 39)}>
          {k < level ? (
            <g className={`badge-sign badge-sign--${k % 4} ${k === level - 1 ? 'badge-sign--new' : ''}`}>
              <circle r='10'/><path d={sign}/>
            </g>
          ) : <circle className='badge-gap' r='3'/>}
        </g>
      ))}
      <text className='badge-number' y='12' fontSize={level > 99 ? 24 : 34}>{level}</text>
    </svg>
  );
}
