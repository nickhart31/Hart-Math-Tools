import {CSSProperties} from 'react';

/**
 * Fine tuning for one character's art, since every picture is drawn a little differently.
 * scale: size against everyone else; a hunched or bulky figure looks bigger than its height says.
 * shadowX: where the feet meet the ground, in pixels of the 880-tall art from its middle (right is positive).
 * shadowY: how far to raise the shadow, in the same pixels, for feet planted above the art's bottom edge.
 * shadowWidth: the shadow's width against the usual one.
 * lift: how much higher than usual the art sits, in the same pixels: a flier hovers (its shadow stays on the ground),
 *   and a negative lift sets a character lower, nearer the front (move its shadow down with shadowY).
 */
export interface IArtFit {
  scale: number;
  shadowX: number;
  shadowY: number;
  shadowWidth: number;
  lift: number;
}

export const NO_FIT: IArtFit = {scale: 1, shadowX: 0, shadowY: 0, shadowWidth: 1, lift: 0};

/** The CSS variables character.component.css reads to size the art and place its shadow. */
export const fitStyle = ({scale, shadowX, shadowY, shadowWidth, lift}: IArtFit): CSSProperties => (
  {'--art-scale': scale, '--shadow-x': shadowX, '--shadow-y': shadowY, '--shadow-width': shadowWidth, '--lift': lift} as CSSProperties
);
