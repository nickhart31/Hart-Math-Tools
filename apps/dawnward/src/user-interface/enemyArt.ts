import {CSSProperties} from 'react';
import {IArtFit, NO_FIT} from './artFit';

const files = import.meta.glob<string>('./enemies/*.webp', {eager: true, import: 'default', query: '?url'});

/**
 * Full-body art for each enemy, by id: enemies/<id>.webp, where the id is the
 * enemy's name in lower case (raider.webp for the Raider). Drop a file in and
 * it is used. Every enemy has art, which a test checks; a new one without art
 * yet shows a plain silhouette.
 */
export const ENEMY_ART: {[id: string]: string} = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.replace(/^.*\/(.+)\.webp$/, '$1'), url]),
);

/** The art id for an enemy name, ignoring the number a repeated enemy gets ("Cogwisp 2" → "cogwisp"). */
export const enemyArtId = (name: string): string => name.replace(/\s+\d+$/, '').trim().toLowerCase().replace(/\s+/g, '-');

/** A plain hooded silhouette, for an enemy whose art hasn't been made yet. */
const SILHOUETTE = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 100">'
  + '<path fill="#1c1410" fill-opacity="0.85" d="M25 4c-8 0-12 7-12 14 0 6 3 10 6 12-9 3-14 10-15 22'
  + 'L2 96h46l-2-44c-1-12-6-19-15-22 3-2 6-6 6-12 0-7-4-14-12-14z"/>'
  + '</svg>',
);

/** Enemies drawn with another's art, by id: a Hellpup is a young Hellhound, drawn smaller. */
export const SHARED_ART: {[id: string]: string} = {hellpup: 'hellhound'};

/** Art for an enemy, by its name, or a silhouette. */
export const enemyArt = (name: string): string => {
  const id = enemyArtId(name);
  return ENEMY_ART[SHARED_ART[id] ?? id] ?? SILHOUETTE;
};

/** Elites and bosses, who fight alone: drawn larger than everyone else, rising into the space above them. */
const LARGE = new Set([
  'warlord', 'overlord', 'mire-troll', 'bog-witch', 'ice-wraith', 'frost-giant',
  'siren', 'drowned-captain', 'iron-golem', 'clockwork-tyrant', 'sand-wyrm', 'tomb-king',
]);

export const enemyIsLarge = (name: string): boolean => LARGE.has(enemyArtId(name));

/** Small enemies, such as the boss's summoned Hellpups: beside a large enemy they take a narrower slot, so the row still fits. */
const SMALL = new Set(['cogwisp', 'hellpup']);

export const enemyIsSmall = (name: string): boolean => SMALL.has(enemyArtId(name));

/** Art that needs tuning; see IArtFit. */
const FIT: {[id: string]: Partial<IArtFit>} = {
  // standing tall with his feet apart, the front boot to the right
  raider: {shadowX: 45, shadowY: 30},
  // his back foot is planted well above the front one, so the shadow rises to sit under both
  brute: {shadowX: 90, shadowY: 30, shadowWidth: 1.25},
  // the robe's hem flares out above the art's bottom edge
  hexer: {shadowY: 18},
  // a touch smaller so it can fly higher with its wings clear of its name
  stinger: {scale: 0.85, lift: 110},
  // the same wide stance as the Raider, the back foot planted well above the front one: the shadow rises
  // and reaches from the back foot to the front one
  skeleton: {shadowX: 45, shadowY: 32, shadowWidth: 1.15},
  // a small swarm machine, flying at about the hero's chest height
  cogwisp: {scale: 0.72, lift: 240},
  // a wide stance: the shadow reaches from the back boot to the front one
  warlord: {shadowX: 60, shadowY: 20, shadowWidth: 1.25},
  // hunched mid-stride, the back foot raised behind the front one: the shadow rises to sit under both
  zombie: {shadowY: 25, shadowWidth: 1.2},
  // mid-lunge, long and low: its front paws reach the art's bottom edge and its hind paws stop about 205px
  // above it, so it is set lower by half that gap (lift does not grow with scale, so the gap is scaled first). The
  // ground line then runs between its front and hind paws, and the shadow on it stretches under all four
  hellhound: {scale: 0.85, lift: -87, shadowWidth: 1.4},
  // a young Hellhound: the same art, much smaller, set lower by the same share of its height
  hellpup: {scale: 0.6, lift: -61, shadowWidth: 1.4},
  // the boss: his art is already wide, so a little less growth keeps his head clear of his name
  overlord: {scale: 1.12, shadowX: 0, shadowY: 46, shadowWidth: 1.2},
  // hunched and broad: a little less growth keeps his mossy back clear of his name. His back foot is planted
  // well above the front one, so the shadow rises to sit under both and reaches back to the anchor's tip
  'mire-troll': {scale: 1.12, shadowX: 20, shadowY: 26, shadowWidth: 1.5},
  // tall and slender: less growth keeps her face below her name and statuses (her antlers and staff may rise behind them),
  // and her gown pools on the ground around her bare feet
  'bog-witch': {scale: 1.15, shadowX: -20, shadowY: 20, shadowWidth: 1.2},
  // floats on the wisp of its tail just above the ground: tall art, so it sits lower than a usual flier to keep its hood clear of its name
  'ice-wraith': {scale: 1.1, lift: -80, shadowX: 60},
  // a giant: as big as the boss's art allows with his crown clear of his name
  'frost-giant': {scale: 1.15, shadowX: 10, shadowY: 10, shadowWidth: 1.3},
  // hunched mid-shuffle, his back foot about 100px above the front one: set lower by half that, so the ground
  // line runs between his feet, with the shadow on it reaching from one foot to the other
  'drowned-sailor': {lift: -50, shadowX: 70, shadowWidth: 1.05},
  // mid-lunge with his spear, the back foot raised: the shadow rises to sit under both bare feet
  'enthralled-sailor': {shadowX: 70, shadowY: 30},
  // she sits coiled on a rock, which is her ground: a little smaller and set lower, nearer the front, with the shadow under its base
  siren: {scale: 1.1, shadowY: -16, shadowWidth: 1.25, lift: -40},
  // he stands in the puddle he drips: a little smaller, so his hat clears his name; the shadow sits under the puddle
  'drowned-captain': {scale: 1.1, shadowY: 18, shadowWidth: 1.15},
  // standing at ease with his halberd, the front boot to the right and a little lower
  'gear-knight': {shadowX: 60, shadowY: 14},
  // a wide stance on block feet: the shadow reaches from the back foot to the front one
  'iron-golem': {scale: 1.15, shadowX: 40, shadowY: 4, shadowWidth: 1.15},
  // his cape and sceptre make his art wide: a little less growth keeps him in his slot, and the shadow sits under his boots
  'clockwork-tyrant': {scale: 1.1, shadowX: 30, shadowY: 14, shadowWidth: 1.2},
  // mid-stride, the back foot raised behind the front one: set a little lower, so the shadow sits under both feet
  mummy: {shadowX: 100, shadowY: 14, shadowWidth: 1.1, lift: -24},
  // standing tall with his crook, his sandals a little right of the middle
  'tomb-king': {scale: 1.2, shadowX: 40, shadowY: 10},
  // bursts out of a mound of sand, as wide as the art: set lower, the mound spilling a little past the hero's feet, with
  // the shadow spread under it
  'sand-wyrm': {scale: 1.1, shadowY: -20, shadowWidth: 1.6, lift: -60},
};

/** How to draw an enemy's art: its size and where its shadow falls. */
export const enemyFit = (name: string): IArtFit => ({
  ...NO_FIT,
  scale: enemyIsLarge(name) ? 1.3 : 1,
  ...FIT[enemyArtId(name)],
});

/** Enemies drawn in the air: they hover above the ground, over a smaller, fainter shadow. */
const FLYING = new Set(['stinger', 'cogwisp', 'ice-wraith']);

export const enemyFlies = (name: string): boolean => FLYING.has(enemyArtId(name));

/**
 * Where a boss's head and shoulders sit in their art, for the round portrait on the map and the
 * bounty board: the art's height against the portrait, and how far its left and top edges sit
 * from the portrait's, all in % of the portrait. Left out, the Overlord's framing.
 */
interface IPortraitFrame {
  readonly height: number;
  readonly left: number;
  readonly top: number;
}

const PORTRAIT: {[id: string]: IPortraitFrame} = {
  overlord: {height: 270, left: -80, top: 3},
  'bog-witch': {height: 330, left: -32, top: -14},
  'frost-giant': {height: 300, left: -42, top: 4},
  'drowned-captain': {height: 300, left: -45, top: 2},
  'clockwork-tyrant': {height: 300, left: -110, top: 0},
  'tomb-king': {height: 320, left: -60, top: 2},
};

/** The CSS variables boss-portrait.component.css reads to frame a boss's art. */
export const portraitStyle = (name: string): CSSProperties => {
  const {height, left, top} = PORTRAIT[enemyArtId(name)] ?? PORTRAIT.overlord;
  return {'--portrait-art-height': `${height}%`, '--portrait-art-left': `${left}%`, '--portrait-art-top': `${top}%`} as CSSProperties;
};
