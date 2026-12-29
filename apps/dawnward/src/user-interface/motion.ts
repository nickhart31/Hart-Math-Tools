/** Motion is off when the player asks for less of it, or where there's no way to ask (tests). */
export const reducedMotion = (): boolean =>
  typeof window.matchMedia !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
