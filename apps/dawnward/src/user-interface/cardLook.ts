import {BattleService, TEAMWORK_BONUS} from '../engine/battle/BattleService';
import {ICard, IdentifiedCard, playedSide} from '../engine/battle/ICard';
import {EffectType, IEffect, IFightCounts, IScaling, ITargetedAmountEffect} from '../engine/battle/IEffect';
import {IStatusMap, StatusType} from '../engine/battle/IStatus';
import StatusService from '../engine/battle/StatusService';
import {IconName} from './icons';
import {STATUS_ICON, STATUS_LABEL, statusHelp} from './statusLabels';

/** The broad kind of a card, used to tint it so cards in the hand are easy to tell apart. */
export type CardTheme = 'attack' | 'defend' | 'debuff' | 'skill' | 'curse';

/** One line of a card's rules text: a big icon and number, then a short word. */
export interface IEffectLine {
  readonly icon: IconName;
  readonly amount?: number;
  /** The top of a damage range: Brawl's hits show as 2–5. */
  readonly maxAmount?: number;
  readonly label: string;
  /** The full sentence, for tooltips and screen readers. */
  readonly sentence: string;
  /** For statuses: what the status does, the same words its chip on a character uses. */
  readonly help?: string;
  readonly theme: CardTheme;
  /** How many times in a row it hits: Twin Shot's two 3s show as 3×2. */
  readonly times?: number;
  /** A damage line's hits each go to a random enemy. */
  readonly random?: boolean;
  /** It hits every enemy at once. */
  readonly everyEnemy?: boolean;
  /** A status each hit of a damage line also applies, shown as its own line under it. */
  readonly onHit?: {readonly status: StatusType; readonly amount: number};
  /** In a fight, Teamwork adds to this line's number (see BattleService.withTeamwork). */
  readonly teamwork?: boolean;
  /**
   * Shown by the crest in the card's top corner instead of as a row: Trade Places' swap shows both
   * partners there, where a duo's own cards show whose card it is.
   */
  readonly corner?: boolean;
}

/**
 * What a card's numbers are right now, in a fight: damage and block that scale with
 * the fight show their real amount, and the hero's statuses add to every hit. Left out
 * (in the deck viewer or on the reward screen), the card shows its base rules.
 */
export interface ICardContext extends IFightCounts {
  /** The hero's statuses: Sharpen and Drunk add to every hit, and Last Call hits once per Drunk. */
  readonly statuses?: IStatusMap;
  /** A duo hero: the partner in front, whose side of each flip card shows. */
  readonly lead?: string;
}

const everyEnemy = (effect: IEffect) => 'allEnemies' in effect && !!effect.allEnemies;

/** A line's number as words: 6, or a range such as 2–5. */
export const amountText = (line: Pick<IEffectLine, 'amount' | 'maxAmount'>): string =>
  line.maxAmount === undefined ? `${line.amount}` : `${line.amount}–${line.maxAmount}`;

/** What a scaling card counts, in its sentence and in its short rule. */
const SCALING_WORDS: {[per in IScaling['per']]: {each: string; unit: string}} = {
  block: {each: 'for each point of your block', unit: 'block'},
  cardPlayed: {each: 'for each other card played this turn', unit: 'card'},
  enemy: {each: 'for each enemy still standing', unit: 'enemy'},
};

/** The rules of damage or block that scales, such as "Gain 4 block, plus 3 for each enemy still standing." */
function scalingSentence(verb: 'Deal' | 'Gain', noun: 'damage' | 'block', amount: number, scaling: IScaling): string {
  if (scaling.per === 'block') {
    return `${verb} ${noun} equal to your block${amount ? ` plus ${amount}` : ''}.`;
  }
  return `${verb} ${amount} ${noun}, plus ${scaling.amount} ${SCALING_WORDS[scaling.per].each}.`;
}

/** The short form of a scaling rule, shown in place of a number outside a fight: "block +3" or "4 +3/enemy". */
function scalingRule(amount: number, scaling: IScaling): string {
  if (scaling.per === 'block') { return amount ? `block +${amount}` : '= block'; }
  return `${amount} +${scaling.amount}/${SCALING_WORDS[scaling.per].unit}`;
}

/** Health a duo's Paladin gives up to play a card. Nothing adds to it, and block doesn't stop it. */
function sacrificeLine(effect: ITargetedAmountEffect): IEffectLine {
  return {
    amount: effect.amount,
    help: 'Health given up to play the card. Block doesn\'t stop it.',
    icon: 'sacrifice',
    label: 'lose HP',
    sentence: `Lose ${effect.amount} health.`,
    theme: 'attack',
  };
}

function damageLine(effect: ITargetedAmountEffect, context?: ICardContext): IEffectLine {
  if (effect.self) { return sacrificeLine(effect); }
  const random = !!effect.randomTarget;
  const where = everyEnemy(effect) ? ' to every enemy' : random ? ' to a random enemy' : '';
  const label = 'damage';
  const extras = {everyEnemy: everyEnemy(effect), icon: 'attack', onHit: effect.onHit, random, theme: 'attack'} as const;
  // in a fight, Sharpen and Drunk add to every hit
  const perHit = StatusService.perHitBonus(context?.statuses);
  if (effect.repeatPer) {
    const status = STATUS_LABEL[effect.repeatPer];
    const base = `Deal ${effect.amount} damage${where} for each ${status} you have.`;
    if (!context) { return {...extras, amount: effect.amount, label: `per ${status}`, sentence: base}; }
    const amount = effect.amount + perHit;
    const times = context.statuses?.[effect.repeatPer] ?? 0;
    return {...extras, amount, label, sentence: `${base} Now: ${times} × ${amount}.`, times};
  }
  if (effect.maxAmount !== undefined) {
    const range = {amount: effect.amount + perHit, maxAmount: effect.maxAmount + perHit};
    return {...extras, ...range, label, sentence: `Deal ${amountText(range)} damage${where}.`};
  }
  const scaling = effect.scaling;
  if (!scaling) {
    const amount = effect.amount + perHit;
    return {...extras, amount, label, sentence: `Deal ${amount} damage${where}.`};
  }
  const base = scalingSentence('Deal', 'damage', effect.amount, scaling);
  if (context) {
    const amount = BattleService.scaledAmount(effect.amount, scaling, context) + perHit;
    return {...extras, amount, label, sentence: `${base} Now: ${amount}.`};
  }
  return {...extras, label: scalingRule(effect.amount, scaling), sentence: base};
}

function blockLine(effect: ITargetedAmountEffect, context?: ICardContext): IEffectLine {
  const look = {icon: 'block', theme: 'defend'} as const;
  const scaling = effect.scaling;
  if (!scaling) {
    return {...look, amount: effect.amount, label: 'block', sentence: `Gain ${effect.amount} block.`};
  }
  const base = scalingSentence('Gain', 'block', effect.amount, scaling);
  if (context) {
    const amount = BattleService.scaledAmount(effect.amount, scaling, context);
    return {...look, amount, label: 'block', sentence: `${base} Now: ${amount}.`};
  }
  return {...look, label: scalingRule(effect.amount, scaling), sentence: base};
}

function effectLine(effect: IEffect, context?: ICardContext): IEffectLine | undefined {
  switch (effect.effectType) {
    case EffectType.DAMAGE_TARGET:
      return damageLine(effect, context);
    case EffectType.BLOCK_TARGET:
      return blockLine(effect, context);
    case EffectType.HEAL_TARGET:
      return {icon: 'heal', amount: effect.amount, label: 'heal', sentence: `Heal ${effect.amount}.`, theme: 'skill'};
    case EffectType.APPLY_STATUS: {
      const icon = STATUS_ICON[effect.status];
      const help = statusHelp(effect.status, effect.amount);
      if (effect.status === StatusType.SHARPEN) {
        const sentence = `This turn, each hit deals ${effect.amount} more damage.`;
        return {icon, amount: effect.amount, label: 'per hit', sentence, help, theme: 'skill'};
      }
      if (effect.status === StatusType.DRUNK) {
        return {icon, amount: effect.amount, label: 'Drunk', sentence: `Gain ${effect.amount} Drunk.`, help, theme: 'skill'};
      }
      if (effect.status === StatusType.VANISH) {
        return {icon, label: 'Vanish', sentence: 'Take no damage or debuffs until your next turn.', help, theme: 'defend'};
      }
      if (effect.status === StatusType.BLAST) {
        const sentence = `At the start of your next turn, deal ${effect.amount} damage.`;
        return {icon, amount: effect.amount, label: 'next turn', sentence, help, theme: 'attack'};
      }
      const label = STATUS_LABEL[effect.status];
      const all = everyEnemy(effect);
      const sentence = all ? `Apply ${effect.amount} ${label} to every enemy.` : `Apply ${effect.amount} ${label}.`;
      return {icon, amount: effect.amount, everyEnemy: all, label, sentence, help, theme: 'debuff'};
    }
    case EffectType.SWAP_LEAD: {
      const sentence = 'The partner behind steps in front now. Teamwork carries on past it.';
      return {corner: true, icon: 'swap', label: 'Trade places', sentence, theme: 'skill'};
    }
    case EffectType.GAIN_ENERGY:
      return {icon: 'energy', amount: effect.amount, label: 'energy', sentence: `Gain ${effect.amount} energy.`, theme: 'skill'};
    case EffectType.DRAW_EFFECT:
      return {icon: 'draw', amount: 1, label: 'draw', sentence: 'Draw a card.', theme: 'skill'};
    case EffectType.FORESIGHT:
      return {
        icon: 'foresight',
        label: 'See next plans',
        sentence: 'See what each enemy plans for the turn after this one, for the rest of the fight.',
        theme: 'skill',
      };
    case EffectType.CHOOSE_CARD:
      return {
        icon: 'trick',
        label: `Pick 1 of ${effect.choices}`,
        sentence: `Pick 1 of ${effect.choices} random tricks to put into your hand. Tricks are Ethereal.`,
        theme: 'skill',
      };
    default:
      return undefined;
  }
}

/**
 * Whether the card gets Teamwork if it's played now: a duo's card played right after a card of the
 * other partner, this turn (see BattleService.teamwork). Only in a fight.
 */
export function teamworkReady(card: ICard, context?: ICardContext): boolean {
  return !!context && BattleService.teamwork(playedSide(card, context.lead), context);
}

/**
 * One line per effect, with repeated hits of the same size folded into one
 * (Twin Shot's 3 and 3 show as 3×2). A card's flavor words replace
 * the first line's icon and tooltip, so Shoot shows a bow and reads like a shot.
 * A flip card shows the side of the partner in front.
 */
export function effectLines(original: ICard, context?: ICardContext): IEffectLine[] {
  const card = playedSide(original, context?.lead);
  const teamwork = teamworkReady(original, context);
  const lines = (context ? BattleService.withTeamwork(card, context) : card).effectList
    .map((effect) => {
      const line = effectLine(effect, context);
      return line && teamwork && BattleService.teamworkAddsTo(effect)
        ? {...line, sentence: `${line.sentence} Teamwork adds ${TEAMWORK_BONUS}.`, teamwork}
        : line;
    })
    .filter((line): line is IEffectLine => line !== undefined)
    .reduce<IEffectLine[]>((folded, line) => {
      const last = folded[folded.length - 1];
      // draws add up: Rabbit from a Hat's two draws show as draw 2
      if (last && line.icon === 'draw' && last.icon === 'draw') {
        const amount = (last.amount ?? 1) + 1;
        return [...folded.slice(0, -1), {...last, amount, sentence: `Draw ${amount} cards.`}];
      }
      const same = last && line.icon === 'attack' && last.icon === 'attack' && last.amount === line.amount
        && last.maxAmount === line.maxAmount && last.label === line.label && last.random === line.random
        && last.onHit?.amount === line.onHit?.amount;
      if (same) {
        const times = (last.times ?? 1) + 1;
        const sentence = last.random
          ? `Deal ${amountText(last)} damage to a random enemy, ${times} times.`
          : `Deal ${amountText(last)} damage ${times} times.`;
        return [...folded.slice(0, -1), {...last, sentence, times}];
      }
      return [...folded, line];
    }, [])
    // a status each hit applies gets its own line under the hits
    .flatMap((line) => (line.onHit ? [line, onHitLine(line.onHit.status, line.onHit.amount)] : [line]));
  if (!lines.length) { return lines; }
  const [first, ...rest] = lines;
  const sentence = card.flavor && !context ? card.flavor : first.sentence;
  return [{...first, sentence}, ...rest];
}

/**
 * A card's lines in the boxes the card draws them in. Lines that belong together share one box, so a
 * busy card still fits: a status each hit applies sits with its hits, and when only some lines hit every
 * enemy, a run of them shares one "every enemy" mark (Radiance's damage and Weak) instead of one each.
 */
export interface IEffectBox {
  readonly lines: readonly IEffectLine[];
  /** The box is marked "every enemy", once, under its lines. */
  readonly everyEnemy: boolean;
}

export function effectBoxes(card: ICard, context?: ICardContext): IEffectBox[] {
  const markEveryEnemy = hitsEveryEnemyInPart(card);
  return effectLines(card, context).filter((line) => !line.corner).reduce<IEffectBox[]>((boxes, line) => {
    const last = boxes[boxes.length - 1];
    const lastLine = last?.lines[last.lines.length - 1];
    const perHit = lastLine?.onHit !== undefined;
    const sameScope = markEveryEnemy && last?.everyEnemy && line.everyEnemy;
    if (perHit || sameScope) { return [...boxes.slice(0, -1), {...last, lines: [...last.lines, line]}]; }
    return [...boxes, {everyEnemy: markEveryEnemy && !!line.everyEnemy, lines: [line]}];
  }, []);
}

/** The line for a status every hit applies, such as "1 Poison per hit". */
function onHitLine(status: StatusType, amount: number): IEffectLine {
  const label = STATUS_LABEL[status];
  return {
    amount,
    help: statusHelp(status, amount),
    icon: STATUS_ICON[status],
    label: `${label} per hit`,
    sentence: `Each hit also applies ${amount} ${label}.`,
    theme: 'debuff',
  };
}

/** A rule shown under a card's effects, such as where it goes once it leaves the hand. */
export interface IKeyword {
  readonly icon: IconName;
  readonly label: string;
  readonly help: string;
}

export const ETHEREAL: IKeyword = {
  help: 'Gone once it leaves your hand: when you play it, or when your turn ends. It never joins your deck.',
  icon: 'ethereal',
  label: 'Ethereal',
};

export const EXHAUST: IKeyword = {
  help: 'Used up when played: gone for the rest of the fight.',
  icon: 'exhaust',
  label: 'Exhaust',
};

export const CURSE: IKeyword = {
  help: 'Junk an enemy slipped into your draw pile. It does nothing: play it to be rid of it. It is gone after the fight.',
  icon: 'curse',
  label: 'Curse',
};

export const UNIQUE: IKeyword = {
  help: 'Only one per deck: rewards don\'t offer it while it is in your deck. Remove it and it can be offered again.',
  icon: 'unique',
  label: 'Unique',
};

/** The card's keywords. Ethereal already means it is used up when played, so it never shows Exhaust too. */
export function cardKeywords(card: ICard): IKeyword[] {
  const keywords: IKeyword[] = [];
  if (card.curse) { keywords.push(CURSE); }
  if (card.ethereal) {
    keywords.push(ETHEREAL);
  } else if (card.exhaust) {
    keywords.push(EXHAUST);
  }
  if (card.unique) { keywords.push(UNIQUE); }
  return keywords;
}

/**
 * Whether all of a card's effects hit every enemy at once, which its play hint says instead of "Play anywhere".
 * A card with no effects, such as a curse, hits nobody.
 */
export const hitsEveryEnemy = (card: ICard): boolean => card.effectList.length > 0 && card.effectList.every(everyEnemy);

/**
 * Whether only some of a card's effects hit every enemy, as Smoke and Mirrors' Confused does
 * beside the hero's own block. Those lines then say so themselves, as the play hint can't.
 */
export const hitsEveryEnemyInPart = (card: ICard): boolean =>
  card.effectList.some(everyEnemy) && !hitsEveryEnemy(card);

/** Whether a card's hits go to random enemies, which its play hint says instead of "Play anywhere". */
export const hitsRandomEnemies = (card: ICard): boolean =>
  card.effectList.some((effect) => 'randomTarget' in effect && !!effect.randomTarget);

/** A card takes the look of its first effect: Shield Bash is an attack, Second Wind a defend. A curse looks like one. */
export function cardTheme(card: ICard): CardTheme {
  if (card.curse) { return 'curse'; }
  return effectLines(card)[0]?.theme ?? 'skill';
}

/** The class names for a card element, including its theme tint, rarity, class and whether it is chilled. */
export function cardClass(card: ICard | IdentifiedCard, ...extra: string[]): string {
  const classes = ['card', `card-${cardTheme(card)}`];
  if (card.rarity === 'rare') { classes.push('card-rare'); }
  if (card.heroClass) { classes.push('card-class', `card-class-${card.heroClass}`); }
  // a duo's card, with its partner's crest in the corner, or Trade Places, with both partners there
  if (card.partner || effectLines(card).some((line) => line.corner)) { classes.push('card-partnered'); }
  if (card.ethereal) { classes.push('card-ethereal'); }
  if ('chilled' in card && card.chilled) { classes.push('card-chilled'); }
  return [...classes, ...extra].join(' ');
}
