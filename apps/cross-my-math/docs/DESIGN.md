# Cross My Math: design

The agreed design. `plan.md` is Jesse's original brief and is kept as written; where the two differ, this file wins. Update this file when a decision changes.

**Status (2026-12-27):** build steps 1 to 7 are done: Jesse has played the game on desktop and on a real phone (Brave) and likes it, and every push to `main` updates it online. **Version 1.1** brought the new scoring: fruit instead of the ×2 and ×3 squares, points for clean equations only, worth more on each board, a time bonus that counts for more, and gold for a perfect run. **Next: step 8,** the last checks and tuning.

## The game
A single-player number puzzle: part Scrabble / Words With Friends, part solitaire, part sudoku. Drag number tiles from a rack onto a wooden crossword board so that every row and column is a true equation.

"Cross My Math" ("cross my heart", with math; it says both crossword and math) is the working name, chosen 2026-12-26 to replace "Crosswood". Keep it in one constant so it can change.

## Origin
A polished version of Nick Hart's [Math Crossword](https://nickhart31.github.io/Hart-Math-Tools/math-crossword/), from [Hart-Math-Tools](https://github.com/nickhart31/Hart-Math-Tools). Nick is Jesse's brother, is new to software, and builds free math tools for the common good. Nick may link to this game or take any of the code, so keep it easy to read and easy to drop into another static site.

- We port Nick's puzzle engine (`site/math-crossword/js/crossword.js`) and tests (`tests/math-crossword.test.js`), as of commit `8cc177b`.
- What to keep from the original: the wood look, the board size, the tile rack, drag and drop, and the difficulty levels.
- License: MIT, crediting Nick. Jesse is handling the licensing of the original with Nick.

## Board
- 7×7 squares. Numbers sit where row and column are both even (counting from 0), signs between them, and the rest are unused.
- 8 lines: 4 rows and 4 columns, each with four numbers and three signs, one of them `=`. × and ÷ come before + and −.
- 8 blanks and 8 rack tiles.
- Powers and roots (², ³, √) belong to the **square**, not the tile. They apply to whatever tile is placed there, in both its row and its column, and must stay visible around the tile.

## Rules
- **Validation is live and judges equations, never tiles.** A line is judged only when all its numbers are filled, using plain math (fractions and negatives on the way are fine). A tile that isn't where the generator put it is not an error.
- **Winning:** all 8 lines are true, by any solution. Never compare the board with the generator's answer.
- **Generator:** guarantees at least one solution and may allow several. The original required exactly one; that requirement is dropped.
- **Clean lines:** a line that has ever shown invalid earns no points on that board. Undo doesn't restore it. Guessing is allowed; this is its cost.
- **Line studs** at the board's edge, differing in shape as well as color:
  - small dark hole: unfinished, and still clean
  - cracked plain wood: unfinished, but was wrong once, so no longer clean
  - bright gold: solved clean
  - plain wood: solved after a mistake
  - red with ≠: invalid now
  - Tooltips: "Clean so far", "Was wrong once", "The math works out!" or "Oops, check your math!". Only a line solved clean adds a "Clean" badge, with the same ticked gold star as its stud. The scorecard's line for clean equations has that star too.
- **Green squares** (Hart Math Tools only): every square and tile of a line that is filled and true turns green, by any solution. A number in a true line and an invalid one is green, and the invalid line's signs are red.
- **Hints** (`src/engine/hint.ts`):
  1. Find every solution. Boards nearly always have one, and sometimes two (at most two in 800 random boards), so there is no single "right place" to assume.
  2. Head for the solution that keeps the most tiles already placed.
  3. Slide the tiles that clash with it back to the rack, then place one of its missing tiles, on the line closest to finished.
  - What's left can always be finished with the tiles in the rack.
  - It doesn't finish a line whose fruit can still be won, unless every open square would: that prize is the player's.
  - A hint's tile is pinned in place, so a later hint never contradicts an earlier one. A hint can't be undone.
  - **Cost:** a hint adds time to the clock, 30 s on the first tier up to 90 s on the last: roughly how long working out a tile takes, so using one is a real gamble. The button asks first and states the cost, which then flies to the clock; the clock turns red and visibly runs forward.
- **Timer:** runs only while the page is visible and the game isn't paused. Pausing covers the board, and the stopped clock blinks like one after a power cut. Leaving the page pauses, so returning shows the pause screen.

## Scoring
- Board score = clean equations + fruit + time bonus. An equation that was ever wrong earns nothing, though it must still be fixed to finish the board. There are no points for unused hints.
- **Clean equations:** 100 each on a run's first board, rising to 300 on its last (see Runs). This replaced a multiplier on the whole score, whose line on the scorecard was hard to follow; now every line simply adds up.
- **Time bonus:** `1500 × pace ÷ (pace + time)`. It is half at the pace, a third at twice the pace and a quarter at three times, so it never reaches 0: solving a board always earns something, time never subtracts points, and a hint always costs something. The pace is 6 × the tier's hint time, from 3 minutes on tier 1 to 9 on tier 8, so time matters equally on every tier. At that pace it is about a quarter of a perfect run.
- **Fruit** (`src/engine/fruit.ts`): some blanks hold a fruit, won if both lines through it stay clean. Cherries are worth 100, an orange 200, grapes 300 and a watermelon 400: the bigger, the more. They replaced ×2 and ×3 squares, which didn't say two times what and looked like part of the math.
  - Each board of a run has a fixed set, all different, listed under Runs. The set doesn't vary, so best runs compare fairly; the luck is in where they land. No two share a line. About 1 board in 9 has no room for board 5's four, so the game tries the next seed until they fit. They can sit on a power or root.
  - They look like stickers with a white edge. When a tile lands, the fruit shrinks into the corner, and it comes back while that tile is dragged off.
  - When either line goes wrong, the fruit swells, then is squashed flat with a splat and a squish. That explains the rule, so the tooltip gives only the value: "+100 points".
- Clearing a board opens an overlay that tallies the score line by line (a press skips ahead), then offers Next board or Finish. Which board of the run it was, and the tier, are under the title. From the second board on it also gives the run's score so far. It says nothing about the next board, which looked like part of this one's score. That score isn't shown during play, where it would never change. After the fifth board, the only way on is to the run panel.
- **The tally shows only what was earned,** never what was missed, and leaves out a line with nothing in it. The fruit won share one line: they pop in one at a time, and each one's points fly over to the sum. No points are shown on the board during play, where they'd come and go as lines are reworked.
- All point values and thresholds live in one tuning file. Expect to tune them.

## Runs: why boards are chained
There is one mode. Every board belongs to a run of up to 5, and a single board is simply a run stopped after one. Three things make continuing worthwhile:
1. **Clean equations worth more** on each board, while hints run out:

   | Board | Hints | Each clean equation | Fruit | Twist |
   | --- | --- | --- | --- | --- |
   | 1 | 3 | 100 | cherries (100) | |
   | 2 | 2 | 150 | cherries, orange (300) | |
   | 3 | 1 | 200 | orange, grapes (500) | |
   | 4 | 0 | 250 | cherries, orange, grapes (600) | No help |
   | 5 | 0 | 300 | all four (1,000) | Mystery tile |
2. **A finale:** board 5 is the fun one, and the richest.
3. **A medal:** only a finished run of 5 earns bronze, silver or gold and counts toward the best-run record. It goes by clean equations, out of the run's 40: bronze for finishing, silver for 34 (about three slips, since one often spoils two equations), and gold only for all 40, so it stays rare once a player learns to be careful. The run panel names the medal without saying why: players can work it out. It is as fair on every tier; time and hints only affect the score. Bronze, silver and gold have one, two and three stars.
- **The end of a run** is a clipboard of its own: each board's score, the total, and the medal. Stopping early shows the same panel without a medal. It lies over the home screen's papers, and its button collects the run's XP.
- Under the title are the tier ("Numbers to 10", with "x² √" if it has powers and roots) and dots that show how far into the run this board is, beside the clean star and what each clean equation earns.
- One seed decides a whole run: each board's seed follows from the last.

- A board's result is saved the moment it is solved, and its XP can't be lost. The XP is collected at home when the run ends, all at once, so the bar's movement is one big moment. Stopping early costs only the chance at the rest.
- The next run starts again at 100 for each clean equation.
- If runs feel too easy, try more blanks on later boards next.
- The run is saved as it's played, including the board in play, so closing the page is how to leave it for later. The next visit's home opens with a question that has to be answered: Resume, or End run. So there is never more than one run, and none is replaced by accident.
- **Ending a run early always asks first**, wherever it's done: End run on the pause panel or on that question, or Finish on a scorecard. Then home shows the run panel, to collect the XP. The pause panel has no plain "Home", since that only led straight to being asked about the run.
- Resume goes straight back to the board, with no pause panel, since the player has just pressed a button. A run closed on a scorecard resumes at the next board.

## The mystery tile
Only on board 5, so new players learn the normal rules first. It is one of the 8 number tiles with its number hidden, picked at random by the seed.
- It shows "?" until its row or column has every other number, then flips to the number that line needs, keeping a small "?" in the corner. Early on it's a gamble: put it down, fill in around it, and see.
- That number is always one a tile of the tier could have: whole, from 1 to the tier's largest. If the line needs anything else, the tile stays "?" and the line is wrong, which costs its points like any mistake.
- Once both its lines are full, one number must suit both. If none does, it shows "?" and both studs turn red.
- It can be moved like any tile, and works out its number again. That makes it a calculator of sorts, which adds to the puzzle: if it turns into a number you already have, it's probably in the wrong place. It sits last on the rack, since its place among the sorted numbers would be a clue.
- It is dark walnut with a cream "?", so it differs in shade and mark from the number tiles.
- It is a harder twist, not a helper: in 480 test boards, 478 still had exactly one solution. A true wild card, as a spare ninth tile, was considered and turned down; board 5's high score pays for the effort.
- Board 5 has no hints, but hints would work with it: `findSolutions` treats it like any tile.

## Learning to play
- **The tutorial** (`src/engine/tutorial.ts`) is one fixed tier 1 board with 5 blanks, about a minute long, played on the real game screen. The first four moves are guided: only the ringed tile moves, and only onto the ringed square. They cover dragging, × before +, a wrong guess made on purpose, which squashes some cherries, and mending it. Then the player places the last two tiles alone, one of them to win an orange.
- What it says is a short note, two lines at most on a small phone, lying where the buttons usually are. The clock and buttons are left out, since it needs neither.
- It has no score, earns no XP and isn't saved, so it never touches a run.
- **Offered once,** when a player with no XP and no run first presses Play: Show me how, or Skip. It can be skipped at any point, and the ? on the home screen replays it.
- **Powers and roots, and the mystery tile, aren't in it.** Each has a panel of its own, shown once, before the first board that has one, with the clock stopped. In the tutorial they'd be forgotten long before they were needed. Boards opened by the address don't show these.

## Tiers and unlocks
Unlocked in this order with XP; only the first is open at the start. Unlocked tiers always stay playable.
1. Numbers to 10
2. Numbers to 10, with powers and roots
3. Numbers to 25
4. Numbers to 25, with powers and roots
5. Numbers to 50
6. Numbers to 50, with powers and roots
7. Numbers to 99
8. Numbers to 99, with powers and roots

### XP and levels
Grinding easy runs always gets there, and harder runs get there faster. A player who can't do the hard tiers yet must never be stuck or told off.
- **XP for a board** = its score ÷ 140 × the tier's weight. Suggested weights, tiers 1 to 8: 1, 1.3, 1.6, 2, 2.5, 3, 3.5, 4. At a steady pace, a perfect run is about 100 XP on tier 1 and 400 on tier 8, and one with nothing clean about 27 and 107. A good run is about 80 and 320, and a messy tier 8 run should beat a perfect tier 1 run.
- **Each level costs more than the last**, and unlocks the next tier. A run is never worth less because of the player's level: the rising cost alone makes easy runs move the bar less.

  | To reach level (and tier) | XP needed | Good runs on the newest tier | Good runs on tier 1 only |
  | --- | --- | --- | --- |
  | 2 | 80 | 1 | 1 |
  | 3 | 210 | 2 | 3 |
  | 4 | 260 | 2 | 3 |
  | 5 | 480 | 3 | 6 |
  | 6 | 600 | 3 | 8 |
  | 7 | 960 | 4 | 12 |
  | 8 | 1120 | 4 | 14 |
- After level 8, levels carry on at a steady cost, just for the number.
- Players see their level and a bar, never XP figures. Every collected run should visibly move the bar.
- **Going up a level:** the bar fills to the end, then a clipboard shows the new badge and what it unlocked, with a big swelling level-up sound. The rest of the XP then fills the next level. The new tier is marked New for that visit. Levels past 8 still get the clipboard, with nothing unlocked.
- **The badge** (`level-badge.component.tsx`) is one drawing that grows. Each of the first 8 levels sets a math sign in its rim (+ − × ÷ = √ x² π), and the rim goes from wood to bronze at 4, silver at 6 and gold at 8, when rays appear. After that only the number changes.
- All of these are first guesses, and belong in `tuning.ts`.

### Best runs
One best score and best medal for each tier, shown on that tier in the picker. Scores don't compare across tiers, so there is no high score table and no overall best; the level is the one measure across tiers. Only finished runs of 5 count. A run that beats the tier's best score, or is the first finished there, gets a NEW BEST! stamp beside its total on the run panel. Matching the best doesn't.

## Screens
Title → (Tutorial) → Home → Board → Score tally → Next board, or the run panel over Home. All data is in localStorage (`src/save.ts`).
- **Title:** the name as a small crossword on a wooden board, CROSS and MY across and MATH down from their shared M, with loose number tiles lying on it, and Play. A small About button in the corner shows the version, and opens the credits: Nick's original first, then Jesse, the license and code, and where progress is kept. The version is package.json's plus 0.0.1 for every commit since it was set, so only minor and major versions are raised by hand. It has the last commit's date and id beside it, so any copy online can be told apart.
- **Home:** a sheet of paper on a sloppy pile of scrawled math notes, with a pencil and pen beside it (`desk.component.tsx`). It isn't a clipboard, so that panels over it stand out. It has the badge, the level bar, and the 8 tiers in a list, each with its best score and medal and a Play button, or a lock and the level that opens it.
- **Between screens, the table is swept:** what's on it is shoved off to the left, and then the next screen arrives. Home's papers land one by one and the pencils roll in; the board is dropped into place. Panels wait until the papers have landed. With reduced motion, screens just change.
- **No stats across tiers.** Jesse found them uninformative, so home shows only the level and each tier's best run.

## Look and feel
- Between a crossword and a physical Scrabble board, with some colorful squares.
- **Four kinds of square, distinct at a glance:** givens and signs are plain ink on white, so they don't compete with the squares to fill, blanks are warm gray wells with a dashed tile outline ("a tile goes here"), unused squares are flat black like a crossword's, and played tiles are raised, lighter wood with a shadow.
- **Layout:** full-screen feel. The board fits both the width and height of the window. Below it are the rack, then Shuffle, Undo, Recall and Hint (in one row, two on the narrowest phones). On a phone on its side, the board takes the full height, and the clock, rack and buttons go in a column to its right; the title shrinks to its icon, a + tile. Phones zoom with the browser's own pinch; a double-tap zoom was considered and dropped, since it would fight with that.
- **Table:** a random checked cloth (one a muted red picnic check), linen or construction paper (`tableTops.ts`), all pale and muted so nothing on them needs adjusting. A new one for each run. `?dev` steps through them. Jesse disliked the dark green and the cream.
- **Buttons:** smooth solid blocks, teal, or indigo for a screen's main action. Disabled ones look faded, not see-through. Jesse turned down wood grain and mustard yellow for them.
- **Hint and Recall ask first**, with the clock stopped and the board hidden, since a stray tap is costly and tooltips are easy to miss on a phone. Recalling a single tile doesn't ask.
- **Panels:** a sheet of paper on a wooden clipboard, the same upright size for every panel unless the window is too short. Each shows something above its text: the stopped clock, the tiles to be recalled, or a hint's cost. It arrives with a soft paper swish. The score is a ruled scorecard, stamped CLEAN!, with a soft thump, when no line was ever wrong. Points above 999 have commas everywhere (`points.ts`).
- **Clock:** an LCD showing 00:00 to 99:59. Past that the face starts over, but the real time is kept for scoring and shown on the score panel.
- **Title:** plain heavy lettering with the O drawn as ⊕ (any further Os would be ⊖, then ⊗). Not made of tiles, which would compete with the game.
- **Movement:** tiles are dealt at the start, tilt as they're dragged, and squash with a puff as they land. A true line gets a passing glint, a false one shakes, and the tiles hop in a wave on a win.
- **Drag:** the tile lifts, every square it could go on (filled ones too, since tiles swap) gets a thick, slightly see-through gold ring that breathes, the target well glows, and it snaps in. Dropping on a filled well swaps; a missed drop returns to where it came from. There are no typed inputs.
- **Color** is saved for what matters: the wood is mid-brown, and the signs of an invalid line turn red, which shows its direction.
- **Powers and roots** are drawn into the square, with a smaller tile beside or under them, so a filled square reads as √49 or 7².
- **Rack:** tiles can be dragged into any order, and the others make room. Shuffle mixes them up.
- **Rotating the board** was considered and dropped: a true quarter turn makes half the equations read backwards (8 − 3 = 5 becomes 5 = 3 − 8), and swapping rows with columns felt forced.
- **Sound:** satisfying wood clacks, synthesized with Web Audio, with a mute. Jesse judges them by ear; recorded samples may replace them.
- Respect reduced motion.

## Tech
- TypeScript, React and Vite; Vitest for rules and Playwright for dragging.
- The board is HTML/CSS, not WebGL: numbers stay sharp and keyboard access is easier.
- Builds to a static folder with relative paths, so it works from any subfolder.
- Hosting: this repo's GitHub Pages, at https://jessheart.github.io/math-crossword-game/, deployed by a GitHub Action on every push to `main`.

## Developer panel
Opened with `?dev`: set XP to any amount, unlock or relock all tiers, jump to a tier or board, load a puzzle by seed, fill all but one tile, change the table, reset the profile. Its runs are real: they're saved, replace the run in play, and earn XP. A board opened with `?tier`, `?board` or `?seed` isn't saved and earns nothing.

## Build order
1. Engine port, multi-solution rules, scoring, tests.
2. Playable board: layout, dragging, studs, undo and recall, sound. **Stop for Jesse to play it.**
3. Clock, pause, hints, bonus squares (now fruit), score tally.
4. Runs of 5: clean equations worth more on each board, hints running out, one table top per run, Next board or Finish on the score panel, medals. The rules are in `run.ts`, and the boards and medal marks in `tuning.ts`.
5. The mystery tile on board 5 (`mystery.ts`, and `judgeBoard` in `board.ts`).
6. Title, home, XP, tiers and unlocks, saving, the rest of the developer panel. The XP rules are in `profile.ts`, and saving is in `src/save.ts`.
   - A board is rebuilt from its tier, seed and place in the run, so only those and the player's moves are saved. If a change to the generator makes a seed a different board, that board starts again, but the results so far are kept.
   - The new scoring started everyone again, by saving under new names (`cross-my-math/v2/`). Only Jesse and Nick had played.
7. A GitHub Action that builds the game and deploys it to GitHub Pages, so Nick can be sent a link.
   - `.github/workflows/deploy.yml` runs on every push to `main`: lint, unit tests, browser tests and build, then the deploy to https://jessheart.github.io/math-crossword-game/. If any of them fails, the game online stays as it was.
   - The browser tests (Playwright) run in two halves beside the build. Some depend on timing, so each gets two retries there, and a failure keeps its screenshots. If one fails when nothing is wrong, skip it and look into why.
8. Safari and Firefox checks (every test so far runs in Chrome only), a full playthrough with reduced motion, tuning how fast levels come, the points and the medals, and final polish. The tuning needs Jesse to play some real runs.

**Later:** keyboard play (press a tile's number, then a blank's number, with small keycap badges as the visual cue).
