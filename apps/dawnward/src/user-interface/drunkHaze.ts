import {IStatusMap, StatusType} from '../engine/battle/IStatus';

/** How hazy the battle's background gets as the hero drinks. Its look is in drunk-haze.css. */
export type DrunkHaze = 'tipsy' | 'reeling';

/** The Drunk each haze starts at, strongest first. */
export const DRUNK_HAZE_LEVELS: readonly {haze: DrunkHaze, from: number}[] = [
  {haze: 'reeling', from: 10},
  {haze: 'tipsy', from: 5},
];

/** The haze for these statuses, or none while the hero is sober enough. */
export function drunkHaze(statuses?: IStatusMap): DrunkHaze | undefined {
  const drunk = statuses?.[StatusType.DRUNK] ?? 0;
  return DRUNK_HAZE_LEVELS.find(({from}) => drunk >= from)?.haze;
}
