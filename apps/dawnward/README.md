# Dawnward, the math version

A roguelike deck builder battle game written in TypeScript and React, where each card asks a math problem as it is
played. A right answer powers the card up.

The game is Jesse Hart's [rogue-like-deck-builder](https://github.com/JESShEart/rogue-like-deck-builder), used with
permission and copied from its commit `37c7cb3` (v0.1.9). Its own version is played at
https://jessheart.github.io/demos/dawnward/. This copy leaves out the installable app and its offline cache, so a
visit doesn't download the whole game (40 MB) to a student's device, and the release scripts.

## The math

- `src/math/IMath.ts` says what the game needs from a kind of math: a problem in parts with a blank, a check of what
  was typed, somewhere to keep score, and a settings panel.
- `src/math/index.ts` names the math in use. To change it, write another `IMath` and name it there.
- `src/math/factFluency.ts` is the one in use. It imports the Fact Fluency applet's own files
  (`site/fact-fluency/js/lib`), so the problems, settings (`ff-settings`) and scores (`ff-scores`) are shared with it.
  Which operations to practice is the game's own setting (`dawnward-math/mode`), and a link can set it with Fact
  Fluency's mode ids: `dawnward/?mode=add-sub`.
- `src/engine/battle/PowerUp.ts` is what a right answer does: damage, block, healing and statuses are half again as
  big, rounded up. A card with none of those draws one more card.
- `src/user-interface/card-question.component.tsx` asks the problem. A wrong answer shows the right one and the card
  plays as printed. A card put back unanswered asks the same problem next time.

The battle engine lives in `src/engine` and is pure, immutable and unit tested.
The React UI lives in `src/user-interface`.

Conventions for buttons, focus and fonts are in [CLAUDE.md](CLAUDE.md).

## Requirements

Node.js 20.19 or newer (22 LTS recommended).

## Scripts

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm start` (or `npm run dev`) | Start the Vite dev server. It also listens on your local network so you can test on a phone. |
| `npm test` | Run the tests in watch mode (Vitest) |
| `npm run test:run` | Run the tests once |
| `npm run lint` | Lint with ESLint |
| `npm run typecheck` | Type check with TypeScript |
| `npm run build` | Type check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |

## Dev settings

Some states take a lot of play to reach. When you run the game with `npm start`, you can skip ahead, or turn on
developer tools, by creating a `.env.development.local` file in the project folder (git ignores it) with any of these:

```
# heroes hired at the bounty board, in order: 1 brawler, 2 and the trickster, 3 and the oathbound
VITE_DEV_HEROES_HIRED=3
# gold a new run starts with
VITE_DEV_START_GOLD=500
# bounties a new run starts with cleared; 3 starts at the finished board, ready to hire
VITE_DEV_START_BOUNTIES_CLEARED=2
# show the time travel panel in battles, to rewind and replay a fight
VITE_DEV_TIME_TRAVEL=true
```

Restart `npm start` after changing the file. While `VITE_DEV_HEROES_HIRED` is set, it stands in for the
heroes this browser has really hired: a hire in the game counts until you reload, and the real count is
left alone. Leave a line out to play normally. A production build (`npm run build`) ignores all of them.

## Publishing

The site's deploy workflow builds this folder and publishes `dist/` as `dawnward/` on Hart Math Tools.

## Credits

The same credits are in the game, behind the info button next to the music button (`src/user-interface/credits.component.tsx`).

- Created by Jesse Hart ([@JESShEart](https://github.com/JESShEart)). Built with Claude, by Anthropic.
- Art: hero and enemy art and backgrounds generated from text-only prompts with Flux 3 Klein 5.6B.
- Music: three CC0 tracks from OpenGameArt by Destin715, Doge and request. See [src/user-interface/music/CREDITS.md](src/user-interface/music/CREDITS.md).
- Icons: [Lucide](https://lucide.dev), ISC License. See [src/user-interface/icons-LICENSE.txt](src/user-interface/icons-LICENSE.txt).
- Sound effects are synthesized in code (`src/user-interface/sound.ts`), so they have no license to track.
