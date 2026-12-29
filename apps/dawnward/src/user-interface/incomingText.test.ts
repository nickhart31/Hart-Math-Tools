import {CharacterType} from '../engine/battle/ICharacter';
import {incomingText} from './incomingText';

const loss = (attacks: number, poison = 0) => ({attacks, poison});
const both = (attacks: number, poison = 0) => ({sure: loss(attacks, poison), worst: loss(attacks, poison)});

const hero = {characterType: CharacterType.HERO, name: 'Hero', health: 20, maxHealth: 40} as const;

describe('incoming damage in words', () => {
  it('splits attacks after block from poison and says where the hero ends up', () => {
    expect(incomingText({...hero, block: 6}, both(8, 3)))
      .toBe('Attacks: 8, after your 6 Block. Poison: 3, which Block can\'t stop. You\'d end on 9 HP.');
  });

  it('says how much more block a lethal turn needs, leaving room for the poison', () => {
    // 5 HP against 20: 16 more Block leaves 4 to take and 1 HP; with 2 poison it takes 18
    expect(incomingText({...hero, health: 5}, both(20))).toBe('Attacks: 20. Lethal: 16 more Block to survive.');
    expect(incomingText({...hero, health: 5}, both(20, 2))).toContain('Lethal: 18 more Block to survive.');
  });

  it('says when the poison alone is lethal, and what confused enemies might add', () => {
    expect(incomingText({...hero, health: 3}, both(0, 3)))
      .toBe('Poison: 3, which Block can\'t stop. Lethal: the poison alone is enough, so Block can\'t save you.');
    expect(incomingText(hero, {sure: loss(2), worst: loss(6)}))
      .toBe('Attacks: 2. Confused enemies might add up to 4 more. You\'d end on 18 HP.');
  });
});
