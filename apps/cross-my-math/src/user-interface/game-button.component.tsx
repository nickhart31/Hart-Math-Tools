import {ButtonHTMLAttributes, Ref} from 'react';
import './game-button.component.css';

interface IProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'standard' | 'primary' | 'plain' | 'icon';
  size?: 'small' | 'medium' | 'large';
  ref?: Ref<HTMLButtonElement>;
}

/** Every button in the game. Give it a className only to place it; its look comes from the variant. */
export default function GameButton({variant = 'standard', size = 'medium', className = '', type = 'button', ...rest}: IProps) {
  return <button type={type} className={`game-button game-button--${variant} game-button--${size} ${className}`} {...rest}/>;
}
