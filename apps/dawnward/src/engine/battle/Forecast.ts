import {BattleService} from './BattleService';
import IBattle, {Phase} from './IBattle';
import {StatusType} from './IStatus';
import StatusService from './StatusService';

/**
 * Health the hero stands to lose, in two parts, because only one of them can be blocked.
 */
export interface ILoss {
  /** What the enemies' moves take, after the hero's block. More block lowers it. */
  readonly attacks: number;
  /** What poison takes as the hero's next turn starts. Block can't stop it. */
  readonly poison: number;
}

/**
 * How much health the hero stands to lose if they end their turn now. A confused enemy's
 * attacks go to a random target, so where they land isn't known until they do: they count
 * towards the worst case only.
 */
export interface IForecast {
  /** What the hero will lose whatever the confused enemies hit. */
  readonly sure: ILoss;
  /** What the hero loses if every confused enemy's move lands on them. The same as sure when no enemy is confused. */
  readonly worst: ILoss;
}

export const NO_LOSS: ILoss = {attacks: 0, poison: 0};

/** All the health a loss takes. */
export const totalLoss = (loss: ILoss): number => loss.attacks + loss.poison;

/** Resolves every queued and active effect at once. */
function resolveAll(battle: IBattle): IBattle {
  while (battle.activeEffect || battle.effectQueue.length) {
    battle = BattleService.completeActiveEffect(battle);
    if (battle.effectQueue.length) { battle = BattleService.activateNextEffect(battle); }
  }
  return battle;
}

/**
 * Plays the enemies' turn on a copy of the battle and returns how far the hero's health
 * falls in all, and how far of that as the next turn starts: poison, less any Regeneration.
 */
function healthFall(battle: IBattle): {total: number; turnStart: number} {
  const heroHealth = (future: IBattle) => future.characterMap[battle.hero].health;
  let future = resolveAll(battle);
  future = resolveAll(BattleService.endTurn(future));
  const afterEnemies = heroHealth(future);
  future = resolveAll(BattleService.advanceNonPlayerPhase(future));
  return {total: heroHealth(battle) - heroHealth(future), turnStart: afterEnemies - heroHealth(future)};
}

/** More health than any turn could take, so a hero given it can't die. */
const SPARE_HEALTH = 1_000_000;

/**
 * The battle with a hero who can't die: health and max health both raised by the
 * same amount, so heals and Regeneration act just as they would.
 */
function unkillableHero(battle: IBattle): IBattle {
  const hero = battle.characterMap[battle.hero];
  const unkillable = {...hero, health: hero.health + SPARE_HEALTH, maxHealth: hero.maxHealth + SPARE_HEALTH};
  return {...battle, characterMap: {...battle.characterMap, [battle.hero]: unkillable}};
}

/**
 * The health the hero loses in the enemies' turn and as the next one starts. Regeneration
 * offsets poison first and then the attacks, so the parts add up to what really goes.
 *
 * A killing blow ends the battle, so the moves after it never land and the blow itself is
 * cut to the health that was left. To show the whole damage of a lethal turn, it is played
 * again with a hero who can't die, and never adds up to less than the health the hero has,
 * so it still reads as lethal.
 */
function healthLost(battle: IBattle): ILoss {
  const health = battle.characterMap[battle.hero].health;
  const fall = healthFall(battle);
  const lethal = fall.total >= health;
  const {total, turnStart} = lethal ? healthFall(unkillableHero(battle)) : fall;
  const poison = Math.max(0, turnStart);
  const attacks = Math.max(0, total - poison, lethal ? health - poison : 0);
  return {attacks, poison};
}

const isConfused = (battle: IBattle, id: number) => StatusService.amount(battle.characterMap[id], StatusType.CONFUSE) > 0;

/** The battle as if no enemy were confused: every move goes to the hero. */
function confusedAttacksHit(battle: IBattle): IBattle {
  return StatusService.clear(battle, battle.enemyList, StatusType.CONFUSE);
}

/** The battle as if every confused enemy's move went elsewhere: its hits and statuses miss the hero, its block and heals stay. */
function confusedAttacksMiss(battle: IBattle): IBattle {
  const characterMap = {...battle.characterMap};
  BattleService.livingEnemies(battle).forEach((enemy) => {
    if (!isConfused(battle, enemy.id) || !enemy.intent) { return; }
    const effectList = enemy.intent.effectList.filter((effect) => !BattleService.hitsHero(effect));
    characterMap[enemy.id] = {...enemy, intent: {...enemy.intent, effectList}};
  });
  return {...battle, characterMap};
}

/**
 * How much health the hero will lose if they end their turn now: the enemies'
 * planned moves against the hero's current block, Weak, Vulnerable and anything
 * a move applies before it hits, plus the poison that ticks as the next turn
 * starts. Worked out by playing the enemies' turn on a copy of the battle, so it
 * always agrees with what really happens, apart from where confused attacks land,
 * which it doesn't give away. Undefined outside the player's turn.
 */
export function incomingDamage(battle: IBattle): IForecast | undefined {
  if (battle.phase !== Phase.PLAYER_ACTION || battle.outcome) { return undefined; }
  const worst = healthLost(confusedAttacksHit(battle));
  const anyConfused = BattleService.livingEnemies(battle).some((enemy) => isConfused(battle, enemy.id));
  return {sure: anyConfused ? healthLost(confusedAttacksMiss(battle)) : worst, worst};
}
