import BattleBuilder from './BattleBuilder';
import BattleHistoryService from './BattleHistoryService';
import {BattleService} from './BattleService';
import BattleTesterService from './BattleTesterService';
import IBattle, {Phase} from './IBattle';
import IBattleHistory from './IBattleHistory';
import {CharacterType} from './ICharacter';
import {EffectType} from './IEffect';
import {InitialHistory} from './IHistory';
import {StatusType} from './IStatus';
import {
  POTION_BLOCK, POTION_ENERGY_GAIN, POTION_KINDS, POTION_REGENERATE, POTION_SHARPEN, PotionKind, POTIONS, potionHealAmount,
} from './Potion';
import StatusService from './StatusService';

const HERO = 1;
const ENEMY = 2;

/** A hurt hero on their turn with one potion on the belt: hero 1, enemy 2. */
const hurt = (kind = PotionKind.HEALTH, health = 40): IBattle => BattleBuilder.initial()
  .withHero({characterType: CharacterType.HERO, name: 'Hero', health, maxHealth: 80})
  .withEnemy({characterType: CharacterType.ENEMY, name: 'Enemy', health: 20, maxHealth: 20})
  .withMana(3, 3)
  .withPhase(Phase.PLAYER_ACTION)
  .withPotions([kind])
  .build();

const withHistory = (battle: IBattle): IBattleHistory => ({battle, history: new InitialHistory(battle)});

/** Plays out everything queued. */
const settle = (state: IBattleHistory): IBattleHistory => {
  while (state.battle.activeEffect || state.battle.effectQueue.length) { state = BattleHistoryService.run(state); }
  return state;
};

const drink = (battle: IBattle) => settle(BattleHistoryService.drinkPotion(withHistory(battle))).battle;
const hero = (battle: IBattle) => battle.characterMap[HERO];

describe('potions', () => {
  it('take their energy and leave the belt, as one action of the hero\'s that isn\'t a card', () => {
    POTION_KINDS.forEach((kind) => {
      const battle = hurt(kind);
      const drinking = BattleService.drinkPotion(battle);
      expect(drinking.potions).toEqual([]);
      const gain = kind === PotionKind.ENERGY ? POTION_ENERGY_GAIN : 0;
      expect(drinking.mana).toBe(3 - POTIONS[kind].energy + gain);
      expect(drinking.cardsPlayed).toBe(battle.cardsPlayed);
      drinking.effectQueue.forEach((effect, i) => expect(!!effect.startsAction).toBe(i === 0));
    });
  });

  it('health heals a quarter of max health, never past it', () => {
    expect(BattleService.drinkPotion(hurt()).effectQueue).toEqual([{
      amount: potionHealAmount(80), effectType: EffectType.HEAL_TARGET, sourceId: HERO, startsAction: true, targetId: HERO,
    }]);
    expect(hero(drink(hurt())).health).toBe(40 + 20);
    expect(hero(drink(hurt(PotionKind.HEALTH, 75))).health).toBe(80);
  });

  it('block gives block, energy gives energy, and strength sharpens every hit this turn', () => {
    expect(hero(drink(hurt(PotionKind.BLOCK))).block).toBe(POTION_BLOCK);
    expect(drink(hurt(PotionKind.ENERGY)).mana).toBe(3 + POTION_ENERGY_GAIN);
    const strong = drink(hurt(PotionKind.STRENGTH));
    expect(StatusService.amount(hero(strong), StatusType.SHARPEN)).toBe(POTION_SHARPEN);
    expect(StatusService.attackDamage(6, hero(strong))).toBe(6 + POTION_SHARPEN);
  });

  it('regeneration heals the hero at the start of each turn, unless a big blow landed since', () => {
    let battle = drink(hurt(PotionKind.REGENERATE));
    expect(StatusService.amount(hero(battle), StatusType.REGENERATE)).toBe(POTION_REGENERATE);
    const nextTurn = (b: IBattle) => {
      let state = withHistory(BattleService.endTurn(b));
      while (state.battle.phase !== Phase.UPKEEP) {
        state = settle({...state, battle: BattleService.advanceNonPlayerPhase(state.battle)});
      }
      return settle(state).battle;
    };
    battle = nextTurn(battle);
    expect(hero(battle).health).toBe(40 + POTION_REGENERATE);
    // a blow of twice the Regenerate or more stops the next heal
    const struckHero = {...hero(battle), healthLostSinceTurn: POTION_REGENERATE * 2};
    const struck = {...battle, characterMap: {...battle.characterMap, [HERO]: struckHero}};
    expect(hero(nextTurn({...struck, phase: Phase.PLAYER_ACTION})).health).toBe(hero(battle).health);
    expect(battle.characterMap[ENEMY].health).toBe(20);
  });

  it('can\'t be drunk without one, without the energy, outside the hero\'s turn, or mid effect, and a heal not at full health', () => {
    expect(BattleTesterService.canDrinkPotion(hurt())).toBe(true);
    expect(BattleTesterService.canDrinkPotion({...hurt(), potions: []})).toBe(false);
    expect(BattleTesterService.canDrinkPotion({...hurt(), potions: undefined})).toBe(false);
    expect(BattleTesterService.canDrinkPotion(hurt(), 1)).toBe(false);
    expect(BattleTesterService.canDrinkPotion({...hurt(), mana: 0})).toBe(false);
    expect(BattleTesterService.canDrinkPotion(hurt(PotionKind.HEALTH, 80))).toBe(false);
    expect(BattleTesterService.canDrinkPotion({...hurt(), phase: Phase.ENEMY_ACTION})).toBe(false);
    expect(BattleTesterService.canDrinkPotion({...BattleService.drinkPotion(hurt()), potions: [PotionKind.BLOCK]})).toBe(false);
    // the others are fine at full health, and the energy potion needs no energy
    expect(BattleTesterService.canDrinkPotion(hurt(PotionKind.BLOCK, 80))).toBe(true);
    expect(BattleTesterService.canDrinkPotion({...hurt(PotionKind.ENERGY), mana: 0})).toBe(true);
    expect(BattleTesterService.canDrinkAnyPotion(hurt(PotionKind.HEALTH, 80))).toBe(false);
    [{...hurt(), potions: []}, hurt(PotionKind.HEALTH, 80), {...hurt(), phase: Phase.ENEMY_ACTION}].forEach((battle) => {
      const state = withHistory(battle);
      expect(BattleHistoryService.drinkPotion(state)).toBe(state);
    });
    expect(BattleService.drinkPotion({...hurt(), mana: 0})).toEqual({...hurt(), mana: 0});
  });
});
