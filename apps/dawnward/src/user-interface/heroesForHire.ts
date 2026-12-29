/**
 * What each hero waiting to be hired says when the player comes back to the bounty board, by how many
 * bounties are cleared: unimpressed after the first, interested after the second, and ready to sign on
 * after the last. Keyed by hero id; every hero in HIRED_HEROES has three.
 */
export const HIRE_LINES: Readonly<Record<string, readonly [string, string, string]>> = {
  brawler: [
    'One bounty? I\'ve seen tougher drunks.',
    'Two down. Alright, you\'ve got my attention.',
    'All three! Now there\'s someone I\'d brawl beside. Got the coin?',
  ],
  trickster: [
    'One bounty? Cute. My rabbit could do that.',
    'Two! Now you\'ve got my attention.',
    'Every last one? I\'m impressed. Let\'s talk money.',
  ],
  oathbound: [
    'One bounty is a start. An oath needs more.',
    'Two cleared. You have our attention.',
    'Every bounty answered. We would serve you, for a fee.',
  ],
};

/** What the hero for hire says on coming back to the board with this many bounties cleared, if anything. */
export function hireLine(heroId: string, cleared: number): string | undefined {
  return cleared > 0 ? HIRE_LINES[heroId]?.[Math.min(cleared, 3) - 1] : undefined;
}
