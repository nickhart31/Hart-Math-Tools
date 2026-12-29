// @vitest-environment jsdom
import {cleanup, render} from '@testing-library/react';
import HeroCrest from './hero-crest.component';
import {DUO_ART, HERO_ART} from './heroArt';

afterEach(cleanup);

/** The art each face in a crest is cut from. */
const backgrounds = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>('[style*="background-image"]')]
    .map((el) => el.style.backgroundImage.replace(/^url\("?|"?\)$/g, ''));

it('shows both partners of a duo, split in half, when no partner is picked', () => {
  const {container} = render(<HeroCrest heroId='oathbound'/>);
  expect(container.querySelector('.hero-crest-split')).not.toBeNull();
  expect(backgrounds(container)).toEqual(DUO_ART.oathbound.map((p) => p.art));
});

it('shows one partner of a duo when they are picked', () => {
  const {container} = render(<HeroCrest heroId='oathbound' partner='priestess'/>);
  expect(container.querySelector('.hero-crest-split')).toBeNull();
  expect(backgrounds(container)).toEqual([DUO_ART.oathbound[1].art]);
});

it('shows a solo hero\'s face whole', () => {
  const {container} = render(<HeroCrest heroId='rogue'/>);
  expect(container.querySelector('.hero-crest-split')).toBeNull();
  expect(backgrounds(container)).toEqual([HERO_ART.rogue]);
});

it('draws a smaller crest with the face framed the same, only smaller', () => {
  const {container} = render(<HeroCrest heroId='rogue' size={36}/>);
  const crest = container.querySelector<HTMLElement>('.hero-crest')!;
  expect([crest.style.width, crest.style.height]).toEqual(['36px', '36px']);
  const full = render(<HeroCrest heroId='rogue'/>).container.querySelector<HTMLElement>('.hero-crest')!;
  const half = (value: string) => value.split(' ').map((v) => (v === 'auto' ? v : `${parseFloat(v) / 2}px`)).join(' ');
  expect(crest.style.backgroundSize).toBe(half(full.style.backgroundSize));
  expect(crest.style.backgroundPosition).toBe(half(full.style.backgroundPosition));
});
