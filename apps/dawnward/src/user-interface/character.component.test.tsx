// @vitest-environment jsdom
import {cleanup, render, screen} from '@testing-library/react';
import {CharacterType, IdentifiedEnemy, IdentifiedHero} from '../engine/battle/ICharacter';
import {EffectType, IEffect} from '../engine/battle/IEffect';
import {StatusType} from '../engine/battle/IStatus';
import {cogwisp, enthralledSailor, overlord, siren} from '../engine/data/Enemies';
import CharacterComponent from './character.component';
import {HERO_ART, HERO_DAMAGED_ART} from './heroArt';

const hero = (health: number): IdentifiedHero =>
  ({id: 1, characterType: CharacterType.HERO, name: 'Rowan', health, maxHealth: 50});

const artSrc = () => (screen.getByAltText('Rowan') as HTMLImageElement).getAttribute('src');
const fadingSrc = () => document.querySelector('.art-fade-out img')?.getAttribute('src');

afterEach(cleanup);

describe('hero art at low health', () => {
  it('shows the usual art with no fade at first', () => {
    render(<CharacterComponent character={hero(50)} art={HERO_ART.rogue}/>);
    expect(artSrc()).toBe(HERO_ART.rogue);
    expect(fadingSrc()).toBeUndefined();
  });

  it('starts on the damaged art, with no fade, when the hero is already low', () => {
    render(<CharacterComponent character={hero(10)} art={HERO_ART.rogue}/>);
    expect(artSrc()).toBe(HERO_DAMAGED_ART.rogue);
    expect(fadingSrc()).toBeUndefined();
  });

  it('crossfades to the damaged art at 30% health and back when healed above it', () => {
    const {rerender} = render(<CharacterComponent character={hero(16)} art={HERO_ART.rogue}/>);
    rerender(<CharacterComponent character={hero(15)} art={HERO_ART.rogue}/>);
    expect(artSrc()).toBe(HERO_DAMAGED_ART.rogue);
    expect(fadingSrc()).toBe(HERO_ART.rogue);

    rerender(<CharacterComponent character={hero(20)} art={HERO_ART.rogue}/>);
    expect(artSrc()).toBe(HERO_ART.rogue);
    expect(fadingSrc()).toBe(HERO_DAMAGED_ART.rogue);
  });
});

describe('summoned and defeated enemies', () => {
  const boss = (health: number): IdentifiedEnemy => ({...overlord, id: 2, health});
  const wisp: IdentifiedEnemy = {...cogwisp, arrivedOnTurn: 2, boundTo: 2, id: 3, name: 'Cogwisp 1'};
  const classes = () => document.querySelector('.character')!.classList;

  it('a tethered summon shows a Tethered chip and slides in', () => {
    render(<CharacterComponent character={wisp} summoner={boss(100)}/>);
    expect(screen.getByText('Tethered')).toBeTruthy();
    expect(classes()).toContain('arriving');
    expect(classes()).not.toContain('leaving');
  });

  it('a tethered summon flees when its summoner falls', () => {
    render(<CharacterComponent character={wisp} summoner={boss(0)}/>);
    expect(classes()).toContain('defeated');
    expect(classes()).toContain('leaving');
  });

  it("a downed enemy, such as the Siren's sailor, stays slumped in the row, tethered, with no plan", () => {
    const sailor: IdentifiedEnemy = {...enthralledSailor, boundTo: 2, health: 0, id: 3, intent: enthralledSailor.intents![0]};
    render(<CharacterComponent character={sailor} summoner={{...siren, id: 2}} downed/>);
    expect(classes()).toContain('downed');
    expect(classes()).not.toContain('leaving');
    expect(screen.getByText('Tethered')).toBeTruthy();
    expect(document.querySelector('.intent')).toBeNull();
  });

  it('a defeated enemy leaves the row', () => {
    render(<CharacterComponent character={boss(0)}/>);
    expect(classes()).toContain('leaving');
    expect(classes()).not.toContain('arriving');
  });
});

describe('Trickster statuses', () => {
  it('draws a vanished hero as a ghost', () => {
    const vanished = {...hero(50), statuses: {[StatusType.VANISH]: 1}};
    const {container, rerender} = render(<CharacterComponent character={vanished} art={HERO_ART.trickster}/>);
    expect(container.querySelector('.character-vanished')).not.toBeNull();
    rerender(<CharacterComponent character={hero(50)} art={HERO_ART.trickster}/>);
    expect(container.querySelector('.character-vanished')).toBeNull();
  });
});

describe('ground shadows', () => {
  const shadows = () => [...document.querySelectorAll('.ground-shadow')];

  it('casts one shadow under a solo hero and one under an enemy', () => {
    render(<CharacterComponent character={hero(50)} art={HERO_ART.rogue}/>);
    render(<CharacterComponent character={{...overlord, id: 2}}/>);
    expect(shadows()).toHaveLength(2);
  });

  it('casts a shadow under each duo partner, which stays with them as the lead changes', () => {
    const duo = (lead: string): IdentifiedHero => ({...hero(50), lead});
    const {rerender} = render(<CharacterComponent character={duo('paladin')} art={HERO_ART.oathbound}/>);
    const places = () => shadows().map((s) => [...s.classList].filter((c) => c.startsWith('duo-')));
    expect(places()).toEqual([['duo-shadow', 'duo-front'], ['duo-shadow', 'duo-back']]);

    rerender(<CharacterComponent character={duo('priestess')} art={HERO_ART.oathbound}/>);
    expect(places()).toEqual([['duo-shadow', 'duo-back'], ['duo-shadow', 'duo-front']]);
  });
});

describe('a duo partner acting from behind', () => {
  const duo: IdentifiedHero = {...hero(50), lead: 'paladin', partners: ['paladin', 'priestess']};
  const pictures = () => [...document.querySelectorAll('.duo-art > .duo-partner')];
  const strike = {amount: 6, effectType: EffectType.DAMAGE_TARGET, sourceId: 1, targetId: 2, startsAction: true} as IEffect;

  it('steps out from the back, and only they lunge, while their card plays; the lead stays in front', () => {
    const {rerender} = render(
      <CharacterComponent character={duo} art={HERO_ART.oathbound} actor='priestess' effect={strike} effectKey={1}/>,
    );
    const [paladin, priestess] = pictures();
    expect([...paladin.classList]).toEqual(['duo-partner', 'duo-front']);
    expect([...priestess.classList]).toEqual(['duo-partner', 'duo-back', 'duo-acting']);
    expect(paladin.querySelector('img')!.className).toBe('');
    expect(priestess.querySelector('img')!.className).toBe('motion-lunge-right');

    // once the card is done she steps back, and her place is the same element, so she slides
    rerender(<CharacterComponent character={duo} art={HERO_ART.oathbound} effectKey={2}/>);
    expect(pictures()[1]).toBe(priestess);
    expect([...priestess.classList]).toEqual(['duo-partner', 'duo-back']);
  });

  it('moves both partners together when no partner is acting, such as when an enemy hits them', () => {
    const hit = {amount: 6, effectType: EffectType.DAMAGE_TARGET, sourceId: 2, targetId: 1, dealt: 6} as IEffect;
    render(<CharacterComponent character={duo} art={HERO_ART.oathbound} effect={hit} effectKey={1}/>);
    expect(pictures().map((p) => p.querySelector('img')!.className)).toEqual(['motion-hit', 'motion-hit']);
  });
});

