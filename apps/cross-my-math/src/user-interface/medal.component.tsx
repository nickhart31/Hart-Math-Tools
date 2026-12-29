import {Medal} from '../engine/run';

const STAR = Array.from({length: 10}, (_, k) => {
  const angle = (k * Math.PI) / 5;
  const radius = k % 2 ? 4 : 9;
  return `${(radius * Math.sin(angle)).toFixed(1)},${(-radius * Math.cos(angle)).toFixed(1)}`;
}).join(' ');

/** Where the stars go: one for bronze, two for silver, three for gold, so a medal isn't told by its color alone. */
const STARS: Record<Medal, readonly (readonly [number, number])[]> = {
  bronze: [[40, 62]],
  silver: [[30, 62], [50, 62]],
  gold: [[40, 51], [30, 68], [50, 68]],
};

export default function MedalPicture({medal}: {medal: Medal}) {
  return (
    <svg className={`medal medal--${medal}`} viewBox='0 0 80 92' aria-hidden>
      <path className='medal-ribbon' d='M16 0H36L46 34H28ZM64 0H44L34 34H52Z'/>
      <circle className='medal-edge' cx='40' cy='61' r='29'/>
      <circle className='medal-face' cx='40' cy='60' r='24'/>
      {STARS[medal].map(([x, y]) => <polygon key={`${x} ${y}`} points={STAR} transform={`translate(${x} ${y})`}/>)}
    </svg>
  );
}
