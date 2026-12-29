import {nextInt} from '../battle/Random';
import {NodeType} from '../run/IRun';

/**
 * Battle music, by id. The track for each id lives in
 * user-interface/music/battle-<id>.mp3, credited in its CREDITS.md.
 */
export const BATTLE_MUSIC = [
  'heartfelt', 'hope', 'theme-b',
  'call-to-war', 'army-of-darkness', 'witch-kesiah', 'evil-battle', 'relic-under-the-ice', 'winter-courtyard',
  'dark-eyes-of-the-ocean', 'pirates-orchestra', 'mechanical-golem', 'a-clockwork', 'negev-fight', 'osiris-tomb',
] as const;

export type BattleMusic = typeof BATTLE_MUSIC[number];

/** What everyday battles play, one picked for each fight, and any fight whose bounty names no music of its own. */
export const EVERYDAY_BATTLE_MUSIC: readonly BattleMusic[] = ['heartfelt', 'hope', 'theme-b'];

/** A bounty's own music for its elites and its boss. Each left out plays one of the everyday battle tracks. */
export interface IBountyMusic {
  readonly elite?: BattleMusic;
  readonly boss?: BattleMusic;
}

/**
 * The music for a fight on a node of this type, on a bounty's map with this music. Everyday
 * fights pick from the everyday tracks by the battle's seed, so a reloaded fight keeps its track.
 */
export function battleMusic(type: NodeType | undefined, music: IBountyMusic = {}, battleSeed = 0): BattleMusic {
  const own = type === NodeType.ELITE ? music.elite : type === NodeType.BOSS ? music.boss : undefined;
  return own ?? EVERYDAY_BATTLE_MUSIC[nextInt(battleSeed, EVERYDAY_BATTLE_MUSIC.length)[0]];
}
