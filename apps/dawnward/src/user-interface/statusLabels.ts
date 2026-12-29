import {CHILL_COST} from '../engine/battle/ICard';
import {StatusType} from '../engine/battle/IStatus';
import {REGENERATE_BREAK} from '../engine/battle/StatusService';
import {IconName} from './icons';

export const STATUS_LABEL: {[status in StatusType]: string} = {
  [StatusType.VULNERABLE]: 'Vulnerable',
  [StatusType.WEAK]: 'Weak',
  [StatusType.POISON]: 'Poison',
  [StatusType.BLAST]: 'Delayed Blast',
  [StatusType.SHARPEN]: 'Sharpen',
  [StatusType.CONFUSE]: 'Confused',
  [StatusType.VANISH]: 'Vanished',
  [StatusType.DRUNK]: 'Drunk',
  [StatusType.REGENERATE]: 'Regenerate',
  [StatusType.CHILL]: 'Chill',
};

export const STATUS_ICON: {[status in StatusType]: IconName} = {
  [StatusType.VULNERABLE]: 'vulnerable',
  [StatusType.WEAK]: 'weak',
  [StatusType.POISON]: 'poison',
  [StatusType.BLAST]: 'blast',
  [StatusType.SHARPEN]: 'sharpen',
  [StatusType.CONFUSE]: 'confuse',
  [StatusType.VANISH]: 'vanish',
  [StatusType.DRUNK]: 'drunk',
  [StatusType.REGENERATE]: 'regenerate',
  [StatusType.CHILL]: 'chill',
};

const turns = (amount: number) => (amount === 1 ? '1 turn' : `${amount} turns`);

/**
 * What a status does at a given amount, in one place, so a status chip on a
 * character and a card that applies the status always explain it the same way.
 */
export function statusHelp(status: StatusType, amount: number): string {
  switch (status) {
    case StatusType.VULNERABLE:
      return `Takes 50% more damage from attacks. Lasts ${turns(amount)} of its own.`;
    case StatusType.WEAK:
      return `Deals 25% less damage with attacks. Lasts ${turns(amount)} of its own.`;
    case StatusType.POISON:
      return `Loses ${amount} health at the start of its turn, then Poison goes down by 1.`;
    case StatusType.BLAST:
      return `Takes ${amount} damage when your next turn starts. Block and Vulnerable count.`;
    case StatusType.SHARPEN:
      return `Each hit deals ${amount} more damage. Wears off at the end of this turn.`;
    case StatusType.CONFUSE:
      return `Each move's attacks and debuffs go to one random target: you, another enemy or itself. Lasts ${turns(amount)} of its own.`;
    case StatusType.VANISH:
      return 'Takes no damage and no new debuffs until your next turn starts.';
    case StatusType.DRUNK:
      return `Each hit deals ${amount} more damage. Goes down by 1 at the end of each turn.`;
    case StatusType.REGENERATE:
      return `Heals ${amount} at the start of its turn, unless it lost ${amount * REGENERATE_BREAK} or more health since its last turn.`;
    case StatusType.CHILL: {
      const cards = amount === 1 ? '1 card' : `${amount} cards`;
      return `As your next turn starts, ${cards} in your hand cost ${CHILL_COST} more for that turn.`;
    }
  }
}
