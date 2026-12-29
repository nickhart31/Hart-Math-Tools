import {CSSProperties} from 'react';
import {IArtFit, NO_FIT} from './artFit';
import fighter from './hero-fighter.webp';
import rogue from './hero-rogue.webp';
import sorceress from './hero-sorceress.webp';
import trickster from './hero-trickster.webp';
import brawler from './hero-brawler.webp';
import fighterDamaged from './hero-fighter-damaged.webp';
import rogueDamaged from './hero-rogue-damaged.webp';
import sorceressDamaged from './hero-sorceress-damaged.webp';
import tricksterDamaged from './hero-trickster-damaged.webp';
import brawlerDamaged from './hero-brawler-damaged.webp';
import paladin from './hero-paladin.webp';
import priestess from './hero-priestess.webp';
import paladinDamaged from './hero-paladin-damaged.webp';
import priestessDamaged from './hero-priestess-damaged.webp';

/**
 * Full-body art for each hero id, used on hero select, the map, the camp and in battle. A duo hero's
 * art is their first partner's, and HeroImage draws both partners from DUO_ART.
 */
export const HERO_ART: {[heroId: string]: string} = {
  fighter,
  rogue,
  sorceress,
  trickster,
  brawler,
  oathbound: paladin,
};

/**
 * Each hero's most beaten-up look, drawn to line up with their usual art (same size and
 * framing), shown in battle, on the map and at the camp once their health is low.
 */
export const HERO_DAMAGED_ART: {[heroId: string]: string} = {
  fighter: fighterDamaged,
  rogue: rogueDamaged,
  sorceress: sorceressDamaged,
  trickster: tricksterDamaged,
  brawler: brawlerDamaged,
  oathbound: paladinDamaged,
};

/** One partner of a duo hero: their id (as on their cards and in battle) and their art. */
export interface IPartnerArt {
  readonly id: string;
  readonly art: string;
  /** Their most beaten-up look, lined up with their usual art. Missing means they keep their usual art. */
  readonly damaged?: string;
  /** Where their face sits for a round crest; see IHeroLook. */
  readonly crest: readonly [number, number];
  /** Where their own ground shadow sits under their feet, as for a solo hero (see IArtFit). */
  readonly shadow?: Partial<Pick<IArtFit, 'shadowX' | 'shadowY' | 'shadowWidth'>>;
}

/** A duo hero's partners, in the order they lead (the same order as the hero's partners). */
export const DUO_ART: {[heroId: string]: readonly IPartnerArt[]} = {
  oathbound: [
    // boots span x 128-422 of the 499px art, the back one planted 30px above the front:
    // a shadow as wide as a solo hero's under both, raised between them
    {art: paladin, crest: [-180, -24], damaged: paladinDamaged, id: 'paladin', shadow: {shadowX: 22, shadowY: 14, shadowWidth: 1}},
    // boots span x 211-300 of the 496px art under a wider hem: a narrow shadow centered on the boots, raised the same
    {art: priestess, crest: [-182, -84], damaged: priestessDamaged, id: 'priestess', shadow: {shadowX: 8, shadowY: 14, shadowWidth: 0.65}},
  ],
};

/** Every picture of a hero, both partners of a duo included, clean or damaged. */
export const heroArtFiles = (heroId: string, look: 'clean' | 'damaged'): string[] => {
  const own = look === 'clean' ? HERO_ART[heroId] : HERO_DAMAGED_ART[heroId];
  const partners = (DUO_ART[heroId] ?? []).map((p) => (look === 'clean' ? p.art : p.damaged ?? p.art));
  return [...new Set([own, ...partners].filter((url): url is string => !!url))];
};

/** At or below this share of max health a hero shows their damaged art. */
export const LOW_HEALTH_FRACTION = 0.3;

export const isLowHealth = (health: number, maxHealth: number): boolean =>
  maxHealth > 0 && health <= maxHealth * LOW_HEALTH_FRACTION;

/** Art for a hero id, falling back to the fighter for an id with no art. */
export const heroArt = (heroId: string | undefined): string => (heroId && HERO_ART[heroId]) || fighter;

/** The hero id an art file belongs to, clean or damaged. */
const heroIdOf = (art: string): string | undefined =>
  Object.keys(HERO_ART).find((id) => HERO_ART[id] === art || HERO_DAMAGED_ART[id] === art);

/**
 * A hero's art as their health stands: the damaged look at low health, otherwise their usual art.
 * Takes either of the hero's arts, such as the usual art a battle is given; art of no hero is returned as it is.
 */
export const artAtHealth = (art: string, health: number, maxHealth: number): string => {
  const heroId = heroIdOf(art);
  if (!heroId) { return art; }
  return isLowHealth(health, maxHealth) ? HERO_DAMAGED_ART[heroId] : HERO_ART[heroId];
};

/**
 * A duo hero's partners as the hero's art stands: both damaged once it shows the damaged look.
 * A solo hero's art, or art of no hero, has none.
 */
export const duoArt = (art: string): IPartnerArt[] | undefined => {
  const heroId = heroIdOf(art);
  const partners = heroId ? DUO_ART[heroId] : undefined;
  if (!heroId || !partners) { return undefined; }
  const damaged = art === HERO_DAMAGED_ART[heroId] && art !== HERO_ART[heroId];
  return partners.map((p) => ({...p, art: damaged ? p.damaged ?? p.art : p.art}));
};

/** Art that needs tuning, by hero id; see IArtFit. */
const HERO_FIT: {[heroId: string]: Partial<IArtFit>} = {
  // her boots are a little right of the picture's middle
  fighter: {shadowX: 20},
  // her feet are left of the picture's middle
  rogue: {shadowX: -40},
  // a wide stance with the back boot planted higher: the shadow widens and rises to sit under both boots
  brawler: {shadowX: -20, shadowY: 28, shadowWidth: 1.5},
  // slight, on heeled feet set close together, a little left of the picture's middle: a small shadow just under them
  trickster: {shadowX: -16, shadowWidth: 0.6},
  // a duo's partners each cast their own shadow: see DUO_ART
};

/** How to draw a hero's art, found by the art itself, which is what a battle is given. */
export const heroFit = (art: string): IArtFit => {
  const heroId = heroIdOf(art);
  return {...NO_FIT, ...(heroId && HERO_FIT[heroId])};
};

/** How a hero's class is branded: an accent color and where their face sits for a round crest. */
export interface IHeroLook {
  readonly accent: string;
  /**
   * Background offset, in px, that centers the face in a 72px crest when the art is 720px tall.
   * A duo hero leaves it out: each partner has their own, in DUO_ART.
   */
  readonly crest?: readonly [number, number];
}

export const HERO_LOOK: {[heroId: string]: IHeroLook} = {
  fighter: {accent: '#d9534f', crest: [-131, -46]},
  rogue: {accent: '#5cb85c', crest: [-111, -16]},
  sorceress: {accent: '#a77bd6', crest: [-82, -43]},
  trickster: {accent: '#e0559b', crest: [-124, -46]},
  brawler: {accent: '#c0703a', crest: [-158, -150]},
  // the deep blue of his cape and her sash
  oathbound: {accent: '#3d6fd1'},
};

export const heroLook = (heroId: string | undefined): IHeroLook => (heroId && HERO_LOOK[heroId]) || HERO_LOOK.fighter;

/** The art and face offset for a hero's crest. A duo shows the partner asked for, or else the one who leads first. */
export const crestArt = (heroId: string, partnerId?: string): {art: string; crest: readonly [number, number]} => {
  const partners = DUO_ART[heroId];
  if (partners) { return partners.find((p) => p.id === partnerId) ?? partners[0]; }
  const look = HERO_LOOK[heroId] ? heroId : 'fighter';
  return {art: heroArt(look), crest: HERO_LOOK[look].crest ?? [0, 0]};
};

/** The CSS variable that carries a hero's class color, for a panel that shows their crest or class tag. */
export const classAccent = (heroId: string): CSSProperties => ({'--class-accent': heroLook(heroId).accent} as CSSProperties);
