import {
  ale, bagOfTricks, bogCurse, brawl, foresight, judgment, quickJab, shieldBash, tradePlaces, twinShot, vanish, venomStrike, ALL_CARDS,
} from '../data/Cards';
import BattleBuilder from './BattleBuilder';
import {BattleService} from './BattleService';
import {Phase} from './IBattle';
import {ICard} from './ICard';
import {CharacterType} from './ICharacter';
import {EffectType} from './IEffect';
import {canPowerUp, powerUp} from './PowerUp';

const amounts = (card: ICard) => card.effectList.map((effect) => ('amount' in effect ? effect.amount : undefined));
const draws = (card: ICard) => card.effectList.filter((effect) => effect.effectType === EffectType.DRAW_EFFECT).length;

describe('powerUp', () => {
  it('raises damage, block and statuses by half, rounded up', () => {
    expect(amounts(powerUp(shieldBash))).toEqual([9, 9]);
    expect(amounts(powerUp(venomStrike))).toEqual([8, 3]);
    expect(amounts(powerUp(twinShot))).toEqual([5, 5]);
    expect(amounts(powerUp(ale))).toEqual([3]);
  });

  it('raises both ends of a damage range', () => {
    expect(powerUp(brawl).effectList[0]).toMatchObject({amount: 3, maxAmount: 8});
  });

  it('raises both sides of a flip card but not the health it costs', () => {
    const powered = powerUp(judgment);
    expect(amounts(powered)).toEqual([15, 1]);
    expect(powered.flip?.effectList.map((effect) => 'amount' in effect && effect.amount)).toEqual([11, 3]);
  });

  it('draws one more card when there is nothing to raise', () => {
    expect(draws(powerUp(foresight))).toBe(2);
    expect(draws(powerUp(bagOfTricks))).toBe(1);
    expect(draws(powerUp(tradePlaces))).toBe(2);
    expect(draws(powerUp(vanish))).toBe(1);
  });

  it('improves every card but a curse', () => {
    ALL_CARDS.forEach((card) => expect(powerUp(card), card.name).not.toEqual(card));
    expect(canPowerUp(bogCurse)).toBe(false);
    expect(powerUp(bogCurse)).toBe(bogCurse);
  });

  it('powers up one play, not the card itself', () => {
    const battle = {
      ...BattleBuilder.initial()
        .withHero({characterType: CharacterType.HERO, name: 'Hero', health: 50, maxHealth: 50})
        .withEnemy({characterType: CharacterType.ENEMY, name: 'A', health: 40, maxHealth: 40})
        .withMana(3, 3)
        .putCardInHand(quickJab)
        .build(),
      phase: Phase.PLAYER_ACTION,
    };
    const [id] = battle.hand;
    const [enemy] = battle.enemyList;
    const played = BattleService.playCard(battle, id, enemy, true);
    expect(BattleService.activateNextEffect(played).characterMap[enemy].health).toBe(34);
    expect(played.cardMap[id]).toEqual(battle.cardMap[id]);
  });
});
