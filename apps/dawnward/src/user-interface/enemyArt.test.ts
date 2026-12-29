import * as Enemies from '../engine/data/Enemies';
import {ENEMY_ART, enemyArt, enemyArtId, enemyFit, enemyFlies, enemyIsLarge, SHARED_ART} from './enemyArt';

describe('enemy art', () => {
  it('finds art by the enemy name, ignoring the number a repeat gets', () => {
    expect(enemyArtId('Raider')).toBe('raider');
    expect(enemyArtId('Cogwisp 2')).toBe('cogwisp');
    expect(enemyArt('Raider 1')).toBe(ENEMY_ART.raider);
  });

  it('has art for the raider and a silhouette for an enemy without any', () => {
    expect(ENEMY_ART.raider).toEqual(expect.any(String));
    expect(enemyArt('Nobody')).toEqual(expect.any(String));
    expect(enemyArt('Nobody')).not.toBe(ENEMY_ART.raider);
  });

  it('has art for every enemy, and only for real enemies', () => {
    const ids = Object.values(Enemies).map((e) => enemyArtId(e.name)).map((id) => SHARED_ART[id] ?? id);
    expect(Object.keys(ENEMY_ART).sort()).toEqual([...new Set(ids)].sort());
  });

  it('draws a Hellpup with the Hellhound\'s art', () => {
    expect(enemyArt('Hellpup 2')).toBe(ENEMY_ART.hellhound);
    expect(enemyFit('Hellpup').scale).toBeLessThan(enemyFit('Hellhound').scale);
  });

  it('knows which enemies fly', () => {
    expect(enemyFlies('Stinger 2')).toBe(true);
    expect(enemyFlies('Brute')).toBe(false);
  });

  it('draws the elite and the boss larger', () => {
    expect(enemyIsLarge('Warlord')).toBe(true);
    expect(enemyIsLarge('Overlord')).toBe(true);
    expect(enemyIsLarge('Raider')).toBe(false);
  });

  it('tunes the size and shadow of art that needs it, and leaves the rest alone', () => {
    expect(enemyFit('Raider 2')).toEqual({scale: 1, shadowX: 45, shadowY: 30, shadowWidth: 1, lift: 0});
    expect(enemyFit('Brute').lift).toBe(0);
    expect(enemyFit('Stinger').lift).toBeGreaterThan(0);
    expect(enemyFit('Warlord').scale).toBe(1.3);
    expect(enemyFit('Overlord').scale).toBeGreaterThan(1);
  });
});
