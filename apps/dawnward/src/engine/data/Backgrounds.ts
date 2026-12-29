import {IMapNode, NodeType} from '../run/IRun';

/**
 * Battle backgrounds, by id. The id is what a run saves; the picture for each
 * id lives in user-interface/backgrounds/<id>.webp.
 */
export const BATTLE_BACKGROUNDS = [
  'field', 'desert', 'seaside', 'castletown', 'snowfield', 'swamp', 'cave',
  'graveyard', 'dungeon', 'volcano', 'throneroom', 'void', 'witch-den', 'frozen-throne', 'frozen-yard',
  'frozen-cathedral', 'scorched-village', 'fortress-gate', 'war-camp', 'dark-throne',
  'mire-cave', 'fen-meadow', 'drowned-village', 'witch-grove', 'troll-bridge',
  'ice-cave', 'frozen-lake', 'glacier-pass', 'snowbound-village', 'forest-road', 'hill-path', 'river-ford',
  'ghost-ship', 'sirens-rocks', 'shipwreck-beach', 'sea-cave', 'smugglers-docks', 'lighthouse-point', 'tide-flats', 'drowned-harbour',
  'gear-throne', 'forge-floor', 'gearworks-hall', 'steam-vents', 'rail-bridge', 'abandoned-mine', 'tinkers-junkyard', 'smokestack-town',
  'pharaohs-sanctum', 'dune-sea', 'ruined-temple', 'tomb-halls', 'oasis', 'canyon-pass', 'buried-city', 'scarab-pit',
] as const;

export type BattleBackground = typeof BATTLE_BACKGROUNDS[number];

/**
 * Shop pictures, by id, with the shop front and center: nobody fights in front of them.
 * They live beside the battle backgrounds, in user-interface/backgrounds/<id>.webp.
 */
export const SHOP_BACKGROUNDS = [
  'hermits-hut', 'hunters-lodge', 'roadside-shrine', 'smugglers-cove', 'tinkers-workshop', 'caravan-tent',
] as const;

export type ShopBackground = typeof SHOP_BACKGROUNDS[number];

/**
 * Camps for rest stops, by id, with the campfire in the middle: nobody fights in front of them.
 * They live beside the battle backgrounds, in user-interface/backgrounds/<id>.webp.
 */
export const CAMP_BACKGROUNDS = ['overlord-camp', 'bog-camp', 'frost-camp', 'beach-camp', 'furnace-camp', 'desert-camp'] as const;

export type CampBackground = typeof CAMP_BACKGROUNDS[number];

/** Every place a map node can show: a fight's background, a shop's or a camp's. */
export type Background = BattleBackground | ShopBackground | CampBackground;

/** Weather that can fall over a battle, drawn over its background and behind everyone. */
export type Weather = 'rain' | 'snow' | 'sandstorm';

/**
 * The weather each outdoor battle background can have. Only places under an open, cloudy sky
 * get rain: the swamp's caves and its clear moonlit nights stay dry. Light snow falls on the
 * frost lands' open places, moonlit or not, but never in a cave or under a roof.
 */
export const BACKGROUND_WEATHER: Partial<Record<BattleBackground, Weather>> = {
  'swamp': 'rain',
  'fen-meadow': 'rain',
  'witch-grove': 'rain',
  'troll-bridge': 'rain',
  'snowfield': 'snow',
  'frozen-lake': 'snow',
  'glacier-pass': 'snow',
  'snowbound-village': 'snow',
  'frozen-yard': 'snow',
  'frozen-throne': 'snow',
  // the coast's rain, and the Clockwork Tyrant's open yards under a smoggy sky
  'shipwreck-beach': 'rain',
  'drowned-harbour': 'rain',
  'lighthouse-point': 'rain',
  'ghost-ship': 'rain',
  'rail-bridge': 'rain',
  'tinkers-junkyard': 'rain',
  // sand blows across the Tomb King's open desert, never inside his tombs
  'ruined-temple': 'sandstorm',
  'oasis': 'sandstorm',
  'dune-sea': 'sandstorm',
  'buried-city': 'sandstorm',
};

/** The chance, out of 100, that a battle in a place with weather has it. */
export const WEATHER_CHANCE = 50;

/** Places whose weather never lets up: every battle there has it. */
export const ALWAYS_WEATHER: readonly BattleBackground[] = ['lighthouse-point', 'ghost-ship', 'buried-city'];

/**
 * How many floors at the start of every map hold everyday battles, in the shared places.
 * Elites and rest stops begin after them, and from there on a map's battles are in its bounty's own places.
 */
export const SHARED_FLOORS = 2;

/** Everyday places that belong to no bounty: where every map's first battles take place. */
export const SHARED_BACKGROUNDS: readonly BattleBackground[] = [
  'field', 'desert', 'seaside', 'castletown', 'cave', 'forest-road', 'hill-path', 'river-ford',
];

/** Grander places for a boss, unless its bounty names its arena. */
export const BOSS_BACKGROUNDS: readonly BattleBackground[] = ['throneroom', 'void'];

/**
 * A bounty's own places: the backgrounds its map deals to battles past the shared floors,
 * the arenas for its elites and its boss, its shop and the camp for its rest stops. Elites without
 * an arena fight in its places. Each fight place left out falls back to the shared places or the
 * grand boss places; a shop or camp left out has no picture of its own.
 */
export interface IPlaces {
  readonly fights?: readonly BattleBackground[];
  readonly elite?: BattleBackground;
  readonly boss?: BattleBackground;
  readonly shop?: ShopBackground;
  readonly rest?: CampBackground;
}

/**
 * Which backgrounds a node can use, on a map with these places. Battles on the shared floors
 * use the shared places; elites, the boss, the shop and rest stops always use their own.
 */
export function backgroundPool(node: Pick<IMapNode, 'type' | 'floor'>, places: IPlaces = {}): readonly Background[] {
  const fights = places.fights ?? SHARED_BACKGROUNDS;
  switch (node.type) {
    case NodeType.BOSS:
      return places.boss ? [places.boss] : BOSS_BACKGROUNDS;
    case NodeType.ELITE:
      return places.elite ? [places.elite] : fights;
    case NodeType.BATTLE:
      return node.floor < SHARED_FLOORS ? SHARED_BACKGROUNDS : fights;
    case NodeType.SHOP:
      return places.shop ? [places.shop] : [];
    case NodeType.REST:
      return places.rest ? [places.rest] : [];
    default:
      return [];
  }
}

export const isBattleBackground = (value: unknown): value is BattleBackground =>
  (BATTLE_BACKGROUNDS as readonly unknown[]).includes(value);

export const isCampBackground = (value: unknown): value is CampBackground =>
  (CAMP_BACKGROUNDS as readonly unknown[]).includes(value);

export const isShopBackground = (value: unknown): value is ShopBackground =>
  (SHOP_BACKGROUNDS as readonly unknown[]).includes(value);
