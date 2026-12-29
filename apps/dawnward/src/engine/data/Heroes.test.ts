import {ALL_CARDS, FIGHTER_CARDS as REWARD_POOL, NEUTRAL_CARDS} from './Cards';
import {
  findHero, heroClassPool, heroForHire, HEROES, heroRewardPool, IHero, randomDefaultName, unlockedHeroes,
} from './Heroes';

it('has the fighter, rogue and sorceress, then the brawler, trickster and oathbound in the order they are hired', () => {
  expect(HEROES.map((h) => h.id)).toEqual(['fighter', 'rogue', 'sorceress', 'brawler', 'trickster', 'oathbound']);
  expect(HEROES.map((h) => h.defaultNames[0])).toEqual(['Fiona', 'Rowan', 'Seraphina', 'Barley', 'Tinsel', 'Osric & Elara']);
  expect(findHero('rogue')?.title).toBe('Rogue');
  expect(findHero('nobody')).toBeUndefined();
});

it('keeps every hero card findable by saves', () => {
  const names = new Set(ALL_CARDS.map((c) => c.name));
  HEROES.flatMap((h) => [...h.deck, ...h.cardPool, ...h.unlockableCards])
    .forEach((card) => expect(names).toContain(card.name));
  HEROES.flatMap((h) => h.rareCards).forEach((card) => expect(names).toContain(card.name));
});

it('adds only the unlocked cards to a hero reward pool', () => {
  const [extra, other] = REWARD_POOL;
  const hero: IHero = {...HEROES[0], cardPool: REWARD_POOL.slice(2), unlockableCards: [extra, other]};
  expect(heroClassPool(hero)).toEqual(REWARD_POOL.slice(2));
  expect(heroClassPool(hero, [extra.name])).toEqual([...REWARD_POOL.slice(2), extra]);
  expect(heroRewardPool(hero, [extra.name])).toEqual([...REWARD_POOL.slice(2), extra, ...NEUTRAL_CARDS]);
});

it('gives every hero five different short default names', () => {
  HEROES.forEach((h) => {
    expect(new Set(h.defaultNames).size).toBe(5);
    h.defaultNames.forEach((n) => expect(n.length).toBeLessThanOrEqual(16));
  });
  // the sorceress's names start with neither F nor R, unlike Fiona and Rowan
  findHero('sorceress')!.defaultNames.forEach((n) => expect(n[0]).not.toMatch(/[FR]/));
  // the trickster has one name starting with T
  expect(findHero('trickster')!.defaultNames.filter((n) => n.startsWith('T'))).toHaveLength(1);
  // and the brawler one starting with B
  expect(findHero('brawler')!.defaultNames.filter((n) => n.startsWith('B'))).toHaveLength(1);
});

it('offers a random default name, never the one already shown', () => {
  const hero = HEROES[1];
  expect(randomDefaultName(hero, '', () => 0)).toBe('Rowan');
  expect(randomDefaultName(hero, '', () => 0.999)).toBe('Finn');
  expect(randomDefaultName(hero, 'Rowan', () => 0)).toBe('Wren');
  for (let i = 0; i < 20; i++) { expect(randomDefaultName(hero, 'Jace')).not.toBe('Jace'); }
});

it('starts with the fighter, rogue and sorceress, and adds the hired heroes one at a time, in order', () => {
  const ids = (hired: number) => unlockedHeroes(hired).map((h) => h.id);
  expect(ids(0)).toEqual(['fighter', 'rogue', 'sorceress']);
  expect(heroForHire(0)?.id).toBe('brawler');
  expect(ids(1)).toEqual(['fighter', 'rogue', 'sorceress', 'brawler']);
  expect(heroForHire(1)?.id).toBe('trickster');
  expect(heroForHire(2)?.id).toBe('oathbound');
  expect(ids(3)).toEqual(HEROES.map((h) => h.id));
  expect(heroForHire(3)).toBeUndefined();
  // out of range either way
  expect(ids(-1)).toEqual(ids(0));
  expect(heroForHire(-1)?.id).toBe('brawler');
  expect(ids(9)).toEqual(ids(3));
});
