import {IRun, NodeType} from '../engine/run/IRun';
import RunService from '../engine/run/RunService';
import {difficultyHelp, percentMore} from './difficultyText';
import Icon from './icon.component';
import {NODE_ICON} from './nodeLabels';
import {tip} from './tooltip';
import './encounter-title.component.css';

/** What kind of fight a map node is, as the battle's top bar names it. */
const FIGHT_LABEL: {[type in NodeType]?: string} = {
  [NodeType.BATTLE]: 'Battle',
  [NodeType.ELITE]: 'Elite',
  [NodeType.BOSS]: 'Boss',
};

/**
 * The battle's top bar title: the fight's kind and name, which stage of the map it is on, and,
 * once a bounty is cleared, how much tougher its enemies are for it.
 */
export default function EncounterTitle({run}: {readonly run: IRun}) {
  const node = RunService.currentNode(run);
  const fight = node && FIGHT_LABEL[node.type];
  const tier = RunService.difficulty(run);
  const harder = RunService.bountiesCleared(run) > 0;
  return (
    <span className='encounter-title'>
      {node && <Icon name={NODE_ICON[node.type]}/>}
      <span className='encounter-name'>{run.encounterName || ''}</span>
      {fight && <span className={`encounter-tag encounter-tag-${node.type.toLowerCase()}`}>{fight}</span>}
      {node && run.map && <span className='encounter-tag'>Stage {node.floor + 1}/{run.map.floors.length}</span>}
      {harder && (
        <span
          className='encounter-tag encounter-tag-danger'
          // focusable, so the keyboard can reach its tooltip
          tabIndex={0}
          aria-label={`Foes fight harder: ${percentMore(tier.health)} health, ${percentMore(tier.damage)} damage`}
          {...tip(difficultyHelp(run), 'Foes fight harder')}
        >
          <Icon name='health'/> {percentMore(tier.health)} <Icon name='attack'/> {percentMore(tier.damage)}
        </span>
      )}
    </span>
  );
}
