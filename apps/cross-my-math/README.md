# Cross My Math

This is the source of [Cross My Math](https://github.com/JESShEart/math-crossword-game) by Jesse Hart, copied
from commit `941ab16` (version 1.1.0) into Hart Math Tools. What the site serves is the built copy in
`site/cross-my-math/`. Never edit that one by hand: change the source here, then run `npm install` and
`npm run build` in this folder, and commit both.

Changed from Jesse's copy: an "All tools" link on the title screen, and the build settings in `vite.config.ts`.

A single-player number puzzle: part Scrabble, part solitaire, part sudoku. Drag wooden number tiles onto the board so that every row and column is a true equation.

**Status:** playable from start to finish: runs of 5 boards, levels that unlock harder tiers, and saving. See [docs/DESIGN.md](docs/DESIGN.md).

**Play it:** https://jessheart.github.io/math-crossword-game/

## Run it

You need [Node](https://nodejs.org) 20.19 or newer.

```
npm install
npm run dev
```

Then open http://localhost:5173. `npm run test:run` runs the unit tests and `npm run test:e2e` the browser tests.

## Credit

Based on [Math Crossword](https://nickhart31.github.io/Hart-Math-Tools/math-crossword/) by Nick Hart, part of [Hart Math Tools](https://github.com/nickhart31/Hart-Math-Tools).

## License

[MIT](LICENSE). Use it for whatever you like.
