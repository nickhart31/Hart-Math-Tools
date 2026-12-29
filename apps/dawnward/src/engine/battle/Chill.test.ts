import BattleBuilder from './BattleBuilder';
import {BattleService} from './BattleService';
import BattleTesterService from './BattleTesterService';
import IBattle, {Phase} from './IBattle';
import {costOf} from './ICard';
import {CharacterType, IdentifiedEnemy, IEnemyCharacter} from './ICharacter';
import {StatusType} from './IStatus';
import StatusService from './StatusService';
import {defend, strike} from '../data/Cards';
import {frostGiant, iceWraith} from '../data/Enemies';

const hero = {characterType: CharacterType.HERO, name: 'Hero', health: 80, maxHealth: 80} as const;
const battleWith = (enemy: IEnemyCharacter): IBattle => {
  let builder = BattleBuilder.initial().withHero(hero).withEnemy(enemy).withMana(3, 3);
  for (let i = 0; i < 5; i++) { builder = builder.putCardInDeck(strike).putCardInDeck(defend); }
  return BattleService.startBattle(builder.build());
};

const resolve = (battle: IBattle): IBattle => {
  while (battle.activeEffect || battle.effectQueue.length) {
    battle = BattleService.completeActiveEffect(battle);
    if (battle.effectQueue.length) { battle = BattleService.activateNextEffect(battle); }
  }
  return battle;
};

const toPlayerTurn = (battle: IBattle): IBattle => {
  do {
    battle = resolve(BattleService.advanceNonPlayerPhase(battle));
  } while (battle.phase !== Phase.PLAYER_ACTION && !battle.outcome);
  return battle;
};

const nextRound = (battle: IBattle): IBattle => toPlayerTurn(resolve(BattleService.endTurn(battle)));
const chilled = (battle: IBattle) => battle.hand.filter((id) => battle.cardMap[id].chilled);
const chill = (battle: IBattle) => StatusService.amount(battle.characterMap[battle.hero], StatusType.CHILL);

describe('Chill', () => {
  it('the Ice Wraith\'s Frost Touch chills one card in the next hand, which costs 1 more that turn', () => {
    let battle = toPlayerTurn(battleWith(iceWraith));
    expect(chilled(battle)).toEqual([]);
    battle = nextRound(battle);
    expect(chilled(battle)).toHaveLength(1);
    expect(chill(battle)).toBe(0);
    const id = chilled(battle)[0];
    expect(costOf(battle.cardMap[id])).toBe(2);
    const played = BattleService.playCard(battle, id, battle.enemyList[0]);
    expect(played.mana).toBe(battle.mana - 2);
  });

  it('a chilled card that can\'t be paid for can\'t be played', () => {
    let battle = nextRound(toPlayerTurn(battleWith(iceWraith)));
    battle = {...battle, mana: 1};
    const id = chilled(battle)[0];
    expect(BattleTesterService.canAfford(battle, id)).toBe(false);
    expect(BattleService.playCard(battle, id, battle.enemyList[0])).toBe(battle);
  });

  it('thaws as the turn ends', () => {
    let battle = nextRound(toPlayerTurn(battleWith(iceWraith)));
    const id = chilled(battle)[0];
    battle = resolve(BattleService.endTurn(battle));
    expect(battle.cardMap[id].chilled).toBeFalsy();
  });

  it('Grave Chill chills two cards', () => {
    let battle = toPlayerTurn(battleWith(iceWraith));
    battle = nextRound(nextRound(nextRound(battle)));
    expect(chilled(battle)).toHaveLength(2);
  });

  it('chills no more cards than the hand holds', () => {
    let battle = toPlayerTurn(battleWith(iceWraith));
    const frozen = StatusService.add(battle.characterMap[battle.hero], StatusType.CHILL, 9);
    battle = {...battle, characterMap: {...battle.characterMap, [battle.hero]: frozen}};
    battle = nextRound(battle);
    expect(chilled(battle)).toHaveLength(battle.hand.length);
  });
});

describe('the Frost Giant', () => {
  it('raises armor every other turn, then swings', () => {
    expect(frostGiant.intents!.map((intent) => intent.name)).toEqual(['Ice Armor', 'Glacier Smash', 'Hoarfrost', 'Avalanche']);
    let battle = toPlayerTurn(battleWith(frostGiant));
    battle = nextRound(battle);
    // his armor holds through the hero's turn, as he readies the blow
    const giant = battle.characterMap[battle.enemyList[0]] as IdentifiedEnemy;
    expect(giant.block).toBe(14);
    expect(giant.intent?.name).toBe('Glacier Smash');
  });
});
