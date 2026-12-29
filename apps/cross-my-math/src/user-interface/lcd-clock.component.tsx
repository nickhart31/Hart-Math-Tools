import {Ref} from 'react';
import {clockDigits, clockText} from './clock';
import './lcd-clock.component.css';

const across = (y: number) => `M8 ${y}l6-6H42l6 6-6 6H14Z`;
const down = (x: number, y: number) => `M${x} ${y}l6 6v28l-6 6-6-6v-28Z`;
/** The seven bars of a digit, 56 wide and 100 high: top, right pair, bottom, left pair, middle. */
const BARS = {a: across(7), b: down(49, 9), c: down(49, 51), d: across(93), e: down(7, 51), f: down(7, 9), g: across(50)};
const LIT = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
/** Where each of the four digits starts. The colon has the gap in the middle. */
const STARTS = [0, 68, 162, 230];
const COLON_X = 143;

interface IProps {
  readonly seconds: number;
  /** While a hint's cost is being added. */
  readonly rushing: boolean;
  /** Stopped: the time blinks, like a clock after a power cut. */
  readonly blinking?: boolean;
  readonly ref?: Ref<HTMLDivElement>;
}

/** The time on an old LCD, unlit bars and all. */
export default function LcdClock({seconds, rushing, blinking, ref}: IProps) {
  const digits = clockDigits(seconds);
  return (
    <div ref={ref} className={`lcd ${rushing ? 'lcd--rushing' : ''} ${blinking ? 'lcd--blinking' : ''}`} role='timer' aria-label='Time'>
      <span className='lcd-spoken'>{clockText(seconds)}</span>
      <svg viewBox='0 0 286 100' aria-hidden>
        {digits.map((digit, k) => (
          <g key={k} transform={`translate(${STARTS[k]})`}>
            {Object.entries(BARS).map(([bar, path]) => (
              <path key={bar} d={path} className={LIT[digit].includes(bar) ? 'lcd-lit' : 'lcd-unlit'}/>
            ))}
          </g>
        ))}
        {[28.5, 71.5].map((y) => <rect key={y} className='lcd-lit' x={COLON_X - 6.5} y={y - 6.5} width='13' height='13' rx='1.5'/>)}
      </svg>
    </div>
  );
}
