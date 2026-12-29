/**
 * What to fetch ahead of the player, stage by stage, worked out from the game's data so nothing
 * is listed by hand: a new hero, enemy, place or track is picked up as soon as the data names it.
 *
 * - From the title screen: hero select, the tavern and its bounty board, and the map's parchment.
 * - Once a bounty is picked: every place on its map, every enemy its fights can bring (and the
 *   ones they summon), its shopkeeper, the hero's beaten-up look, the payout, and the music its battles play.
 *
 * Shops and camps add themselves through the map: each node names its place.
 */
import {useEffect} from 'react';
import {IEnemyCharacter} from '../engine/battle/ICharacter';
import {EffectType} from '../engine/battle/IEffect';
import {findBounty, IBounty} from '../engine/data/Bounties';
import {BattleMusic, EVERYDAY_BATTLE_MUSIC} from '../engine/data/Music';
import {IRun, IRunMap} from '../engine/run/IRun';
import {encounterPool} from '../engine/run/RunService';
import bountyBoard from './backgrounds/bounty-board.webp';
import mapParchment from './backgrounds/map-parchment.webp';
import tavern from './backgrounds/tavern.webp';
import {nodeArt} from './battleBackgrounds';
import {enemyArt} from './enemyArt';
import {BOUNTY_ART, COIN_ART, PURSE_ART} from './goldArt';
import {heroArtFiles, HERO_ART} from './heroArt';
import {MusicTrack, preloadMusic} from './music';
import {preloadImages} from './preload';
import {shopkeeper} from './shopkeepers';
import bountiesSign from './signs/bounties.webp';

/** Pictures for the screens between the title and a bounty's map. */
export const MENU_ART: readonly string[] = [
  ...Object.keys(HERO_ART).flatMap((heroId) => heroArtFiles(heroId, 'clean')),
  tavern, bountyBoard, bountiesSign, COIN_ART, PURSE_ART, mapParchment,
];

/** Music for the screens after the menus: the map's. */
export const MENU_NEXT_MUSIC: readonly MusicTrack[] = ['map'];

/** An enemy and everyone it can call into the fight. */
function withSummons(enemy: IEnemyCharacter): IEnemyCharacter[] {
  const summoned = (enemy.intents ?? []).flatMap((intent) => intent.effectList)
    .flatMap((effect) => effect.effectType === EffectType.SUMMON ? withSummons(effect.enemy) : []);
  return [enemy, ...summoned];
}

/** Pictures a bounty's map can lead to, its first floors first. */
export function bountyArt(map: IRunMap, bounty: IBounty, heroId: string): string[] {
  const nodes = map.floors.flat();
  const places = nodes.map(nodeArt);
  const enemies = nodes.flatMap((node) => encounterPool(node, bounty))
    .flatMap((encounter) => encounter.enemies).flatMap(withSummons)
    .map((enemy) => enemyArt(enemy.name));
  const keepers = nodes.map((node) => shopkeeper(node.background)?.art);
  const art = [...places, ...keepers, ...enemies, ...heroArtFiles(heroId, 'damaged'), BOUNTY_ART].filter((url): url is string => !!url);
  return [...new Set(art)];
}

/** The tracks a bounty's battles can play: the everyday ones, and its elites' and boss's own. */
export function bountyMusic(bounty: IBounty): BattleMusic[] {
  const own = [bounty.music?.elite, bounty.music?.boss].filter((track): track is BattleMusic => !!track);
  return [...new Set([...EVERYDAY_BATTLE_MUSIC, ...own])];
}

/** Fetches a bounty's pictures and music in the background as soon as it is picked, or a saved run is continued on it. */
export function usePreloadBounty({map, bountyId, heroId}: IRun): void {
  useEffect(() => {
    const bounty = findBounty(bountyId);
    if (!map || !bounty) { return; }
    preloadImages(bountyArt(map, bounty, heroId));
    preloadMusic(bountyMusic(bounty));
  }, [map, bountyId, heroId]);
}
