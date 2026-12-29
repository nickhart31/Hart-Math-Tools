import {IForecast, NO_LOSS, totalLoss} from '../engine/battle/Forecast';
import {ICharacter} from '../engine/battle/ICharacter';
import './health-bar.component.css';

interface IProps {
  character: ICharacter;
  /**
   * Health about to be lost (the enemies' planned moves and the poison after them). What is sure to
   * go is striped at the end of the bar, attacks in red and poison in green; what might go too, if
   * confused enemies hit the hero, is striped faintly before it.
   */
  incoming?: IForecast;
}

const percentOf = (value: number, max: number) => (max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0);

/** What the bar says is about to go, attacks and poison together: "−6", or "−6 to 16" (or "up to −16") if confused enemies hit too. */
function lossText(loss: number, worst: number): string {
  if (worst === loss) { return `−${loss}`; }
  return loss > 0 ? `−${loss} to ${worst}` : `up to −${worst}`;
}

/**
 * Health as a bar that does not rely on telling colors apart: the filled part
 * is bright, the empty part near black, a white edge marks where health ends,
 * and the whole bar is outlined. Health about to be lost is striped over the end
 * of the fill (attacks, then poison before them), and health that might be lost
 * is striped faintly before that.
 */
export default function HealthBarComponent({character, incoming}: IProps) {
  const {health, maxHealth} = character;
  const sure = incoming?.sure ?? NO_LOSS;
  const worst = incoming?.worst ?? NO_LOSS;
  const maybe = Math.max(0, totalLoss(worst) - totalLoss(sure));
  const lethal = totalLoss(sure) > 0 && totalLoss(sure) >= health;
  // The numbers say the whole damage, even past the health that is left, so a lethal turn shows
  // how far short the block falls. The stripes stop at the health that is left: attacks land
  // first, so they take the end of the fill, then poison, then what confused enemies might take.
  const attacksShown = Math.min(sure.attacks, health);
  const poisonShown = Math.min(sure.poison, health - attacksShown);
  const maybeShown = Math.min(maybe, health - attacksShown - poisonShown);
  // The fill always shows the health the hero has, so it only moves when that changes. The preview
  // is drawn over the end of it, so when the preview clears nothing grows back: the stripes just go.
  const percent = percentOf(health, maxHealth);
  const attacksLeft = percentOf(health - attacksShown, maxHealth);
  const poisonLeft = percentOf(health - attacksShown - poisonShown, maxHealth);
  const maybeLeft = percentOf(health - attacksShown - poisonShown - maybeShown, maxHealth);
  const about = [
    sure.attacks > 0 && `about to lose ${sure.attacks} to attacks`,
    sure.poison > 0 && `${sure.poison} to poison`,
    maybe > 0 && `maybe ${maybe} more`,
  ].filter(Boolean).join(', ');
  return (
    <div>
      <div
        className={lethal ? 'health-bar health-bar-lethal' : 'health-bar'}
        role='progressbar'
        aria-label={`${character.name} health`}
        aria-valuemin={0}
        aria-valuemax={maxHealth}
        aria-valuenow={health}
        aria-valuetext={about ? `${health} of ${maxHealth}, ${about}` : undefined}
      >
        <div className={percent < 100 && percent > 0 ? 'health-fill with-edge' : 'health-fill'} style={{width: `${percent}%`}}/>
        {maybeShown > 0 && (
          <div className='health-maybe-bar' style={{left: `${maybeLeft}%`, width: `${percentOf(maybeShown, maxHealth)}%`}}/>
        )}
        {poisonShown > 0 && (
          <div
            className='health-poison-bar'
            style={{left: `${poisonLeft}%`, width: `${percentOf(poisonShown, maxHealth)}%`}}
          />
        )}
        {attacksShown > 0 && (
          <div className='health-incoming-bar' style={{left: `${attacksLeft}%`, width: `${percentOf(attacksShown, maxHealth)}%`}}/>
        )}
      </div>
      <div className='health-text'>
        {health}/{maxHealth} HP
        {totalLoss(worst) > 0 && <span className='health-incoming'>{lossText(totalLoss(sure), totalLoss(worst))}</span>}
      </div>
    </div>
  );
}
