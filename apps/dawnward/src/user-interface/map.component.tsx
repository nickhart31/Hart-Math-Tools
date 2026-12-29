import {useEffect, useRef} from 'react';
import {IMapNode, IRunMap} from '../engine/run/IRun';
import {nodeArt} from './battleBackgrounds';
import './map.component.css';
import {NODE_ICON, NODE_LABEL} from './nodeLabels';
import Icon from './icon.component';
import {clickSound} from './sound';
import {tip} from './tooltip';

interface IProps {
  map: IRunMap;
  path: string[];
  available: IMapNode[];
  onChoose: (nodeId: string) => void;
}

const WIDTH = 900;
const FLOOR_HEIGHT = 96;
const NODE_SIZE = 72;

/**
 * The run's map, drawn bottom (start) to top (boss), with the paths between floors.
 * Places stay covered until you can go there: an open stop previews its place
 * on hover or keyboard focus, and the places you've cleared stay uncovered, so
 * the road you've taken is revealed as you climb.
 */
export default function MapComponent({map, path, available, onChoose}: IProps) {
  const height = map.floors.length * FLOOR_HEIGHT;
  const position = (node: IMapNode) => {
    const count = map.floors[node.floor].length;
    return {
      x: ((node.column + 1) * WIDTH) / (count + 1),
      y: height - (node.floor * FLOOR_HEIGHT + FLOOR_HEIGHT / 2),
    };
  };
  const nodes = map.floors.flat();
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const availableIds = new Set(available.map((n) => n.id));
  const visited = new Set(path);
  const current = path[path.length - 1];
  const walked = new Set(path.slice(1).map((id, i) => `${path[i]}>${id}`));

  // arriving on the map puts focus on the first place you can go, so Enter or Tab picks up from there;
  // the game moved it, so focusVisible: false keeps the ring off until the player uses the keyboard
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('.map-node.available')?.focus({preventScroll: true, focusVisible: false});
  }, []);

  return (
    <div ref={ref} className='run-map' style={{width: WIDTH, height}}>
      <svg className='run-map-paths' width={WIDTH} height={height}>
        {nodes.flatMap((node) => node.next.map((nextId) => {
          const from = position(node);
          const to = position(byId.get(nextId)!);
          const isWalked = walked.has(`${node.id}>${nextId}`);
          const isOpen = node.id === current && availableIds.has(nextId);
          return (
            <line
              key={`${node.id}>${nextId}`}
              x1={from.x} y1={from.y} x2={to.x} y2={to.y}
              className={isWalked ? 'walked' : isOpen ? 'open' : ''}
            />
          );
        }))}
      </svg>
      {nodes.map((node) => {
        const {x, y} = position(node);
        const isOpen = availableIds.has(node.id);
        const isVisited = visited.has(node.id);
        // a place is uncovered once you can go there (shown on hover or focus) or have been
        const art = isOpen || isVisited ? nodeArt(node) : undefined;
        const classes = ['map-node', `map-node-${node.type.toLowerCase()}`];
        if (isOpen) { classes.push('available'); }
        if (isVisited) { classes.push('visited'); }
        if (node.id === current) { classes.push('current'); }
        return (
          // eslint-disable-next-line no-restricted-syntax -- one-off: a map node
          <button
            key={node.id}
            className={classes.join(' ')}
            style={{left: x - NODE_SIZE / 2, top: y - NODE_SIZE / 2, width: NODE_SIZE, height: NODE_SIZE}}
            disabled={!isOpen}
            onClick={() => { clickSound(); onChoose(node.id); }}
            {...tip(`Stage ${node.floor + 1}`, NODE_LABEL[node.type])}
            aria-label={`${NODE_LABEL[node.type]}, stage ${node.floor + 1}${isVisited ? ', cleared' : ''}`}
          >
            {art && <span className='map-node-window' style={{backgroundImage: `url('${art}')`}} aria-hidden='true'/>}
            <Icon name={NODE_ICON[node.type]} className={`node-icon-${node.type.toLowerCase()}`}/>
            {isVisited && <span className='map-node-cleared' aria-hidden='true'><Icon name='done'/></span>}
          </button>
        );
      })}
    </div>
  );
}
