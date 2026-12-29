import {CharacterType, IdentifiedCharacter} from '../engine/battle/ICharacter';
import {EffectType} from '../engine/battle/IEffect';
import {StatusType} from '../engine/battle/IStatus';
import {strikeAlreadyLunged, characterMotion} from './characterMotion';

const hero = {id: 1, characterType: CharacterType.HERO} as IdentifiedCharacter;
const enemy = {id: 2, characterType: CharacterType.ENEMY} as IdentifiedCharacter;
const strike = {effectType: EffectType.DAMAGE_TARGET, amount: 6, sourceId: 1, targetId: 2} as const;

describe('characterMotion', () => {
  it('lunges the attacker toward its target', () => {
    expect(characterMotion(hero, strike)).toBe('lunge-right');
    expect(characterMotion(enemy, {...strike, sourceId: 2, targetId: 1})).toBe('lunge-left');
    expect(characterMotion(enemy, {effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK, amount: 1, sourceId: 2, targetId: 1}))
      .toBe('lunge-left');
  });

  it('keeps self-only effects such as block still', () => {
    expect(characterMotion(hero, {effectType: EffectType.BLOCK_TARGET, amount: 5, sourceId: 1, targetId: 1})).toBeUndefined();
  });

  it('shakes on direct damage, flashes a shield when block took it all, and pulses for poison', () => {
    expect(characterMotion(enemy, {...strike, dealt: 6, blocked: 0})).toBe('hit');
    expect(characterMotion(enemy, {...strike, dealt: 0, blocked: 6})).toBe('blocked');
    expect(characterMotion(enemy, {effectType: EffectType.DAMAGE_TARGET, amount: 3, targetId: 2, ignoresBlock: true, dealt: 3}))
      .toBe('poison');
  });

  it('gets a raised enemy back up, but not one only healed', () => {
    const call = {effectType: EffectType.HEAL_TARGET, amount: 10, sourceId: 3, targetId: 2, toBound: true, dealt: 10} as const;
    expect(characterMotion(enemy, {...call, raised: true})).toBe('rise');
    expect(characterMotion(enemy, call)).toBeUndefined();
  });

  it('does nothing for characters the effect does not involve', () => {
    expect(characterMotion({...enemy, id: 3}, {...strike, dealt: 6})).toBeUndefined();
    expect(characterMotion(hero, undefined)).toBeUndefined();
  });
});

describe('one lunge per action', () => {
  const venomStrike = [
    {effectType: EffectType.DAMAGE_TARGET, amount: 5, sourceId: 1, targetId: 2, startsAction: true},
    {effectType: EffectType.APPLY_STATUS, status: StatusType.POISON, amount: 2, sourceId: 1, targetId: 2},
  ] as const;

  it('lunges on the first hit of a card and not on the rest', () => {
    expect(strikeAlreadyLunged([], venomStrike[0])).toBe(false);
    expect(strikeAlreadyLunged([venomStrike[0]], venomStrike[1])).toBe(true);
    expect(characterMotion(hero, venomStrike[1], true)).toBeUndefined();
    // the target still reacts to every hit
    expect(characterMotion(enemy, {...venomStrike[0], dealt: 5}, true)).toBe('hit');
  });

  it('lunges again for the next card, even the same one', () => {
    expect(strikeAlreadyLunged([venomStrike[0], venomStrike[1]], venomStrike[0])).toBe(false);
  });

  it('lunges again for each strike of a multi-hit card', () => {
    const knife = {...strike, amount: 3};
    const knives = [{...knife, startsAction: true, startsStrike: true}, {...knife, startsStrike: true}] as const;
    expect(strikeAlreadyLunged([knives[0]], knives[1])).toBe(false);
  });

  it('lunges once for the hits of one strike, such as a volley', () => {
    const arrow = {...strike, amount: 3};
    expect(strikeAlreadyLunged([{...arrow, startsAction: true, startsStrike: true}], arrow)).toBe(true);
  });

  it('still lunges when a card blocks first and attacks second', () => {
    const block = {effectType: EffectType.BLOCK_TARGET, amount: 5, sourceId: 1, targetId: 1, startsAction: true} as const;
    expect(strikeAlreadyLunged([block], {...strike})).toBe(false);
  });

  it('bows with a crimson pulse for a sacrifice, never a lunge', () => {
    const hero = {characterType: CharacterType.HERO, health: 50, id: 1, maxHealth: 75, name: 'Osric & Elara'} as IdentifiedCharacter;
    const sacrifice = {
      amount: 3, dealt: 3, effectType: EffectType.DAMAGE_TARGET, ignoresBlock: true, self: true, sourceId: 1, targetId: 1,
    } as const;
    expect(characterMotion(hero, sacrifice)).toBe('sacrifice');
  });
});
