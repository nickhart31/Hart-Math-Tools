import {ReactNode} from 'react';
import {Fruit} from '../engine/tuning';
import './fruit-picture.component.css';

/** Each fits a 100 by 100 box. */
const SHAPES: Record<Fruit, ReactNode> = {
  cherries: (
    <>
      <path d='M32 62C35 40 46 24 66 14M69 62C71 42 69 28 66 14' fill='none' stroke='#4d7a2c' strokeWidth='7'/>
      <path d='M66 15C76 4 90 8 95 18C84 27 72 25 66 15Z' fill='#6da53c'/>
      <circle cx='30' cy='70' r='21' fill='#d3262f'/>
      <circle cx='70' cy='72' r='21' fill='#d3262f'/>
      <path d='M19 66a12 12 0 0 1 9-8M59 68a12 12 0 0 1 9-8' fill='none' stroke='#f3a5a5' strokeWidth='5'/>
    </>
  ),
  orange: (
    <>
      <circle cx='50' cy='57' r='36' fill='#f28a1c'/>
      <path d='M50 22C54 6 72 4 82 12C76 26 62 30 50 22Z' fill='#5d9a35'/>
      <path d='M27 48a26 26 0 0 1 14-15' fill='none' stroke='#fcd09c' strokeWidth='6'/>
    </>
  ),
  grapes: (
    <>
      <path d='M50 28C50 18 54 10 62 6' fill='none' stroke='#6b4a1e' strokeWidth='6'/>
      <path d='M52 24C36 4 18 12 18 24C30 32 42 32 52 24Z' fill='#5d9a35'/>
      {[[28, 42], [72, 42], [50, 40], [39, 60], [61, 60], [50, 79]].map(([x, y]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r='13' fill='#8143a8' stroke='#5a2a7c' strokeWidth='2.5'/>
      ))}
    </>
  ),
  watermelon: (
    <>
      <path d='M50 6L96 72Q50 104 4 72Z' fill='#3f8a3a'/>
      <path d='M50 6L88 61Q50 88 12 61Z' fill='#e8f0c0'/>
      <path d='M50 6L83 54Q50 78 17 54Z' fill='#e5404b'/>
      <g fill='#2b1a14'>
        <ellipse cx='50' cy='34' rx='4' ry='6'/><ellipse cx='37' cy='52' rx='4' ry='6'/><ellipse cx='63' cy='52' rx='4' ry='6'/>
      </g>
    </>
  ),
};

/** The drawing, cut out like a sticker, with a white edge. It goes inside an svg with a 100 by 100 view box. */
export default function FruitPicture({fruit}: {fruit: Fruit}) {
  return (
    <g className='fruit'>
      <g className='fruit-edge'>{SHAPES[fruit]}</g>
      {SHAPES[fruit]}
    </g>
  );
}
