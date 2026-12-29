import {CSSProperties} from 'react';
import {duoArt, IPartnerArt} from './heroArt';
import './hero-image.component.css';

interface IProps {
  /** The hero's art, as their health stands (see artAtHealth). */
  readonly art: string;
  readonly alt: string;
  /** A duo hero in a fight: the partner in front. Left out, both stand side by side in full view. */
  readonly lead?: string;
  /** Classes for each picture, such as the camp's heal glow. */
  readonly className?: string;
  /**
   * A battle motion's class, such as a lunge. A duo's partners move together, unless one of them is
   * acting: then only they move.
   */
  readonly motion?: string;
  /** A new key for each motion, so it plays again from the start. The duo's places stay, so they still slide. */
  readonly motionKey?: string | number;
  /**
   * A duo hero in a fight: the partner whose card is being played. From behind, they step out of
   * the blur to act, and back once it's done; the lead stays in front.
   */
  readonly actor?: string;
  /** Stands the hero on the ground with a shadow under their feet (character.component.css), as in battle, the camp and the shop. */
  readonly grounded?: boolean;
}

/** The CSS variables that place one duo partner's shadow (see .duo-shadow). */
const shadowStyle = ({shadow}: IPartnerArt): CSSProperties => ({
  '--shadow-x': shadow?.shadowX ?? 0,
  '--shadow-y': shadow?.shadowY ?? 0,
  '--shadow-width': shadow?.shadowWidth ?? 1,
} as CSSProperties);

/**
 * A hero's picture. A duo hero is drawn from their two partners' own pictures, overlapped to save room.
 * In a fight the partner who leads stands in front, and the other steps back behind them, darker
 * and a little blurred; when the lead changes they trade places. Elsewhere they stand side by side, both in full view.
 * Grounded, a duo's partners each cast their own shadow, which moves with them, and both shadows lie under both pictures.
 */
export default function HeroImage({art, alt, lead, className, motion, motionKey, actor, grounded}: IProps) {
  const partners = duoArt(art);
  const classes = (...extra: (string | false | undefined)[]) => extra.filter(Boolean).join(' ') || undefined;
  if (!partners) {
    // keyed by motion, the picture and its shadow start the motion over
    const image = <img key={motionKey} className={classes(className, motion)} src={art} alt={alt} draggable={false}/>;
    if (!grounded) { return image; }
    return <><span key={`shadow-${motionKey}`} className={classes('ground-shadow', motion)} aria-hidden='true'/>{image}</>;
  }
  const placeOf = (partner: IPartnerArt, i: number) => (lead ? (partner.id === lead ? 'duo-front' : 'duo-back') : `duo-still-${i}`);
  // the partner behind steps out to play their own card
  const acting = (partner: IPartnerArt) => !!lead && !!actor && partner.id === actor && actor !== lead;
  // while one partner acts, only they move
  const moves = (partner: IPartnerArt) => !actor || partner.id === actor;
  // each partner's place is kept while they move, so a change of place slides; the motion restarts inside it
  return (
    <span className={lead ? 'duo-art duo-art-leading' : 'duo-art'} role='img' aria-label={alt}>
      {grounded && partners.map((partner, i) => (
        <span
          key={`shadow-${partner.id}`}
          className={classes('ground-shadow', 'duo-shadow', placeOf(partner, i), acting(partner) && 'duo-acting')}
          style={shadowStyle(partner)}
          aria-hidden='true'
        >
          <span key={motionKey} className={classes('duo-shadow-oval', moves(partner) && motion)}/>
        </span>
      ))}
      {partners.map((partner, i) => (
        <span key={partner.id} className={classes('duo-partner', placeOf(partner, i), acting(partner) && 'duo-acting')}>
          <img
            key={motionKey}
            className={classes(className, moves(partner) && motion)}
            src={partner.art}
            alt=''
            draggable={false}
          />
        </span>
      ))}
    </span>
  );
}
