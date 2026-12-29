import {EffectType} from '../engine/battle/IEffect';
import {StatusType} from '../engine/battle/IStatus';
import {effectSound} from './battleSounds';

describe('effectSound', () => {
  const strike = {effectType: EffectType.DAMAGE_TARGET, amount: 6, sourceId: 1, targetId: 2} as const;

  it('hits when damage gets through and clanks when block takes it all', () => {
    expect(effectSound({...strike, dealt: 4, blocked: 2})).toBe('hit');
    expect(effectSound({...strike, dealt: 0, blocked: 6})).toBe('block');
  });

  it('flicks for each card drawn', () => {
    expect(effectSound({effectType: EffectType.DRAW_EFFECT})).toBe('draw');
  });

  it('clanks when gaining block', () => {
    expect(effectSound({effectType: EffectType.BLOCK_TARGET, amount: 5, sourceId: 1, targetId: 1})).toBe('block');
  });

  it('sizzles for a poison tick', () => {
    expect(effectSound({effectType: EffectType.DAMAGE_TARGET, amount: 3, targetId: 2, ignoresBlock: true, dealt: 3})).toBe('poison');
  });

  it('shimmers for health gained, and stays quiet for a heal at full health', () => {
    const heal = {effectType: EffectType.HEAL_TARGET, amount: 2, sourceId: 1, targetId: 1} as const;
    expect(effectSound({...heal, dealt: 2})).toBe('heal');
    expect(effectSound({...heal, dealt: 0})).toBeUndefined();
  });

  it('stays quiet for statuses and nothing at all', () => {
    expect(effectSound({effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK, amount: 1, targetId: 2})).toBeUndefined();
    expect(effectSound(undefined)).toBeUndefined();
  });
});
