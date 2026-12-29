import {useState} from 'react';
import {IHero, randomDefaultName} from '../engine/data/Heroes';
import {cleanHeroName, HERO_NAME_MAX_LENGTH} from '../engine/run/RunService';
import DeckViewer from './deck-viewer.component';
import {HERO_ART} from './heroArt';
import HeroImage from './hero-image.component';
import GameButton from './game-button.component';
import Icon from './icon.component';
import './new-game.component.css';
import {readEndlessBests} from './records';
import {clickSound, pickSound} from './sound';

interface IProps {
  readonly slot: number;
  /** The heroes the player has unlocked, in the order to show them. Locked ones stay a surprise. */
  readonly heroes: readonly IHero[];
  readonly onStart: (hero: IHero, name: string) => void;
  readonly onBack: () => void;
}

/** Pick a hero, see their starting deck, and name them. */
export default function NewGame({slot, heroes, onStart, onBack}: IProps) {
  const [hero, setHero] = useState(heroes[0]);
  const [name, setName] = useState(() => randomDefaultName(heroes[0]));
  const [bests] = useState(() => readEndlessBests());
  const cleaned = cleanHeroName(name);

  const chooseHero = (next: IHero) => {
    clickSound();
    // keep a name the player typed; swap a default (or an emptied field) for one of the new hero's names
    if (!cleaned || hero.defaultNames.includes(name)) { setName(randomDefaultName(next, name)); }
    setHero(next);
  };

  return (
    <div className='run run-panel new-game wood-buttons'>
      <h1>New game <span className='new-game-slot'>Slot {slot + 1}</span></h1>
      <div className='new-game-columns'>
        <div className='new-game-setup'>
          <h2>Choose your hero</h2>
          <ul className='new-game-heroes'>
            {heroes.map((h) => (
              <li key={h.id}>
                {/* eslint-disable-next-line no-restricted-syntax -- one-off: a hero card */}
                <button
                  className='new-game-hero'
                  aria-pressed={h === hero}
                  onClick={(e) => {
                    // a mouse click doesn't scroll a part-hidden card into view the way tabbing to it does
                    e.currentTarget.scrollIntoView({block: 'nearest'});
                    chooseHero(h);
                  }}
                >
                  <span className='new-game-hero-art'><HeroImage art={HERO_ART[h.id]} alt=''/></span>
                  <span className='new-game-hero-text'>
                    <strong>{h.title}</strong>
                    <span>{h.description}</span>
                    <span className='new-game-hero-stats'>
                      <span><Icon name='health'/> {h.maxHealth} HP</span>
                      <span><Icon name='draw'/> {h.deck.length} cards</span>
                      {!!bests[h.id] && <span><Icon name='boss'/> Endless best: {bests[h.id]}</span>}
                    </span>
                  </span>
                  <Icon name='done' className='new-game-hero-check'/>
                </button>
              </li>
            ))}
          </ul>
          <label className='new-game-name'>
            <span>Hero name</span>
            <input
              value={name}
              maxLength={HERO_NAME_MAX_LENGTH}
              spellCheck={false}
              autoComplete='off'
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && cleaned) { pickSound(); onStart(hero, cleaned); } }}
            />
            <span className='new-game-name-count' aria-live='polite'>
              {cleaned ? `${name.length}/${HERO_NAME_MAX_LENGTH}` : 'Enter a name'}
            </span>
          </label>
          <div className='new-game-buttons'>
            <GameButton size='large' onClick={() => { clickSound(); onBack(); }}><Icon name='back'/> Back</GameButton>
            <GameButton
              variant='primary'
              size='large'
              className='new-game-start'
              disabled={!cleaned}
              onClick={() => { pickSound(); onStart(hero, cleaned); }}
            >
              <Icon name='play'/> Start run
            </GameButton>
          </div>
        </div>
        <div className='new-game-deck'>
          <DeckViewer cards={hero.deck} title='Starting deck' owner={{heroClass: hero.title, heroId: hero.id}} inline/>
        </div>
      </div>
    </div>
  );
}
