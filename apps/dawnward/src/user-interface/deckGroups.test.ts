import {FIGHTER_DECK as STARTER_DECK, heavyBlow, quickJab, secondWind, shieldWall, strike} from '../engine/data/Cards';

const REWARD_POOL = [quickJab, secondWind, shieldWall];
import {groupDeck} from './deckGroups';

describe('groupDeck', () => {
  it('shows each card once with how many copies there are', () => {
    const groups = groupDeck(STARTER_DECK);
    expect(groups.map((g) => [g.card.name, g.count])).toEqual([['Defend', 4], ['Shield Slam', 1], ['Strike', 4], ['Sunder', 1]]);
  });

  it('sorts by name or by type', () => {
    expect(groupDeck(STARTER_DECK, 'name').map((g) => g.card.name)).toEqual(['Defend', 'Shield Slam', 'Strike', 'Sunder']);
    expect(groupDeck(STARTER_DECK, 'type').map((g) => g.card.name)).toEqual(['Shield Slam', 'Strike', 'Sunder', 'Defend']);
  });

  it('keeps a huge deck short', () => {
    const huge = Array.from({length: 500}, (_, i) => [strike, heavyBlow, ...REWARD_POOL][i % (REWARD_POOL.length + 2)]);
    const groups = groupDeck(huge);
    expect(groups).toHaveLength(REWARD_POOL.length + 2);
    expect(groups.reduce((n, g) => n + g.count, 0)).toBe(500);
  });
});
