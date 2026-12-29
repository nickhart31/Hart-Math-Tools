import {StatusType} from '../engine/battle/IStatus';
import {drunkHaze} from './drunkHaze';

describe('drunkHaze', () => {
  it('leaves the background clear below 5 Drunk', () => {
    expect(drunkHaze(undefined)).toBeUndefined();
    expect(drunkHaze({})).toBeUndefined();
    expect(drunkHaze({[StatusType.DRUNK]: 4})).toBeUndefined();
  });

  it('turns tipsy from 5 Drunk', () => {
    expect(drunkHaze({[StatusType.DRUNK]: 5})).toBe('tipsy');
    expect(drunkHaze({[StatusType.DRUNK]: 9})).toBe('tipsy');
  });

  it('turns reeling from 10 Drunk', () => {
    expect(drunkHaze({[StatusType.DRUNK]: 10})).toBe('reeling');
    expect(drunkHaze({[StatusType.DRUNK]: 25})).toBe('reeling');
  });
});
