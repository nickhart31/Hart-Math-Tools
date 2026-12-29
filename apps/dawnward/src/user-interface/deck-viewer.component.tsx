import {ReactNode, RefObject, useRef, useState} from 'react';
import {ICard, turnedTo} from '../engine/battle/ICard';
import {findHero, IPartner} from '../engine/data/Heroes';
import {MAX_DECK_SIZE, MIN_DECK_SIZE} from '../engine/run/RunService';
import './card.component.css';
import CardFace from './card-face.component';
import {cardClass} from './cardLook';
import './deck-viewer.component.css';
import {DeckSort, groupDeck} from './deckGroups';
import HeroCrest from './hero-crest.component';
import {classAccent} from './heroArt';
import GameButton from './game-button.component';
import Icon from './icon.component';
import {clickSound} from './sound';
import {tip} from './tooltip';
import {useModal} from './useModal';

const SORTS: {sort: DeckSort, label: string}[] = [
  {sort: 'cost', label: 'Cost'},
  {sort: 'type', label: 'Type'},
  {sort: 'name', label: 'Name'},
];

interface IPick {
  /** What picking a card does, such as "Remove". */
  readonly verb: string;
  readonly onPick: (cardName: string) => void;
  /** Why no card can be picked right now, such as the deck being at its minimum. */
  readonly blocked?: string;
}

/** The hero whose deck this is, so the viewer can show their class. */
export interface IDeckOwner {
  readonly heroId: string;
  /** Their class, such as "Fighter". */
  readonly heroClass: string;
}

interface IProps {
  readonly cards: readonly ICard[];
  readonly title: string;
  /** Show the deck inline, such as a preview on the new game screen, instead of over the screen. */
  readonly inline?: boolean;
  /** Leaves out the close button, when the screen has its own way back. */
  readonly onClose?: () => void;
  /** Lets the player pick a card, and asks them to confirm before it happens. */
  readonly pick?: IPick;
  /**
   * Brands the viewer with the hero's class: a crest of their face, a class tag and an accent color.
   * A duo's crest is a button that flips every flip card over to the other partner's side.
   */
  readonly owner?: IDeckOwner;
  /** The line under the title. Defaults to how many cards a deck may hold. */
  readonly note?: ReactNode;
  /** Shown in place of the grid when there are no cards. */
  readonly empty?: ReactNode;
}

/**
 * Every card in a deck, with copies grouped as one card and a count, in a grid
 * that scrolls, so it works for a deck of any size.
 */
export default function DeckViewer({
  cards, title, inline = false, onClose, pick, owner,
  note = `A deck holds ${MIN_DECK_SIZE} to ${MAX_DECK_SIZE} cards.`, empty = 'No cards.',
}: IProps) {
  const [sort, setSort] = useState<DeckSort>('cost');
  const [chosen, setChosen] = useState<string>();
  const partners = owner && findHero(owner.heroId)?.partners;
  // a duo's deck shows the side of the partner who leads first, until the crest flips it
  const [flippedTo, setFlippedTo] = useState<string>();
  const shown = (partners?.find((p) => p.id === flippedTo) ?? partners?.[0])?.id;
  const groups = groupDeck(cards, sort);

  const closeRef = useRef<HTMLButtonElement>(null);

  const panel = (
    <section
      className={['deck-viewer', inline && 'deck-viewer-inline', owner && 'deck-viewer-branded'].filter(Boolean).join(' ')}
      aria-label={title}
      style={owner ? classAccent(owner.heroId) : undefined}
    >
      <header className='deck-viewer-header'>
        {owner && (partners && shown
          ? <DuoCrest heroId={owner.heroId} partners={partners} shown={shown} onFlip={setFlippedTo}/>
          : <HeroCrest heroId={owner.heroId}/>)}
        <div className='deck-viewer-title'>
          {owner && <span className='class-tag deck-viewer-class'>{owner.heroClass} deck</span>}
          <h2>{title} <span className='deck-viewer-count'>{cards.length} {cards.length === 1 ? 'card' : 'cards'}</span></h2>
          <p className='deck-viewer-limits'>{note}</p>
        </div>
        <div className='deck-viewer-sort' role='group' aria-label='Sort by'>
          <span>Sort by</span>
          {SORTS.map((s) => (
            <GameButton
              key={s.sort}
              variant='toggle'
              size='small'
              pressed={sort === s.sort}
              onClick={() => { clickSound(); setSort(s.sort); }}
            >
              {s.label}
            </GameButton>
          ))}
        </div>
        {onClose && (
          <GameButton
            ref={closeRef}
            variant='icon'
            className='deck-viewer-close'
            aria-label='Close'
            onClick={() => { clickSound(); onClose(); }}
          >
            <Icon name='close'/>
          </GameButton>
        )}
      </header>
      {groups.length === 0 && <p className='deck-viewer-empty'>{empty}</p>}
      <ul className='deck-viewer-grid'>
        {groups.map(({card, count}) => {
          const face = <div className={cardClass(card)}><CardFace card={shown ? turnedTo(card, shown) : card}/></div>;
          // the copies pill sits outside a pick button, so its ring wraps the one card you remove, not the stack
          const copies = count > 1 && <span className='deck-viewer-copies' aria-label={`${count} copies`}>×{count}</span>;
          return (
            <li key={card.name} className={chosen === card.name ? 'chosen' : undefined}>
              {pick
                ? (
                  // eslint-disable-next-line no-restricted-syntax -- one-off: a card to pick
                  <button
                    className='deck-viewer-pick'
                    aria-label={`${pick.verb} ${card.name}`}
                    aria-pressed={chosen === card.name}
                    disabled={!!pick.blocked}
                    onClick={() => { clickSound(); setChosen(card.name); }}
                  >
                    {face}
                    {chosen === card.name && <span className='deck-viewer-chosen-mark'><Icon name='done'/></span>}
                  </button>
                )
                : face}
              {copies}
            </li>
          );
        })}
      </ul>
      {pick && (
        <footer className='deck-viewer-footer'>
          {pick.blocked && <span>{pick.blocked}</span>}
          {!pick.blocked && chosen
            ? (
              <>
                <span id='deck-viewer-confirm'>{pick.verb} one <strong>{chosen}</strong> from your deck?</span>
                {/* the question names the card, so the button doesn't repeat it; screen readers hear the question as its description */}
                <GameButton
                  variant='danger'
                  aria-describedby='deck-viewer-confirm'
                  onClick={() => { setChosen(undefined); pick.onPick(chosen); }}
                >
                  <Icon name='remove'/> Yes, {pick.verb.toLowerCase()}
                </GameButton>
                <GameButton onClick={() => { clickSound(); setChosen(undefined); }}>Cancel</GameButton>
              </>
            )
            : !pick.blocked && <span>Choose a card to {pick.verb.toLowerCase()}.</span>}
        </footer>
      )}
    </section>
  );

  if (inline) { return panel; }
  return <DeckViewerDialog title={title} onClose={onClose} initialFocus={closeRef}>{panel}</DeckViewerDialog>;
}

interface IDuoCrestProps {
  readonly heroId: string;
  readonly partners: readonly IPartner[];
  /** The partner whose face and side of each flip card show. */
  readonly shown: string;
  readonly onFlip: (partner: string) => void;
}

/** A duo's crest: the face of the partner whose side shows, and a click flips the deck to the other one. */
function DuoCrest({heroId, partners, shown, onFlip}: IDuoCrestProps) {
  const current = partners.find((p) => p.id === shown) ?? partners[0];
  const other = partners.find((p) => p !== current) ?? current;
  return (
    // eslint-disable-next-line no-restricted-syntax -- one-off: a duo's crest is their face, and flips their cards
    <button
      className='duo-crest'
      aria-label={`Flip cards to the ${other.title}'s side`}
      onClick={() => { clickSound(); onFlip(other.id); }}
      {...tip(`Showing the ${current.title}'s side of each Flip card. Click to see the ${other.title}'s.`, current.title)}
    >
      <HeroCrest heroId={heroId} partner={current.id}/>
      <span className='duo-crest-mark'><Icon name='flip'/></span>
    </button>
  );
}

interface IDialogProps {
  readonly title: string;
  readonly onClose?: () => void;
  readonly initialFocus: RefObject<HTMLButtonElement | null>;
  readonly children: ReactNode;
}

/**
 * The viewer as a modal over the screen: focus moves to its close button (or
 * its first button, when it has none), and Escape or Tab leaving it closes it.
 */
function DeckViewerDialog({title, onClose, initialFocus, children}: IDialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, {onClose, initialFocus});
  return <div ref={ref} className='deck-viewer-backdrop' role='dialog' aria-modal='true' aria-label={title}>{children}</div>;
}
