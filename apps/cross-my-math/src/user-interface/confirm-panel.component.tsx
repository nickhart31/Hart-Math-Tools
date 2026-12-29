import {ReactNode} from 'react';
import Clipboard from './clipboard.component';
import GameButton from './game-button.component';

interface IProps {
  readonly title: string;
  /** The button that goes ahead. */
  readonly confirm: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
  readonly picture: ReactNode;
  readonly children: ReactNode;
}

/** Asks before doing something. Focus starts on the way out, so a stray Enter changes nothing. */
export default function ConfirmPanel({title, confirm, onConfirm, onCancel, picture, children}: IProps) {
  return (
    <Clipboard
      title={title} label={title} onClose={onCancel} picture={picture}
      buttons={
        <>
          <GameButton variant='plain' onClick={onCancel}>Keep playing</GameButton>
          <GameButton variant='primary' onClick={onConfirm}>{confirm}</GameButton>
        </>
      }
    >
      {children}
    </Clipboard>
  );
}
