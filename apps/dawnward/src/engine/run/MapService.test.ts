import {NodeType} from './IRun';
import {
  ALWAYS_WEATHER, BACKGROUND_WEATHER, backgroundPool, BattleBackground, CAMP_BACKGROUNDS, isBattleBackground, SHARED_BACKGROUNDS,
  SHARED_FLOORS, SHOP_BACKGROUNDS,
} from '../data/Backgrounds';
import {BOUNTIES} from '../data/Bounties';
import {assignBackgrounds, assignWeather, ELITE_FLOORS, FLOORS_BEFORE_BOSS, findNode, generateMap, SHOP_FLOORS} from './MapService';

describe('generateMap', () => {
  it('is the same for the same seed and differs between seeds', () => {
    expect(generateMap(5)).toEqual(generateMap(5));
    expect(generateMap(5)[0]).not.toEqual(generateMap(6)[0]);
  });

  for (let seed = 1; seed <= 50; seed++) {
    it(`has a sound layout for seed ${seed}`, () => {
      const [{floors}] = generateMap(seed);
      expect(floors).toHaveLength(FLOORS_BEFORE_BOSS + 1);
      floors.slice(0, -1).forEach((floor) => {
        expect(floor.length).toBeGreaterThanOrEqual(2);
        expect(floor.length).toBeLessThanOrEqual(4);
      });
      expect(floors[0].every((n) => n.type === NodeType.BATTLE)).toBe(true);
      expect(floors[1].every((n) => n.type === NodeType.BATTLE)).toBe(true);
      expect(floors[FLOORS_BEFORE_BOSS - 1].every((n) => n.type === NodeType.REST)).toBe(true);
      expect(floors[FLOORS_BEFORE_BOSS]).toHaveLength(1);
      expect(floors[FLOORS_BEFORE_BOSS][0].type).toBe(NodeType.BOSS);
      // one shop, on a middle floor
      const shops = floors.flat().filter((n) => n.type === NodeType.SHOP);
      expect(shops).toHaveLength(1);
      expect(SHOP_FLOORS).toContain(shops[0].floor);
      // at least one elite, all on the elite floors
      const elites = floors.flat().filter((n) => n.type === NodeType.ELITE);
      expect(elites.length).toBeGreaterThan(0);
      elites.forEach((n) => expect(ELITE_FLOORS).toContain(n.floor));

      floors.forEach((floor, f) => {
        if (f === floors.length - 1) { return; }
        // every node has a way forward
        floor.forEach((node) => {
          expect(node.next.length).toBeGreaterThan(0);
          node.next.forEach((id) => expect(findNode({floors}, id)!.floor).toBe(f + 1));
        });
        // every node on the next floor can be reached
        const reached = new Set(floor.flatMap((n) => n.next));
        expect(reached.size).toBe(floors[f + 1].length);
      });
    });
  }

  it('has an elite on every map, and more than one on some', () => {
    const counts = Array.from({length: 1000}, (_, i) => generateMap(i + 1)[0].floors.flat()
      .filter((n) => n.type === NodeType.ELITE).length);
    expect(Math.min(...counts)).toBeGreaterThan(0);
    expect(Math.max(...counts)).toBeGreaterThan(1);
  });

  it('puts the shop on different floors and spots for different seeds', () => {
    const spots = new Set<string>();
    for (let seed = 1; seed <= 50; seed++) {
      spots.add(generateMap(seed)[0].floors.flat().find((n) => n.type === NodeType.SHOP)!.id);
    }
    SHOP_FLOORS.forEach((floor) => expect([...spots].some((id) => id.startsWith(`${floor}-`))).toBe(true));
  });

  it('shows the bounty\'s shop on its shop node', () => {
    const [{floors}] = generateMap(7, {shop: 'hermits-hut'});
    expect(floors.flat().find((n) => n.type === NodeType.SHOP)!.background).toBe('hermits-hut');
    expect(backgroundPool({type: NodeType.SHOP, floor: 3})).toEqual([]);
  });

  it('gives every fight a background from its pool, and rest stops and a shop without places none', () => {
    for (let seed = 1; seed <= 50; seed++) {
      generateMap(seed)[0].floors.flat().forEach((node) => {
        if (node.type === NodeType.REST || node.type === NodeType.SHOP) {
          expect(node.background).toBeUndefined();
        } else {
          expect(isBattleBackground(node.background)).toBe(true);
          expect(backgroundPool(node)).toContain(node.background);
        }
      });
    }
  });

  it('puts a map\'s first battles in the shared places, and the rest in its bounty\'s places and arenas', () => {
    const places = {boss: 'frozen-throne', elite: 'frozen-yard', fights: ['frozen-cathedral', 'snowfield']} as const;
    const nodes = generateMap(11, places)[0].floors.flat();
    const where = (keep: (n: typeof nodes[number]) => boolean) => [...new Set(nodes.filter(keep).map((n) => n.background))].sort();
    expect(where((n) => n.type === NodeType.BOSS)).toEqual(['frozen-throne']);
    expect(where((n) => n.type === NodeType.ELITE)).toEqual(['frozen-yard']);
    expect(where((n) => n.type === NodeType.BATTLE && n.floor >= SHARED_FLOORS)).toEqual(['frozen-cathedral', 'snowfield']);
    const early = where((n) => n.floor < SHARED_FLOORS);
    expect(early.length).toBeGreaterThan(0);
    early.forEach((id) => expect(SHARED_BACKGROUNDS).toContain(id));
  });

  it('puts rest stops in the bounty\'s camp', () => {
    const nodes = generateMap(11, {rest: 'bog-camp'})[0].floors.flat().filter((n) => n.type === NodeType.REST);
    expect(nodes.length).toBeGreaterThan(0);
    nodes.forEach((n) => expect(n.background).toBe('bog-camp'));
  });

  it('keeps elites and the boss in their own arenas, even on the shared floors', () => {
    const places = {boss: 'witch-den', elite: 'war-camp', fights: ['swamp']} as const;
    expect(backgroundPool({type: NodeType.ELITE, floor: 0}, places)).toEqual(['war-camp']);
    expect(backgroundPool({type: NodeType.BOSS, floor: 0}, places)).toEqual(['witch-den']);
    expect(backgroundPool({type: NodeType.ELITE, floor: 0}, {fights: ['swamp']})).toEqual(['swamp']);
  });

  it('gives every bounty places of its own, apart from the shared ones and each other\'s', () => {
    const own = BOUNTIES
      .flatMap(({places}) => (places ? [...places.fights ?? [], places.elite, places.boss, places.shop, places.rest] : []))
      .filter((id) => id !== undefined);
    expect(own.length).toBeGreaterThan(0);
    expect(own.filter((id) => (SHARED_BACKGROUNDS as readonly string[]).includes(id))).toEqual([]);
    expect(new Set(own).size).toBe(own.length);
  });

  it('gives every bounty a shop and a camp', () => {
    expect(BOUNTIES.map(({places}) => places?.shop).sort()).toEqual([...SHOP_BACKGROUNDS].sort());
    expect(BOUNTIES.map(({places}) => places?.rest).sort()).toEqual([...CAMP_BACKGROUNDS].sort());
  });

  it('deals fight backgrounds without repeats until the pool runs out', () => {
    const fights = generateMap(3)[0].floors.flat().filter((n) => n.type === NodeType.BATTLE || n.type === NodeType.ELITE);
    const poolSize = SHARED_BACKGROUNDS.length;
    const first = fights.slice(0, poolSize).map((n) => n.background);
    expect(new Set(first).size).toBe(first.length);
  });

  it('keeps backgrounds a map already has', () => {
    const [map] = generateMap(9);
    expect(assignBackgrounds(map, 1234)).toEqual(map);
  });

  describe('weather', () => {
    const seeds = Array.from({length: 200}, (_, i) => i + 1);
    const maps = BOUNTIES.flatMap(({places}) => seeds.map((seed) => generateMap(seed, places)[0]));
    const nodes = maps.flatMap((map) => map.floors.flat());
    const canHaveWeather = nodes.filter((n) => isBattleBackground(n.background) && BACKGROUND_WEATHER[n.background]);
    const always = (n: {background?: string}) => (ALWAYS_WEATHER as readonly string[]).includes(n.background ?? '');

    it('falls only in places that have it, and only the weather they have', () => {
      for (const node of nodes.filter((n) => n.weather)) {
        expect(node.weather).toBe(BACKGROUND_WEATHER[node.background as BattleBackground]);
      }
    });

    it('falls on about half the fights whose place can have it, and on every one where it never lets up', () => {
      const sometimes = canHaveWeather.filter((n) => !always(n));
      const share = sometimes.filter((n) => n.weather).length / sometimes.length;
      expect(share).toBeGreaterThan(0.45);
      expect(share).toBeLessThan(0.55);
      const stormy = canHaveWeather.filter(always);
      expect(stormy.length).toBeGreaterThan(0);
      stormy.forEach((n) => expect(n.weather).toBeDefined());
    });

    it('blows sand across the Tomb King\'s open desert, but never inside his tombs', () => {
      expect(nodes.some((n) => n.background === 'buried-city' && n.weather === 'sandstorm')).toBe(true);
      expect(BACKGROUND_WEATHER['tomb-halls']).toBeUndefined();
      expect(BACKGROUND_WEATHER['sea-cave']).toBeUndefined();
    });

    it('rains in the swamp and snows in the frost lands, but never in a cave', () => {
      expect(nodes.some((n) => n.background === 'swamp' && n.weather === 'rain')).toBe(true);
      expect(nodes.some((n) => n.background === 'snowfield' && n.weather === 'snow')).toBe(true);
      expect(BACKGROUND_WEATHER['mire-cave']).toBeUndefined();
      expect(BACKGROUND_WEATHER['ice-cave']).toBeUndefined();
    });

    it('is saved with the map, so the same seed always gives the same weather', () => {
      const [map] = generateMap(42, BOUNTIES[1].places);
      expect(generateMap(42, BOUNTIES[1].places)[0]).toEqual(map);
      expect(assignWeather(map, 42)).toEqual(map);
    });

    it('leaves the backgrounds as they were', () => {
      const [map] = generateMap(7, BOUNTIES[2].places);
      const dry = {floors: map.floors.map((floor) => floor.map((node) => ({...node, weather: undefined})))};
      expect(assignBackgrounds(dry, 7, BOUNTIES[2].places)).toEqual(dry);
      expect(dry.floors.flat().map((n) => n.background)).toEqual(map.floors.flat().map((n) => n.background));
    });
  });
});
