import {CharacterType, IEnemyCharacter, IEnemyIntent} from '../battle/ICharacter';
import {EffectType} from '../battle/IEffect';
import {StatusType} from '../battle/IStatus';
import {bogCurse} from './Cards';

const attack = (name: string, amount: number): IEnemyIntent =>
  ({name, effectList: [{amount, effectType: EffectType.DAMAGE_TARGET}]});
const guard = (name: string, amount: number): IEnemyIntent =>
  ({name, effectList: [{amount, effectType: EffectType.BLOCK_TARGET}]});

const enemy = (name: string, health: number, intents: IEnemyIntent[]): IEnemyCharacter => ({
  characterType: CharacterType.ENEMY,
  health,
  intents,
  maxHealth: health,
  name,
});

export const raider = enemy('Raider', 24, [
  attack('Slash', 6),
  {name: 'Jab and Cover', effectList: [
    {amount: 3, effectType: EffectType.DAMAGE_TARGET},
    {amount: 4, effectType: EffectType.BLOCK_TARGET},
  ]},
]);

export const brute = enemy('Brute', 34, [
  guard('Brace', 6),
  attack('Crush', 10),
]);

export const stinger = enemy('Stinger', 18, [
  {name: 'Sting', effectList: [
    {amount: 2, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.POISON},
  ]},
  attack('Bite', 5),
]);

export const hexer = enemy('Hexer', 26, [
  {name: 'Curse', effectList: [
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
    {amount: 5, effectType: EffectType.BLOCK_TARGET},
  ]},
  attack('Bolt', 7),
  {name: 'Expose', effectList: [
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.VULNERABLE},
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
  ]},
]);

/** A little flying clockwork orb with a spark in its heart. */
export const cogwisp = enemy('Cogwisp', 12, [
  attack('Spark', 4),
  guard('Brass Plating', 3),
]);

/** The Overlord's hounds, loosed on his scorched lands: quick and frail, they bite twice and hunt in packs. */
export const hellhound = enemy('Hellhound', 18, [
  {name: 'Savage Bite', effectList: [
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
  ]},
  {name: 'Howl', effectList: [
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.VULNERABLE},
    {amount: 4, effectType: EffectType.BLOCK_TARGET},
  ]},
]);

/** A young Hellhound the Overlord calls to his side. Weaker than a grown one, and it flees when he falls. */
export const hellpup = enemy('Hellpup', 12, [
  attack('Bite', 4),
  {name: 'Snap', effectList: [
    {amount: 2, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.DAMAGE_TARGET},
  ]},
]);

/** Risen from the Bog Witch's swamp: slow and tough, with a bite that festers. */
export const zombie = enemy('Zombie', 32, [
  attack('Lurch', 7),
  {name: 'Rotten Bite', effectList: [
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
    {amount: 3, effectType: EffectType.APPLY_STATUS, status: StatusType.POISON},
  ]},
  {name: 'Grasp', effectList: [
    {amount: 5, effectType: EffectType.DAMAGE_TARGET},
    {amount: 1, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
  ]},
]);

/** A frost-rimed skeleton of the Frost Giant's lands, with a shield and an icy sword. */
export const skeleton = enemy('Skeleton', 22, [
  guard('Bone Guard', 6),
  attack('Rusted Blade', 8),
  {name: 'Rime Slash', effectList: [
    {amount: 3, effectType: EffectType.DAMAGE_TARGET},
    {amount: 1, effectType: EffectType.APPLY_STATUS, status: StatusType.CHILL},
  ]},
]);

/** Calls in Raiders, who fight on even if the Warlord falls. Only once a fight. */
export const warlord = enemy('Warlord', 70, [
  {name: 'Rally', effectList: [
    {amount: 10, effectType: EffectType.BLOCK_TARGET},
    {amount: 1, effectType: EffectType.APPLY_STATUS, status: StatusType.VULNERABLE},
  ]},
  {name: 'Call to Arms', once: true, effectList: [
    {amount: 1, effectType: EffectType.SUMMON, enemy: raider},
  ]},
  attack('Cleave', 14),
  {name: 'Hamstring', effectList: [
    {amount: 6, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
  ]},
]);

/** Opens every round of his moves by calling a pair of Hellpups, who flee when he falls. */
export const overlord = enemy('Overlord', 100, [
  {name: 'Call the Swarm', effectList: [
    {amount: 2, effectType: EffectType.SUMMON, enemy: hellpup, boundToSummoner: true},
    {amount: 8, effectType: EffectType.BLOCK_TARGET},
  ]},
  {name: 'Fortify', effectList: [
    {amount: 12, effectType: EffectType.BLOCK_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
  ]},
  attack('Annihilate', 18),
  {name: 'Venom Spray', effectList: [
    {amount: 8, effectType: EffectType.DAMAGE_TARGET},
    {amount: 4, effectType: EffectType.APPLY_STATUS, status: StatusType.POISON},
  ]},
  {name: 'Double Strike', effectList: [
    {amount: 7, effectType: EffectType.DAMAGE_TARGET},
    {amount: 7, effectType: EffectType.DAMAGE_TARGET},
  ]},
]);

/**
 * Holds his ground in the swamp and regenerates every turn, unless the hero hits him hard
 * enough in one go. Swings a ship's anchor on a chain.
 */
export const mireTroll: IEnemyCharacter = {
  ...enemy('Mire Troll', 80, [
    {name: 'Wallow', effectList: [
      {amount: 10, effectType: EffectType.BLOCK_TARGET},
    ]},
    attack('Anchor Swing', 14),
    {name: 'Mud Slam', effectList: [
      {amount: 7, effectType: EffectType.DAMAGE_TARGET},
      {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
    ]},
  ]),
  statuses: {[StatusType.REGENERATE]: 6},
};

/** Wears the hero down: poison, and curses shuffled into the draw pile, so the fight drags on. */
export const bogWitch = enemy('Bog Witch', 120, [
  {name: 'Bog Curse', effectList: [
    {amount: 2, card: bogCurse, effectType: EffectType.ADD_TO_DRAW_PILE},
    {amount: 8, effectType: EffectType.BLOCK_TARGET},
  ]},
  {name: 'Miasma', effectList: [
    {amount: 5, effectType: EffectType.DAMAGE_TARGET},
    {amount: 4, effectType: EffectType.APPLY_STATUS, status: StatusType.POISON},
  ]},
  attack('Lantern Lash', 12),
  {name: 'Rotting Touch', effectList: [
    {amount: 6, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.POISON},
  ]},
]);

/** Drifts on a frozen wind and chills the hero's hand, so their cards cost more. */
export const iceWraith = enemy('Ice Wraith', 64, [
  {name: 'Frost Touch', effectList: [
    {amount: 6, effectType: EffectType.DAMAGE_TARGET},
    {amount: 1, effectType: EffectType.APPLY_STATUS, status: StatusType.CHILL},
  ]},
  attack('Reap', 11),
  {name: 'Grave Chill', effectList: [
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.CHILL},
    {amount: 6, effectType: EffectType.BLOCK_TARGET},
  ]},
]);

/** Every other turn he raises heavy armor, then swings his ice hammer for a huge blow. */
export const frostGiant = enemy('Frost Giant', 110, [
  guard('Ice Armor', 14),
  attack('Glacier Smash', 22),
  {name: 'Hoarfrost', effectList: [
    {amount: 14, effectType: EffectType.BLOCK_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
  ]},
  attack('Avalanche', 26),
]);

/**
 * A sailor the Siren's song has drowned and tethered to her. When he falls she calls him back up,
 * and he is freed when she falls.
 */
export const enthralledSailor = enemy('Enthralled Sailor', 24, [
  attack('Harpoon Thrust', 7),
  {name: 'Haul In', effectList: [
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
    {amount: 1, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
  ]},
  guard('Brace on the Rocks', 5),
]);

/** A bloated deckhand of the Drowned Captain's crew, risen from the sea: slow and heavy, dragging a rusted boarding hook. */
export const drownedSailor = enemy('Drowned Sailor', 30, [
  attack('Boarding Hook', 8),
  {name: 'Drag Under', effectList: [
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
    {amount: 1, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
  ]},
  guard('Waterlogged', 6),
]);

/** A brass soldier of the Clockwork Tyrant's foundry, with a halberd and a geared shield. */
export const gearKnight = enemy('Gear Knight', 28, [
  guard('Shield Wall', 7),
  attack('Halberd Sweep', 9),
  {name: 'Grinding Gears', effectList: [
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
    {amount: 1, effectType: EffectType.APPLY_STATUS, status: StatusType.VULNERABLE},
  ]},
]);

/** A bandaged guard of the Tomb King's halls, with a rotten touch and a khopesh. */
export const mummy = enemy('Mummy', 30, [
  attack('Khopesh', 7),
  {name: 'Tomb Rot', effectList: [
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.POISON},
  ]},
  guard('Rewrap', 6),
]);

/**
 * Sings on her rocks: her song weakens the hero, and her call mends the sailor tethered to her, or
 * raises him again if he has fallen. Her sailor is freed when she falls.
 */
export const siren = enemy('Siren', 66, [
  {name: 'Siren Song', effectList: [
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
    {amount: 8, effectType: EffectType.BLOCK_TARGET},
  ]},
  {name: "Siren's Call", effectList: [
    {amount: 10, effectType: EffectType.HEAL_TARGET, toBound: true},
  ]},
  attack('Riptide', 12),
  {name: 'Drowning Embrace', effectList: [
    {amount: 7, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.VULNERABLE},
  ]},
]);

/** Fires broadsides from his ghost ship: many small hits, so block wears away fast. */
export const drownedCaptain = enemy('Drowned Captain', 115, [
  {name: 'Fog Bank', effectList: [
    {amount: 12, effectType: EffectType.BLOCK_TARGET},
    {amount: 1, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
  ]},
  {name: 'Broadside', effectList: [
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
  ]},
  {name: 'Undertow', effectList: [
    {amount: 6, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.VULNERABLE},
  ]},
  attack('Cutlass Cleave', 18),
]);

/** A hulking iron construct: plates up behind heavy armor, then pounds with its piston fists. */
export const ironGolem = enemy('Iron Golem', 84, [
  guard('Plate Up', 16),
  attack('Piston Fist', 16),
  {name: 'Steam Vent', effectList: [
    {amount: 6, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.VULNERABLE},
  ]},
]);

/** Winds himself up, then strikes harder with every tick of his clockwork, until the spring runs out and he winds up again. */
export const clockworkTyrant = enemy('Clockwork Tyrant', 115, [
  {name: 'Wind Up', effectList: [
    {amount: 14, effectType: EffectType.BLOCK_TARGET},
  ]},
  attack('Tick', 8),
  attack('Tock', 13),
  attack('Mainspring Burst', 24),
]);

/** Bursts up out of the sand to bite, then burrows back under it behind a wall of sand. */
export const sandWyrm = enemy('Sand Wyrm', 76, [
  guard('Burrow', 18),
  attack('Erupt', 20),
  {name: 'Sand Blast', effectList: [
    {amount: 6, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
  ]},
]);

/**
 * Raises his Mummies to guard him, and drains the hero's life to mend his own. His Mummies fall with him.
 * Each Mummy is a full-strength guard that fights on until he falls, so he is frailer than a boss who
 * fights alone, and he raises the first one only on his third move.
 */
export const tombKing = enemy('Tomb King', 90, [
  {name: 'Drain Life', effectList: [
    {amount: 10, effectType: EffectType.DAMAGE_TARGET},
    {amount: 10, effectType: EffectType.HEAL_TARGET},
  ]},
  {name: 'Curse of Ages', effectList: [
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.VULNERABLE},
  ]},
  {name: 'Raise the Guard', effectList: [
    {amount: 1, effectType: EffectType.SUMMON, enemy: mummy, boundToSummoner: true},
  ]},
  attack('Crook Smite', 17),
]);
