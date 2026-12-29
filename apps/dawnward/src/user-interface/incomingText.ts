import {IForecast, totalLoss} from '../engine/battle/Forecast';
import {ICharacter} from '../engine/battle/ICharacter';

/**
 * The incoming damage in words, for the tooltip on the hero's health: the attacks after block,
 * the poison block can't stop, what confused enemies might add, and how the hero ends the turn.
 */
export function incomingText(character: ICharacter, incoming: IForecast): string {
  const {health} = character;
  const {sure, worst} = incoming;
  const block = character.block ?? 0;
  const lines: string[] = [];
  if (sure.attacks > 0) {
    lines.push(block > 0 ? `Attacks: ${sure.attacks}, after your ${block} Block.` : `Attacks: ${sure.attacks}.`);
  }
  if (sure.poison > 0) { lines.push(`Poison: ${sure.poison}, which Block can't stop.`); }
  const maybe = totalLoss(worst) - totalLoss(sure);
  if (maybe > 0) { lines.push(`Confused enemies might add up to ${maybe} more.`); }
  const left = health - totalLoss(sure);
  if (left > 0) {
    lines.push(`You'd end on ${left} HP.`);
  } else if (sure.poison >= health) {
    lines.push('Lethal: the poison alone is enough, so Block can\'t save you.');
  } else {
    // block only takes off attacks, and the hero needs 1 HP left after the poison too
    lines.push(`Lethal: ${sure.attacks - (health - sure.poison - 1)} more Block to survive.`);
  }
  return lines.join(' ');
}
