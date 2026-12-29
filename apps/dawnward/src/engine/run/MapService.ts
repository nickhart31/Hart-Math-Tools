import {nextInt, shuffled} from '../battle/Random';
import {ALWAYS_WEATHER, BACKGROUND_WEATHER, backgroundPool, IPlaces, isBattleBackground, WEATHER_CHANCE} from '../data/Backgrounds';
import {IMapNode, IRunMap, NodeType} from './IRun';

/** Floors before the boss. The last of them is always a rest stop. */
export const FLOORS_BEFORE_BOSS = 6;

/**
 * Floors (counting from 0) the map's one shop can be on: the middle ones, so the
 * hero has won a few fights' gold by the time they reach it.
 */
export const SHOP_FLOORS: readonly number[] = [3, 4];

const FIRST_ELITE_FLOOR = 2;

/** Floors (counting from 0) elites can be on: from the third up to the rest stop before the boss. */
export const ELITE_FLOORS: readonly number[] = Array.from(
  {length: FLOORS_BEFORE_BOSS - 1 - FIRST_ELITE_FLOOR}, (_, i) => FIRST_ELITE_FLOOR + i,
);

const nodeId = (floor: number, column: number) => `${floor}-${column}`;

function pickType(floor: number, roll: number): NodeType {
  if (floor === 0) { return NodeType.BATTLE; }
  if (floor === FLOORS_BEFORE_BOSS - 1) { return NodeType.REST; }
  if (floor >= FIRST_ELITE_FLOOR && roll < 20) { return NodeType.ELITE; }
  if (floor >= 2 && roll < 40) { return NodeType.REST; }
  return NodeType.BATTLE;
}

/**
 * Node i of a floor with `from` nodes leads to the nodes of the next floor
 * (with `to` nodes) that cover the same share of the width. Every node gets at
 * least one path forward and every node on the next floor can be reached.
 */
function connections(i: number, from: number, to: number): number[] {
  const first = Math.floor((i * to) / from);
  const last = Math.max(first, Math.ceil(((i + 1) * to) / from) - 1);
  return Array.from({length: last - first + 1}, (_, k) => first + k);
}

/**
 * Builds a map of floors with two to four choices each, ending in one boss, with its fights
 * in the places given. Returns the next seed too.
 */
export function generateMap(seed: number, places: IPlaces = {}): [IRunMap, number] {
  const startSeed = seed;
  const sizes: number[] = [];
  for (let floor = 0; floor < FLOORS_BEFORE_BOSS; floor++) {
    const [extra, next] = nextInt(seed, 3);
    seed = next;
    sizes.push(2 + extra);
  }
  sizes.push(1);

  const types: NodeType[][] = sizes.map((size, floor) => Array.from({length: size}, () => {
    if (floor === sizes.length - 1) { return NodeType.BOSS; }
    const [roll, next] = nextInt(seed, 100);
    seed = next;
    return pickType(floor, roll);
  }));

  const shop = placeShop(sizes, startSeed);
  types[shop.floor][shop.column] = NodeType.SHOP;

  const elite = placeMissingElite(types, startSeed);
  if (elite) { types[elite.floor][elite.column] = NodeType.ELITE; }

  const floors: IMapNode[][] = sizes.map((size, floor) => Array.from({length: size}, (_, column) => ({
    column,
    floor,
    id: nodeId(floor, column),
    next: floor + 1 < sizes.length
      ? connections(column, size, sizes[floor + 1]).map((c) => nodeId(floor + 1, c))
      : [],
    type: types[floor][column],
  })));

  return [assignWeather(assignBackgrounds({floors}, startSeed, places), startSeed), seed];
}

/**
 * Where the map's one shop goes: a node on one of the shop floors, in place of whatever was
 * rolled there. It uses its own seed made from the map's seed, so adding shops didn't change
 * the rest of a seed's map, or the fights and rewards after it.
 */
function placeShop(sizes: readonly number[], mapSeed: number): {floor: number; column: number} {
  const seed = (mapSeed ^ 0x2c1b3c6d) | 0;
  const [floorIndex, next] = nextInt(seed, SHOP_FLOORS.length);
  const floor = SHOP_FLOORS[floorIndex];
  const [column] = nextInt(next, sizes[floor]);
  return {column, floor};
}

/**
 * Where an elite goes when none was rolled, so every map has at least one: a node on one of
 * the elite floors other than the shop, in place of whatever was rolled there. It uses its own
 * seed made from the map's seed, so maps that already rolled an elite stay as they were.
 */
function placeMissingElite(types: readonly NodeType[][], mapSeed: number): {floor: number; column: number} | undefined {
  if (types.flat().includes(NodeType.ELITE)) { return undefined; }
  const spots = ELITE_FLOORS.flatMap((floor) => types[floor]
    .map((type, column) => ({column, floor, type}))
    .filter(({type}) => type !== NodeType.SHOP));
  const [index] = nextInt((mapSeed ^ 0x1b873593) | 0, spots.length);
  const {column, floor} = spots[index];
  return {column, floor};
}

/**
 * Gives every fight, the shop and every camp on the map a background from its pool, in the places given. Each pool
 * deals from its own shuffled deck and reshuffles when it runs out, so a run sees them all
 * before any repeats. Elites without an arena of their own share the bounty's places with its
 * later battles, so a map spreads its fights over every place. Nodes that already have one keep it.
 *
 * It uses its own seed made from the map's seed, so adding backgrounds didn't
 * change the maps, fights or rewards that a seed gives.
 */
export function assignBackgrounds(map: IRunMap, mapSeed: number, places: IPlaces = {}): IRunMap {
  let seed = (mapSeed ^ 0x5bd1e995) | 0;
  const decks = new Map<string, string[]>();
  const deal = (pool: readonly string[]): string => {
    const key = pool.join(' ');
    let deck = decks.get(key) ?? [];
    if (deck.length === 0) {
      [deck, seed] = shuffled([...pool], seed);
    }
    decks.set(key, deck.slice(1));
    return deck[0];
  };
  return {
    floors: map.floors.map((floor) => floor.map((node) => {
      const pool = backgroundPool(node, places);
      if (node.background || pool.length === 0) { return node; }
      return {...node, background: deal(pool)};
    })),
  };
}

/**
 * Rolls the weather for every fight on the map whose place can have it, about half of them
 * (WEATHER_CHANCE), and every one in a place where it never lets up (ALWAYS_WEATHER). It's saved
 * with the map, so a battle keeps its weather when the game is reloaded. It uses its own seed made
 * from the map's seed, so adding weather didn't change the maps, fights or rewards that a seed gives.
 */
export function assignWeather(map: IRunMap, mapSeed: number): IRunMap {
  let seed = (mapSeed ^ 0x3c6ef372) | 0;
  return {
    floors: map.floors.map((floor) => floor.map((node) => {
      const place = isBattleBackground(node.background) ? node.background : undefined;
      const weather = place && BACKGROUND_WEATHER[place];
      if (!place || !weather) { return node; }
      // rolled even where the weather never lets up, so every other place keeps the weather its seed gave it
      const [roll, next] = nextInt(seed, 100);
      seed = next;
      return ALWAYS_WEATHER.includes(place) || roll < WEATHER_CHANCE ? {...node, weather} : node;
    })),
  };
}

export function findNode(map: IRunMap, id?: string): IMapNode | undefined {
  if (id === undefined) { return undefined; }
  for (const floor of map.floors) {
    const node = floor.find((n) => n.id === id);
    if (node) { return node; }
  }
  return undefined;
}
