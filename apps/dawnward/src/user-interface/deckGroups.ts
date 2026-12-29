import {ICard} from '../engine/battle/ICard';
import {cardTheme, CardTheme} from './cardLook';

/** All copies of one card in a deck, shown once with a count. */
export interface ICardGroup {
  readonly card: ICard;
  readonly count: number;
}

export type DeckSort = 'cost' | 'name' | 'type';

const THEME_ORDER: CardTheme[] = ['attack', 'defend', 'debuff', 'skill'];

const byName = (a: ICardGroup, b: ICardGroup) => a.card.name.localeCompare(b.card.name);
const byCost = (a: ICardGroup, b: ICardGroup) => a.card.cost - b.card.cost || byName(a, b);
const byType = (a: ICardGroup, b: ICardGroup) =>
  THEME_ORDER.indexOf(cardTheme(a.card)) - THEME_ORDER.indexOf(cardTheme(b.card)) || byCost(a, b);

const COMPARE: {[sort in DeckSort]: (a: ICardGroup, b: ICardGroup) => number} = {
  cost: byCost,
  name: byName,
  type: byType,
};

/** Groups copies by card name, so even a very large deck is a short list. */
export function groupDeck(deck: readonly ICard[], sort: DeckSort = 'cost'): ICardGroup[] {
  const groups = new Map<string, ICardGroup>();
  deck.forEach((card) => {
    const group = groups.get(card.name);
    groups.set(card.name, {card: group ? group.card : card, count: (group ? group.count : 0) + 1});
  });
  return [...groups.values()].sort(COMPARE[sort]);
}
