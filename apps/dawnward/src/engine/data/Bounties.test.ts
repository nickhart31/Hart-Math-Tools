import {BOUNTIES, BOUNTY_PAYOUTS, dealBoard, dealNextBoard, IBounty} from './Bounties';

/** A pool bigger than the board, as it will be once there are more bounties than payouts. */
const POOL: IBounty[] = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({...BOUNTIES[0], id}));
const seeds = Array.from({length: 200}, (_, i) => i + 1);

describe('dealBoard', () => {
  it('posts as many different bounties as there are payouts, each with one of them', () => {
    seeds.forEach((seed) => {
      const [postings] = dealBoard(seed, POOL);
      expect(new Set(postings.map((posting) => posting.id)).size).toBe(BOUNTY_PAYOUTS.length);
      expect(postings.map((posting) => posting.gold).sort()).toEqual([...BOUNTY_PAYOUTS].sort());
      expect(postings.every((posting) => !posting.cleared)).toBe(true);
    });
  });

  it('deals the same board for the same seed, and moves the seed on', () => {
    const [postings, next] = dealBoard(42, POOL);
    expect(dealBoard(42, POOL)).toEqual([postings, next]);
    expect(next).not.toBe(42);
  });

  it('gives every bounty in the pool its turn on the board, and every payout to each of them', () => {
    const boards = seeds.map((seed) => dealBoard(seed, POOL)[0]).flat();
    POOL.forEach(({id}) => BOUNTY_PAYOUTS.forEach((gold) =>
      expect(boards.some((posting) => posting.id === id && posting.gold === gold)).toBe(true)));
  });
});

describe('dealNextBoard', () => {
  it('deals what\'s left in the shuffle first, each with a payout', () => {
    const [postings, left] = dealNextBoard(['f', 'b', 'd', 'a'], 3, POOL);
    expect(postings.map((posting) => posting.id)).toEqual(['f', 'b', 'd']);
    expect(postings.map((posting) => posting.gold).sort()).toEqual([...BOUNTY_PAYOUTS].sort());
    expect(postings.every((posting) => !posting.cleared)).toBe(true);
    expect(left).toEqual(['a']);
  });

  it('shuffles the whole pool again once the shuffle runs out, keeping what was left on top', () => {
    seeds.forEach((seed) => {
      const [empty, fromEmpty] = dealNextBoard([], seed, POOL);
      expect(new Set([...empty.map((posting) => posting.id), ...fromEmpty]).size).toBe(POOL.length);
      const [short, fromShort] = dealNextBoard(['c'], seed, POOL);
      expect(short[0].id).toBe('c');
      expect(new Set([...short.map((posting) => posting.id), ...fromShort]).size).toBe(POOL.length);
    });
  });

  it('deals the same board for the same seed', () => {
    expect(dealNextBoard([], 42, POOL)).toEqual(dealNextBoard([], 42, POOL));
  });
});
