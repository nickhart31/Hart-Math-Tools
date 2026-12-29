import BattleBuilder from './BattleBuilder';
import {BattleService} from './BattleService';
import IBattle from './IBattle';
import {CharacterType, IdentifiedEnemy, IEnemyCharacter} from './ICharacter';
import {brute, cogwisp, hellhound, raider, warlord, zombie} from '../data/Enemies';

const hero = {characterType: CharacterType.HERO, name: 'Hero', health: 50, maxHealth: 50} as const;
const battleWith = (seed: number, ...enemies: IEnemyCharacter[]): IBattle => {
  let builder = BattleBuilder.initial().withHero(hero).withMana(3, 3).withSeed(seed);
  enemies.forEach((enemy) => { builder = builder.withEnemy(enemy); });
  return builder.build();
};
const starts = (battle: IBattle) => battle.enemyList.map((id) => (battle.characterMap[id] as IdentifiedEnemy).rotationStart);
const seeds = Array.from({length: 50}, (_, i) => i + 1);

describe('rotation start', () => {
  it('begins an enemy partway through its moves, then carries on in order', () => {
    const started = {...zombie, rotationStart: 2};
    const moves = [1, 2, 3, 4, 5].map((turn) => BattleService.intentFor(started, turn)!.name);
    expect(moves).toEqual(['Grasp', 'Lurch', 'Rotten Bite', 'Grasp', 'Lurch']);
  });

  it('counts a once move as used up when the start is past it', () => {
    const started = {...warlord, rotationStart: 2};
    const moves = [1, 2, 3, 4, 5].map((turn) => BattleService.intentFor(started, turn)!.name);
    expect(moves).toEqual(['Cleave', 'Hamstring', 'Rally', 'Cleave', 'Hamstring']);
  });

  it('starts a pack of the same enemy at different moves', () => {
    seeds.forEach((seed) => {
      const [a, b] = starts(BattleService.staggerRotations(battleWith(seed, hellhound, hellhound)));
      expect(a).not.toBe(b);
    });
  });

  it('starts at most two of three alike together when they only have two moves', () => {
    seeds.forEach((seed) => {
      const all = starts(BattleService.staggerRotations(battleWith(seed, cogwisp, cogwisp, cogwisp)));
      expect(new Set(all).size).toBe(2);
    });
  });

  it('starts a lone enemy at any of its moves', () => {
    const seen = new Set(seeds.map((seed) => starts(BattleService.staggerRotations(battleWith(seed, zombie, brute)))[0]));
    expect([...seen].sort()).toEqual([0, 1, 2]);
  });

  it('rolls from the battle seed, so the same seed starts the same way', () => {
    const once = BattleService.staggerRotations(battleWith(7, raider, hellhound, hellhound));
    const again = BattleService.staggerRotations(battleWith(7, raider, hellhound, hellhound));
    expect(starts(again)).toEqual(starts(once));
    expect(once.seed).not.toBe(7);
  });
});
