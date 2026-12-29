// The levels, in order. All numbers are counts of 1/den (see game.js), so with den 4 a hop of 3 is ¾.
// The tests check that each team level has exactly one answer, and that its first run has a hop
// that reaches the treasure but can't be matched later.

const run = (start, ...hops) => ({ start, hops });
const team = (treasure, ...runs) => ({ den: 1, treasure, runs });
const parts = (den, treasure, ...runs) => ({ den, treasure, runs });
const buried = (a, b, den = 1) => ({ den, ghosts: [{ start: a[0], hop: a[1] }, { start: b[0], hop: b[1] }] });

export const LEVELS = {
  first: [
    team(6, run(0, 2, 3), run(2, 1, 2)),
    team(12, run(0, 3, 4, 5), run(6, 2, 4, 5)),
    team(16, run(0, 2, 4, 5), run(4, 3, 5, 6)),
    team(20, run(5, 3, 4, 5), run(10, 2, 4, 5)),
    team(18, run(0, 3, 6, 9), run(12, 1, 4, 5)),
    team(24, run(0, 4, 6, 8), run(4, 4, 5, 6)),
  ],
  back: [
    team(2, run(10, -4, -2, 3), run(6, -3, -1, 1)),
    team(5, run(14, -3, -2, -1), run(-1, -2, 2, 3)),
    team(-4, run(4, -4, -2, -1, 2), run(8, -5, -4, -3, 3)),
    team(0, run(-12, -3, 2, 3, 4), run(8, -5, -3, -2, 2)),
    team(-9, run(3, -6, -4, -3, -2), run(-15, -2, 1, 4, 5)),
    team(-3, run(12, -5, -3, -1, 3), run(-13, -2, 1, 2, 5)),
  ],
  crew: [
    team(12, run(0, 3, 4, 6), run(6, 2, 3, 5), run(9, 1, 2, 4)),
    team(10, run(0, 2, 3, 5), run(5, 1, 2, 4), run(20, -4, -3, -2)),
    team(8, run(20, -4, -3, -2), run(0, 2, 3, 4), run(12, -3, -2, -1)),
    team(15, run(3, 2, 3, 4), run(0, 3, 4, 5), run(24, -4, -3, -2)),
    team(6, run(24, -9, -6, -3), run(0, 1, 2, 3), run(12, -5, -4, -1)),
    team(14, run(2, 2, 3, 4), run(6, 1, 2, 4), run(22, -4, -2, -1), run(18, -3, -2, -1)),
  ],
  little: [
    parts(2, 6, run(0, 1, 2, 4), run(3, 1, 2, 5)),
    parts(2, 9, run(0, 1, 2, 3), run(3, 1, 2, 4)),
    parts(4, 12, run(0, 2, 3, 5), run(4, 1, 2, 3)),
    parts(4, 10, run(0, 2, 3, 5), run(5, 1, 2, 3)),
    parts(3, 12, run(0, 2, 3, 4), run(4, 2, 3, 5)),
    parts(6, 18, run(0, 3, 5, 6), run(6, 2, 3, 5)),
  ],
  buried: [
    buried([0, 4], [6, 2]),
    buried([0, 3], [4, 2]),
    buried([0, 2], [18, -4]),
    buried([-6, 4], [4, 2]),
    buried([10, -3], [-10, 2]),
    buried([0, 3], [5, 2], 2),
  ],
};
