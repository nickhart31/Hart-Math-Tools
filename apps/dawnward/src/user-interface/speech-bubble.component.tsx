import {CSSProperties} from 'react';
import './speech-bubble.component.css';
import {lineMs} from './speechBubble';

interface IProps {
  readonly text: string;
  /** How long it waits before it pops in, in milliseconds. */
  readonly wait?: number;
}

/**
 * A line someone says, in a cream bubble with its tail on the right, pointing at them. It pops in after
 * its wait, holds for lineMs and fades by itself. Give each new line a new key, so it pops in fresh.
 */
export default function SpeechBubble({text, wait = 0}: IProps) {
  return (
    <span className='speech-bubble' style={{'--bubble-ms': `${lineMs(text)}ms`, '--bubble-wait': `${wait}ms`} as CSSProperties}>
      {text}
    </span>
  );
}
