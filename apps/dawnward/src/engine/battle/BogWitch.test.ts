import BattleBuilder from './BattleBuilder';
import {BattleService} from './BattleService';
import IBattle, {Phase} from './IBattle';
import {CharacterType, IdentifiedEnemy, IEnemyCharacter} from './ICharacter';
import {EffectType, IEffect} from './IEffect';
import {StatusType} from './IStatus';
import {bogCurse, strike} from '../data/Cards';
import {bogWitch, mireTroll} from '../data/Enemies';

const hero = {characterType: CharacterType.HERO, name: 'Hero', health: 80, maxHealth: 80} as const;
const battleWith = (enemy: IEnemyCharacter): IBattle => {
  let builder = BattleBuilder.initial().withHero(hero).withEnemy(enemy).withMana(3, 3);
  for (let i = 0; i < 10; i++) { builder = builder.putCardInDeck(strike); }
  return BattleService.startBattle(builder.build());
};

const resolve = (battle: IBattle, ...effects: IEffect[]): IBattle => {
  battle = {...battle, effectQueue: [...battle.effectQueue, ...effects]};
  while (battle.activeEffect || battle.effectQueue.length) {
    battle = BattleService.completeActiveEffect(battle);
    if (battle.effectQueue.length) { battle = BattleService.activateNextEffect(battle); }
  }
  return battle;
};

/** Steps through the non-player phases until it is the player's turn. */
const toPlayerTurn = (battle: IBattle): IBattle => {
  do {
    battle = resolve(BattleService.advanceNonPlayerPhase(battle));
  } while (battle.phase !== Phase.PLAYER_ACTION && !battle.outcome);
  return battle;
};

/** Ends the player's turn and plays out the enemies' turn, back to the player. */
const nextRound = (battle: IBattle): IBattle => toPlayerTurn(resolve(BattleService.endTurn(battle)));

const enemy = (battle: IBattle) => battle.characterMap[battle.enemyList[0]] as IdentifiedEnemy;
const hit = (battle: IBattle, amount: number): IEffect =>
  ({amount, effectType: EffectType.DAMAGE_TARGET, sourceId: battle.hero, targetId: battle.enemyList[0]});

describe('the Bog Witch', () => {
  it('opens by shuffling two Bog Curses into the draw pile, as new cards of this fight', () => {
    let battle = toPlayerTurn(battleWith(bogWitch));
    expect(enemy(battle).intent?.name).toBe('Bog Curse');
    const before = battle.nextId;
    battle = nextRound(battle);
    const curses = Object.values(battle.cardMap).filter((card) => card.name === bogCurse.name);
    expect(curses.map((card) => card.id)).toEqual([before, before + 1]);
    expect(curses.every((card) => [...battle.deck, ...battle.hand].includes(card.id))).toBe(true);
    expect(battle.nextId).toBe(before + 2);
  });

  it('adds nothing once she has fallen', () => {
    let battle = toPlayerTurn(battleWith(bogWitch));
    battle = resolve(battle, hit(battle, 999));
    expect(Object.values(battle.cardMap).some((card) => card.name === bogCurse.name)).toBe(false);
  });

  it('a Bog Curse does nothing, costs 1 and is gone for the fight once played', () => {
    let battle = toPlayerTurn(battleWith(bogWitch));
    battle = resolve(battle, {amount: 1, card: bogCurse, effectType: EffectType.ADD_TO_DRAW_PILE});
    const id = battle.nextId - 1;
    battle = {...battle, deck: battle.deck.filter((card) => card !== id), hand: [id, ...battle.hand]};
    const played = resolve(BattleService.playCard(battle, id));
    expect(played.mana).toBe(battle.mana - 1);
    expect(played.characterMap).toEqual(battle.characterMap);
    expect([...played.deck, ...played.hand, ...played.discardPile]).not.toContain(id);
  });
});

describe('the Mire Troll', () => {
  const wounded = (battle: IBattle, amount: number) => resolve(battle, hit(battle, amount));

  it('regenerates at the start of his turn', () => {
    let battle = toPlayerTurn(battleWith(mireTroll));
    battle = wounded(battle, 10);
    expect(enemy(battle).health).toBe(70);
    battle = nextRound(battle);
    expect(enemy(battle).health).toBe(76);
  });

  it('does not regenerate after losing twice his Regenerate in one round', () => {
    let battle = toPlayerTurn(battleWith(mireTroll));
    battle = wounded(battle, 6);
    battle = wounded(battle, 6);
    battle = nextRound(battle);
    expect(enemy(battle).health).toBe(68);
    // the count starts again each round, so a small wound next round lets him heal again:
    // his Wallow's 10 block soaks most of this hit, and he loses 5
    battle = wounded(battle, 15);
    battle = nextRound(battle);
    expect(enemy(battle).health).toBe(69);
  });

  it('counts only health lost, not damage his block soaks', () => {
    let battle = toPlayerTurn(battleWith(mireTroll));
    battle = {...battle, characterMap: {...battle.characterMap, [battle.enemyList[0]]: {...enemy(battle), block: 10}}};
    battle = wounded(battle, 20);
    expect(enemy(battle).health).toBe(70);
    expect(enemy(battle).healthLostSinceTurn).toBe(10);
    battle = nextRound(battle);
    expect(enemy(battle).health).toBe(76);
  });

  it('does not heal at full health', () => {
    let battle = toPlayerTurn(battleWith(mireTroll));
    battle = nextRound(battle);
    expect(battle.effectLog.some((effect) => effect.effectType === EffectType.HEAL_TARGET)).toBe(false);
  });

  it('keeps his Regenerate for the whole fight', () => {
    let battle = toPlayerTurn(battleWith(mireTroll));
    for (let i = 0; i < 4; i++) { battle = nextRound(battle); }
    expect(enemy(battle).statuses?.[StatusType.REGENERATE]).toBe(6);
  });
});
