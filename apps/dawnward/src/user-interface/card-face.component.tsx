import {BattleService, TEAMWORK_BONUS} from '../engine/battle/BattleService';
import {EffectType} from '../engine/battle/IEffect';
import {CardType, CHILL_COST, costOf, IdentifiedCard, ICard, playedSide} from '../engine/battle/ICard';
import {findHero, findPartner, IHero} from '../engine/data/Heroes';
import CardTitle from './card-title.component';
import {amountText, cardKeywords, effectBoxes, effectLines, hitsEveryEnemy, hitsRandomEnemies, ICardContext, IEffectLine} from './cardLook';
import HeroCrest from './hero-crest.component';
import Icon from './icon.component';

/** Card tooltips sit beside the card so they never cover it. */
const BESIDE_CARD = {anchor: '.card', place: 'side'} as const;
import {tip} from './tooltip';

/** How the card is played, at the foot of the card. */
function cardKind(card: ICard) {
  if (card.cardType === CardType.TARGETED) { return <><Icon name='target'/> Target an enemy</>; }
  if (hitsEveryEnemy(card)) { return <strong>Hits every enemy</strong>; }
  return hitsRandomEnemies(card) ? <strong>Hits random enemies</strong> : 'Play anywhere';
}

/**
 * A flip card's other side, in words, for its badge's tooltip: what it does while the partner who isn't
 * shown leads. Outside a fight the card shows its own side, so this is the flip side.
 */
function otherSide(card: ICard, hero: IHero | undefined, lead?: string): {title: string; text: string} | undefined {
  if (!card.flip) { return undefined; }
  const shown = playedSide(card, lead);
  const other = shown.partner === card.flip.partner ? card : {...card, ...card.flip};
  const partner = findPartner(hero, other.partner)?.title ?? 'other partner';
  const text = effectLines({...other, flavor: undefined, flip: undefined}).map((line) => line.sentence).join(' ');
  return {text: `Flips with whoever leads. While the ${partner} leads: ${text}`, title: 'Flip card'};
}

/** Whose card it is, for the gem's tooltip: the hero, and for a duo, which partner's. */
function gemTip(card: ICard, hero: IHero, lead?: string) {
  const partner = findPartner(hero, playedSide(card, lead).partner);
  const title = partner && !card.flip ? `${hero.title} card: ${partner.title}` : `${hero.title} card`;
  return tip(`Only the ${hero.title} finds this card.`, title, BESIDE_CARD);
}

/** What Teamwork adds to on this side of a card, in words: its damage, its block, or both (see BattleService.teamworkAddsTo). */
function teamworkAdds(side: ICard): string | undefined {
  const boosted = side.effectList.filter((effect) => BattleService.teamworkAddsTo(effect));
  const damage = boosted.some((effect) => effect.effectType === EffectType.DAMAGE_TARGET);
  const block = boosted.some((effect) => effect.effectType === EffectType.BLOCK_TARGET);
  if (damage && block) { return 'damage and block'; }
  if (damage) { return 'damage'; }
  return block ? 'block' : undefined;
}

/**
 * A duo's card: the face of the partner who plays it, in the top corner, so Teamwork can be read
 * at a glance. A flip card shows whoever leads, as it plays their side. Trade Places shows both
 * partners, with its swap in the tooltip (see IEffectLine.corner). Any other card of neither has none.
 */
function PartnerCrest({card, hero, lead}: {card: ICard; hero: IHero; lead?: string}) {
  const partner = findPartner(hero, playedSide(card, lead).partner);
  const corner = effectLines(card).find((line) => line.corner);
  if (!partner && corner && hero.partners) {
    return (
      <span className='card-partner' {...tip(corner.sentence, corner.label, BESIDE_CARD)}>
        <HeroCrest heroId={hero.id} size={PARTNER_CREST_SIZE}/>
      </span>
    );
  }
  if (!partner) { return null; }
  // a flip card belongs to whoever leads, so its other partner changes with the lead
  const who = card.flip
    ? `Whoever leads plays it: this side is the ${partner.title}'s.`
    : `The ${partner.title} plays it, whoever leads.`;
  const other = card.flip ? 'the other partner\'s card' : `a ${hero.partners?.find((p) => p.id !== partner.id)?.title} card`;
  const adds = teamworkAdds(playedSide(card, lead));
  const text = adds ? `${who} Teamwork: play it right after ${other} in the same turn for ${TEAMWORK_BONUS} more ${adds}.` : who;
  return (
    <span className='card-partner' {...tip(text, `${partner.title}'s card`, BESIDE_CARD)}>
      <HeroCrest heroId={hero.id} partner={partner.id} size={PARTNER_CREST_SIZE}/>
    </span>
  );
}

/** The partner's crest on a duo's card, in px: the size of the cost badge across from it. */
const PARTNER_CREST_SIZE = 32;

/** One effect: a big icon and number, then a short word. Its tooltip has the full sentence. */
function EffectRow({line}: {line: IEffectLine}) {
  return (
    <div
      className={['card-effect', `card-effect-${line.theme}`, line.teamwork && 'card-effect-teamwork'].filter(Boolean).join(' ')}
      // a status gets the same explanation as its chip on a character, under the card's own sentence
      {...(line.help ? tip(line.help, line.sentence, BESIDE_CARD) : tip(line.sentence, undefined, BESIDE_CARD))}
    >
      <span className='card-effect-icon' aria-hidden='true'><Icon name={line.icon}/></span>
      {line.amount !== undefined && (
        <span className='card-effect-amount' aria-hidden='true'>
          {amountText(line)}
          {line.times !== undefined && <span className='card-effect-times'>×{line.times}</span>}
        </span>
      )}
      <span className='card-effect-label' aria-hidden='true'>{line.label}</span>
      <span className='visually-hidden'>{line.sentence}</span>
    </div>
  );
}

interface IProps {
  card: ICard | IdentifiedCard;
  /** In a fight: what scaling cards count and the hero's statuses, so the card shows its real numbers. */
  context?: ICardContext;
}

/**
 * The printed side of a card: cost, name, and one icon row per effect, in boxes (see effectBoxes). A class
 * card's frame is in its hero's color with a gem at the top, and a rare card has a gold frame
 * and a gold "Rare" mark.
 */
export default function CardFace({card, context}: IProps) {
  const hero = findHero(card.heroClass);
  const flip = otherSide(card, hero, context?.lead);
  return (
    <>
      {'chilled' in card && card.chilled
        ? (
          <div className='card-cost card-cost-chilled' {...tip(`Costs ${CHILL_COST} more this turn.`, 'Chilled', BESIDE_CARD)}>
            {costOf(card)}
            <Icon name='chill' className='card-cost-flake'/>
          </div>
        )
        : <div className='card-cost'>{card.cost}</div>}
      {hero && (
        <span className='card-class-gem' {...gemTip(card, hero, context?.lead)}/>
      )}
      {hero && <PartnerCrest card={card} hero={hero} lead={context?.lead}/>}

      <CardTitle name={card.name}/>
      <div className='card-text'>
        {effectBoxes(card, context).map((box, i) => (
          <div key={i} className='card-effect-box'>
            {box.lines.map((line, j) => <EffectRow key={j} line={line}/>)}
            {box.everyEnemy && <span className='card-effect-scope' aria-hidden='true'>every enemy</span>}
          </div>
        ))}
        {flip && (
          <div className='card-keyword card-flip' {...tip(flip.text, flip.title, BESIDE_CARD)}>
            <Icon name='flip'/> Flip
          </div>
        )}
        {cardKeywords(card).map((keyword) => (
          <div key={keyword.label} className='card-keyword' {...tip(keyword.help, keyword.label, BESIDE_CARD)}>
            <Icon name={keyword.icon}/> {keyword.label}
          </div>
        ))}
      </div>
      {card.rarity === 'rare' && (
        <div className='card-rarity' {...tip('Stronger than most cards. Elite fights offer one.', 'Rare card', BESIDE_CARD)}>
          <Icon name='rare'/> Rare
        </div>
      )}
      <div className='card-kind'>{cardKind(card)}</div>
    </>
  );
}
