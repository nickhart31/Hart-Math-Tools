/**
 * What the board can sit on. All pale and muted, so the board, buttons and clock stand out on every
 * one. The textures themselves are in index.css.
 */
export interface ITableTop {
  readonly name: string;
  readonly kind: 'cloth' | 'linen' | 'paper';
  readonly color: string;
  /** The checks of a cloth. */
  readonly check?: string;
}

export const TABLE_TOPS: readonly ITableTop[] = [
  {name: 'blue cloth', kind: 'cloth', color: '#fbfcfb', check: 'rgb(74 124 150 / 0.12)'},
  {name: 'sage cloth', kind: 'cloth', color: '#fbfcf9', check: 'rgb(92 130 80 / 0.13)'},
  {name: 'rose cloth', kind: 'cloth', color: '#fdfbfa', check: 'rgb(178 92 96 / 0.11)'},
  {name: 'picnic cloth', kind: 'cloth', color: '#fdfaf6', check: 'rgb(176 58 50 / 0.24)'},
  {name: 'butter cloth', kind: 'cloth', color: '#fdfcf8', check: 'rgb(200 156 52 / 0.14)'},
  {name: 'mist linen', kind: 'linen', color: '#d9e3e4'},
  {name: 'sage linen', kind: 'linen', color: '#dce4d6'},
  {name: 'lavender linen', kind: 'linen', color: '#e1dfe9'},
  {name: 'blush linen', kind: 'linen', color: '#eddfdc'},
  {name: 'white paper', kind: 'paper', color: '#fbfaf7'},
  {name: 'sky paper', kind: 'paper', color: '#e4eef4'},
  {name: 'mint paper', kind: 'paper', color: '#e5f0e6'},
];

/** The index of a random table top, never the same one twice running. */
export function nextTableTop(current?: number): number {
  const others = TABLE_TOPS.map((_, k) => k).filter((k) => k !== current);
  return others[Math.floor(Math.random() * others.length)];
}
