import {blessedAegis, guardiansVow, holyFire, judgment, oathStrike, quickJab, smite, tradePlaces, wrathOfDawn} from '../data/Cards';
import BattleBuilder from './BattleBuilder';
import {BattleService, TEAMWORK_BONUS} from './BattleService';
import IBattle, {Phase} from './IBattle';
import {ICard, playedSide, turnedTo} from './ICard';
import {CharacterType, IEnemyCharacter, IEnemyIntent, IHeroCharacter} from './ICharacter';
import {EffectType} from './IEffect';

const wait: IEnemyIntent = {name: 'Wait', effectList: [{amount: 1, effectType: EffectType.BLOCK_TARGET}]};
const enemy = (name: string): IEnemyCharacter => (
  {characterType: CharacterType.ENEMY, name, health: 200, maxHealth: 200, intents: [wait], intent: wait}
);
const duo: IHeroCharacter = {
  characterType: CharacterType.HERO,
  health: 50,
  lead: 'paladin',
  maxHealth: 75,
  name: 'Osric & Elara',
  partners: ['paladin', 'priestess'],
};

/** The duo, led by this partner, and two enemies, with these cards in hand. */
const withHand = (lead: string, ...cards: ICard[]): IBattle => {
  let builder = BattleBuilder.initial()
    .withHero({...duo, lead})
    .withEnemy(enemy('A'))
    .withEnemy(enemy('B'))
    .withMana(9, 9);
  cards.forEach((card) => { builder = builder.putCardInHand(card); });
  return {...builder.build(), phase: Phase.PLAYER_ACTION, cardsPlayed: 0};
};

const resolve = (battle: IBattle): IBattle => {
  while (battle.activeEffect || battle.effectQueue.length) {
    battle = BattleService.completeActiveEffect(battle);
    if (battle.effectQueue.length) { battle = BattleService.activateNextEffect(battle); }
  }
  return battle;
};
const play = (battle: IBattle, name: string, target?: number): IBattle => {
  const id = battle.hand.find((h) => battle.cardMap[h].name === name)!;
  return resolve(BattleService.playCard(battle, id, target));
};
const health = (battle: IBattle, id = battle.hero) => battle.characterMap[id].health;
const lead = (battle: IBattle) => BattleService.lead(battle);

/** Ends the turn and runs the enemies' turn, to the start of the hero's next one. */
const nextTurn = (battle: IBattle): IBattle => {
  battle = resolve(BattleService.endTurn(battle));
  while (battle.phase !== Phase.PLAYER_ACTION) {
    battle = resolve(BattleService.advanceNonPlayerPhase(battle));
  }
  return battle;
};

describe('Oathbound', () => {
  it('swaps the lead at the start of every turn', () => {
    let battle = withHand('paladin', oathStrike);
    expect(lead(battle)).toBe('paladin');
    battle = nextTurn(battle);
    expect(lead(battle)).toBe('priestess');
    battle = nextTurn(battle);
    expect(lead(battle)).toBe('paladin');
  });

  it('leaves a solo hero without a lead', () => {
    const battle = BattleBuilder.initial()
      .withHero({characterType: CharacterType.HERO, name: 'Fiona', health: 80, maxHealth: 80})
      .withEnemy(enemy('A'))
      .build();
    expect(lead(BattleService.swapLead(battle))).toBeUndefined();
  });

  it('plays the Paladin side of Judgment while he leads: hard hit, his own health as the price', () => {
    const battle = withHand('paladin', judgment);
    const [a] = battle.enemyList;
    const after = play(battle, 'Judgment', a);
    expect(health(battle, a) - health(after, a)).toBe(10);
    expect(health(battle) - health(after)).toBe(1);
  });

  it('plays the Priestess side of Judgment while she leads: a softer hit that heals', () => {
    const battle = withHand('priestess', judgment);
    const [a] = battle.enemyList;
    const after = play(battle, 'Judgment', a);
    expect(health(battle, a) - health(after, a)).toBe(7);
    expect(health(after) - health(battle)).toBe(2);
  });

  it('takes a sacrifice through block, as health given up', () => {
    const battle = withHand('paladin', blessedAegis, judgment);
    const [a] = battle.enemyList;
    const after = play(play(battle, 'Blessed Aegis'), 'Judgment', a);
    expect(health(battle) - health(after)).toBe(1);
    expect(after.characterMap[after.hero].block).toBe(5);
  });

  it('heals the duo, never the enemy, on a targeted card', () => {
    const battle = withHand('paladin', smite);
    const [a] = battle.enemyList;
    const after = play(battle, 'Smite', a);
    expect(health(battle, a) - health(after, a)).toBe(6);
    expect(health(after) - health(battle)).toBe(2);
  });

  it('hits every enemy with Holy Fire, and pays for it once', () => {
    const battle = withHand('paladin', holyFire);
    const after = play(battle, 'Holy Fire');
    after.enemyList.forEach((id) => expect(health(battle, id) - health(after, id)).toBe(10));
    expect(health(battle) - health(after)).toBe(2);
  });

  it('never lunges for a sacrifice', () => {
    const battle = withHand('paladin', wrathOfDawn);
    const [a] = battle.enemyList;
    const after = play(battle, 'Wrath of Dawn', a);
    const strikes = after.effectLog.filter((effect) => effect.startsStrike);
    expect(strikes).toHaveLength(1);
    expect(strikes[0]).toMatchObject({targetId: a});
  });

  it('Trade Places swaps the lead mid-turn, so the rest of the hand flips', () => {
    let battle = withHand('paladin', tradePlaces, judgment, oathStrike);
    battle = play(battle, 'Trade Places');
    expect(lead(battle)).toBe('priestess');
    const [a] = battle.enemyList;
    const after = play(battle, 'Judgment', a);
    expect(health(battle, a) - health(after, a)).toBe(7);
    // the next turn's swap carries on from whoever leads now
    expect(lead(nextTurn(after))).toBe('paladin');
  });

  it('Trade Places gives 2 energy, even above the most, draws a card and is used up', () => {
    let battle = {...withHand('paladin', tradePlaces), mana: 3, maxMana: 3};
    battle = BattleBuilder.from(battle).putCardInDeck(oathStrike).build();
    const after = play(battle, 'Trade Places');
    expect(after.mana).toBe(5);
    expect(after.hand.map((id) => after.cardMap[id].name)).toEqual(['Oath Strike']);
    expect(after.discardPile).toHaveLength(0);
  });

  it('marks a card\'s effects with the partner who plays it, even from behind', () => {
    const battle = withHand('paladin', blessedAegis, judgment);
    const aegis = battle.hand.find((id) => battle.cardMap[id].name === 'Blessed Aegis')!;
    const played = BattleService.playCard(battle, aegis);
    expect(BattleService.actingPartner(played)).toBe('priestess');
    expect(BattleService.actingPartner(resolve(played))).toBeUndefined();
    // a flip card is played by whoever leads
    const judged = BattleService.playCard(battle, battle.hand.find((id) => battle.cardMap[id].name === 'Judgment')!, battle.enemyList[0]);
    expect(BattleService.actingPartner(judged)).toBe('paladin');
    expect(BattleService.actingPartner(BattleService.playCard(battle, aegis))).toBe('priestess');
  });

  it('shows the leading partner\'s side of a flip card', () => {
    expect(playedSide(judgment, 'paladin')).toBe(judgment);
    expect(playedSide(judgment, 'priestess')).toMatchObject({partner: 'priestess', effectList: judgment.flip!.effectList});
    expect(playedSide(judgment)).toBe(judgment);
    expect(playedSide(oathStrike, 'priestess')).toBe(oathStrike);
  });

  it('turns a flip card over to either side, keeping the other side as its flip', () => {
    const turned = turnedTo(judgment, 'priestess');
    expect(turned).toMatchObject({effectList: judgment.flip!.effectList, name: 'Judgment', partner: 'priestess'});
    expect(turned.flip).toEqual({effectList: judgment.effectList, flavor: judgment.flavor, partner: 'paladin'});
    // turned back, it plays as the original whoever leads
    expect(turnedTo(turned, 'paladin')).toMatchObject({effectList: judgment.effectList, flip: judgment.flip, partner: 'paladin'});
    expect(playedSide(turned, 'paladin').effectList).toBe(judgment.effectList);
    expect(turnedTo(judgment, 'paladin')).toBe(judgment);
    expect(turnedTo(oathStrike, 'priestess')).toBe(oathStrike);
  });

  it('keeps each flip card\'s Paladin side harder hitting, and its Priestess side healing', () => {
    [judgment, holyFire, wrathOfDawn].forEach((card) => {
      const amount = (effects: ICard['effectList'], type: EffectType, self = false) => effects
        .filter((e) => e.effectType === type && 'amount' in e && !!('self' in e && e.self) === self)
        .reduce((sum, e) => sum + ('amount' in e ? e.amount : 0), 0);
      const flip = card.flip!.effectList;
      expect(amount(card.effectList, EffectType.DAMAGE_TARGET)).toBeGreaterThan(amount(flip, EffectType.DAMAGE_TARGET));
      expect(amount(card.effectList, EffectType.DAMAGE_TARGET, true)).toBeGreaterThan(0);
      expect(amount(flip, EffectType.HEAL_TARGET)).toBeGreaterThan(0);
    });
  });
});

describe('Teamwork', () => {
  const block = (battle: IBattle) => battle.characterMap[battle.hero].block;
  const dealt = (before: IBattle, after: IBattle, id: number) => health(before, id) - health(after, id);

  it('adds to a card played right after a card of the other partner, both ways', () => {
    const battle = withHand('paladin', oathStrike, blessedAegis, oathStrike);
    const [a] = battle.enemyList;
    const first = play(battle, 'Oath Strike', a);
    expect(dealt(battle, first, a)).toBe(6);
    const second = play(first, 'Blessed Aegis');
    expect(block(second)).toBe(5 + TEAMWORK_BONUS);
    const third = play(second, 'Oath Strike', a);
    expect(dealt(second, third, a)).toBe(6 + TEAMWORK_BONUS);
  });

  it('adds nothing to the first card of a turn, or to a card after one of the same partner', () => {
    const battle = withHand('paladin', blessedAegis, smite);
    const [a] = battle.enemyList;
    const after = play(play(battle, 'Blessed Aegis'), 'Smite', a);
    expect(block(after)).toBe(5);
    expect(dealt(battle, after, a)).toBe(6);
  });

  it('counts a flip card as the partner whose side it plays', () => {
    // she leads, so Judgment is hers, and Oath Strike before it is his
    const battle = withHand('priestess', oathStrike, judgment, blessedAegis);
    const [a] = battle.enemyList;
    const struck = play(battle, 'Oath Strike', a);
    const judged = play(struck, 'Judgment', a);
    expect(dealt(struck, judged, a)).toBe(7 + TEAMWORK_BONUS);
    // Judgment was hers, so her Aegis after it gets nothing
    expect(block(play(judged, 'Blessed Aegis'))).toBe(5);
  });

  it('adds to every enemy a card hits, but never to its health cost or heal', () => {
    const battle = withHand('paladin', blessedAegis, holyFire);
    const shielded = play(battle, 'Blessed Aegis');
    const after = play(shielded, 'Holy Fire');
    after.enemyList.forEach((id) => expect(dealt(shielded, after, id)).toBe(10 + TEAMWORK_BONUS));
    expect(health(shielded) - health(after)).toBe(2);

    const healing = withHand('priestess', oathStrike, guardiansVow);
    const [a] = healing.enemyList;
    const struck = play(healing, 'Oath Strike', a);
    const vowed = play(struck, 'Guardian\'s Vow');
    expect(block(vowed)).toBe(6 + TEAMWORK_BONUS);
    expect(health(vowed) - health(struck)).toBe(1);
  });

  it('is broken by a card of neither partner', () => {
    const battle = withHand('paladin', blessedAegis, quickJab, oathStrike);
    const [a] = battle.enemyList;
    const jabbed = play(play(battle, 'Blessed Aegis'), 'Quick Jab', a);
    expect(dealt(jabbed, play(jabbed, 'Oath Strike', a), a)).toBe(6);
  });

  it('keeps going through Trade Places, so a swap sets up the other side of a flip card', () => {
    // his Judgment, then she steps in front, and her side of Judgment follows his card
    const battle = withHand('paladin', judgment, tradePlaces, judgment);
    const [a] = battle.enemyList;
    const swapped = play(play(battle, 'Judgment', a), 'Trade Places');
    expect(BattleService.fightCounts(swapped).lastPartner).toBe('paladin');
    expect(dealt(swapped, play(swapped, 'Judgment', a), a)).toBe(7 + TEAMWORK_BONUS);
  });

  it('starts over each turn', () => {
    let battle = withHand('paladin', blessedAegis);
    battle = play(battle, 'Blessed Aegis');
    expect(BattleService.fightCounts(battle).lastPartner).toBe('priestess');
    expect(BattleService.fightCounts(nextTurn(battle)).lastPartner).toBeUndefined();
  });
});
