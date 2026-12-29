import {ButtonHTMLAttributes, Ref} from 'react';
import './game-button.css';
import Icon from './icon.component';

export type ButtonVariant = 'standard' | 'primary' | 'danger' | 'icon' | 'toggle';
export type ButtonSize = 'small' | 'medium' | 'large';

interface IProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** What kind of button it is; see game-button.css. Defaults to standard. */
  variant?: ButtonVariant;
  /** Icon buttons size themselves, so this is for the others. Defaults to medium. */
  size?: ButtonSize;
  /** For a toggle: whether it's the chosen one. Sets aria-pressed and shows the check mark. */
  pressed?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

function gameButtonClass(variant: ButtonVariant = 'standard', size: ButtonSize = 'medium', extra?: string) {
  return [
    'game-button',
    variant !== 'standard' && `game-button--${variant}`,
    size !== 'medium' && `game-button--${size}`,
    extra,
  ].filter(Boolean).join(' ');
}

/**
 * Every button in the game, so they share one look: hover glows, pressing
 * sinks, and keyboard focus shows the shared ring. Give it a className only
 * for its place on screen or a tweak to its size; its look comes from the
 * variant. An icon button needs an aria-label, since it shows no words.
 */
export default function GameButton(
  {variant = 'standard', size = 'medium', pressed, className, type = 'button', children, ...rest}: IProps,
) {
  const toggle = variant === 'toggle';
  return (
    <button
      type={type}
      className={gameButtonClass(variant, size, className)}
      aria-pressed={toggle ? !!pressed : rest['aria-pressed']}
      {...rest}
    >
      {toggle && <Icon name='done' className='game-button-check'/>}
      {children}
    </button>
  );
}
