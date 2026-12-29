import {SHARED_FLOORS} from '../data/Backgrounds';
import {BOUNTIES, BOUNTY_PAYOUTS} from '../data/Bounties';
import {huntingBounty, huntingRun, onBoard} from './testRuns';
import BattleHistoryService from '../battle/BattleHistoryService';
import BattleTesterService from '../battle/BattleTesterService';
import {BattleOutcome, Phase} from '../battle/IBattle';
import IBattleHistory from '../battle/IBattleHistory';
import {CardType, ICard} from '../battle/ICard';
import {CharacterType, IdentifiedEnemy} from '../battle/ICharacter';
import {EffectType} from '../battle/IEffect';
import StatusService from '../battle/StatusService';
import {FIGHTER_DECK as STARTER_DECK, hex} from '../data/Cards';
import {fighter, heroClassPool, heroRarePool, heroRewardPool, sorceress} from '../data/Heroes';

const REWARD_POOL = heroRewardPool(fighter);
import {IMapNode, IRun, NodeType, RunScreen} from './IRun';
import RunService, {
  BATTLE_GOLD, BOUNTY_FREE_REMOVALS, cleanHeroName, EASY_FLOORS, ELITE_GOLD, encounterPool, HERO_HEALTH, HERO_NAME_MAX_LENGTH, HIRE_PRICE,
  MAX_DECK_SIZE, MAX_GOLD, MIN_DECK_SIZE, nameEnemies, pickEncounter, RARE_SKIP_GOLD, SHOP_CARD_PRICE, SHOP_CLASS_CARDS, SHOP_RARE_PRICE,
  SHOP_POTION_PRICE, SHOP_REMOVAL_PRICE, SKIP_GOLD,
} from './RunService';
import {POTION_BELT, POTION_KINDS, PotionKind, POTIONS} from '../battle/Potion';
import {findHero, HEROES, IHero} from '../data/Heroes';
import {
  BOSS_ENCOUNTERS, BOUNTY_ENCOUNTERS, EASY_ENCOUNTERS, ELITE_ENCOUNTERS, NORMAL_ENCOUNTERS,
} from '../data/Encounters';
import {BattleService, MAX_ENEMIES} from '../battle/BattleService';
import {EVERYDAY_BATTLE_MUSIC} from '../data/Music';
import {cogwisp, raider} from '../data/Enemies';
import {difficultyTier} from './Difficulty';

const firstOfType = (run: IRun, type: NodeType) =>
  run.map!.floors.flat().find((n) => n.type === type)!;

/** Puts the player on a node directly, for setting up tests. */
const standOn = (run: IRun, nodeId: string): IRun => ({...run, currentNodeId: nodeId, screen: RunScreen.MAP});

/** Damage the enemies plan to deal this turn, after Weak and Vulnerable. */
const incomingDamage = (battle: IBattleHistory['battle']): number =>
  battle.enemyList.map((id) => battle.characterMap[id])
    .filter((enemy) => enemy.health > 0 && enemy.characterType === CharacterType.ENEMY && enemy.intent)
    .flatMap((enemy) => (enemy as IdentifiedEnemy).intent!.effectList
      .filter((e) => e.effectType === EffectType.DAMAGE_TARGET)
      .map((e) => StatusService.attackDamage(e.amount, enemy, battle.characterMap[battle.hero])))
    .reduce((a, b) => a + b, 0);

const blockOf = (card: ICard) => card.effectList
  .map((e) => (e.effectType === EffectType.BLOCK_TARGET ? e.amount : 0)).reduce((a, b) => a + b, 0);

/** No card is Unique yet, so the tests of the keyword give the Sorceress one of their own. */
const oneOfAKind: ICard = {...hex, name: 'One of a Kind', unique: true};
const uniqueSorceress: IHero = {...sorceress, cardPool: [...sorceress.cardPool, oneOfAKind]};

/**
 * Plays a battle like a careful beginner: block until the coming hits are covered,
 * then attack the weakest enemy.
 */
export const autoBattle = (state: IBattleHistory): IBattleHistory => {
  for (let steps = 0; steps < 20000 && !state.battle.outcome; steps++) {
    const {battle} = state;
    if (battle.choice) {
      state = BattleHistoryService.chooseCard(state, 0);
    } else if (battle.activeEffect || battle.effectQueue.length) {
      state = BattleHistoryService.run(state);
    } else if (battle.phase !== Phase.PLAYER_ACTION) {
      state = BattleHistoryService.advancePhase(state);
    } else {
      const playable = battle.hand.filter((id) => BattleTesterService.canAfford(battle, id));
      const needBlock = incomingDamage(battle) > (battle.characterMap[battle.hero].block || 0);
      const blockers = playable.filter((id) => blockOf(battle.cardMap[id]) > 0)
        .sort((a, b) => blockOf(battle.cardMap[b]) - blockOf(battle.cardMap[a]));
      const others = playable.filter((id) => blockOf(battle.cardMap[id]) === 0)
        .sort((a, b) => battle.cardMap[b].cost - battle.cardMap[a].cost);
      const cardId = needBlock && blockers.length ? blockers[0] : others[0];
      if (cardId === undefined) {
        state = BattleHistoryService.endTurn(state);
        continue;
      }
      // bound minions leave with their summoner, so go for the summoner
      const enemies = battle.enemyList.filter((id) => battle.characterMap[id].health > 0)
        .filter((id, _, alive) => {
          const c = battle.characterMap[id];
          return !('boundTo' in c && c.boundTo !== undefined && alive.includes(c.boundTo));
        })
        .sort((a, b) => battle.characterMap[a].health - battle.characterMap[b].health);
      const targetId = battle.cardMap[cardId].cardType === CardType.TARGETED ? enemies[0] : battle.hero;
      state = BattleHistoryService.playCard(state, cardId, targetId);
    }
  }
  return state;
};

describe('RunService', () => {
  it('starts on the map with the starter deck and full health', () => {
    const run = huntingRun(1);
    expect(run.screen).toBe(RunScreen.MAP);
    expect(run.deck).toEqual(STARTER_DECK);
    expect(run.health).toBe(HERO_HEALTH);
    expect(RunService.availableNodes(run)).toEqual(run.map!.floors[0]);
  });

  it('only lets the player move along a path', () => {
    const run = huntingRun(1);
    const farAway = run.map!.floors[3][0].id;
    expect(RunService.chooseNode(run, farAway)).toBe(run);
  });

  it('starts a fight on a battle node, with the run deck and health', () => {
    const run = {...huntingRun(1), health: 50};
    const node = run.map!.floors[0][0];
    const fighting = RunService.chooseNode(run, node.id);
    expect(fighting.screen).toBe(RunScreen.BATTLE);
    expect(fighting.currentNodeId).toBe(node.id);
    expect(fighting.path).toEqual([node.id]);
    expect(fighting.encounterName).toBeDefined();
    expect(RunService.availableNodes(fighting)).toEqual([]);

    const {battle} = RunService.createBattle(fighting);
    expect(Object.keys(battle.cardMap)).toHaveLength(STARTER_DECK.length);
    expect(battle.characterMap[battle.hero].health).toBe(50);
    expect(battle.characterMap[battle.hero].maxHealth).toBe(HERO_HEALTH);
    expect(battle.enemyList.length).toBeGreaterThan(0);
    expect(battle.phase).toBe(Phase.UPKEEP);
  });

  it('starts a duo\'s fight with their first partner in front, and a solo hero with no lead', () => {
    const fight = (hero: IHero) => {
      const run = huntingRun(1, hero);
      return RunService.createBattle(RunService.chooseNode(run, run.map!.floors[0][0].id)).battle;
    };
    const duo = fight(findHero('oathbound')!);
    expect(duo.characterMap[duo.hero]).toMatchObject({lead: 'paladin', partners: ['paladin', 'priestess']});
    const solo = fight(fighter);
    expect(solo.characterMap[solo.hero]).not.toHaveProperty('lead');
  });

  const atRest = (health: number) => {
    const run = huntingRun(1);
    const rest = firstOfType(run, NodeType.REST);
    const before = run.map!.floors[rest.floor - 1].find((n) => n.next.includes(rest.id))!;
    return RunService.chooseNode({...standOn(run, before.id), health}, rest.id);
  };

  it('a rest stop offers a choice before doing anything', () => {
    const run = atRest(30);
    expect(run.screen).toBe(RunScreen.REST);
    expect(run.health).toBe(30);
    expect(run.path).toContain(run.currentNodeId);
  });

  it('resting heals 30% of max health without going over', () => {
    const rested = RunService.rest(atRest(30));
    expect(rested.health).toBe(54);
    expect(rested.screen).toBe(RunScreen.MAP);
    expect(rested.message).toBe('You rest and recover 24 HP.');
    expect(RunService.rest(atRest(75)).health).toBe(HERO_HEALTH);
    expect(RunService.restHealAmount(atRest(75))).toBe(5);
  });

  it('removes one copy of a card at a rest stop instead of healing', () => {
    const run = {...atRest(30), deck: [...STARTER_DECK, REWARD_POOL[0]]};
    const removed = RunService.removeCard(run, 'Strike');
    expect(removed.deck).toHaveLength(STARTER_DECK.length);
    expect(removed.deck.filter((c) => c.name === 'Strike')).toHaveLength(3);
    expect(removed.deck).toContain(REWARD_POOL[0]);
    expect(removed.health).toBe(30);
    expect(removed.screen).toBe(RunScreen.MAP);
    expect(removed.message).toBe('Strike removed from your deck.');
  });

  it(`never removes a card below ${MIN_DECK_SIZE}, or away from a rest stop`, () => {
    const run = atRest(30);
    expect(run.deck).toHaveLength(MIN_DECK_SIZE);
    expect(RunService.canRemoveCard(run)).toBe(false);
    expect(RunService.removeCard(run, 'Strike')).toBe(run);
    const bigger = {...run, deck: [...run.deck, REWARD_POOL[0]]};
    expect(RunService.removeCard({...bigger, screen: RunScreen.MAP}, 'Strike').deck).toHaveLength(11);
    expect(RunService.removeCard(bigger, 'Not a card')).toBe(bigger);
  });

  it('removes no cards for free after the last bounty, so a lean deck for endless mode is earned', () => {
    const run = {...huntingRun(1), deck: [...STARTER_DECK, ...REWARD_POOL.slice(0, 2)], screen: RunScreen.WON};
    expect(RunService.removalAllowed(run)).toBe(false);
    expect(RunService.removeCard(run, 'Strike')).toBe(run);
  });

  it(`won't take a reward into a ${MAX_DECK_SIZE} card deck until a card is removed`, () => {
    const full = Array.from({length: MAX_DECK_SIZE}, (_, i) => STARTER_DECK[i % STARTER_DECK.length]);
    const run = {...huntingRun(1), deck: full, rewardChoices: REWARD_POOL.slice(0, 3), screen: RunScreen.REWARD};
    expect(RunService.deckFull(run)).toBe(true);
    expect(RunService.chooseReward(run, REWARD_POOL[0])).toBe(run);
    const trimmed = RunService.removeCard(run, 'Strike');
    expect(trimmed.screen).toBe(RunScreen.REWARD);
    expect(trimmed.deck).toHaveLength(MAX_DECK_SIZE - 1);
    expect(RunService.removeCard(trimmed, 'Strike')).toBe(trimmed);
    expect(RunService.chooseReward(trimmed, REWARD_POOL[0]).deck).toHaveLength(MAX_DECK_SIZE);
    expect(RunService.chooseReward(run).screen).toBe(RunScreen.MAP);
  });

  it('elite and boss nodes use their own encounters', () => {
    const run = huntingRun(3);
    const boss = run.map!.floors[run.map!.floors.length - 1][0];
    const lastRest = run.map!.floors[run.map!.floors.length - 2][0];
    const atBoss = RunService.chooseNode(standOn(run, lastRest.id), boss.id);
    expect(atBoss.encounterName).toBe('The Overlord');
  });

  it('after a won fight the hero keeps their health and picks one of three cards', () => {
    let run = RunService.chooseNode(huntingRun(2), huntingRun(2).map!.floors[0][0].id);
    const end = autoBattle(RunService.createBattle(run));
    expect(end.battle.outcome).toBe(BattleOutcome.WON);
    run = RunService.finishBattle(run, end.battle);
    expect(run.screen).toBe(RunScreen.REWARD);
    expect(run.health).toBe(end.battle.characterMap[end.battle.hero].health);
    expect(run.rewardChoices).toHaveLength(3);
    expect(new Set(run.rewardChoices).size).toBe(3);
    run.rewardChoices!.forEach((card) => expect(REWARD_POOL).toContain(card));
    expect(run.rewardChoices!.some((card) => card.heroClass === 'fighter')).toBe(true);

    const picked = RunService.chooseReward(run, run.rewardChoices![1]);
    expect(picked.screen).toBe(RunScreen.MAP);
    expect(picked.deck).toHaveLength(STARTER_DECK.length + 1);
    expect(picked.deck[picked.deck.length - 1]).toBe(run.rewardChoices![1]);
  });

  it('always offers a class card, and an elite fight a rare card too', () => {
    HEROES.forEach((hero) => {
      for (let seed = 1; seed < 40; seed++) {
        const [normal] = RunService.rewardCards(hero, [], false, seed);
        expect(normal).toHaveLength(3);
        expect(new Set(normal).size).toBe(3);
        expect(normal.some((card) => card.heroClass === hero.id && card.rarity !== 'rare')).toBe(true);
        expect(normal.every((card) => !card.heroClass || card.heroClass === hero.id)).toBe(true);
        expect(normal.some((card) => card.rarity === 'rare')).toBe(false);

        const [elite] = RunService.rewardCards(hero, [], true, seed);
        expect(elite).toHaveLength(3);
        expect(new Set(elite).size).toBe(3);
        expect(elite.filter((card) => card.rarity === 'rare')).toHaveLength(1);
        expect(elite.some((card) => card.heroClass === hero.id && card.rarity !== 'rare')).toBe(true);
      }
    });
  });

  it('gives each hero their own starting deck and health', () => {
    expect(HEROES.map((hero) => huntingRun(1, hero).maxHealth)).toEqual([80, 70, 65, 75, 70, 80]);
    const names = (heroId: string) => new Set(huntingRun(1, findHero(heroId)!).deck.map((card) => card.name));
    expect(names('fighter')).toEqual(new Set(['Strike', 'Defend', 'Sunder', 'Shield Slam']));
    expect(names('rogue')).toEqual(new Set(['Shoot', 'Evade', 'Twin Shot', 'Poison Arrow']));
    expect(names('sorceress')).toEqual(new Set(['Arcane Bolt', 'Ward', 'Delayed Blast', 'Foresight']));
    expect(names('trickster')).toEqual(new Set(['Wand Flick', 'Sidestep', 'Bag of Tricks', 'Befuddle']));
    expect(names('brawler')).toEqual(new Set(['Punch', 'Duck', 'Ale', 'Brawl']));
    expect(names('oathbound')).toEqual(new Set(['Oath Strike', 'Blessed Aegis', 'Judgment', 'Guardian\'s Vow']));
  });

  it('a reward can be skipped for a little gold, and a card that was not offered is refused', () => {
    const run: IRun = {
      ...huntingRun(1), gold: 40, rewardChoices: [REWARD_POOL[0]], rewardGold: 12, screen: RunScreen.REWARD,
    };
    const skipped = RunService.chooseReward(run);
    expect(skipped.deck).toHaveLength(STARTER_DECK.length);
    expect(skipped.gold).toBe(40 + SKIP_GOLD);
    expect(skipped.rewardGold).toBeUndefined();
    expect(RunService.chooseReward(run, REWARD_POOL[5])).toBe(run);
    expect(RunService.chooseReward(run, REWARD_POOL[0]).gold).toBe(40);
  });

  it('fills the purse no further than it holds, and gold past that is lost', () => {
    const run: IRun = {...huntingRun(1), gold: MAX_GOLD - 3, rewardChoices: [REWARD_POOL[0]], screen: RunScreen.REWARD};
    expect(RunService.chooseReward(run).gold).toBe(MAX_GOLD);
    const node = run.map!.floors[0][0];
    const encounterName = encounterPool(node, BOUNTIES[0])[0].name;
    const fighting: IRun = {...run, battleSeed: 1, currentNodeId: node.id, encounterName, screen: RunScreen.BATTLE};
    const {battle} = RunService.createBattle(fighting);
    expect(RunService.finishBattle(fighting, {...battle, outcome: BattleOutcome.WON}).gold).toBe(MAX_GOLD);
  });

  it('starts with an empty purse, and every won fight pays gold, elites more', () => {
    expect(huntingRun(1).gold).toBe(0);
    const paid = (type: NodeType, seed: number) => {
      const run = huntingRun(seed);
      const node = run.map!.floors.flat().find((n) => n.type === type);
      if (!node) { return undefined; }
      const encounterName = encounterPool(node, BOUNTIES[0])[0].name;
      const fighting: IRun = {...run, battleSeed: 1, currentNodeId: node.id, encounterName, screen: RunScreen.BATTLE};
      const {battle} = RunService.createBattle(fighting);
      const won = RunService.finishBattle({...fighting, gold: 5}, {...battle, outcome: BattleOutcome.WON});
      expect(won.gold).toBe(5 + won.rewardGold!);
      return won.rewardGold!;
    };
    const seeds = Array.from({length: 20}, (_, i) => i + 1);
    const battles = seeds.map((seed) => paid(NodeType.BATTLE, seed)!);
    const elites = seeds.map((seed) => paid(NodeType.ELITE, seed)).filter((gold) => gold !== undefined);
    expect(elites.length).toBeGreaterThan(5);
    battles.forEach((gold) => expect(gold).toBeGreaterThanOrEqual(BATTLE_GOLD[0]));
    battles.forEach((gold) => expect(gold).toBeLessThanOrEqual(BATTLE_GOLD[1]));
    elites.forEach((gold) => expect(gold).toBeGreaterThanOrEqual(ELITE_GOLD[0]));
    elites.forEach((gold) => expect(gold).toBeLessThanOrEqual(ELITE_GOLD[1]));
    expect(new Set(battles).size).toBeGreaterThan(1);
  });

  it('carries the hero\'s potions into a fight, and the ones left back out', () => {
    const run = {...RunService.chooseNode(huntingRun(1), huntingRun(1).map!.floors[0][0].id), potions: [PotionKind.BLOCK]};
    const {battle} = RunService.createBattle(run);
    expect(battle.potions).toEqual([PotionKind.BLOCK]);
    expect(RunService.finishBattle(run, {...battle, outcome: BattleOutcome.WON}).potions).toEqual([PotionKind.BLOCK]);
    expect(RunService.finishBattle(run, {...battle, outcome: BattleOutcome.WON, potions: []}).potions).toEqual([]);
    expect(RunService.createBattle({...run, potions: undefined}).battle.potions).toEqual([]);
  });

  it('losing a fight ends the run', () => {
    const run = RunService.chooseNode(huntingRun(1), huntingRun(1).map!.floors[0][0].id);
    const {battle} = RunService.createBattle(run);
    const lost = {...battle, outcome: BattleOutcome.LOST};
    expect(RunService.finishBattle(run, lost).screen).toBe(RunScreen.LOST);
  });

  const atTheBoss = (seed: number): IRun => {
    const run = huntingRun(seed);
    const boss = run.map!.floors[run.map!.floors.length - 1][0];
    const lastRest = run.map!.floors[run.map!.floors.length - 2][0];
    return RunService.chooseNode(standOn(run, lastRest.id), boss.id);
  };
  const beatBoss = (run: IRun): IRun => {
    const {battle} = RunService.createBattle(run);
    return RunService.finishBattle(run, {...battle, outcome: BattleOutcome.WON});
  };

  it('fights get tougher with each bounty cleared, whichever bounty it was', () => {
    const bossHealth = (run: IRun) => {
      const {battle} = RunService.createBattle(run);
      return battle.enemyList.map((id) => battle.characterMap[id].maxHealth);
    };
    const run = atTheBoss(1);
    const base = BOUNTIES[0].boss.enemies.map((enemy) => enemy.maxHealth);
    expect(RunService.difficulty(run)).toEqual(difficultyTier(0));
    expect(bossHealth(run)).toEqual(base);
    [0, 1, 2].forEach((cleared) => {
      const bounties = run.bounties.map((posting, i) => ({...posting, cleared: i === cleared}));
      const after = {...run, bounties};
      expect(RunService.difficulty(after)).toEqual(difficultyTier(1));
      expect(bossHealth(after)).toEqual(base.map((health) => Math.round(health * difficultyTier(1).health)));
    });
    const twoCleared = {...run, bounties: run.bounties.map((posting, i) => ({...posting, cleared: i > 0}))};
    expect(RunService.difficulty(twoCleared)).toEqual(difficultyTier(2));
    // in endless mode, the bounties cleared on earlier boards count too
    const endless = {...twoCleared, endless: {cleared: 6, undealt: []}};
    expect(RunService.bountiesCleared(endless)).toBe(8);
    expect(bossHealth(endless)).toEqual(base.map((health) => Math.round(health * difficultyTier(8).health)));
  });

  it('beating a bounty\'s boss pays its gold and offers a choice of rare cards', () => {
    const paid = beatBoss({...atTheBoss(1), gold: 20, health: 9});
    expect(paid.screen).toBe(RunScreen.BOUNTY);
    // the first bounty on the test board pays the first payout
    expect(paid.gold).toBe(20 + BOUNTY_PAYOUTS[0]);
    expect(paid.rewardGold).toBe(BOUNTY_PAYOUTS[0]);
    expect(paid.health).toBeLessThanOrEqual(9);
    expect(paid.rewardChoices).toHaveLength(3);
    expect(new Set(paid.rewardChoices).size).toBe(3);
    paid.rewardChoices!.forEach((card) => expect(card.rarity).toBe('rare'));
    expect(paid.bountyRemovalsLeft).toBe(BOUNTY_FREE_REMOVALS);
    expect(RunService.removalAllowed({...paid, deck: [...STARTER_DECK, ...REWARD_POOL.slice(0, 2)]})).toBe(true);
  });

  it(`lets a bounty's payout remove up to ${BOUNTY_FREE_REMOVALS} cards for free, and no more`, () => {
    const paid = beatBoss(atTheBoss(1));
    let run = {...paid, deck: [...STARTER_DECK, ...REWARD_POOL.slice(0, 5)]};
    for (let left = BOUNTY_FREE_REMOVALS; left > 0; left--) {
      expect(RunService.bountyRemovalsLeft(run)).toBe(left);
      run = RunService.removeCard(run, 'Strike');
      expect(run.screen).toBe(RunScreen.BOUNTY);
    }
    expect(run.deck).toHaveLength(STARTER_DECK.length + 5 - BOUNTY_FREE_REMOVALS);
    expect(RunService.bountyRemovalsLeft(run)).toBe(0);
    expect(RunService.removalAllowed(run)).toBe(false);
    expect(RunService.removeCard(run, 'Strike')).toBe(run);
    // collecting the bounty puts the free removals away
    expect(RunService.collectBounty(run).bountyRemovalsLeft).toBeUndefined();
  });

  it(`makes room on a bounty's payout for its rare card in a ${MAX_DECK_SIZE} card deck`, () => {
    const full = Array.from({length: MAX_DECK_SIZE}, (_, i) => STARTER_DECK[i % STARTER_DECK.length]);
    const paid = {...beatBoss(atTheBoss(1)), deck: full};
    const rare = paid.rewardChoices![0];
    expect(RunService.collectBounty(paid, rare)).toBe(paid);
    const trimmed = RunService.removeCard(paid, 'Strike');
    expect(RunService.collectBounty(trimmed, rare).deck).toHaveLength(MAX_DECK_SIZE);
  });

  it('collecting a bounty crosses it off, heals fully and goes back to the board', () => {
    const paid = beatBoss({...atTheBoss(1), health: 9});
    const rare = paid.rewardChoices![2];
    const cleared = RunService.collectBounty(paid, rare);
    expect(cleared.screen).toBe(RunScreen.BOARD);
    expect(cleared.deck[cleared.deck.length - 1]).toBe(rare);
    expect(cleared.gold).toBe(paid.gold);
    expect(cleared.health).toBe(cleared.maxHealth);
    expect(cleared.map).toBeUndefined();
    expect(cleared.bountyId).toBeUndefined();
    expect(cleared.rewardChoices).toBeUndefined();
    expect(cleared.bounties.map((b) => b.cleared)).toEqual([true, false, false]);
    expect(RunService.chooseBounty(cleared, BOUNTIES[0].id)).toBe(cleared);
    expect(RunService.collectBounty(cleared)).toBe(cleared);

    // passing on the card pays a little more gold, and one that wasn't on offer is refused
    const passed = RunService.collectBounty(paid);
    expect(passed.deck).toEqual(paid.deck);
    expect(passed.gold).toBe(paid.gold + RARE_SKIP_GOLD);
    expect(passed.message).toContain(`, ${RARE_SKIP_GOLD} more for passing on the card, and rested`);
    expect(RunService.collectBounty(paid, REWARD_POOL[0])).toBe(paid);
  });

  it('collecting the last bounty on the board wins the run', () => {
    const run = atTheBoss(1);
    const lastOne = {...run, bounties: run.bounties.map((b, i) => ({...b, cleared: i > 0}))};
    expect(RunService.collectBounty(beatBoss(lastOne)).screen).toBe(RunScreen.WON);
  });

  it('clearing an endless board waits at the board for the next one, rather than winning again', () => {
    const run = atTheBoss(1);
    const lastOne = {...run, bounties: run.bounties.map((b, i) => ({...b, cleared: i > 0})), endless: {cleared: 3, undealt: []}};
    const collected = RunService.collectBounty(beatBoss(lastOne));
    expect(collected.screen).toBe(RunScreen.BOARD);
    expect(RunService.canPostNewBoard(collected)).toBe(true);
    expect(RunService.bountiesCleared(collected)).toBe(6);
  });

  it('starts at the bounty board, and taking a bounty draws its map', () => {
    const run = RunService.create(5);
    expect(run.screen).toBe(RunScreen.BOARD);
    expect(run.map).toBeUndefined();
    expect(run.bounties.map((b) => b.cleared)).toEqual([false, false, false]);
    expect(RunService.availableNodes(run)).toEqual([]);
    expect(RunService.chooseBounty(run, 'nowhere')).toBe(run);
    const [, second, third] = run.bounties;
    const hunting = RunService.chooseBounty(run, third.id);
    expect(hunting.screen).toBe(RunScreen.MAP);
    expect(hunting.bountyId).toBe(third.id);
    expect(RunService.bountyGold(hunting)).toBe(third.gold);
    expect(hunting.map!.floors.length).toBeGreaterThan(1);
    expect(RunService.chooseBounty(hunting, second.id)).toBe(hunting);
  });

  it('deals a new run\'s board from the pool, with every payout on it once', () => {
    const run = RunService.create(5);
    expect(new Set(run.bounties.map((b) => b.id)).size).toBe(BOUNTY_PAYOUTS.length);
    run.bounties.forEach((b) => expect(BOUNTIES.map((bounty) => bounty.id)).toContain(b.id));
    expect(run.bounties.map((b) => b.gold).sort()).toEqual([...BOUNTY_PAYOUTS].sort());
    expect(RunService.create(5)).toEqual(run);
  });

  it('fights the bounty\'s own boss and elites', () => {
    const bounty = {...BOUNTIES[0], boss: {name: 'Test boss', enemies: [raider]}, elites: [{name: 'Test elite', enemies: [cogwisp]}]};
    const node = (type: NodeType) => ({column: 0, floor: 3, id: 'x', next: [], type});
    expect(encounterPool(node(NodeType.BOSS), bounty)).toEqual([bounty.boss]);
    expect(encounterPool(node(NodeType.ELITE), bounty)).toEqual(bounty.elites);
  });

  it('fights each boss in its own arena: the Bog Witch in her den, the Frost Giant and the Overlord on their thrones', () => {
    const witch = BOUNTIES.find((bounty) => bounty.id === 'bog-witch')!;
    const run = RunService.chooseBounty(onBoard(RunService.create(5)), witch.id);
    const floors = run.map!.floors;
    expect(floors[floors.length - 1][0].background).toBe('witch-den');
    expect(floors.flat().filter((n) => n.type === NodeType.ELITE).every((n) => n.background === 'troll-bridge')).toBe(true);
    expect(encounterPool(floors[floors.length - 1][0], witch).map((e) => e.name)).toEqual(['The Bog Witch']);
    expect(witch.elites.map((e) => e.name)).toEqual(['The Mire Troll']);
    const giant = BOUNTIES.find((bounty) => bounty.id === 'frost-giant')!;
    const giantFloors = RunService.chooseBounty(onBoard(RunService.create(5)), giant.id).map!.floors;
    expect(giantFloors[giantFloors.length - 1][0].background).toBe('frozen-throne');
    // past the shared first floors, the rest of his map is frozen too
    const giantFights = new Set(giantFloors.flat()
      .filter((n) => n.type === NodeType.BATTLE && n.floor >= SHARED_FLOORS).map((n) => n.background));
    expect([...giantFights].filter((id) => !(giant.places!.fights as readonly string[]).includes(id!))).toEqual([]);
    expect(giant.elites.map((e) => e.name)).toEqual(['The Ice Wraith']);
    const overlord = RunService.chooseBounty(onBoard(RunService.create(5)), BOUNTIES[0].id).map!.floors;
    expect(overlord[overlord.length - 1][0].background).toBe('dark-throne');
  });
});

describe('whole runs', () => {
  const playRun = (seed: number, hero: IHero): IRun => {
    let run = RunService.create(seed, hero);
    for (let steps = 0; steps < 150; steps++) {
      if (run.screen === RunScreen.BOARD) {
        run = RunService.chooseBounty(run, RunService.openBounties(run)[0].id);
      } else if (run.screen === RunScreen.MAP) {
        const options = RunService.availableNodes(run);
        // prefer rests when hurt, avoid elites
        const rest = options.find((n) => n.type === NodeType.REST);
        const safe = options.find((n) => n.type !== NodeType.ELITE);
        run = RunService.chooseNode(run, (run.health < 40 && rest ? rest : safe || options[0]).id);
      } else if (run.screen === RunScreen.BATTLE) {
        run = RunService.finishBattle(run, autoBattle(RunService.createBattle(run)).battle);
      } else if (run.screen === RunScreen.REWARD) {
        run = RunService.chooseReward(run, run.rewardChoices![0]);
      } else if (run.screen === RunScreen.REST) {
        run = RunService.rest(run);
      } else if (run.screen === RunScreen.SHOP) {
        const affordable = run.shop!.offers.findIndex((_, i) => RunService.canBuyCard(run, i));
        run = affordable >= 0 ? RunService.buyCard(run, affordable) : RunService.leaveShop(run);
      } else if (run.screen === RunScreen.BOUNTY) {
        run = RunService.collectBounty(run, run.rewardChoices![0]);
      } else {
        return run;
      }
    }
    return run;
  };

  it('always ends in clearing every bounty or a loss, and a simple strategy can sometimes win', () => {
    // later bounties are tougher, so the simple strategy only wins now and then, and not with every hero
    const endings: RunScreen[] = [];
    HEROES.forEach((hero) => {
      for (let seed = 1; seed <= 30; seed++) {
        const end = playRun(seed, hero);
        expect([RunScreen.WON, RunScreen.LOST]).toContain(end.screen);
        endings.push(end.screen);
      }
    });
    expect(endings).toContain(RunScreen.WON);
    expect(endings).toContain(RunScreen.LOST);
  });
});

describe('encounters', () => {
  const all = [...EASY_ENCOUNTERS, ...NORMAL_ENCOUNTERS, ...BOUNTY_ENCOUNTERS, ...ELITE_ENCOUNTERS, ...BOSS_ENCOUNTERS];

  it('never have more enemies than the battle screen has room for', () => {
    all.forEach((encounter) => {
      expect(encounter.enemies.length).toBeGreaterThanOrEqual(1);
      expect(encounter.enemies.length).toBeLessThanOrEqual(MAX_ENEMIES);
    });
    expect(all.some((e) => e.enemies.length === 1)).toBe(true);
    expect(all.some((e) => e.enemies.length === MAX_ENEMIES)).toBe(true);
  });

  it('have unique names, so a run can find its fight again', () => {
    expect(new Set(all.map((e) => e.name)).size).toBe(all.length);
  });

  it('are easy on the first floors and harder later', () => {
    const run = huntingRun(7);
    expect(encounterPool(run.map!.floors[0][0], BOUNTIES[0])).toBe(EASY_ENCOUNTERS);
    expect(encounterPool({...run.map!.floors[2][0], type: NodeType.BATTLE}, BOUNTIES[0]))
      .toEqual([...NORMAL_ENCOUNTERS, ...BOUNTIES[0].fights!]);
  });

  it("deal each bounty's own fights only on its map, past the easy floors, in its own places", () => {
    expect(BOUNTIES.every((bounty) => bounty.fights && bounty.fights.length > 0)).toBe(true);
    expect(BOUNTIES.flatMap((bounty) => bounty.fights!)).toEqual(BOUNTY_ENCOUNTERS);
    BOUNTIES.forEach((bounty, i) => {
      const run = huntingBounty(7, bounty.id);
      run.map!.floors.flat().filter((node) => node.type === NodeType.BATTLE).forEach((node) => {
        const own = encounterPool(node, bounty).filter((e) => bounty.fights!.includes(e));
        if (own.length > 0) { expect(bounty.places!.fights).toContain(node.background); }
        // never another bounty's
        BOUNTIES.filter((_, j) => j !== i).forEach((other) =>
          expect(encounterPool(node, bounty).some((e) => other.fights!.includes(e))).toBe(false));
      });
    });
  });

  it("make the first battle past the easy floors one of the bounty's own, then deal from the whole pool", () => {
    const shared = new Set<string>();
    BOUNTIES.forEach((bounty) => {
      for (let seed = 1; seed <= 40; seed++) {
        const run = huntingBounty(seed, bounty.id);
        const nodes = run.map!.floors.flat();
        const later = (n: IMapNode) => n.type === NodeType.BATTLE && n.floor >= EASY_FLOORS;
        nodes.filter(later).forEach((battle) => {
          const parent = nodes.find((n) => n.next.includes(battle.id))!;
          const before = parent.floor > 0 ? nodes.find((n) => n.next.includes(parent.id))! : undefined;
          const path = [...(before ? [before.id] : []), parent.id];
          const fought = RunService.chooseNode({...run, currentNodeId: parent.id, path}, battle.id).encounterName!;
          if (!later(parent) && !(before && later(before))) {
            expect(bounty.fights!.map((e) => e.name)).toContain(fought);
          } else {
            if (!bounty.fights!.some((e) => e.name === fought)) { shared.add(fought); }
          }
        });
      }
    });
    // once a path has crossed one, the shared fights come back
    expect(shared.size).toBeGreaterThan(0);
  });

  it("pick a bounty's own fights more often than each shared one", () => {
    const pool = encounterPool({column: 0, floor: SHARED_FLOORS, id: 'x', next: [], type: NodeType.BATTLE}, BOUNTIES[1]);
    const counts = new Map<string, number>();
    let seed = 1;
    for (let i = 0; i < 9000; i++) {
      const [encounter, next] = pickEncounter(pool, seed);
      seed = next;
      counts.set(encounter.name, (counts.get(encounter.name) ?? 0) + 1);
    }
    const own = BOUNTIES[1].fights!.reduce((sum, e) => sum + (counts.get(e.name) ?? 0), 0);
    // two fights of weight 2 against five of weight 1: 4 in 9
    expect(own / 9000).toBeCloseTo(4 / 9, 1);
    NORMAL_ENCOUNTERS.forEach((e) => expect(counts.get(e.name)).toBeGreaterThan(0));
  });

  it('number enemies that share a name', () => {
    const named = nameEnemies(NORMAL_ENCOUNTERS.find((e) => e.name === 'Cogwisp swarm')!.enemies);
    expect(named.map((e) => e.name)).toEqual(['Cogwisp 1', 'Cogwisp 2', 'Cogwisp 3']);
    expect(nameEnemies([raider, cogwisp]).map((e) => e.name)).toEqual(['Raider', 'Cogwisp']);
  });

  const rotationStarts = (run: IRun, type: NodeType, encounterName: string) => {
    const node = run.map!.floors.flat().find((n) => n.type === type && (type !== NodeType.BATTLE || n.floor >= EASY_FLOORS))!;
    const fighting: IRun = {...run, battleSeed: 5, currentNodeId: node.id, encounterName, screen: RunScreen.BATTLE};
    const {battle} = RunService.createBattle(fighting);
    return battle.enemyList.map((id) => (battle.characterMap[id] as IdentifiedEnemy).rotationStart);
  };

  it('starts a pack in an everyday fight at different moves, the same way each time the fight is set up', () => {
    const run = huntingRun(1);
    const starts = rotationStarts(run, NodeType.BATTLE, 'Hellhound pack');
    expect(starts).toHaveLength(2);
    expect(starts[0]).not.toBe(starts[1]);
    // a save resumed mid-fight sets it up again from the run, and must start the same way
    expect(rotationStarts(run, NodeType.BATTLE, 'Hellhound pack')).toEqual(starts);
  });

  it('opens elite and boss fights with their first move, as designed', () => {
    const run = huntingRun(1);
    const elite = rotationStarts(run, NodeType.ELITE, BOUNTIES[0].elites[0].name);
    const boss = rotationStarts(run, NodeType.BOSS, BOUNTIES[0].boss.name);
    expect([...elite, ...boss]).toEqual([undefined, undefined]);
  });

  it('deals the same opening hand for a seed as before enemies were staggered', () => {
    const run = huntingRun(1);
    const node = firstOfType(run, NodeType.BATTLE);
    const fighting: IRun = {...run, battleSeed: 5, currentNodeId: node.id, encounterName: 'Scouts', screen: RunScreen.BATTLE};
    const {battle} = RunService.createBattle(fighting);
    expect(battle.enemyList).toHaveLength(2);
    const unstaggered = BattleService.startBattle({...battle, deck: [...battle.deck].sort((a, b) => a - b), seed: 5});
    expect(battle.deck).toEqual(unstaggered.deck);
  });
});

describe('battle music', () => {
  it("plays the hunted bounty's elite and boss music, and an everyday track elsewhere", () => {
    const run = huntingRun(7);
    const on = (type: NodeType) => ({...standOn(run, firstOfType(run, type).id), screen: RunScreen.BATTLE});
    expect(RunService.battleMusic(on(NodeType.ELITE))).toBe(BOUNTIES[0].music?.elite);
    expect(RunService.battleMusic(on(NodeType.BOSS))).toBe(BOUNTIES[0].music?.boss);
    expect(EVERYDAY_BATTLE_MUSIC).toContain(RunService.battleMusic(on(NodeType.BATTLE)));
  });
});

describe('hero names', () => {
  it('a new run uses the hero, and its default name unless given one', () => {
    expect(huntingRun(1).heroName).toBe(HEROES[0].defaultNames[0]);
    expect(huntingRun(1).heroId).toBe(HEROES[0].id);
    expect(huntingRun(1, HEROES[0], '  Ada  ').heroName).toBe('Ada');
    expect(huntingRun(1, HEROES[0], '   ').heroName).toBe(HEROES[0].defaultNames[0]);
  });

  it('cleans typed names', () => {
    expect(cleanHeroName('  Sir   Clank ')).toBe('Sir Clank');
    expect(cleanHeroName('x'.repeat(40))).toHaveLength(HERO_NAME_MAX_LENGTH);
    expect(cleanHeroName('abcdefghijklmno pqr')).toBe('abcdefghijklmno');
  });

  it('the hero fights under their name', () => {
    let run = huntingRun(1, HEROES[0], 'Ada');
    run = RunService.chooseNode(run, run.map!.floors[0][0].id);
    const {battle} = RunService.createBattle(run);
    expect(battle.characterMap[battle.hero].name).toBe('Ada');
  });

  it('offers Bag of Tricks less often than the Trickster\'s other class cards', () => {
    const trickster = findHero('trickster')!;
    const offered = (name: string) => Array.from({length: 2000}, (_, seed) => RunService.rewardCards(trickster, [], false, seed + 1)[0])
      .filter((cards) => cards.some((card) => card.name === name)).length;
    expect(offered('Bag of Tricks')).toBeLessThan(offered('Befuddle') * 0.6);
  });

  it('offers Foresight less often than the Sorceress\'s other class cards', () => {
    const offered = (name: string) => Array.from({length: 2000}, (_, seed) => RunService.rewardCards(sorceress, [], false, seed + 1)[0])
      .filter((cards) => cards.some((card) => card.name === name)).length;
    expect(offered('Foresight')).toBeLessThan(offered('Hex') * 0.6);
  });

  it('never offers a Unique card the deck already has, but offers it again once removed', () => {
    const seeds = Array.from({length: 300}, (_, seed) => seed + 1);
    const offersUnique = (deck: readonly ICard[], elite: boolean) =>
      seeds.some((seed) => RunService.rewardCards(uniqueSorceress, deck, elite, seed)[0].includes(oneOfAKind));
    expect(offersUnique([oneOfAKind], false)).toBe(false);
    expect(offersUnique([oneOfAKind], true)).toBe(false);
    expect(offersUnique([], false)).toBe(true);

    // a bounty payout leaves it out too
    const uniqueRare: ICard = {...oneOfAKind, rarity: 'rare'};
    const hero = {...uniqueSorceress, rareCards: [uniqueRare]};
    const paysOut = (deck: readonly ICard[]) => seeds.some((seed) => RunService.rareCards(hero, deck, seed)[0].includes(uniqueRare));
    expect(paysOut([uniqueRare])).toBe(false);
    expect(paysOut([])).toBe(true);
  });
});

describe('shops', () => {
  /** A hunting run standing just before its map's shop, with gold in the purse. */
  const beforeShop = (gold: number, seed = 1): IRun => {
    const run = huntingRun(seed);
    const shop = firstOfType(run, NodeType.SHOP);
    const before = run.map!.floors[shop.floor - 1].find((n) => n.next.includes(shop.id))!;
    return {...standOn(run, before.id), gold};
  };
  const inShop = (gold: number, seed = 1): IRun => {
    const run = beforeShop(gold, seed);
    return RunService.chooseNode(run, firstOfType(run, NodeType.SHOP).id);
  };

  it('stepping into a shop opens its stock: the hero\'s class cards and one rare, all different', () => {
    const run = inShop(100);
    expect(run.screen).toBe(RunScreen.SHOP);
    expect(run.path).toContain(run.currentNodeId);
    const offers = run.shop!.offers;
    expect(offers).toHaveLength(SHOP_CLASS_CARDS + 1);
    expect(run.shop!.removalSold).toBe(false);
    offers.slice(0, SHOP_CLASS_CARDS).forEach((offer) => {
      expect(heroClassPool(fighter)).toContain(offer.card);
      expect(offer.price).toBe(SHOP_CARD_PRICE);
    });
    expect(heroRarePool(fighter)).toContain(offers[SHOP_CLASS_CARDS].card);
    expect(offers[SHOP_CLASS_CARDS].price).toBe(SHOP_RARE_PRICE);
    expect(new Set(offers.map((o) => o.card.name)).size).toBe(offers.length);
    expect(offers.every((o) => !o.sold)).toBe(true);
  });

  it('stocks the same cards for the same run, and moves the run\'s seed on', () => {
    const before = beforeShop(100);
    const shopId = firstOfType(before, NodeType.SHOP).id;
    expect(RunService.chooseNode(before, shopId).shop).toEqual(RunService.chooseNode(before, shopId).shop);
    expect(RunService.chooseNode(before, shopId).seed).not.toBe(before.seed);
  });

  it('never stocks a Unique card the deck already has', () => {
    const seeds = Array.from({length: 300}, (_, seed) => seed + 1);
    const stocks = (deck: readonly ICard[]) =>
      seeds.some((seed) => RunService.shopStock(uniqueSorceress, deck, seed)[0].offers.some((o) => o.card === oneOfAKind));
    expect(stocks([oneOfAKind])).toBe(false);
    expect(stocks([])).toBe(true);
  });

  it('sells a card for its price, adding it to the deck and marking its slot sold', () => {
    const run = inShop(120);
    const offer = run.shop!.offers[0];
    const bought = RunService.buyCard(run, 0);
    expect(bought.gold).toBe(120 - SHOP_CARD_PRICE);
    expect(bought.deck).toEqual([...run.deck, offer.card]);
    expect(bought.shop!.offers[0].sold).toBe(true);
    expect(bought.shop!.offers.slice(1)).toEqual(run.shop!.offers.slice(1));
    expect(bought.screen).toBe(RunScreen.SHOP);
    expect(bought.message).toBe(`${offer.card.name} added to your deck for ${SHOP_CARD_PRICE} gold.`);
    // a sold slot can't be bought again
    expect(RunService.buyCard(bought, 0)).toBe(bought);
  });

  it('won\'t sell a card the hero can\'t afford, one that isn\'t there, or one a full deck has no room for', () => {
    const poor = inShop(SHOP_CARD_PRICE - 1);
    expect(RunService.canBuyCard(poor, 0)).toBe(false);
    expect(RunService.buyCard(poor, 0)).toBe(poor);
    const rich = inShop(SHOP_RARE_PRICE - 1);
    expect(RunService.buyCard(rich, SHOP_CLASS_CARDS)).toBe(rich);
    expect(RunService.buyCard(rich, 99)).toBe(rich);
    const full = {...inShop(500), deck: Array.from({length: MAX_DECK_SIZE}, () => STARTER_DECK[0])};
    expect(RunService.buyCard(full, 0)).toBe(full);
    expect(RunService.buyCard({...rich, screen: RunScreen.MAP}, 0).deck).toEqual(rich.deck);
  });

  it('sells one card removal per visit', () => {
    const run = {...inShop(200), deck: [...STARTER_DECK, REWARD_POOL[0]]};
    expect(RunService.canBuyRemoval(run)).toBe(true);
    const removed = RunService.buyRemoval(run, 'Strike');
    expect(removed.deck).toHaveLength(STARTER_DECK.length);
    expect(removed.deck).toContain(REWARD_POOL[0]);
    expect(removed.gold).toBe(200 - SHOP_REMOVAL_PRICE);
    expect(removed.shop!.removalSold).toBe(true);
    expect(removed.screen).toBe(RunScreen.SHOP);
    expect(removed.message).toBe(`Strike removed from your deck for ${SHOP_REMOVAL_PRICE} gold.`);
    expect(RunService.buyRemoval(removed, 'Strike')).toBe(removed);
    expect(RunService.buyRemoval(run, 'Not a card')).toBe(run);
  });

  it(`won't sell a card removal the hero can't afford, or below ${MIN_DECK_SIZE} cards, and the free removal is not for sale here`, () => {
    const poor = {...inShop(SHOP_REMOVAL_PRICE - 1), deck: [...STARTER_DECK, REWARD_POOL[0]]};
    expect(RunService.buyRemoval(poor, 'Strike')).toBe(poor);
    const small = inShop(200);
    expect(small.deck).toHaveLength(MIN_DECK_SIZE);
    expect(RunService.buyRemoval(small, 'Strike')).toBe(small);
    const big = {...small, deck: [...STARTER_DECK, REWARD_POOL[0]]};
    expect(RunService.removeCard(big, 'Strike')).toBe(big);
  });

  /** A shop with this potion in stock. */
  const stocking = (kind: PotionKind, gold: number): IRun => {
    const run = inShop(gold);
    return {...run, shop: {...run.shop!, potion: {kind, sold: false}}};
  };

  it('stocks one potion in every shop, every kind about as often, and the same for the same seed', () => {
    const stocks = Array.from({length: 2000}, (_, i) => RunService.shopStock(fighter, STARTER_DECK, i + 1)[0].potion);
    expect(stocks.every((potion) => potion && !potion.sold)).toBe(true);
    POTION_KINDS.forEach((kind) => {
      expect(stocks.filter((potion) => potion!.kind === kind).length / stocks.length).toBeCloseTo(1 / POTION_KINDS.length, 1);
    });
    expect(RunService.shopStock(fighter, STARTER_DECK, 7)).toEqual(RunService.shopStock(fighter, STARTER_DECK, 7));
  });

  it('sells the shop\'s potion once, onto the hero\'s belt', () => {
    const run = stocking(PotionKind.REGENERATE, 100);
    expect(RunService.potions(run)).toEqual([]);
    expect(RunService.canBuyPotion(run)).toBe(true);
    const bought = RunService.buyPotion(run);
    expect(bought.potions).toEqual([PotionKind.REGENERATE]);
    expect(bought.gold).toBe(100 - SHOP_POTION_PRICE);
    expect(bought.shop!.potion).toEqual({kind: PotionKind.REGENERATE, sold: true});
    expect(bought.screen).toBe(RunScreen.SHOP);
    expect(bought.message).toBe(`${POTIONS[PotionKind.REGENERATE].name} added to your belt for ${SHOP_POTION_PRICE} gold.`);
    // sold out for this visit, even with room on the belt
    expect(RunService.buyPotion({...bought, potions: []})).toEqual({...bought, potions: []});
  });

  it(`swaps the potion on a full belt of ${POTION_BELT} for the shop's, but not for one of the same kind`, () => {
    const carrying = {...stocking(PotionKind.HEALTH, 500), potions: Array.from({length: POTION_BELT}, () => PotionKind.ENERGY)};
    expect(RunService.potionReplaced(carrying)).toBe(PotionKind.ENERGY);
    const swapped = RunService.buyPotion(carrying);
    expect(swapped.potions).toHaveLength(POTION_BELT);
    expect(swapped.potions![POTION_BELT - 1]).toBe(PotionKind.HEALTH);
    expect(swapped.gold).toBe(500 - SHOP_POTION_PRICE);
    expect(swapped.message).toBe(`${POTIONS[PotionKind.HEALTH].name} replaces your energy potion, for ${SHOP_POTION_PRICE} gold.`);
    const same = {...stocking(PotionKind.ENERGY, 500), potions: carrying.potions};
    expect(RunService.canBuyPotion(same)).toBe(false);
    expect(RunService.buyPotion(same)).toBe(same);
    expect(RunService.potionReplaced(stocking(PotionKind.HEALTH, 500))).toBeUndefined();
  });

  it('won\'t sell a potion the shop doesn\'t have, or the hero can\'t afford', () => {
    const none = {...inShop(500), shop: {...inShop(500).shop!, potion: undefined}};
    expect(RunService.buyPotion(none)).toBe(none);
    const poor = stocking(PotionKind.HEALTH, SHOP_POTION_PRICE - 1);
    expect(RunService.canBuyPotion(poor)).toBe(false);
    expect(RunService.buyPotion(poor)).toBe(poor);
    const away = {...stocking(PotionKind.HEALTH, 500), screen: RunScreen.MAP};
    expect(RunService.buyPotion(away)).toBe(away);
  });

  it('leaving the shop goes back to the map, onward from the shop', () => {
    const run = RunService.buyCard(inShop(100), 0);
    const left = RunService.leaveShop(run);
    expect(left.screen).toBe(RunScreen.MAP);
    expect(left.shop).toBeUndefined();
    expect(left.message).toBeUndefined();
    expect(left.deck).toEqual(run.deck);
    expect(RunService.availableNodes(left).map((n) => n.id)).toEqual(RunService.currentNode(left)!.next);
    expect(RunService.leaveShop(left)).toBe(left);
  });

  describe('endless mode', () => {
    const allCleared = (run: IRun): IRun => ({...run, bounties: run.bounties.map((b) => ({...b, cleared: true}))});
    const won = (seed = 1): IRun => ({...allCleared(RunService.create(seed)), screen: RunScreen.WON});
    const ids = (run: IRun) => run.bounties.map((posting) => posting.id);

    it('goes on from the won board with the bounties the run hasn\'t seen yet', () => {
      const run = won();
      const next = RunService.postNewBoard(run);
      expect(next.screen).toBe(RunScreen.BOARD);
      expect(next.endless).toEqual({cleared: 3, undealt: []});
      expect(next.bounties.every((posting) => !posting.cleared)).toBe(true);
      expect(new Set([...ids(run), ...ids(next)]).size).toBe(BOUNTIES.length);
      expect(next.bounties.map((posting) => posting.gold).sort()).toEqual([...BOUNTY_PAYOUTS].sort());
      expect(RunService.bountiesCleared(next)).toBe(3);
      // the same seed deals the same board
      expect(RunService.postNewBoard(run)).toEqual(next);
    });

    it('deals every bounty once before any repeats, shuffling the whole pool again each time round', () => {
      let run = RunService.postNewBoard(won(7));
      const seen = [ids(won(7)), ids(run)];
      for (let board = 0; board < 6; board++) {
        run = RunService.postNewBoard({...allCleared(run), screen: RunScreen.BOARD});
        seen.push(ids(run));
      }
      expect(RunService.bountiesCleared(run)).toBe(3 * 7);
      // each pair of boards is the whole pool
      for (let pair = 0; pair < seen.length; pair += 2) {
        expect(new Set([...seen[pair], ...seen[pair + 1]]).size).toBe(BOUNTIES.length);
      }
    });

    it('posts a new board only once every bounty on this one is cleared, and only from the won board or in endless mode', () => {
      const fresh = RunService.create(1);
      expect(RunService.postNewBoard(fresh)).toBe(fresh);
      const mainBoard = {...allCleared(fresh), screen: RunScreen.BOARD};
      expect(RunService.postNewBoard(mainBoard)).toBe(mainBoard);
      const going = RunService.postNewBoard(won());
      expect(RunService.postNewBoard(going)).toBe(going);
    });

    it('sends the hero for hire away: hiring is only on the won board', () => {
      const going = RunService.postNewBoard({...won(), gold: 999});
      expect(RunService.canHire(going)).toBe(false);
      expect(RunService.hire(going, findHero('brawler')!)).toBe(going);
    });
  });

  describe('hiring a hero', () => {
    const won = (gold: number): IRun => {
      const run = RunService.create(1);
      return {...run, bounties: run.bounties.map((b) => ({...b, cleared: true})), gold, screen: RunScreen.WON};
    };
    const brawler = findHero('brawler')!;

    it(`hires one hero for ${HIRE_PRICE} gold once every bounty is cleared`, () => {
      const run = won(HIRE_PRICE + 30);
      expect(RunService.canHire(run)).toBe(true);
      const hired = RunService.hire(run, brawler);
      expect(hired.gold).toBe(30);
      expect(hired.hiredHeroId).toBe('brawler');
      expect(hired.message).toContain('Brawler');
      // one per run
      expect(RunService.canHire({...hired, gold: 999})).toBe(false);
      expect(RunService.hire({...hired, gold: 999}, findHero('trickster')!).hiredHeroId).toBe('brawler');
    });

    it('won\'t hire without the gold, or before every bounty is cleared', () => {
      const poor = won(HIRE_PRICE - 1);
      expect(RunService.canHire(poor)).toBe(false);
      expect(RunService.hire(poor, brawler)).toBe(poor);
      const atBoard = {...won(999), screen: RunScreen.BOARD};
      expect(RunService.hire(atBoard, brawler)).toBe(atBoard);
    });
  });
});
