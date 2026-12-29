import {ReactNode, RefObject, useCallback, useRef, useState} from 'react';
import {BOUNTIES} from '../engine/data/Bounties';
import {EVERYDAY_BATTLE_MUSIC} from '../engine/data/Music';
import './credits.component.css';
import GameButton from './game-button.component';
import Icon from './icon.component';
import {MusicTrack} from './music';
import {clickSound} from './sound';
import {tip} from './tooltip';
import {useModal} from './useModal';
import {GAME_VERSION} from './version';

const REPO_URL = 'https://github.com/JESShEart/rogue-like-deck-builder';
const AUTHOR_URL = 'https://github.com/JESShEart';

interface ITrackCredit {
  readonly title: string;
  readonly composer: string;
  readonly url: string;
}

/** Every music track, as credited in src/user-interface/music/CREDITS.md. */
const TRACKS: {readonly [track in MusicTrack]: ITrackCredit} = {
  'menu': {title: 'Calming RPG Town Theme', composer: 'Destin715', url: 'https://opengameart.org/content/calming-rpg-town-theme'},
  'map': {title: 'Fantasy - Grasslands', composer: 'Doge', url: 'https://opengameart.org/content/fantasy-grasslands'},
  'heartfelt': {
    title: 'Heartfelt Battle',
    composer: 'request',
    url: 'https://opengameart.org/content/heartfelt-battle-loopable-fantasy-stringspianohorn',
  },
  'hope': {
    title: 'Hope (Orchestral battle music)',
    composer: 'MintoDog',
    url: 'https://opengameart.org/content/hopeorchestral-battle-music',
  },
  'theme-b': {title: 'Battle Theme B for RPG', composer: 'cynicmusic', url: 'https://opengameart.org/content/battle-theme-b-for-rpg'},
  'call-to-war': {title: 'Call to War', composer: 'Umplix', url: 'https://opengameart.org/content/call-to-war'},
  'army-of-darkness': {
    title: 'Army of Darkness (Castle)',
    composer: 'KarateStudios',
    url: 'https://opengameart.org/content/army-of-darkness-castle',
  },
  'witch-kesiah': {title: 'Witch Kesiah', composer: 'ShggothSlave', url: 'https://opengameart.org/content/witch-kesiah'},
  'evil-battle': {title: 'Evil Battle', composer: 'KarateStudios', url: 'https://opengameart.org/content/evil-battle'},
  'relic-under-the-ice': {
    title: 'The Relic Under the Ice',
    composer: 'Umplix',
    url: 'https://opengameart.org/content/the-relic-under-the-ice',
  },
  'winter-courtyard': {title: 'Winter Courtyard Battle', composer: 'Bobjt', url: 'https://opengameart.org/content/winter-courtyard-battle'},
  'dark-eyes-of-the-ocean': {
    title: 'Eyes of the Ocean (dark)',
    composer: 'Tsorthan Grove',
    url: 'https://opengameart.org/content/eyes-of-the-ocean',
  },
  'pirates-orchestra': {title: 'Pirate\'s Orchestra', composer: 'Dizzy Crow', url: 'https://opengameart.org/content/pirates-orchestra-208'},
  'mechanical-golem': {title: 'Mechanical Golem', composer: 'Umplix', url: 'https://opengameart.org/content/mechanical-golem'},
  'a-clockwork': {title: 'A Clockwork', composer: 'skrjablin', url: 'https://opengameart.org/content/a-clockwork'},
  'negev-fight': {
    title: 'Desert Calmness and Fighting (Negev Fight)',
    composer: 'Dizzy Crow',
    url: 'https://opengameart.org/content/desert-calmness-and-fighting-orchestral-141',
  },
  'osiris-tomb': {title: 'Osiris Tomb', composer: 'Bobjt', url: 'https://opengameart.org/content/osiris-tomb'},
};

interface IMusicGroup {
  readonly heading: string;
  readonly tracks: readonly {readonly track: MusicTrack, readonly role?: string}[];
}

/** The music credits, grouped by where each track plays: the menus and map, everyday battles, then each bounty's own. */
const MUSIC_GROUPS: readonly IMusicGroup[] = [
  {heading: 'Menus and map', tracks: [{track: 'menu'}, {track: 'map'}]},
  {heading: 'Battles', tracks: EVERYDAY_BATTLE_MUSIC.map((track) => ({track}))},
  ...BOUNTIES.filter((bounty) => bounty.music).map((bounty) => ({
    heading: bounty.boss.name,
    tracks: [
      ...(bounty.music?.elite ? [{role: 'Elite', track: bounty.music.elite}] : []),
      ...(bounty.music?.boss ? [{role: 'Boss', track: bounty.music.boss}] : []),
    ],
  })),
];

function Link({href, children}: {href: string, children: ReactNode}) {
  return <a href={href} target='_blank' rel='noopener noreferrer'>{children}</a>;
}

/**
 * The credits: who made the game, and where its art, music, sounds and icons
 * came from. Closes with its close button, Escape, a click outside it, or Tab
 * moving focus out of it.
 */
export function CreditsPanel({onClose, returnFocus}: {onClose: () => void, returnFocus?: RefObject<HTMLElement | null>}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  useModal(dialogRef, {onClose, initialFocus: closeRef, returnFocus});

  return (
    <div
      ref={dialogRef}
      className='credits-backdrop'
      role='dialog'
      aria-modal='true'
      aria-labelledby='credits-title'
      onClick={(e) => { if (e.target === e.currentTarget) { onClose(); } }}
    >
      <section className='credits-panel'>
        <GameButton
          ref={closeRef}
          variant='icon'
          className='credits-close'
          aria-label='Close credits'
          onClick={() => { clickSound(); onClose(); }}
        >
          <Icon name='close'/>
        </GameButton>
        <h2 id='credits-title'>Dawnward</h2>
        <p className='credits-tagline'>A roguelike deck builder · Version {GAME_VERSION}</p>

        <dl className='credits-list'>
          <dt>Created by</dt>
          <dd>
            Jesse Hart
            <span className='credits-links'>
              <Link href={AUTHOR_URL}>@JESShEart on GitHub <Icon name='external'/></Link>
              <Link href={REPO_URL}>Source code <Icon name='external'/></Link>
            </span>
          </dd>

          <dt>Math version</dt>
          <dd>Made for Hart Math Tools, with math facts from its Fact Fluency tool.</dd>

          <dt>Built with</dt>
          <dd><Link href='https://www.anthropic.com/claude'>Claude</Link>, by Anthropic.</dd>

          <dt>Art</dt>
          <dd>Hero and enemy art and backgrounds generated from text-only prompts with Flux 3 Klein 5.6B.</dd>

          <dt>Music</dt>
          <dd>
            {MUSIC_GROUPS.map((group) => (
              <section key={group.heading} className='credits-music-group'>
                <h3>{group.heading}</h3>
                <ul className='credits-tracks'>
                  {group.tracks.map(({track, role}) => (
                    <li key={track}>
                      {role && <span className='credits-track-role'>{role}: </span>}
                      <Link href={TRACKS[track].url}>{TRACKS[track].title}</Link> by {TRACKS[track].composer}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            From <Link href='https://opengameart.org'>OpenGameArt</Link>, dedicated to the public domain
            under <Link href='https://creativecommons.org/publicdomain/zero/1.0/'>CC0 1.0</Link>.
          </dd>

          <dt>Sound effects</dt>
          <dd>Synthesized in code for this game.</dd>

          <dt>Icons</dt>
          <dd>
            <Link href='https://lucide.dev'>Lucide</Link>, ISC License, some derived
            from <Link href='https://feathericons.com'>Feather</Link>, MIT License.
          </dd>
        </dl>
      </section>
    </div>
  );
}

/**
 * The info button beside the music button, on the title screen. Pressing it
 * opens the credits.
 */
export default function CreditsControl() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <div className='credits-control'>
        <GameButton
          ref={buttonRef}
          variant='icon'
          className='credits-toggle'
          aria-label='Credits'
          aria-haspopup='dialog'
          {...tip('Who made the game, and where its art and music came from.', 'Credits', {place: 'side'})}
          onClick={() => { clickSound(); setOpen(true); }}
        >
          <Icon name='info'/>
        </GameButton>
      </div>
      {open && <CreditsPanel onClose={close} returnFocus={buttonRef}/>}
    </>
  );
}
