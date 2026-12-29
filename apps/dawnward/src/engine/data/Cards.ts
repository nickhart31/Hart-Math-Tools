import {CardType, ICard} from '../battle/ICard';
import {EffectType} from '../battle/IEffect';
import {StatusType} from '../battle/IStatus';

/*
 * Cards are saved by name, so a card's name must never change once released.
 * Any new card must also be added to ALL_CARDS below so saves can find it again.
 *
 * Each hero has its own basic attack and block. They work the same; only the
 * name and wording differ, to suit the hero. Effects always show the same icons
 * (a sword for damage, a shield for block), so one symbol means one thing.
 */

const damage = (amount: number) => ({amount, effectType: EffectType.DAMAGE_TARGET} as const);
const block = (amount: number) => ({amount, effectType: EffectType.BLOCK_TARGET} as const);
const status = (status: StatusType, amount: number) => ({amount, effectType: EffectType.APPLY_STATUS, status} as const);
const draw = {effectType: EffectType.DRAW_EFFECT} as const;
const heal = (amount: number) => ({amount, effectType: EffectType.HEAL_TARGET} as const);
/** Health the hero gives up to play the card: it skips block, as nothing can stop it. */
const sacrifice = (amount: number) => ({amount, effectType: EffectType.DAMAGE_TARGET, ignoresBlock: true, self: true} as const);
/** The reward weight of a card rewards should offer less often than the others in its pool. */
const SELDOM_OFFERED = 0.4;

// ---------------------------------------------------------------- Fighter

export const strike: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [damage(6)],
  heroClass: 'fighter',
  name: 'Strike',
};

export const defend: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [block(5)],
  heroClass: 'fighter',
  name: 'Defend',
};

export const sunder: ICard = {
  cardType: CardType.TARGETED,
  cost: 2,
  effectList: [damage(8), status(StatusType.VULNERABLE, 2)],
  heroClass: 'fighter',
  name: 'Sunder',
};

/**
 * Hits as hard as the fighter's block plus 3, then raises the shield for 3 more. It's worth a card
 * on its own, and it grows after Defend or Shield Wall, or another Slam.
 */
export const shieldSlam: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [{...damage(3), scaling: {amount: 1, per: 'block'}}, block(3)],
  heroClass: 'fighter',
  name: 'Shield Slam',
};

export const heavyBlow: ICard = {
  cardType: CardType.TARGETED,
  cost: 2,
  effectList: [damage(16)],
  heroClass: 'fighter',
  name: 'Heavy Blow',
};

export const shieldWall: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 2,
  effectList: [block(17)],
  heroClass: 'fighter',
  name: 'Shield Wall',
};

export const shieldBash: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [damage(6), block(6)],
  heroClass: 'fighter',
  name: 'Shield Bash',
};

export const quake: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 2,
  effectList: [
    {...damage(10), allEnemies: true},
    {...status(StatusType.VULNERABLE, 2), allEnemies: true},
  ],
  heroClass: 'fighter',
  name: 'Quake',
  rarity: 'rare',
};

// ---------------------------------------------------------------- Rogue

export const shoot: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [damage(6)],
  flavor: 'Loose an arrow for 6 damage.',
  heroClass: 'rogue',
  name: 'Shoot',
};

export const evade: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [block(5)],
  flavor: 'Slip out of harm\'s way. Gain 5 block.',
  heroClass: 'rogue',
  name: 'Evade',
};

/** An arrow that also leaves poison behind: multi-hit cards get more out of it with every hit. */
const poisonedArrow = (amount: number) => ({...damage(amount), onHit: {amount: 1, status: StatusType.POISON}});

export const twinShot: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [poisonedArrow(3), poisonedArrow(3)],
  flavor: 'Loose two poisoned arrows: 3 damage and 1 Poison each.',
  heroClass: 'rogue',
  name: 'Twin Shot',
  volley: true,
};

export const poisonArrow: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [damage(3), status(StatusType.POISON, 3)],
  flavor: 'Loose a poisoned arrow for 3 damage.',
  heroClass: 'rogue',
  name: 'Poison Arrow',
};

export const toxicDart: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [status(StatusType.POISON, 5)],
  heroClass: 'rogue',
  name: 'Toxic Dart',
};

export const venomStrike: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [damage(5), status(StatusType.POISON, 2)],
  heroClass: 'rogue',
  name: 'Venom Strike',
};

/** Best played last: every card before it this turn adds 2 damage. */
export const flurry: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [{...damage(3), scaling: {amount: 2, per: 'cardPlayed'}}],
  flavor: 'Deal 3 damage, plus 2 for each other card played this turn.',
  heroClass: 'rogue',
  name: 'Flurry',
};

/** Before a multi-hit card: every hit gains the bonus. */
export const sharpen: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 0,
  effectList: [status(StatusType.SHARPEN, 2)],
  heroClass: 'rogue',
  name: 'Sharpen',
};

/** Four poisoned arrows, each at a random enemy; the same enemy can be hit more than once. */
const stormArrow = {...poisonedArrow(3), randomTarget: true};

export const arrowStorm: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [stormArrow, stormArrow, stormArrow, stormArrow],
  flavor: 'Loose four poisoned arrows at random enemies: 3 damage and 1 Poison each.',
  heroClass: 'rogue',
  name: 'Arrow Storm',
  rarity: 'rare',
  volley: true,
};

// ---------------------------------------------------------------- Sorceress

export const arcaneBolt: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [damage(6)],
  flavor: 'Hurl a bolt of arcane force for 6 damage.',
  heroClass: 'sorceress',
  name: 'Arcane Bolt',
};

export const ward: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [block(5)],
  flavor: 'Raise a shimmering ward. Gain 5 block.',
  heroClass: 'sorceress',
  name: 'Ward',
};

/** Time magic: big damage that lands next turn, so it rewards planning ahead. */
export const delayedBlast: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [status(StatusType.BLAST, 13)],
  heroClass: 'sorceress',
  name: 'Delayed Blast',
};

/**
 * Time magic: see two turns ahead for the rest of the fight. After its first play it is only a
 * card draw, so rewards offer it less often than other cards.
 */
export const foresight: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 0,
  effectList: [{effectType: EffectType.FORESIGHT}, draw],
  heroClass: 'sorceress',
  name: 'Foresight',
  rewardWeight: SELDOM_OFFERED,
};

export const hobble: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [damage(4), status(StatusType.WEAK, 2)],
  heroClass: 'sorceress',
  name: 'Hobble',
};

export const hex: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [status(StatusType.WEAK, 2), status(StatusType.VULNERABLE, 2)],
  heroClass: 'sorceress',
  name: 'Hex',
};

export const chainLightning: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 2,
  effectList: [{...damage(7), allEnemies: true}],
  flavor: 'Lightning leaps between foes. Deal 7 damage to every enemy.',
  heroClass: 'sorceress',
  name: 'Chain Lightning',
};

export const meteor: ICard = {
  cardType: CardType.TARGETED,
  cost: 2,
  effectList: [status(StatusType.BLAST, 30)],
  heroClass: 'sorceress',
  name: 'Meteor',
  rarity: 'rare',
};

export const hexStorm: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [{...status(StatusType.WEAK, 2), allEnemies: true}, {...status(StatusType.VULNERABLE, 2), allEnemies: true}],
  heroClass: 'sorceress',
  name: 'Hex Storm',
  rarity: 'rare',
};

// ---------------------------------------------------------------- Trickster

export const wandFlick: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [damage(6)],
  flavor: 'Flick a spark from your wand for 6 damage.',
  heroClass: 'trickster',
  name: 'Wand Flick',
};

export const sidestep: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [block(5)],
  flavor: 'Twirl out of the way. Gain 5 block.',
  heroClass: 'trickster',
  name: 'Sidestep',
};

/** A confused enemy may hit you, another enemy or itself, so it is best on the enemy that hits hardest. */
export const befuddle: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [damage(3), status(StatusType.CONFUSE, 1)],
  heroClass: 'trickster',
  name: 'Befuddle',
};

export const pieInTheFace: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [damage(5), status(StatusType.WEAK, 1)],
  heroClass: 'trickster',
  name: 'Pie in the Face',
};

export const jugglingKnives: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [damage(3), damage(3), damage(3)],
  flavor: 'Juggle three knives at an enemy: 3 damage each.',
  heroClass: 'trickster',
  name: 'Juggling Knives',
};

export const smokeAndMirrors: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 2,
  effectList: [block(6), {...status(StatusType.CONFUSE, 1), allEnemies: true}],
  heroClass: 'trickster',
  name: 'Smoke and Mirrors',
};

/** Disappear for a turn: a way out from under the biggest hit, once a fight. */
export const vanish: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 2,
  effectList: [status(StatusType.VANISH, 1)],
  exhaust: true,
  heroClass: 'trickster',
  name: 'Vanish',
  rarity: 'rare',
};

export const massHysteria: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 2,
  effectList: [{...status(StatusType.CONFUSE, 2), allEnemies: true}],
  heroClass: 'trickster',
  name: 'Mass Hysteria',
  rarity: 'rare',
};

/*
 * Tricks come out of the Bag of Tricks during a fight. They cost nothing and are Ethereal:
 * gone once they leave the hand, so they never join the deck and are never saved.
 */
const trick = {cost: 0, ethereal: true, heroClass: 'trickster'} as const;

export const TRICKS: readonly ICard[] = [
  {...trick, cardType: CardType.TARGETED, effectList: [damage(8)], name: 'Firecracker'},
  {...trick, cardType: CardType.UN_TARGETED, effectList: [block(8)], name: 'Smoke Bomb'},
  {...trick, cardType: CardType.TARGETED, effectList: [status(StatusType.WEAK, 2)], name: 'Pocket Sand'},
  {...trick, cardType: CardType.TARGETED, effectList: [status(StatusType.VULNERABLE, 2)], name: 'Flash Powder'},
  {...trick, cardType: CardType.TARGETED, effectList: [status(StatusType.CONFUSE, 1)], name: 'Rubber Chicken'},
  {...trick, cardType: CardType.UN_TARGETED, effectList: [draw, draw], name: 'Rabbit from a Hat'},
];

/**
 * Pick 1 of 3 tricks, for free. Best played first, so the trick can be played the same turn.
 * A free card every time it's drawn is strong, so rewards offer it less often than other cards.
 */
export const bagOfTricks: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 0,
  effectList: [{choices: 3, effectType: EffectType.CHOOSE_CARD, from: TRICKS}],
  heroClass: 'trickster',
  name: 'Bag of Tricks',
  rewardWeight: SELDOM_OFFERED,
};

// ---------------------------------------------------------------- Brawler

export const punch: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [damage(6)],
  flavor: 'Throw a punch for 6 damage.',
  heroClass: 'brawler',
  name: 'Punch',
};

export const duck: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [block(5)],
  flavor: 'Duck under a swing. Gain 5 block.',
  heroClass: 'brawler',
  name: 'Duck',
};

/** Drunk adds to every hit and wears off a point a turn, so the Brawler keeps drinking to stay strong. */
export const ale: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [status(StatusType.DRUNK, 2)],
  flavor: 'Down an ale. Gain 2 Drunk.',
  heroClass: 'brawler',
  name: 'Ale',
};

/** Three wild swings at random enemies. Drunk adds to each one. */
const wildSwing = {...damage(2), maxAmount: 5, randomTarget: true};

export const brawl: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [wildSwing, wildSwing, wildSwing],
  flavor: 'Swing wildly three times: 2 to 5 damage each, at random enemies.',
  heroClass: 'brawler',
  name: 'Brawl',
};

/** The more enemies crowd him, the harder he digs in. */
export const backToTheWall: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [{...block(4), scaling: {amount: 3, per: 'enemy'}}],
  heroClass: 'brawler',
  name: 'Back to the Wall',
};

export const chairSwing: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 2,
  effectList: [{...damage(6), allEnemies: true}],
  flavor: 'Swing a bar stool through the crowd. Deal 6 damage to every enemy.',
  heroClass: 'brawler',
  name: 'Chair Swing',
};

/**
 * Free, so it's used up once played: if it went back to the discard pile, a deck of them could
 * draw each other forever, for as much Drunk as the hero liked.
 */
export const hairOfTheDog: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 0,
  effectList: [status(StatusType.DRUNK, 1), draw],
  exhaust: true,
  heroClass: 'brawler',
  name: 'Hair of the Dog',
};

/** One hit per Drunk, so it's the finisher after a few rounds. Used up once played: it's the last call. */
export const lastCall: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [{...damage(3), randomTarget: true, repeatPer: StatusType.DRUNK}],
  exhaust: true,
  heroClass: 'brawler',
  name: 'Last Call',
  rarity: 'rare',
};

export const kegStand: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [status(StatusType.DRUNK, 5)],
  exhaust: true,
  flavor: 'Drink straight from the keg. Gain 5 Drunk.',
  heroClass: 'brawler',
  name: 'Keg Stand',
  rarity: 'rare',
};

// ---------------------------------------------------------------- Oathbound

/*
 * A paladin and a priestess who share one life and take turns in front. Paladin attacks hit hard and
 * cost him health; Priestess cards are softer but heal. A flip card plays the side of whoever leads,
 * and neither side is simply better: the Paladin's hits harder and costs health, the Priestess's
 * is softer and heals. Either partner's own cards can be played whoever leads, and Teamwork (see
 * BattleService) rewards playing the two partners' cards in turn. Trade Places swaps them mid-turn
 * without breaking it.
 */
const paladin = {heroClass: 'oathbound', partner: 'paladin'} as const;
const priestess = {heroClass: 'oathbound', partner: 'priestess'} as const;

export const oathStrike: ICard = {
  ...paladin,
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [damage(6)],
  flavor: 'Strike with the oath-blessed mace for 6 damage.',
  name: 'Oath Strike',
};

export const blessedAegis: ICard = {
  ...priestess,
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [block(5)],
  flavor: 'Raise an aegis of holy light. Gain 5 block.',
  name: 'Blessed Aegis',
};

/** The duo's signature: the Paladin's side hits hard and costs him; the Priestess's is softer and heals. */
export const judgment: ICard = {
  ...paladin,
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [damage(10), sacrifice(1)],
  flip: {effectList: [damage(7), heal(2)], partner: 'priestess'},
  name: 'Judgment',
};

export const guardiansVow: ICard = {
  ...paladin,
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [block(10)],
  flip: {effectList: [block(6), heal(1)], partner: 'priestess'},
  name: 'Guardian\'s Vow',
};

export const holyFire: ICard = {
  ...paladin,
  cardType: CardType.UN_TARGETED,
  cost: 2,
  effectList: [{...damage(10), allEnemies: true}, sacrifice(2)],
  flip: {effectList: [{...damage(7), allEnemies: true}, heal(3)], partner: 'priestess'},
  name: 'Holy Fire',
};

export const recklessCharge: ICard = {
  ...paladin,
  cardType: CardType.TARGETED,
  cost: 2,
  effectList: [damage(18), sacrifice(3)],
  name: 'Reckless Charge',
};

export const martyrsCleave: ICard = {
  ...paladin,
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [{...damage(7), allEnemies: true}, sacrifice(2)],
  name: 'Martyr\'s Cleave',
};

export const smite: ICard = {
  ...priestess,
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [damage(6), heal(2)],
  flavor: 'Call down holy light on an enemy for 6 damage.',
  name: 'Smite',
};

export const blessing: ICard = {
  ...priestess,
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [block(4), heal(2), draw],
  name: 'Blessing',
};

export const radiance: ICard = {
  ...priestess,
  cardType: CardType.UN_TARGETED,
  cost: 2,
  effectList: [{...damage(5), allEnemies: true}, {...status(StatusType.WEAK, 1), allEnemies: true}, heal(2)],
  flavor: 'A blinding flash of dawn. Deal 5 damage to every enemy.',
  name: 'Radiance',
};

/**
 * The partner behind steps in front at once, so the hand flips to their side, with energy to spend
 * on it. It keeps Teamwork going (see BattleService.keepsTeamwork). Used up once played.
 */
export const tradePlaces: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 0,
  effectList: [{effectType: EffectType.SWAP_LEAD}, {amount: 2, effectType: EffectType.GAIN_ENERGY}, draw],
  exhaust: true,
  heroClass: 'oathbound',
  name: 'Trade Places',
  rarity: 'rare',
};

export const wrathOfDawn: ICard = {
  ...paladin,
  cardType: CardType.TARGETED,
  cost: 2,
  effectList: [damage(24), sacrifice(5)],
  flip: {effectList: [damage(12), heal(5)], partner: 'priestess'},
  name: 'Wrath of Dawn',
  rarity: 'rare',
};

export const sanctuary: ICard = {
  ...priestess,
  cardType: CardType.UN_TARGETED,
  cost: 2,
  effectList: [block(12), heal(6)],
  exhaust: true,
  name: 'Sanctuary',
  rarity: 'rare',
};

// ---------------------------------------------------------------- Any hero

export const quickJab: ICard = {
  cardType: CardType.TARGETED,
  cost: 0,
  effectList: [damage(4)],
  name: 'Quick Jab',
};

export const secondWind: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [block(4), draw],
  name: 'Second Wind',
};

export const brace: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [block(7)],
  name: 'Brace',
};

export const keenEdge: ICard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [damage(10)],
  name: 'Keen Edge',
  rarity: 'rare',
};

export const bulwark: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [block(12)],
  name: 'Bulwark',
  rarity: 'rare',
};

// ---------------------------------------------------------------- Curses

/*
 * Curses are junk that enemies shuffle into the hero's draw pile during a fight. They do nothing
 * but take up a draw, and cost energy to clear out. They never join the deck and are never saved.
 */

/** The Bog Witch's curse. */
export const bogCurse: ICard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  curse: true,
  effectList: [],
  exhaust: true,
  name: 'Bog Curse',
};

// ---------------------------------------------------------------- Decks and pools

const basics = (attack: ICard, guard: ICard, ...signatures: ICard[]): ICard[] => [
  attack, attack, attack, attack,
  guard, guard, guard, guard,
  ...signatures,
];

export const FIGHTER_DECK = basics(strike, defend, sunder, shieldSlam);
export const ROGUE_DECK = basics(shoot, evade, twinShot, poisonArrow);
export const SORCERESS_DECK = basics(arcaneBolt, ward, delayedBlast, foresight);
export const TRICKSTER_DECK = basics(wandFlick, sidestep, bagOfTricks, befuddle);
export const BRAWLER_DECK = basics(punch, duck, ale, brawl);
export const OATHBOUND_DECK = basics(oathStrike, blessedAegis, judgment, guardiansVow);

/** Class cards each hero can win after a fight. */
export const FIGHTER_CARDS = [sunder, shieldSlam, heavyBlow, shieldWall, shieldBash];
export const ROGUE_CARDS = [twinShot, poisonArrow, toxicDart, venomStrike, flurry, sharpen];
export const SORCERESS_CARDS = [delayedBlast, foresight, hobble, hex, chainLightning];
export const TRICKSTER_CARDS = [bagOfTricks, befuddle, pieInTheFace, jugglingKnives, smokeAndMirrors];
export const BRAWLER_CARDS = [ale, brawl, backToTheWall, chairSwing, hairOfTheDog];
export const OATHBOUND_CARDS = [judgment, guardiansVow, holyFire, recklessCharge, martyrsCleave, smite, blessing, radiance];

/** Cards any hero can win. */
export const NEUTRAL_CARDS = [quickJab, secondWind, brace];

/** Stronger cards an elite fight can offer. */
export const NEUTRAL_RARES = [keenEdge, bulwark];
export const FIGHTER_RARES = [quake];
export const ROGUE_RARES = [arrowStorm];
export const SORCERESS_RARES = [meteor, hexStorm];
export const TRICKSTER_RARES = [vanish, massHysteria];
export const BRAWLER_RARES = [lastCall, kegStand];
export const OATHBOUND_RARES = [tradePlaces, wrathOfDawn, sanctuary];

/** Every card in the game, so a save can store card names and find the cards again. */
export const ALL_CARDS = [...new Set([
  ...FIGHTER_DECK, ...ROGUE_DECK, ...SORCERESS_DECK, ...TRICKSTER_DECK, ...BRAWLER_DECK, ...OATHBOUND_DECK,
  ...FIGHTER_CARDS, ...ROGUE_CARDS, ...SORCERESS_CARDS, ...TRICKSTER_CARDS, ...BRAWLER_CARDS, ...OATHBOUND_CARDS,
  ...NEUTRAL_CARDS, ...NEUTRAL_RARES,
  ...FIGHTER_RARES, ...ROGUE_RARES, ...SORCERESS_RARES, ...TRICKSTER_RARES, ...BRAWLER_RARES, ...OATHBOUND_RARES,
])];
