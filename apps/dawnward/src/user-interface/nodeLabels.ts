import {NodeType} from '../engine/run/IRun';
import {IconName} from './icons';

export const NODE_ICON: {[type in NodeType]: IconName} = {
  [NodeType.BATTLE]: 'attack',
  [NodeType.ELITE]: 'elite',
  [NodeType.REST]: 'rest',
  [NodeType.SHOP]: 'shop',
  [NodeType.BOSS]: 'boss',
};

export const NODE_LABEL: {[type in NodeType]: string} = {
  [NodeType.BATTLE]: 'Battle',
  [NodeType.ELITE]: 'Elite battle',
  [NodeType.REST]: 'Rest',
  [NodeType.SHOP]: 'Shop',
  [NodeType.BOSS]: 'Boss',
};

/** Each bounty's shop by its picture's id. */
const SHOP_NAMES: {[background: string]: string} = {
  'hermits-hut': 'The Hermit\'s Hut',
  'hunters-lodge': 'The Hunter\'s Lodge',
  'roadside-shrine': 'The Roadside Shrine',
  'smugglers-cove': 'The Smuggler\'s Cove',
  'tinkers-workshop': 'The Tinker\'s Workshop',
  'caravan-tent': 'The Caravan Tent',
};

/** A shop's name, from the picture on its map node. */
export function shopName(background?: string): string {
  return (background && SHOP_NAMES[background]) || 'Shop';
}
