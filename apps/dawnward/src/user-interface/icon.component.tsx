import {createElement} from 'react';
import './icon.component.css';
import {IconName, ICONS} from './icons';

interface IProps {
  name: IconName;
  /** Draws the shape solid instead of as an outline, such as the current phase's dot. */
  filled?: boolean;
  className?: string;
  /** Spoken name, for an icon that stands alone. Left out, the icon is hidden from screen readers. */
  label?: string;
}

/**
 * One game icon, drawn as inline SVG in a fixed 1em square box. It takes the
 * surrounding text's color and size, so it lines up with the text beside it the
 * same way on every platform, which emoji can't promise.
 */
export default function Icon({name, filled = false, className, label}: IProps) {
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      viewBox='0 0 24 24'
      fill={filled ? 'currentColor' : 'none'}
      stroke='currentColor'
      strokeWidth={2}
      strokeLinecap='round'
      strokeLinejoin='round'
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable='false'
    >
      {ICONS[name].map(([tag, attrs], i) => createElement(tag, {key: i, ...attrs}))}
    </svg>
  );
}
