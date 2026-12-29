import {IdentifiedCharacter, IEnemyIntent} from '../engine/battle/ICharacter';
import {EffectType, IEffect} from '../engine/battle/IEffect';
import {StatusType} from '../engine/battle/IStatus';
import StatusService from '../engine/battle/StatusService';
import {IconName} from './icons';
import {STATUS_ICON} from './statusLabels';

/** What kind of move an intent part is, which sets its colour. */
export type IntentKind = 'attack' | 'block' | 'heal' | 'summon' | 'curse' | `status-${string}`;

export interface IIntentPart {
  readonly icon: IconName;
  readonly amount: number;
  readonly kind: IntentKind;
  /** How many times in a row it hits: 7 twice shows as 7×2. */
  readonly times: number;
  /** A hit or status from a confused enemy: its move goes to a random target, so it may miss the hero. */
  readonly randomTarget?: boolean;
}

function intentPart(effect: IEffect, enemy: IdentifiedCharacter, hero?: IdentifiedCharacter): IIntentPart | undefined {
  // a confused enemy's whole move goes to one random target, so its hits and statuses may miss the hero
  const aimed = StatusService.amount(enemy, StatusType.CONFUSE) > 0 ? {randomTarget: true} : {};
  switch (effect.effectType) {
    case EffectType.DAMAGE_TARGET: {
      const amount = StatusService.attackDamage(effect.amount, enemy, hero);
      return {icon: 'attack', amount, kind: 'attack', times: 1, ...aimed};
    }
    case EffectType.APPLY_STATUS:
      return {icon: STATUS_ICON[effect.status], amount: effect.amount, kind: `status-${effect.status.toLowerCase()}`, times: 1, ...aimed};
    case EffectType.BLOCK_TARGET:
      return {icon: 'block', amount: effect.amount, kind: 'block', times: 1};
    case EffectType.HEAL_TARGET:
      return {icon: 'heal', amount: effect.amount, kind: 'heal', times: 1};
    case EffectType.SUMMON:
      return {icon: 'summon', amount: effect.amount, kind: 'summon', times: 1};
    case EffectType.ADD_TO_DRAW_PILE:
      return {icon: 'curse', amount: effect.amount, kind: 'curse', times: 1};
    default:
      return undefined;
  }
}

/** The parts of an intent, with repeated hits of the same size folded into one (7, 7 → 7×2). */
export function intentParts(intent: IEnemyIntent, enemy: IdentifiedCharacter, hero?: IdentifiedCharacter): IIntentPart[] {
  return intent.effectList
    .map((effect) => intentPart(effect, enemy, hero))
    .filter((part): part is IIntentPart => part !== undefined)
    .reduce<IIntentPart[]>((parts, part) => {
      const last = parts[parts.length - 1];
      if (last && part.kind === 'attack' && last.kind === 'attack' && last.amount === part.amount) {
        return [...parts.slice(0, -1), {...last, times: last.times + 1}];
      }
      return [...parts, part];
    }, []);
}
