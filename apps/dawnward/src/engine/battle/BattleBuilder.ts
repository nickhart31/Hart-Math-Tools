import IBattle, {Phase} from './IBattle';
import {ICard} from './ICard';
import {CharacterType, IEnemyCharacter, IHeroCharacter} from './ICharacter';
import {IEffect} from './IEffect';
import {PotionKind} from './Potion';

export default class BattleBuilder {
  public static initial(): BattleBuilder {
    return new BattleBuilder(this.defaultBattle);
  }

  public static from(battle: IBattle): BattleBuilder {
    return new BattleBuilder(battle);
  }

  private static readonly defaultBattle: IBattle = {
    activeEffect: undefined,
    cardMap: {},
    characterMap: {},
    deck: [],
    discardPile: [],
    effectLog: [],
    effectQueue: [],
    enemyList: [],
    hand: [],
    hero: 0,
    mana: 0,
    maxMana: 0,
    nextId: 1,
    phase: Phase.UPKEEP,
    seed: 1,
    turn: 1,
  };

  private readonly battle;

  private constructor(battle: IBattle) {
    this.battle = {
      ...BattleBuilder.defaultBattle,
      ...battle,
    };
  }

  public build(): IBattle {
    if (!this.battle.hero) { throw new Error('Invalid battle.  Hero must be initialized.'); }
    return this.battle;
  }

  /** Potions on the hero's belt as they go into the fight. */
  public withPotions(potions: readonly PotionKind[]): BattleBuilder {
    return new BattleBuilder({...this.battle, potions});
  }

  public withHero(heroCharacter: IHeroCharacter): BattleBuilder {
    const id = this.battle.nextId;
    const hero = {id, ...heroCharacter};
    const characterMap = {...this.battle.characterMap, [id]: hero};
    const nextId = id + 1;
    return new BattleBuilder({
      ...this.battle,
      characterMap,
      hero: id,
      nextId,
    });
  }

  public withEnemy(enemyCharacter: IEnemyCharacter): BattleBuilder {
    const id = this.battle.nextId;
    const enemy = {id, ...enemyCharacter};
    const enemyList = [...this.battle.enemyList, id];
    const characterMap = {...this.battle.characterMap, [id]: enemy};
    const nextId = id + 1;
    return new BattleBuilder({
      ...this.battle,
      characterMap,
      enemyList,
      nextId,
    });
  }

  /** Tethers the enemy at this place in the row to the one at another, as if it had summoned it bound. */
  public tetherEnemy(enemyIndex: number, toIndex: number): BattleBuilder {
    const id = this.battle.enemyList[enemyIndex];
    const boundTo = this.battle.enemyList[toIndex];
    const enemy = this.battle.characterMap[id];
    if (!enemy || boundTo === undefined || enemy.characterType !== CharacterType.ENEMY) {
      throw new Error(`Invalid tether: no enemies at ${enemyIndex} and ${toIndex}.`);
    }
    return new BattleBuilder({
      ...this.battle,
      characterMap: {...this.battle.characterMap, [id]: {...enemy, boundTo}},
    });
  }

  public withMana(mana: number, maxMana: number): BattleBuilder {
    return new BattleBuilder({
      ...this.battle,
      mana,
      maxMana,
    });
  }

  public withSeed(seed: number): BattleBuilder {
    return new BattleBuilder({
      ...this.battle,
      seed,
    });
  }

  public withPhase(phase: Phase): BattleBuilder {
    return new BattleBuilder({
      ...this.battle,
      phase,
    });
  }

  public withEffectInQueue(effect: IEffect): BattleBuilder {
    return new BattleBuilder({
      ...this.battle,
      effectQueue: [...this.battle.effectQueue, effect],
    });
  }

  public putCardInDiscardPile(card: ICard): BattleBuilder {
    const {cardMap, id, nextId} = this.identifyCard(card);
    const discardPile = [...this.battle.discardPile, id];
    return new BattleBuilder({
      ...this.battle,
      cardMap,
      discardPile,
      nextId,
    });
  }

  public putCardInDeck(card: ICard): BattleBuilder {
    const {cardMap, id, nextId} = this.identifyCard(card);
    const deck = [...this.battle.deck, id];
    return new BattleBuilder({
      ...this.battle,
      cardMap,
      deck,
      nextId,
    });
  }

  public putCardInHand(card: ICard): BattleBuilder {
    const {cardMap, id, nextId} = this.identifyCard(card);
    const hand = [...this.battle.hand, id];
    return new BattleBuilder({
      ...this.battle,
      cardMap,
      hand,
      nextId,
    });
  }

  private identifyCard(card: ICard) {
    const id = this.battle.nextId;
    const nextId = id + 1;
    const identifiedCard = {id, ...card};
    const cardMap = {...this.battle.cardMap, [id]: identifiedCard};
    return {
      cardMap,
      id,
      nextId,
    };
  }
}
