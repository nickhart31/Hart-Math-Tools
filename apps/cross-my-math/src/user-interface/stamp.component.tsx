import {ReactNode} from 'react';
import {sounds} from './sound';
import './stamp.component.css';

interface IProps {
  /** Says where it goes, and when it lands, with an animation-delay. */
  readonly className: string;
  readonly children: ReactNode;
}

/** An ink stamp, for something to be proud of. It lands with a thump. */
export default function Stamp({className, children}: IProps) {
  return <span className={`stamp ${className}`} onAnimationEnd={sounds.stamp}>{children}</span>;
}
