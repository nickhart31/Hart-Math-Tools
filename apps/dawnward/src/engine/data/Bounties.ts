import {shuffled} from '../battle/Random';
import {IBountyPosting} from '../run/IRun';
import {IPlaces} from './Backgrounds';
import {
  BOG_WITCH_FIGHTS, CLOCKWORK_TYRANT_FIGHTS, DROWNED_CAPTAIN_FIGHTS, FROST_GIANT_FIGHTS, IEncounter, OVERLORD_FIGHTS,
  THE_BOG_WITCH, THE_CLOCKWORK_TYRANT, THE_DROWNED_CAPTAIN, THE_FROST_GIANT, THE_ICE_WRAITH, THE_IRON_GOLEM, THE_MIRE_TROLL,
  THE_OVERLORD, THE_SAND_WYRM, THE_SIREN, THE_TOMB_KING, THE_WARLORD, TOMB_KING_FIGHTS,
} from './Encounters';
import {IBountyMusic} from './Music';

/**
 * A job that can be posted on the tavern's bounty board: one map, ending in its boss. The
 * elites belong to the boss's map, so a new boss brings his own. A run clears
 * every bounty on its board to win. What it pays is up to the board: see dealBoard.
 */
export interface IBounty {
  /** What a run saves to find the bounty again. */
  readonly id: string;
  readonly boss: IEncounter;
  /** The elite fights on this bounty's map. */
  readonly elites: IEncounter[];
  /**
   * Everyday fights of its own, such as its signature enemy's, dealt beside the shared ones past
   * the easy floors. Those battles are in its own places, so its own fights never leave them.
   */
  readonly fights?: IEncounter[];
  /** Where its map's fights take place after the shared first floors. Left out, the shared places. */
  readonly places?: IPlaces;
  /** What its elites and its boss fight to. Left out, the everyday battle music. */
  readonly music?: IBountyMusic;
}

/** Every bounty, each with its own boss and elite: the pool a new run's board is dealt from. */
export const BOUNTIES: IBounty[] = [
  {
    id: 'overlord-1',
    places: {
      boss: 'dark-throne', elite: 'war-camp', shop: 'roadside-shrine', rest: 'overlord-camp',
      fights: ['scorched-village', 'fortress-gate', 'dungeon', 'volcano'],
    },
    music: {elite: 'call-to-war', boss: 'army-of-darkness'},
    boss: THE_OVERLORD, elites: [THE_WARLORD], fights: OVERLORD_FIGHTS,
  },
  {
    id: 'bog-witch',
    places: {
      boss: 'witch-den', elite: 'troll-bridge', shop: 'hermits-hut', rest: 'bog-camp',
      fights: ['swamp', 'graveyard', 'fen-meadow', 'mire-cave', 'drowned-village', 'witch-grove'],
    },
    music: {elite: 'witch-kesiah', boss: 'evil-battle'},
    boss: THE_BOG_WITCH, elites: [THE_MIRE_TROLL], fights: BOG_WITCH_FIGHTS,
  },
  {
    id: 'frost-giant',
    places: {
      boss: 'frozen-throne', elite: 'frozen-yard', shop: 'hunters-lodge', rest: 'frost-camp',
      fights: ['frozen-cathedral', 'snowfield', 'ice-cave', 'frozen-lake', 'glacier-pass', 'snowbound-village'],
    },
    music: {elite: 'relic-under-the-ice', boss: 'winter-courtyard'},
    boss: THE_FROST_GIANT, elites: [THE_ICE_WRAITH], fights: FROST_GIANT_FIGHTS,
  },
  {
    id: 'drowned-captain',
    places: {
      boss: 'ghost-ship', elite: 'sirens-rocks', shop: 'smugglers-cove', rest: 'beach-camp',
      fights: ['shipwreck-beach', 'sea-cave', 'smugglers-docks', 'lighthouse-point', 'tide-flats', 'drowned-harbour'],
    },
    music: {elite: 'dark-eyes-of-the-ocean', boss: 'pirates-orchestra'},
    boss: THE_DROWNED_CAPTAIN, elites: [THE_SIREN], fights: DROWNED_CAPTAIN_FIGHTS,
  },
  {
    id: 'clockwork-tyrant',
    places: {
      boss: 'gear-throne', elite: 'forge-floor', shop: 'tinkers-workshop', rest: 'furnace-camp',
      fights: ['gearworks-hall', 'steam-vents', 'rail-bridge', 'abandoned-mine', 'tinkers-junkyard', 'smokestack-town'],
    },
    music: {elite: 'mechanical-golem', boss: 'a-clockwork'},
    boss: THE_CLOCKWORK_TYRANT, elites: [THE_IRON_GOLEM], fights: CLOCKWORK_TYRANT_FIGHTS,
  },
  {
    id: 'tomb-king',
    places: {
      boss: 'pharaohs-sanctum', elite: 'dune-sea', shop: 'caravan-tent', rest: 'desert-camp',
      fights: ['ruined-temple', 'tomb-halls', 'oasis', 'canyon-pass', 'buried-city', 'scarab-pit'],
    },
    music: {elite: 'negev-fight', boss: 'osiris-tomb'},
    boss: THE_TOMB_KING, elites: [THE_SAND_WYRM], fights: TOMB_KING_FIGHTS,
  },
];

/**
 * What the board's bounties pay, one payout to each. A new run deals them out at random, so the
 * player weighs a bigger payout against which boss they would rather face first.
 */
export const BOUNTY_PAYOUTS: readonly number[] = [100, 125, 150];

/**
 * A new run's board: as many bounties from the pool as there are payouts, each with one of the
 * payouts, both at random. Returns the postings and the next seed.
 */
export function dealBoard(seed: number, pool: readonly IBounty[] = BOUNTIES): [IBountyPosting[], number] {
  const [bounties, afterBounties] = shuffled(pool, seed);
  const [payouts, next] = shuffled(BOUNTY_PAYOUTS, afterBounties);
  const postings = bounties.slice(0, payouts.length).map((bounty, i) => ({cleared: false, gold: payouts[i], id: bounty.id}));
  return [postings, next];
}

/**
 * The next board in endless mode: the bounties left in the current shuffle first, then a fresh
 * shuffle of the whole pool once those run out, so every bounty comes up once before any repeats.
 * Its payouts are dealt out at random, as on the first board. Returns the postings, the bounties
 * still left in the shuffle, and the next seed.
 */
export function dealNextBoard(
  undealt: readonly string[], seed: number, pool: readonly IBounty[] = BOUNTIES,
): [IBountyPosting[], string[], number] {
  let deck = [...undealt];
  let next = seed;
  if (deck.length < BOUNTY_PAYOUTS.length) {
    const [fresh, afterShuffle] = shuffled(pool.map((bounty) => bounty.id).filter((id) => !deck.includes(id)), next);
    deck = [...deck, ...fresh];
    next = afterShuffle;
  }
  const [payouts, afterPayouts] = shuffled(BOUNTY_PAYOUTS, next);
  const postings = deck.slice(0, payouts.length).map((id, i) => ({cleared: false, gold: payouts[i], id}));
  return [postings, deck.slice(payouts.length), afterPayouts];
}

export function findBounty(id?: string): IBounty | undefined {
  return BOUNTIES.find((bounty) => bounty.id === id);
}
