import {EffectType, ISummonEffect} from '../battle/IEffect';
import {StatusType} from '../battle/IStatus';
import {
  BOSS_ENCOUNTERS, BOUNTY_ENCOUNTERS, EASY_ENCOUNTERS, ELITE_ENCOUNTERS, NORMAL_ENCOUNTERS,
} from '../data/Encounters';
import {bogWitch, mireTroll, overlord, raider} from '../data/Enemies';
import {difficultyTier, scaleEnemy} from './Difficulty';

const damages = (enemy = raider) => enemy.intents!.flatMap((intent) => intent.effectList)
  .filter((effect) => effect.effectType === EffectType.DAMAGE_TARGET).map((effect) => effect.amount);

describe('difficulty', () => {
  it('starts at the base numbers and gets harder with every bounty cleared, with no cap', () => {
    expect([0, 1, 2].map(difficultyTier)).toEqual([
      {health: 1, damage: 1},
      {health: 1.2, damage: 1.15},
      {health: 1.4, damage: 1.3},
    ]);
    expect(difficultyTier(10)).toEqual({health: 3, damage: 2.5});
    expect(difficultyTier(-1)).toEqual(difficultyTier(0));
  });

  it('leaves enemies as they are at the first tier', () => {
    [...EASY_ENCOUNTERS, ...NORMAL_ENCOUNTERS, ...BOUNTY_ENCOUNTERS, ...ELITE_ENCOUNTERS, ...BOSS_ENCOUNTERS]
      .flatMap((encounter) => encounter.enemies)
      .forEach((enemy) => expect(scaleEnemy(enemy, difficultyTier(0))).toBe(enemy));
  });

  it('raises health and attack damage, rounded, and nothing else', () => {
    const tier = {health: 1.4, damage: 1.3};
    const tough = scaleEnemy(raider, tier);
    expect(tough.health).toBe(34);
    expect(tough.maxHealth).toBe(34);
    expect(damages(tough)).toEqual([8, 4]);
    // block stays the same
    expect(tough.intents![1].effectList[1]).toEqual(raider.intents![1].effectList[1]);
    expect(tough.name).toBe(raider.name);

    const witch = scaleEnemy(bogWitch, tier);
    expect(witch.intents!.map((intent) => intent.effectList.filter((e) => e.effectType !== EffectType.DAMAGE_TARGET)))
      .toEqual(bogWitch.intents!.map((intent) => intent.effectList.filter((e) => e.effectType !== EffectType.DAMAGE_TARGET)));
    expect(scaleEnemy(mireTroll, tier).statuses).toEqual({[StatusType.REGENERATE]: 6});
  });

  it('scales the enemies a boss summons too', () => {
    const tier = difficultyTier(2);
    const summon = scaleEnemy(overlord, tier).intents![0].effectList[0] as ISummonEffect;
    const base = overlord.intents![0].effectList[0] as ISummonEffect;
    expect(summon.enemy.maxHealth).toBe(Math.round(base.enemy.maxHealth * tier.health));
    expect(damages(summon.enemy)).toEqual(damages(base.enemy).map((amount) => Math.round(amount * tier.damage)));
  });
});
