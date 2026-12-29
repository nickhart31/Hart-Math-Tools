import {useState} from 'react';
import {Fruit} from '../engine/tuning';
import {JUICE} from './fruit';
import FruitPicture from './fruit-picture.component';
import {IPoint} from './layout';

/** A blot of juice with uneven lobes. */
const SPLAT = 'M50 28C62 18 70 34 84 32C98 32 92 48 98 58C100 72 82 70 74 80C64 94 54 80 42 86'
  + 'C28 92 26 76 12 74C-2 68 12 56 6 44C6 30 24 40 32 32C38 26 44 34 50 28Z';

interface IProps {
  readonly fruit: Fruit;
  /** Whether a tile is on the square. One being dragged off doesn't count. */
  readonly covered: boolean;
  /** Whether the fruit is lost. It gets squashed. */
  readonly lost: boolean;
  /** The middle of where a tile goes. */
  readonly slot: IPoint & {readonly scale: number};
  /** The middle of the square itself. */
  readonly corner: IPoint;
  readonly cell: number;
}

/** The fruit on a square. It makes way for a tile by shrinking into the corner. */
export default function Sticker({fruit, covered, lost, slot, corner, cell}: IProps) {
  // squashed on an earlier visit, so there is nothing left to see
  const [gone] = useState(lost);
  if (gone) { return null; }
  const at = covered ? {x: corner.x + cell * 0.32, y: corner.y + cell * 0.32} : slot;
  const scale = covered ? 0.44 : 0.74 * slot.scale;
  return (
    <svg
      className={`sticker ${lost ? 'sticker--lost' : ''}`} data-fruit={fruit} viewBox='0 0 100 100' width={cell} height={cell}
      style={{transform: `translate(${at.x - cell / 2}px, ${at.y - cell / 2}px) scale(${scale})`}} aria-hidden
    >
      {lost && (
        <g className='sticker-splat' fill={JUICE[fruit]}>
          <path d={SPLAT}/>
          <circle cx='4' cy='24' r='6'/><circle cx='100' cy='22' r='5'/><circle cx='104' cy='84' r='6'/><circle cx='10' cy='92' r='4'/>
        </g>
      )}
      <g className='sticker-fruit'><FruitPicture fruit={fruit}/></g>
    </svg>
  );
}
