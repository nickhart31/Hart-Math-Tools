// @vitest-environment jsdom
import {act, renderHook} from '@testing-library/react';
import {LAND_GAP_MS, LAND_MS, TEAR_GAP_MS, TEAR_MS, useBoardRefill} from './boardRefill';

describe('useBoardRefill', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('tears the posters down one by one, posts the new board, then lands its posters one by one', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({matches: false})));
    const post = vi.fn();
    const {result} = renderHook(() => useBoardRefill(3, false, post));
    expect(result.current[0]).toBeUndefined();
    act(() => result.current[1]());
    expect(result.current[0]).toBe('tearing');
    act(() => { vi.advanceTimersByTime(2 * TEAR_GAP_MS + TEAR_MS - 1); });
    expect(post).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(post).toHaveBeenCalledTimes(1);
    expect(result.current[0]).toBe('landing');
    act(() => { vi.advanceTimersByTime(2 * LAND_GAP_MS + LAND_MS); });
    expect(result.current[0]).toBeUndefined();
  });

  it('starts by itself while asked to, and with reduced motion posts the new board at once', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({matches: true})));
    const post = vi.fn();
    renderHook(() => useBoardRefill(3, true, post));
    act(() => { vi.advanceTimersByTime(0); });
    expect(post).toHaveBeenCalledTimes(1);
  });
});
