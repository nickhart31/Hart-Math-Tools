import EffectService from './EffectService';
import IBattle, {BattleOutcome, Phase} from './IBattle';
import {CardType, costOf, ICard, IIdentifiedCardMap, playedSide} from './ICard';
import {CharacterType, IdentifiedCharacter, IdentifiedEnemy, IEnemyCharacter, IEnemyIntent, IHeroCharacter} from './ICharacter';
import {EffectType, ICardEffect, IEffect, IFightCounts, IScaling, ITargetedAmountEffect, IUnTargetedEffect} from './IEffect';
import {StatusType} from './IStatus';
import {powerUp} from './PowerUp';
import {POTION_BLOCK, POTION_ENERGY_GAIN, POTION_STATUS, PotionKind, POTIONS, potionHealAmount} from './Potion';
import {nextInt, shuffled} from './Random';
import StatusService from './StatusService';

export const HAND_SIZE = 5;

/** The battle screen has room for this many enemies, so summons stop there. */
export const MAX_ENEMIES = 3;

/** Teamwork: what a duo's card adds to each of its damage and block, played right after the other partner's card. */
export const TEAMWORK_BONUS = 3;

export class BattleService {

  /** Shuffles the starting deck and gets the battle ready for its first upkeep. */
  public static startBattle(battle: IBattle): IBattle {
    const [deck, seed] = shuffled([...battle.deck, ...battle.discardPile, ...battle.hand], battle.seed);
    return {
      ...battle,
      deck,
      discardPile: [],
      hand: [],
      mana: battle.maxMana,
      phase: Phase.UPKEEP,
      seed,
      turn: 1,
    };
  }

  /** Draws from the top of the deck, shuffling the discard pile in when the deck runs out. */
  public static draw(battle: IBattle, quantity: number = 1): IBattle {
    for (let i = 0; i < quantity; i++) {
      if (!battle.deck.length) {
        battle = BattleService.shuffle(battle);
      }
      if (!battle.deck.length) { break; }
      battle = {
        ...battle,
        deck: battle.deck.slice(1),
        hand: [battle.deck[0], ...battle.hand],
      };
    }
    return battle;
  }

  /** Shuffles the discard pile into the deck. */
  public static shuffle(battle: IBattle): IBattle {
    const [deck, seed] = shuffled([...battle.deck, ...battle.discardPile], battle.seed);
    return {
      ...battle,
      deck,
      discardPile: [],
      seed,
    };
  }

  /** Plays a card from the hand. Powered up, this one play is stronger; the card itself doesn't change. */
  public static playCard(battle: IBattle, cardId: number, targetId?: number, powered = false): IBattle {
    const card = powered ? powerUp(battle.cardMap[cardId]) : battle.cardMap[cardId];
    const cost = costOf(card);
    if (battle.mana < cost) {
      // TODO fire an event to show a 'not enough mana' message
      return battle;
    }
    const effectToQueueList = BattleService.prepCardEffects(battle, card, targetId);
    const effectQueue = [...battle.effectQueue, ...effectToQueueList];
    const hand = battle.hand.filter((id) => id !== cardId);
    // an exhausted or ethereal card is gone for the rest of the fight
    const discardPile = BattleService.leavesForGood(card) ? battle.discardPile : [...battle.discardPile, cardId];
    const mana = battle.mana - cost;
    return {
      ...battle,
      cardsPlayed: (battle.cardsPlayed ?? 0) + 1,
      discardPile,
      effectQueue,
      hand,
      lastPartner: BattleService.keepsTeamwork(card) ? battle.lastPartner : playedSide(card, BattleService.lead(battle)).partner,
      mana,
    };
  }

  /**
   * The hero drinks the potion in this belt slot: it takes its energy and does what it does, as one
   * action of its own. It isn't a card, so it doesn't count as one played.
   */
  public static drinkPotion(battle: IBattle, slot = 0): IBattle {
    const kind = battle.potions?.[slot];
    if (!kind || battle.mana < POTIONS[kind].energy) { return battle; }
    const effects = BattleService.markActionStart(BattleService.potionEffects(battle, kind));
    const gain = kind === PotionKind.ENERGY ? POTION_ENERGY_GAIN : 0;
    return {
      ...battle,
      effectQueue: [...battle.effectQueue, ...effects],
      mana: battle.mana - POTIONS[kind].energy + gain,
      potions: battle.potions!.filter((_, i) => i !== slot),
    };
  }

  /** What a potion does to the hero who drinks it. The energy potion's energy is not an effect: it's there at once. */
  private static potionEffects(battle: IBattle, kind: PotionKind): IEffect[] {
    const hero = battle.characterMap[battle.hero];
    const on = {sourceId: hero.id, targetId: hero.id};
    const status = POTION_STATUS[kind];
    if (status) { return [{...on, amount: status[1], effectType: EffectType.APPLY_STATUS, status: status[0]}]; }
    switch (kind) {
      case PotionKind.HEALTH:
        return [{...on, amount: potionHealAmount(hero.maxHealth), effectType: EffectType.HEAL_TARGET}];
      case PotionKind.BLOCK:
        return [{...on, amount: POTION_BLOCK, effectType: EffectType.BLOCK_TARGET}];
      default:
        return [];
    }
  }

  /** Whether a played card is gone for the rest of the fight instead of going to the discard pile. */
  public static leavesForGood(card: ICard): boolean {
    return !!card.exhaust || !!card.ethereal;
  }

  /**
   * The player picks one of the cards on offer (Bag of Tricks). It joins the hand as a new card of
   * this fight only, and the effect that offered it can finish.
   */
  public static chooseCard(battle: IBattle, index: number): IBattle {
    const card = battle.choice?.[index];
    if (!card) { return battle; }
    const id = battle.nextId;
    return {
      ...battle,
      cardMap: {...battle.cardMap, [id]: {...card, id}},
      choice: undefined,
      hand: [id, ...battle.hand],
      nextId: id + 1,
    };
  }

  /**
   * Starts the next queued effect. Effects from a character who has died since they
   * were queued (such as an enemy killed by its own poison before its move) are
   * dropped: the dead never act, not even for a no-op animation.
   */
  public static activateNextEffect(battle: IBattle): IBattle {
    const queue = battle.effectQueue.filter((effect) => !BattleService.sourceIsDead(battle, effect));
    const activeEffect = queue[0];
    const effectQueue = queue.slice(1);
    const effectActive = {
      ...battle,
      activeEffect,
      effectQueue,
    };
    return EffectService.activate(effectActive);
  }

  public static completeActiveEffect(battle: IBattle): IBattle {
    if (!battle.activeEffect) { return battle; }
    const effectLog = [...battle.effectLog, battle.activeEffect];
    const activeEffect = undefined;
    // once the battle is decided, nothing left in the queue matters
    const effectQueue = battle.outcome ? [] : battle.effectQueue;
    return {
      ...battle,
      activeEffect,
      effectLog,
      effectQueue,
    };
  }

  /** Works out whether the battle has been won or lost. */
  public static checkOutcome(battle: IBattle): IBattle {
    if (battle.outcome) { return battle; }
    let outcome: BattleOutcome | undefined;
    if (battle.characterMap[battle.hero].health <= 0) {
      outcome = BattleOutcome.LOST;
    } else if (!BattleService.livingEnemies(battle).some((enemy) => !BattleService.summonerFell(battle, enemy))) {
      outcome = BattleOutcome.WON;
    }
    return outcome ? {...battle, outcome} : battle;
  }

  public static isAlive(character?: IdentifiedCharacter): boolean {
    return !!character && character.health > 0;
  }

  /** Whether the effect came from a character who is no longer alive. */
  public static sourceIsDead(battle: IBattle, effect: IEffect): boolean {
    const sourceId = 'sourceId' in effect ? effect.sourceId : undefined;
    return sourceId !== undefined && !BattleService.isAlive(battle.characterMap[sourceId]);
  }

  /** A summoned enemy bound to a summoner who has fallen. It has left the fight, so it needn't be beaten. */
  public static summonerFell(battle: IBattle, enemy: IEnemyCharacter): boolean {
    return enemy.boundTo !== undefined && !BattleService.isAlive(battle.characterMap[enemy.boundTo]);
  }

  /** Whether an enemy's effect heals the enemies tethered to it, raising the fallen (the Siren's Call). */
  public static mendsBound(effect: IEffect): boolean {
    return effect.effectType === EffectType.HEAL_TARGET && !!effect.toBound;
  }

  /** The enemies tethered to this one, standing or fallen, in the order they appear. */
  public static boundTo(battle: IBattle, summonerId: number): IdentifiedEnemy[] {
    return battle.enemyList
      .map((id) => battle.characterMap[id])
      .filter((c): c is IdentifiedEnemy => c.characterType === CharacterType.ENEMY && c.boundTo === summonerId);
  }

  /**
   * A fallen enemy whose summoner still stands and can raise it again, such as the Siren's sailor. It
   * stays on the field, down: it can't be targeted and doesn't act until it is raised.
   */
  public static isDowned(battle: IBattle, character: IdentifiedCharacter): character is IdentifiedEnemy {
    if (character.characterType !== CharacterType.ENEMY || character.boundTo === undefined || BattleService.isAlive(character)) {
      return false;
    }
    const summoner = battle.characterMap[character.boundTo];
    return BattleService.isAlive(summoner) && summoner.characterType === CharacterType.ENEMY
      && !!summoner.intents?.some((intent) => intent.effectList.some(BattleService.mendsBound));
  }

  /** Living enemies, in the order they appear. */
  public static livingEnemies(battle: IBattle): IdentifiedEnemy[] {
    return battle.enemyList
      .map((id) => battle.characterMap[id])
      .filter((c): c is IdentifiedEnemy => c.characterType === CharacterType.ENEMY && c.health > 0);
  }

  public static endTurn(battle: IBattle): IBattle {
    if (battle.phase !== Phase.PLAYER_ACTION || battle.outcome) { return battle; }
    // ethereal cards fade away instead of going to the discard pile
    const kept = battle.hand.filter((id) => !battle.cardMap[id].ethereal);
    const discardPile = [...battle.discardPile, ...kept];
    const hand: number[] = [];
    battle = {
      ...battle,
      // chilled cards thaw as the turn ends
      cardMap: BattleService.thaw(battle.cardMap),
      discardPile,
      hand,
    };
    return this.advanceNonPlayerPhase(battle);
  }

  public static advanceNonPlayerPhase(battle: IBattle): IBattle {
    if (battle.outcome) { return battle; }
    switch (battle.phase) {
      case Phase.UPKEEP:
        return this.selectEnemyAction(battle);
      case Phase.ENEMY_CHOOSE_ACTION:
        return this.doDrawStep(battle);
      case Phase.DRAW:
        return this.beginPlayerAction(battle);
      case Phase.PLAYER_ACTION:
        return this.queueEnemyActions(battle);
      case Phase.ENEMY_ACTION:
        return this.doUpkeep(battle);
      default:
        return battle;
    }
  }

  private static doUpkeep(battle: IBattle): IBattle {
    const phase = Phase.UPKEEP;
    // TODO stuff like, tick buffs and expire any that have timed out
    const mana = battle.maxMana; // TODO possibly factor in any buffs/de-buffs for this
    const turn = battle.turn + 1;
    // the enemies' turn is over: their Weak and Vulnerable count down
    battle = StatusService.tickDurations(battle, battle.enemyList);
    // the hero's block lasts through the enemies' turn, then wears off, and so does Vanish
    battle = BattleService.clearBlock(battle, [battle.hero]);
    battle = StatusService.clear(battle, [battle.hero], StatusType.VANISH);
    // poison hurts at the start of the hero's turn, a Regeneration potion heals, and Delayed Blasts land
    battle = StatusService.tickPoison(battle, [battle.hero]);
    battle = StatusService.regenerate(battle, [battle.hero]);
    battle = StatusService.detonateBlasts(battle, battle.enemyList);
    // a duo's partners take turns in front
    battle = BattleService.swapLead(battle);
    return {
      ...battle,
      mana,
      phase,
      turn,
    };
  }

  /** A duo hero's partners trade places: the next one in their order steps in front. A solo hero is unchanged. */
  public static swapLead(battle: IBattle): IBattle {
    const hero = battle.characterMap[battle.hero];
    if (hero.characterType !== CharacterType.HERO || !hero.partners?.length) { return battle; }
    const lead = BattleService.nextPartner(hero);
    return {...battle, characterMap: {...battle.characterMap, [hero.id]: {...hero, lead}}};
  }

  /** The partner who leads after this one, in turn. */
  public static nextPartner(hero: IHeroCharacter): string | undefined {
    const partners = hero.partners ?? [];
    if (!partners.length) { return undefined; }
    const index = hero.lead === undefined ? -1 : partners.indexOf(hero.lead);
    return partners[(index + 1) % partners.length];
  }

  /** The partner in front, for a duo hero. A solo hero has none. */
  public static lead(battle: IBattle): string | undefined {
    const hero = battle.characterMap[battle.hero];
    return hero && hero.characterType === CharacterType.HERO ? hero.lead : undefined;
  }

  /**
   * The move an enemy makes on a given turn (counting from 1): its moves in order,
   * repeating, starting from its rotation start. Moves marked once are skipped after
   * the first time through. A summoned enemy starts from its first move on the turn
   * it arrives.
   */
  public static intentFor(enemy: IEnemyCharacter, turn: number): IEnemyIntent | undefined {
    const intents = enemy.intents || [];
    const turnsIn = turn - (enemy.arrivedOnTurn ?? 1);
    if (turnsIn < 0) { return undefined; }
    const step = turnsIn + (enemy.rotationStart ?? 0);
    if (step < intents.length) { return intents[step]; }
    const repeating = intents.filter((intent) => !intent.once);
    return repeating.length ? repeating[(step - intents.length) % repeating.length] : undefined;
  }

  /**
   * What an enemy will do the turn after the one it is showing now, which
   * Foresight reveals. Moves cycle in order, so it is always known ahead.
   */
  public static nextIntent(battle: IBattle, enemy: IdentifiedCharacter): IEnemyIntent | undefined {
    if (enemy.characterType !== CharacterType.ENEMY) { return undefined; }
    // in upkeep the turn has moved on but the enemies have not picked their new move yet
    const next = battle.phase === Phase.UPKEEP ? battle.turn : battle.turn + 1;
    return BattleService.intentFor(enemy, next);
  }

  /**
   * Starts each living enemy at a random move of its rotation. Enemies with the same moves, like a
   * pair of Hellhounds, start at different ones where there are enough to go round, so they don't
   * act in lockstep. The rolls come from the battle's seed, so history replays the same.
   */
  public static staggerRotations(battle: IBattle): IBattle {
    const packs = new Map<string, IdentifiedEnemy[]>();
    BattleService.livingEnemies(battle).forEach((enemy) => {
      const moves = (enemy.intents ?? []).map((intent) => intent.name).join('\n');
      packs.set(moves, [...(packs.get(moves) ?? []), enemy]);
    });
    let seed = battle.seed;
    const characterMap = {...battle.characterMap};
    packs.forEach((pack) => {
      const moves = pack[0].intents?.length ?? 0;
      if (moves < 2) { return; }
      const [starts, next] = shuffled(Array.from({length: moves}, (_, i) => i), seed);
      seed = next;
      pack.forEach((enemy, i) => { characterMap[enemy.id] = {...enemy, rotationStart: starts[i % moves]}; });
    });
    return {...battle, characterMap, seed};
  }

  /** Each living enemy picks its next move, in order, repeating once it runs out. */
  private static selectEnemyAction(battle: IBattle): IBattle {
    const phase = Phase.ENEMY_CHOOSE_ACTION;
    const characterMap = {...battle.characterMap};
    BattleService.livingEnemies(battle).forEach((enemy) => {
      characterMap[enemy.id] = {...enemy, intent: BattleService.intentFor(enemy, battle.turn)};
    });
    return {
      ...battle,
      characterMap,
      phase,
    };
  }

  private static doDrawStep(battle: IBattle): IBattle {
    const phase = Phase.DRAW;
    const drawCard: IUnTargetedEffect = {effectType: EffectType.DRAW_EFFECT};
    const available = battle.deck.length + battle.discardPile.length;
    const effectQueue = Array.from({length: Math.min(HAND_SIZE, available)}, () => drawCard);
    return {
      ...battle,
      effectQueue,
      phase,
    };
  }

  /**
   * The hero's turn is over, so the hero's Weak and Vulnerable count down. Enemies
   * lose last turn's block, take their poison and regenerate, then carry out the
   * moves they showed the player.
   */
  private static queueEnemyActions(battle: IBattle): IBattle {
    const phase = Phase.ENEMY_ACTION;
    battle = StatusService.tickDurations(battle, [battle.hero]);
    battle = BattleService.clearBlock(battle, battle.enemyList);
    battle = StatusService.tickPoison(battle, battle.enemyList);
    battle = StatusService.regenerate(battle, battle.enemyList);
    let seed = battle.seed;
    const enemyEffects = BattleService.livingEnemies(battle).flatMap((enemy) => {
      const [target, next] = BattleService.moveTarget(battle, enemy, seed);
      seed = next;
      const moves = enemy.intent ? enemy.intent.effectList : [];
      return BattleService.markActionStart(BattleService.markStrikes(moves.map((effect): IEffect[] => {
        if (effect.effectType === EffectType.SUMMON || effect.effectType === EffectType.ADD_TO_DRAW_PILE) {
          return [{...effect, sourceId: enemy.id}];
        }
        if (BattleService.mendsBound(effect)) {
          return BattleService.boundTo(battle, enemy.id).map((thrall) => ({...effect, sourceId: enemy.id, targetId: thrall.id}));
        }
        return [{...effect, sourceId: enemy.id, targetId: BattleService.hitsHero(effect) ? target : enemy.id}];
      })));
    });
    const effectQueue = [...battle.effectQueue, ...enemyEffects];
    return {
      ...battle,
      effectQueue,
      phase,
      seed,
    };
  }

  /**
   * Who an enemy's move is aimed at: the hero, unless the enemy is confused. A confused
   * enemy's move goes to one target picked at random from the hero, the living enemies
   * and itself, and everything in the move that would have gone to the hero goes there
   * instead: its hits and the statuses it applies. Its block and heals are still its own.
   */
  private static moveTarget(battle: IBattle, enemy: IdentifiedEnemy, seed: number): [number, number] {
    if (StatusService.amount(enemy, StatusType.CONFUSE) <= 0) { return [battle.hero, seed]; }
    const targets = [battle.hero, ...BattleService.livingEnemies(battle).map((other) => other.id)];
    const [index, next] = nextInt(seed, targets.length);
    return [targets[index], next];
  }

  /** The hand is drawn: the hero's Chill, if any, chills cards in it. Then the player acts. */
  private static beginPlayerAction(battle: IBattle): IBattle {
    const phase = Phase.PLAYER_ACTION;
    return {
      ...StatusService.chillHand(battle),
      cardsPlayed: 0,
      lastPartner: undefined,
      phase,
    };
  }

  /** Every chilled card back to its own cost. */
  private static thaw(cardMap: IIdentifiedCardMap): IIdentifiedCardMap {
    const thawed = {...cardMap};
    Object.values(cardMap).forEach((card) => {
      if (card.chilled) { thawed[card.id] = {...card, chilled: undefined}; }
    });
    return thawed;
  }

  /** Enemy attacks and statuses go to the hero; their block and heals are for themselves. */
  public static hitsHero(effect: IEffect): boolean {
    return effect.effectType === EffectType.DAMAGE_TARGET || effect.effectType === EffectType.APPLY_STATUS;
  }

  private static clearBlock(battle: IBattle, ids: number[]): IBattle {
    const characterMap = {...battle.characterMap};
    ids.forEach((id) => {
      if (characterMap[id] && characterMap[id].block) {
        characterMap[id] = {...characterMap[id], block: 0};
      }
    });
    return {...battle, characterMap};
  }

  /** Flags the first effect of one action (a card or an enemy move). */
  private static markActionStart(effects: IEffect[]): IEffect[] {
    return effects.map((effect, i) => (i === 0 ? {...effect, startsAction: true} : effect));
  }

  /**
   * Flags the first hit of each strike. Each group is what one listed effect became once
   * targeted, so a hit on every enemy is one strike; a volley is one strike in all.
   */
  private static markStrikes(groups: IEffect[][], volley = false): IEffect[] {
    let struck = false;
    return groups.flatMap(([first, ...rest]): IEffect[] => {
      if (!first) { return []; }
      // a sacrifice is health given up, not a strike: the hero doesn't lunge for it
      const strike = first.effectType === EffectType.DAMAGE_TARGET && !first.self;
      if (!strike || (volley && struck)) { return [first, ...rest]; }
      struck = true;
      return [{...first, startsStrike: true}, ...rest];
    });
  }

  private static prepCardEffects(battle: IBattle, card: ICard, targetId?: number): IEffect[] {
    const targeted = BattleService.prepCardTargets(battle, card, targetId);
    const effects = BattleService.markActionStart(BattleService.markStrikes(targeted, card.volley));
    // a duo's card is played by its own partner, whoever leads
    const partner = playedSide(card, BattleService.lead(battle)).partner;
    return partner ? effects.map((effect) => ({...effect, partner})) : effects;
  }

  /** A duo's partner seen acting right now: whose card is resolving, even from behind. Undefined between cards. */
  public static actingPartner(battle: IBattle): string | undefined {
    return (battle.activeEffect ?? battle.effectQueue[0])?.partner;
  }

  /**
   * Damage or block that grows with the hero's block, the cards played before this one
   * this turn or the enemies still standing, worked out now, as the card is played.
   */
  public static scaledAmount(amount: number, scaling: IScaling | undefined, counts: IFightCounts): number {
    if (!scaling) { return amount; }
    const count = {block: counts.block, cardPlayed: counts.cardsPlayed, enemy: counts.enemies}[scaling.per];
    return amount + scaling.amount * count;
  }

  /** What scaling cards count right now. */
  public static fightCounts(battle: IBattle): IFightCounts {
    return {
      block: battle.characterMap[battle.hero]?.block ?? 0,
      cardsPlayed: battle.cardsPlayed ?? 0,
      enemies: BattleService.livingEnemies(battle).length,
      lastPartner: battle.lastPartner,
    };
  }

  /**
   * Teamwork: a duo's card played right after a card of the other partner, in the same turn. A flip
   * card belongs to the partner whose side it plays. A card of neither partner breaks the chain,
   * unless it keeps Teamwork going (see keepsTeamwork).
   */
  public static teamwork(side: ICard, counts: IFightCounts): boolean {
    return !!side.partner && !!counts.lastPartner && side.partner !== counts.lastPartner;
  }

  /**
   * A card that trades the partners' places (Trade Places) is teamwork itself, so it doesn't break the
   * chain: the card after it counts from the card before it. That way a swap can set up the other
   * side of a flip card.
   */
  public static keepsTeamwork(card: ICard): boolean {
    return card.effectList.some((effect) => effect.effectType === EffectType.SWAP_LEAD);
  }

  /** The card's side as it plays now: with Teamwork, each of its damage and block is TEAMWORK_BONUS higher. Its health costs stay. */
  public static withTeamwork<T extends ICard>(side: T, counts: IFightCounts): T {
    if (!BattleService.teamwork(side, counts)) { return side; }
    const effectList = side.effectList.map((effect) => (
      BattleService.teamworkAddsTo(effect) ? {...effect, amount: effect.amount + TEAMWORK_BONUS} : effect
    ));
    return {...side, effectList};
  }

  /** What Teamwork adds to: a card's damage and block, never the health it costs. */
  public static teamworkAddsTo<T extends IEffect>(effect: T): effect is T & ITargetedAmountEffect {
    return (effect.effectType === EffectType.DAMAGE_TARGET && !effect.self) || effect.effectType === EffectType.BLOCK_TARGET;
  }

  /**
   * A card's effects as it is played: a flip card plays the leading partner's side, Teamwork adds
   * to a duo card's damage and block, an effect repeated per status (Last Call's hit per Drunk)
   * appears that many times, and scaling damage and block get their amount for now.
   */
  private static resolveCardEffects(battle: IBattle, card: ICard): ICardEffect[] {
    const hero = battle.characterMap[battle.hero];
    const counts = BattleService.fightCounts(battle);
    const side = BattleService.withTeamwork(playedSide(card, BattleService.lead(battle)), counts);
    return side.effectList.flatMap((effect): ICardEffect[] => {
      const scaled = 'scaling' in effect && effect.scaling
        ? {...effect, amount: BattleService.scaledAmount(effect.amount, effect.scaling, counts)}
        : effect;
      const times = 'repeatPer' in effect && effect.repeatPer ? StatusService.amount(hero, effect.repeatPer) : 1;
      return Array.from({length: times}, () => scaled);
    });
  }

  /**
   * Fills in targets. Block, heals and sacrifices always go to the hero who played the card. Effects
   * marked for all enemies hit every living enemy. Other effects of a targeted
   * card hit the chosen target; on an untargeted card they apply to the hero. Energy is aimed at no one.
   */
  private static prepCardTargets(battle: IBattle, card: ICard, targetId?: number): IEffect[][] {
    const heroId = battle.hero;
    return BattleService.resolveCardEffects(battle, card).map((effect): IEffect[] => {
      if (effect.effectType === EffectType.GAIN_ENERGY) {
        return [effect];
      }
      const onHero = effect.effectType === EffectType.BLOCK_TARGET || effect.effectType === EffectType.HEAL_TARGET
        || (effect.effectType === EffectType.DAMAGE_TARGET && !!effect.self);
      if (onHero) {
        return [{...effect, sourceId: heroId, targetId: heroId}];
      }
      if ('randomTarget' in effect && effect.randomTarget) {
        // the enemy is picked as the hit lands, so a hit never goes to one that already died
        return [{...effect, sourceId: heroId, targetId: undefined}];
      }
      if ('allEnemies' in effect && effect.allEnemies) {
        return BattleService.livingEnemies(battle).map((enemy) => ({...effect, sourceId: heroId, targetId: enemy.id}));
      }
      if (card.cardType === CardType.TARGETED) {
        return ['amount' in effect ? {...effect, sourceId: heroId, targetId} : {...effect, targetId} as IEffect];
      }
      if ('amount' in effect) {
        return [{...effect, sourceId: heroId, targetId: heroId}];
      }
      return [effect];
    });
  }
}
