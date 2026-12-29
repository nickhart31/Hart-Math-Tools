import {BATTLE_BACKGROUNDS, CAMP_BACKGROUNDS, SHOP_BACKGROUNDS} from '../engine/data/Backgrounds';
import {IMapNode, NodeType} from '../engine/run/IRun';

const files = import.meta.glob<string>('./backgrounds/*.webp', {eager: true, import: 'default', query: '?url'});

/** Picture URL for each background id, battles', shops' and camps'. */
export const BACKGROUND_ART: {[id: string]: string} = Object.fromEntries(
  [...BATTLE_BACKGROUNDS, ...SHOP_BACKGROUNDS, ...CAMP_BACKGROUNDS].map((id) => [id, files[`./backgrounds/${id}.webp`]]),
);

/** Inline style that shows a background, or nothing (the default field) for an unknown id. */
export function backgroundStyle(id?: string): React.CSSProperties | undefined {
  const url = id ? BACKGROUND_ART[id] : undefined;
  return url ? {backgroundImage: `url('${url}')`} : undefined;
}

/**
 * Inline style for a screen's blurred, dimmed backdrop (see .run-backdrop): the
 * given battle background, or the tavern when there is none.
 */
export function backdropStyle(id?: string): React.CSSProperties | undefined {
  const url = id ? BACKGROUND_ART[id] : undefined;
  return url ? {'--backdrop': `url('${url}')`} as React.CSSProperties : undefined;
}

/** Stands in for a rest stop or shop without a picture of its own, such as on a map saved before them. */
const REST_ART = files['./backgrounds/tavern.webp'];

/**
 * The picture a map node previews: its place, a fight's background, a shop or a camp, or the
 * tavern for a rest stop or shop without a picture of its own.
 */
export function nodeArt(node: IMapNode): string | undefined {
  if (node.background) { return BACKGROUND_ART[node.background]; }
  return node.type === NodeType.REST || node.type === NodeType.SHOP ? REST_ART : undefined;
}
