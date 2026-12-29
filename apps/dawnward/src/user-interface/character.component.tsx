import {BattleService, MAX_ENEMIES} from '../engine/battle/BattleService';
import {IForecast, totalLoss} from '../engine/battle/Forecast';
import {CharacterType, IdentifiedCharacter, IEnemyIntent} from '../engine/battle/ICharacter';
import {EffectType, IEffect} from '../engine/battle/IEffect';
import {StatusType} from '../engine/battle/IStatus';
import StatusService from '../engine/battle/StatusService';
import CharacterEffectComponent from './character-effect.component';
import {characterMotion} from './characterMotion';
import './character.component.css';
import HealthBarComponent from './health-bar.component';
import {incomingText} from './incomingText';
import Icon from './icon.component';
import {enemyArt, enemyFit, enemyFlies, enemyIsLarge, enemyIsSmall} from './enemyArt';
import {fitStyle} from './artFit';
import {artAtHealth, heroArt, heroFit} from './heroArt';
import HeroImage from './hero-image.component';
import {useArtFade} from './artFade';
import {useImageReady} from './preload';
import './art-fade.css';
import {intentParts} from './intentParts';
import {STATUS_ICON, STATUS_LABEL, statusHelp} from './statusLabels';
import {DROP_TARGET_ATTRIBUTE} from './useCardDrag';
import {tip} from './tooltip';

interface IProps {
  character: IdentifiedCharacter;
  effect?: IEffect;
  /** A duo hero only: the partner whose card is being played, who acts even from behind. */
  actor?: string;
  /** The hero, so enemy intents can show the damage they will really do. */
  hero?: IdentifiedCharacter;
  /**
   * While a targeted card is dragged: 'available' marks every enemy it can hit,
   * 'locked' the one under the pointer.
   */
  target?: 'available' | 'locked';
  /** Changes with every effect, so the same motion twice in a row plays twice. */
  effectKey?: number;
  /** True when this card play or enemy move has already lunged, so it lunges only once. */
  alreadyLunged?: boolean;
  /** Art for the hero; enemies ignore it. */
  art?: string;
  /** Hero only: health the enemies' plans will take this turn. */
  incoming?: IForecast;
  /** Enemy only: its plan is up next, or firing now. */
  planCue?: 'next' | 'acting';
  /** Enemy only, once Foresight is played: its plan for the turn after this one. */
  nextIntent?: IEnemyIntent;
  /** Enemy only: the summoner it is tethered to, if any. */
  summoner?: IdentifiedCharacter;
  /** Enemy only: fallen, but its summoner can raise it again, so it stays on the field, down (see BattleService.isDowned). */
  downed?: boolean;
}

function renderEffect(character: IdentifiedCharacter, effect?: IEffect) {
  if (!effect) { return; }
  if ('targetId' in effect && 'amount' in effect && effect.targetId === character.id && effect.amount > 0) {
    return (
      <CharacterEffectComponent
        effect={effect}
      />
    );
  }
}

/** What a confused enemy's plan tooltip adds: where its move will land. */
const CONFUSED_MOVE = 'Confused, so its attacks and debuffs all go to one random target: you, another enemy or itself.';

/**
 * An enemy's plan in words, for its tooltip: "Attacks for 2. Applies 2 Poison." A confused
 * enemy's move goes to a random target, and the damage shown is what the hero would take.
 */
function explainIntent(intent: IEnemyIntent, enemy: IdentifiedCharacter, hero?: IdentifiedCharacter): string {
  const confused = StatusService.amount(enemy, StatusType.CONFUSE) > 0
    && intent.effectList.some((effect) => BattleService.hitsHero(effect));
  const parts = intent.effectList.map((effect) => {
    switch (effect.effectType) {
      case EffectType.DAMAGE_TARGET:
        return `Attacks for ${StatusService.attackDamage(effect.amount, enemy, hero)}.`;
      case EffectType.APPLY_STATUS:
        return `Applies ${effect.amount} ${STATUS_LABEL[effect.status]}.`;
      case EffectType.BLOCK_TARGET:
        return `Gains ${effect.amount} block.`;
      case EffectType.HEAL_TARGET:
        return effect.toBound
          ? `Heals each enemy tethered to it for ${effect.amount}, and raises any that has fallen with ${effect.amount} health.`
          : `Heals ${effect.amount}.`;
      case EffectType.SUMMON:
        return effect.amount === 1
          ? `Calls in a ${effect.enemy.name}.`
          : `Calls in up to ${effect.amount} ${effect.enemy.name}s, with no more than ${MAX_ENEMIES} enemies at once.`;
      case EffectType.ADD_TO_DRAW_PILE:
        return effect.amount === 1
          ? `Shuffles a ${effect.card.name} into your draw pile.`
          : `Shuffles ${effect.amount} ${effect.card.name}s into your draw pile.`;
      default:
        return '';
    }
  }).filter((part) => part);
  return [...parts, ...(confused ? [CONFUSED_MOVE] : [])].join(' ');
}

/** A short summary of an enemy's plan, an icon and number per effect, with Weak and Vulnerable counted in. */
function describeIntent(intent: IEnemyIntent, enemy: IdentifiedCharacter, hero?: IdentifiedCharacter) {
  return intentParts(intent, enemy, hero).map(({icon, amount, kind, times, randomTarget}, i) => (
    <span key={i} className={`intent-part intent-${kind}`}>
      <Icon name={icon}/> {amount}{times > 1 && <span className='intent-times'>×{times}</span>}
      {/* a confused enemy's move may land on anyone, the hero included */}
      {randomTarget && <span className='intent-random'>?</span>}
    </span>
  ));
}

const BLOCK_HELP = "Absorbs damage before health does. Lasts through the other side's next turn.";

/** Block and statuses as compact chips, in a row whose height is always reserved. */
/** What a tethered enemy's chip says about its summoner: a downed one is waiting to be raised. */
function tetherHelp(summoner: IdentifiedCharacter, downed?: boolean): string {
  return downed
    ? `Down, but the ${summoner.name} can raise it again. Freed when the ${summoner.name} falls.`
    : `Bound to the ${summoner.name}. Flees when the ${summoner.name} falls.`;
}

function renderTags(character: IdentifiedCharacter, summoner?: IdentifiedCharacter, downed?: boolean) {
  const statuses = Object.values(StatusType)
    .map((status) => ({amount: StatusService.amount(character, status), status}))
    .filter(({amount}) => amount > 0);
  return (
    <div className='character-tags'>
      {summoner && (
        <span
          className='tag tag-tethered'
          {...tip(tetherHelp(summoner, downed), 'Tethered')}
        >
          <Icon name='bound'/> Tethered
        </span>
      )}
      {!!character.block && (
        <span className='tag tag-block' {...tip(BLOCK_HELP, `Block ${character.block}`)}><Icon name='block'/> {character.block}</span>
      )}
      {statuses.map(({status, amount}) => (
        <span
          key={status}
          className={`tag status status-${status.toLowerCase()}`}
          {...tip(statusHelp(status, amount), `${STATUS_LABEL[status]} ${amount}`)}
        >
          <Icon name={STATUS_ICON[status]}/> {amount}
        </span>
      ))}
    </div>
  );
}

export default function CharacterComponent(
  {character, effect, actor, hero, target, effectKey, alreadyLunged, art, incoming, planCue, nextIntent, summoner, downed}: IProps,
) {
  const isEnemy = character.characterType === CharacterType.ENEMY;
  // a tethered enemy flees when its summoner falls: it greys out and leaves like the defeated
  const summonerFallen = !!summoner && !BattleService.isAlive(summoner);
  // a downed enemy stays where it fell, slumped, until its summoner raises it or falls
  const defeated = (character.health <= 0 || summonerFallen) && !downed;
  const classes = ['character', isEnemy ? 'character-enemy' : 'character-hero'];
  if (target) { classes.push(`target-${target}`); }
  if (defeated) { classes.push('defeated'); }
  if (downed) { classes.push('downed'); }
  // the defeated fade away and the others slide together; a summoned enemy slides in
  if (isEnemy && defeated) { classes.push('leaving'); }
  if (isEnemy && character.arrivedOnTurn !== undefined) { classes.push('arriving'); }
  if (isEnemy && enemyFlies(character.name)) { classes.push('character-flying'); }
  if (isEnemy && enemyIsLarge(character.name)) { classes.push('character-large'); }
  if (isEnemy && enemyIsSmall(character.name)) { classes.push('character-small'); }
  if (StatusService.amount(character, StatusType.VANISH) > 0) { classes.push('character-vanished'); }
  const intent = isEnemy && !defeated && !downed ? character.intent : undefined;
  const motion = characterMotion(character, effect, alreadyLunged);
  // a hero at low health shows their damaged art
  const src = isEnemy ? enemyArt(character.name) : artAtHealth(art ?? heroArt(undefined), character.health, character.maxHealth);
  const fade = useArtFade(src);
  const artReady = useImageReady(src);
  return (
    <div
      className={classes.join(' ')}
      style={fitStyle(isEnemy ? enemyFit(character.name) : heroFit(src))}
      data-character-id={character.id}
      {...{[DROP_TARGET_ATTRIBUTE]: character.id}}
    >
      <div className='character-info'>
        <div className='intent-row'>
          {intent && (
            <div
              className={planCue ? `intent intent-${planCue}` : 'intent'}
              {...tip(explainIntent(intent, character, hero), `Plan: ${intent.name}`)}
            >
              {describeIntent(intent, character, hero)}
            </div>
          )}
          {intent && nextIntent && (
            <div
              className='intent intent-later'
              {...tip(explainIntent(nextIntent, character, hero), `Foresight, the turn after: ${nextIntent.name}`)}
            >
              <span className='intent-then' aria-hidden='true'>then</span>
              {describeIntent(nextIntent, character, hero)}
            </div>
          )}
        </div>
        <div
          className='vitals'
          {...(incoming && totalLoss(incoming.worst) > 0 ? tip(incomingText(character, incoming), 'Incoming damage') : {})}
        >
          <div className='character-name'>{character.name}</div>
          <HealthBarComponent character={character} incoming={incoming}/>
        </div>
        {renderTags(character, summoner, downed)}
      </div>
      {target && (
        <div className='target-reticle' aria-hidden='true'>
          <span className='corner top-left'/>
          <span className='corner top-right'/>
          <span className='corner bottom-left'/>
          <span className='corner bottom-right'/>
          {target === 'locked' && <span className='target-label'>Release to play</span>}
        </div>
      )}
      <div className='portrait'>
        {/* a hero's shadow comes with their picture, a duo's partners casting one each */}
        {isEnemy && (
          <span
            key={motion ? `shadow-${effectKey}-${motion}` : 'shadow'}
            className={motion ? `ground-shadow motion-${motion}` : 'ground-shadow'}
            aria-hidden='true'
          />
        )}
        {/* a new key restarts the animation for each effect */}
        {isEnemy
          ? (
            <img
              key={motion ? `${effectKey}-${motion}` : 'still'}
              className={[motion && `motion-${motion}`, !artReady && 'art-pending'].filter(Boolean).join(' ') || undefined}
              src={src}
              alt={character.name}
              draggable={false}
            />
          )
          : (
            <HeroImage
              motionKey={motion ? `${effectKey}-${motion}` : 'still'}
              motion={motion && `motion-${motion}`}
              className={artReady ? undefined : 'art-pending'}
              art={src}
              alt={character.name}
              lead={character.lead}
              actor={actor}
              grounded
            />
          )}
        {fade && (
          // the art shown before, fading out over the new one; it moves with the same motion
          <span key={`fade-${fade.key}`} className='art-fade-out' aria-hidden='true'>
            {isEnemy
              ? (
                <img
                  key={motion ? `${effectKey}-${motion}` : 'still'}
                  className={motion ? `motion-${motion}` : undefined}
                  src={fade.from}
                  alt=''
                  draggable={false}
                />
              )
              : (
                <HeroImage
                  motionKey={motion ? `${effectKey}-${motion}` : 'still'}
                  motion={motion && `motion-${motion}`}
                  art={fade.from}
                  alt=''
                  lead={character.lead}
                  actor={actor}
                />
              )}
          </span>
        )}
        {renderEffect(character, effect)}
      </div>
    </div>
  );
}
