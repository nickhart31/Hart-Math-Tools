import {FormEvent, useEffect, useRef, useState} from 'react';
import {ICard} from '../engine/battle/ICard';
import {powerUp} from '../engine/battle/PowerUp';
import {BLANK, IProblem} from '../math';
import CardFace from './card-face.component';
import {cardClass, ICardContext} from './cardLook';
import './card-question.component.css';
import GameButton from './game-button.component';
import Icon from './icon.component';
import {clickSound, healSound} from './sound';
import {useModal} from './useModal';

/** How long a right answer shows before the card plays on its own. */
export const RIGHT_ANSWER_MS = 1300;
const MAX_LENGTH = 7;
const DIGITS = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];

interface IProps {
  readonly card: ICard;
  readonly context: ICardContext;
  readonly problem: IProblem;
  /** The answer was checked. Called once, before onPlay. */
  readonly onAnswered: (right: boolean) => void;
  /** Play the card, powered up after a right answer. */
  readonly onPlay: (powered: boolean) => void;
  /** Put the card back in the hand. Only before the answer is checked. */
  readonly onCancel: () => void;
}

/**
 * The math problem a card asks as it is played. The card as it is and the card powered up stand on
 * either side, so the student sees what a right answer is worth. One check, as in Fact Fluency: a
 * right answer powers the card up; after a wrong one it shows the answer, and the card plays as printed.
 * The number pad is always there, so a tablet's own keyboard never covers the game.
 */
export default function CardQuestion({card, context, problem, onAnswered, onPlay, onCancel}: IProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const [typed, setTyped] = useState('');
  const [hint, setHint] = useState('');
  const [result, setResult] = useState<boolean>();
  const checked = result !== undefined;
  const powered = result === true;

  const cancel = () => { clickSound(); onCancel(); };
  useModal(ref, {initialFocus: inputRef, onClose: checked ? () => onPlay(powered) : cancel, quiet: true});

  // a right answer shows for a moment, then the card plays on its own
  const play = useRef(onPlay);
  useEffect(() => { play.current = onPlay; });
  useEffect(() => {
    if (!checked) { return undefined; }
    playRef.current?.focus({preventScroll: true});
    if (!powered) { return undefined; }
    const timer = setTimeout(() => play.current(true), RIGHT_ANSWER_MS);
    return () => clearTimeout(timer);
  }, [checked, powered]);

  const type = (text: string) => { setTyped(text.slice(0, MAX_LENGTH)); setHint(''); };
  const press = (key: string) => {
    clickSound();
    if (key === '±') {
      type(/^[-−]/.test(typed) ? typed.slice(1) : `−${typed}`);
    } else {
      type(typed + key);
    }
  };
  const check = (e: FormEvent) => {
    e.preventDefault();
    if (checked) { return; }
    const right = problem.check(typed);
    if (right === undefined) {
      setHint(problem.unreadable);
      inputRef.current?.focus({preventScroll: true});
      return;
    }
    if (right) { healSound(); } else { clickSound(); }
    setResult(right);
    onAnswered(right);
  };

  const long = problem.parts.filter((part) => part !== BLANK).join('').length > 8;
  const status = powered ? 'question-right' : 'question-wrong';
  return (
    <div
      ref={ref}
      className={['card-question', checked && status].filter(Boolean).join(' ')}
      role='dialog'
      aria-modal='true'
      aria-label='Solve to power up the card'
    >
      <div className='question-card question-card-plain'>
        <p>{checked && !powered ? 'Plays like this' : 'Card now'}</p>
        <div className={cardClass(card)}><CardFace card={card} context={context}/></div>
      </div>
      <form className='question-panel' autoComplete='off' onSubmit={check}>
        <h2>{problem.topic}</h2>
        <div className={long ? 'question-problem question-problem-long' : 'question-problem'}>
          {problem.parts.map((part, i) => (part === BLANK
            ? (
              <input
                key={i}
                ref={inputRef}
                className='question-answer'
                aria-label={problem.blankLabel}
                // the pad below does the typing on a touch screen; a real keyboard still works
                inputMode='none'
                placeholder='?'
                value={typed}
                readOnly={checked}
                onChange={(e) => type(e.target.value)}
              />
            )
            : <span key={i}>{part as string}</span>))}
        </div>
        <p className='question-feedback' role='status' aria-live='polite'>
          {!checked && hint}
          {powered && <><strong>Correct! Powered up!</strong> {problem.solution}</>}
          {checked && !powered && <><strong>Not quite.</strong> {problem.solution}</>}
        </p>
        {checked
          ? (
            <GameButton ref={playRef} variant='primary' className='question-play' onClick={() => onPlay(powered)}>
              <Icon name='play'/> Play card
            </GameButton>
          )
          : (
            <>
              <div className='question-pad'>
                {DIGITS.map((digit) => <GameButton key={digit} onClick={() => press(digit)}>{digit}</GameButton>)}
                {problem.extraKey
                  ? (
                    <GameButton
                      aria-label={problem.extraKey === '±' ? 'Negative or positive' : undefined}
                      onClick={() => press(problem.extraKey!)}
                    >
                      {problem.extraKey}
                    </GameButton>
                  )
                  : <span/>}
                <GameButton onClick={() => press('0')}>0</GameButton>
                <GameButton aria-label='Delete' disabled={!typed} onClick={() => { clickSound(); type(typed.slice(0, -1)); }}>
                  <Icon name='back'/>
                </GameButton>
              </div>
              <div className='question-actions'>
                <GameButton onClick={cancel}>Put card back</GameButton>
                <GameButton type='submit' variant='primary'>Check</GameButton>
              </div>
            </>
          )}
      </form>
      <div className='question-card question-card-powered'>
        <p>{powered ? 'Powered up!' : 'If you’re right'}</p>
        <div className={cardClass(card)}><CardFace card={powerUp(card)} context={context}/></div>
      </div>
    </div>
  );
}
