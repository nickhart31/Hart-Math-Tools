import {NodeType} from '../run/IRun';
import {BOUNTIES} from './Bounties';
import {BATTLE_MUSIC, battleMusic, EVERYDAY_BATTLE_MUSIC} from './Music';

describe('battleMusic', () => {
  const music = {boss: 'army-of-darkness', elite: 'call-to-war'} as const;

  it("plays a bounty's own music for its elites and its boss", () => {
    expect(battleMusic(NodeType.ELITE, music, 5)).toBe('call-to-war');
    expect(battleMusic(NodeType.BOSS, music, 5)).toBe('army-of-darkness');
  });

  it('picks an everyday track for everyday battles, the same one for the same battle', () => {
    expect(EVERYDAY_BATTLE_MUSIC).toContain(battleMusic(NodeType.BATTLE, music, 5));
    expect(battleMusic(NodeType.BATTLE, music, 5)).toBe(battleMusic(NodeType.BATTLE, music, 5));
    expect(EVERYDAY_BATTLE_MUSIC).toContain(battleMusic(undefined, music));
  });

  it('rotates through every everyday track', () => {
    const played = new Set(Array.from({length: 60}, (_, seed) => battleMusic(NodeType.BATTLE, music, seed)));
    expect([...played].sort()).toEqual([...EVERYDAY_BATTLE_MUSIC].sort());
  });

  it('falls back to an everyday track where a bounty names none', () => {
    expect(EVERYDAY_BATTLE_MUSIC).toContain(battleMusic(NodeType.ELITE, {}, 3));
    expect(EVERYDAY_BATTLE_MUSIC).toContain(battleMusic(NodeType.BOSS, {elite: 'call-to-war'}, 3));
  });
});

it('gives every bounty its own elite and boss music, none shared', () => {
  const tracks = BOUNTIES.flatMap((bounty) => [bounty.music?.elite, bounty.music?.boss]);
  tracks.forEach((track) => expect(BATTLE_MUSIC).toContain(track));
  tracks.forEach((track) => expect(EVERYDAY_BATTLE_MUSIC).not.toContain(track));
  expect(new Set(tracks).size).toBe(tracks.length);
});
