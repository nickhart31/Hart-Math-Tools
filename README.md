# Hart Math Tools

Small math calculators that run in the browser, published with GitHub Pages.

Live site (once Pages is enabled): https://nickhart31.github.io/Hart-Math-Tools/

## Layout

```
site/                 everything that gets published
  index.html          home page with the list of tools
  css/style.css       shared styles (light and dark mode)
  js/lib/math.js      pure math functions, unit tested
  js/ui.js            shared form wiring for tool pages
  js/tools/*.js       one script per tool page
  tools/*.html        one page per tool
  integer-subtraction/ the Integer Subtraction app (see below)
  fact-fluency/       the Fact Fluency app (see below)
  number-maze/        the Number Maze puzzle (see below)
  ghost-hop/          the Ghost Hop game (see below)
  imposter-numbers/   the Imposter Numbers game (see below)
  power-pop/          the Power Pop squares and cubes game (see below)
  math-crossword/     the Math Crossword puzzle (see below)
  block-factory/      the Block Factory squares and cubes game (see below)
  cross-my-math/      Cross My Math, built by the deploy (see below)
  calculus-flash-cards/ the Calculus Flash Cards deck (see below)
  sieve/              the Sieve of Eratosthenes walkthrough (see below)
  equation-steps/     the Equation Steps solver (see below)
  equation-steps-v4/  v4 Equation Steps, where the new chalkboard is being built (see below)
  showing-work/       Showing Work, equations the student solves by typing each step (see below)
  showing-work-v2/    Showing Work on the v4 chalkboard (see below)
  showing-work-v3/    Showing Work with the moves on a card, color schemes, and the helpers peeking in (see below)
  factoring/          Factoring, quadratics the student factors step by step (see below)
  calculus-steps/     Calculus Steps, derivatives and integrals written out on the board (see below)
  show-work-calculus/ Show Work Calculus, derivatives the student works out step by step (see below)
  word-flash-cards/   Word Flash Cards, the student's own vocabulary deck (see below)
  math-meet/          Math Meet Practice, questions from past meets (see below)
  characters/         Meet the Helpers, a test stage for the helper characters (see below)
  js/lib/prime-game.js the Prime factorization game's rules (see below)
apps/cross-my-math/   Cross My Math, built into site/cross-my-math by the deploy (see its README)
apps/dawnward/        Dawnward, the math card battle, built into site/dawnward by the deploy (see its README)
tests/                Node unit tests for js/lib
.github/workflows/    test + deploy workflow
```

There is no build step: the `site/` folder is served as is. The two exceptions are Dawnward, the card
battle in `apps/dawnward/`, and Cross My Math in `apps/cross-my-math/`. The deploy workflow builds them
into `site/dawnward/` and `site/cross-my-math/` (not kept in git).

## Integer Subtraction app

`site/integer-subtraction/` is a module-by-module version of integer subtraction. The original
tool in `site/tools/number-line-subtraction.html` is left as it was.

```
integer-subtraction/
  index.html          main menu: score, problem count and status for each module, resets
  config.html         Configurations: every setting for the app
  place.html, compare.html, distance.html, sign-distance.html
                      modules 1 to 4: one check per problem, the correct answer shown when wrong
  learn.html          module 0: the lesson and the vocabulary quiz (100% to pass)
  word-problems.html  module 6, one level at a time (?level=easy|medium|hard)
  missing-number.html module 7
  full-problem.html   module 5 (a copy of the original tool, built from the shared pieces)
  css/app.css         styles for this app only (on top of ../css/style.css)
  js/lib/             no DOM, unit tested: modules list, progress and status rules, settings,
                      number formatting, vocabulary, word problems (word-problems.js: add a
                      setting there for a new kind of story), missing number equations
  js/shared/          pieces every module uses: number line, slider, step cards, answer box,
                      scoring, the practice loop (practice.js), problems, DOM helpers
  js/pages/           one script per page
```

Progress (`is-progress`) and settings (`is-settings`) are saved in localStorage, apart from the
original tool's settings. A module is Proficient at over 80% with at least 15 problems, and Master
at 95% or more with at least 40 problems.

## Fact Fluency app

`site/fact-fluency/` practices the four operations' facts, with no timer.

```
fact-fluency/
  index.html          menu: the seven practice modes, the score table, Reset scores
  practice.html       one mode (?mode=add|sub|mul|div|add-sub|mul-div|all): one check per problem,
                      the correct answer shown when wrong
  config.html         Configurations: positive only or negatives, × and ÷ factors to 12 or 25,
                      missing numbers off, in about half the problems, or in every one
  css/app.css         styles for this app only (on top of ../css/style.css)
  js/lib/facts.js     no DOM, unit tested: operations, modes, problems, formatting
  js/lib/store.js     no DOM, unit tested: settings (`ff-settings`) and scores (`ff-scores`)
  js/shared/ui.js     DOM helpers and the score table
  js/pages/           one script per page
```

+ and − use numbers from 1 to 49 in size. With positives only, a subtraction never goes below 0.
× and ÷ use factors from 1 to 12 (or 25), and every division comes out whole. Scores count correct
answers and problems for each operation, whichever mode they came from, plus a total.

## Number Maze

`site/number-maze/` makes path puzzles: a start number, then an operation box and an empty box,
again and again, along a winding path that ends on a final number. It is drawn as stepping stones
(the numbers) joined by wooden planks (the operations) over a river. The student types each step's
answer; the problem for the selected box (such as `36 ÷ 6 = ?`, using what they typed in the box
before) shows above the maze. Tab (or Enter) moves to the next box along the path, and Check marks
every box right or wrong. When all are right, the last step shows at the top, Epsilon hops onto the
END stone and jumps for joy, and the boxes lock until Clear or New puzzle. Beta and Delta never stop
moving, and the water keeps flowing. With Reduce Motion on, all of it still moves, only slower and
gentler.

```
number-maze/
  index.html          the puzzle, its two settings and the Clear, Check and New puzzle buttons
  css/app.css         styles for this page only (on top of ../css/style.css)
  js/maze.js          no DOM, unit tested: the path, the numbers, the check of each new maze
  js/page.js          draws the maze and checks the answers
  js/river.js         the river scene: Epsilon hops onto each answered stone; Beta and Delta
                      move around the open water (uses ../characters/js)
  js/rides.js         no DOM, unit tested: the boat, fishing boat, jet ski, raft and swimming drawings
```

The operations go ×, then + or −, then ÷, so every step is a whole number from 1 to 50 (or 100)
and each box has one right answer. Every new maze is solved again from its start number before it
is shown (`verifyMaze`), and its answers stay hidden. The page remembers the last 2,000 mazes in
localStorage (`nm-seen`) and never shows one of them again; a new maze comes on every visit.

## Ghost Hop

`site/ghost-hop/` is a number line game where the student teams up with their own past runs. They pick a
hop size and hop to the treasure, then rewind: a ghost replays that run while they go again from another
start. The chest opens only when everyone lands on it on the same hop, so start + hops × hop size has to
match for every run. The next runs' starts and hops show from the beginning, so it can be planned.

```
ghost-hop/
  index.html          the game
  css/app.css         styles for this page only (on top of ../css/style.css)
  js/game.js          no DOM, unit tested: the rules, the solver, the hints and the surprise levels
  js/levels.js        the 30 levels, six in each world
  js/stage.js         draws the scene and moves the runners (uses ../characters/js)
  js/page.js          picking levels, runs, ghosts, digging, the table of hops
```

- Worlds: First ghosts (forward hops), Hop back (negatives), Ghost crew (two or three ghosts), Little hops
  (fractions) and Buried treasure (two ghosts' starts and hops are given, and the student digs where they
  will land together). Each world has surprise levels that never run out.
- Every team level has exactly one answer, and its first run has a hop that reaches the treasure but can't
  be matched later. The tests check both, for the surprise levels too.
- Numbers are whole counts of 1/den, so fractions are exact. To add a level, add it to `levels.js`.
- Three stars with no misses, two with one or two, then one. An erased ghost counts as a miss; hints don't.
  Stars, the character and the sound switch are saved in localStorage (`gh-progress`).

## Imposter Numbers

In `site/imposter-numbers/` every number in a room has a partner except one. All the pairs in a room make
the same secret number, but the student isn't told what it is. The five imposters they catch make up the last
room, where the one without a partner is the mastermind.

The same case can be played in three layouts, and switching keeps everyone caught so far:

- **Flower** (the default): each room is a petal and the last room is the middle. Under 600px the flower is small, and one
  petal at a time opens up below it.
- **Staircase**: each room is a stair and the last room is the floor.
- **Party**: one room at a time, with a picture behind it. Students can pair guests up before they accuse one.

```
imposter-numbers/
  index.html          the game
  css/app.css         styles for this page only (on top of ../css/style.css)
  js/game.js          no DOM, unit tested: the levels, making a case, the one-imposter check
  js/board.js         draws the flower and the staircase, and says which number was tapped
  js/guests.js        draws the guests: nine costumes for each room and five for the last one, dealt at random
                      so they are never a clue
  js/scenes.js        draws the room behind them, at any size
  js/page.js          the menus, layouts, pairing, accusing and hints (uses ../characters/js)
```

- Add, Subtract, Multiply and Divide, each with positive numbers or with negatives, and each Easy (5 numbers in
  a room), Medium (7) and Hard (9). The number ranges are in `MODES`.
- A pair in Subtract is the bigger number minus the smaller. In Divide it is the one farther from 0 divided by the
  other, and it always comes out whole. × and ÷ leave out 0, 1 and −1. With negatives, every room mixes both signs.
- A case is made backwards: the last room first, then a room for each of its numbers. A room is only used if
  exactly one number could be the imposter (`solutions`). With − and ÷ the same guests can sometimes pair up in
  two ways around that one imposter; the page follows the pairs the student made (`readingFor`).
- A wrong guess shows two pairs that wouldn't match if that number left, or a tip on finding pairs where the
  smallest doesn't always go with the biggest. Three stars with no wrong guesses in
  the case, two with one or two, then one. Hints don't count. The best stars are saved in localStorage
  (`in-progress`).

## Power Pop

`site/power-pop/` is a tile game for recognizing perfect squares up to N² and perfect cubes up to P³. The
student drags through touching tiles (corners count), or taps them and presses Check. When the total is a square or a cube,
they type its root to pop it: a square clears its chain, a cube also clears the tiles around it, and a number
that is both (such as 64) clears the board. Any other total says how far it is from the closest one.

```
power-pop/
  index.html          the settings, the game and the summary
  css/app.css         styles for this page only (on top of ../css/style.css)
  js/game.js          no DOM, unit tested: targets, tiles, points, the move that is always there
  js/shapes.js        no DOM: the n × n square and n × n × n cube shown after a pop
  js/page.js          dragging, tapping and keys, naming the root, the chart
```

- N is 5 to 30 and P is 3 to 12, or either one off (`pp-settings`). Tiles grow with them.
- A round ends when every square and cube on the chart is found, or the student gives up, which shows the
  ones they missed. The chart shows
  every value from the start, and its root only once it is found. There is no timer. A single tile counts, so a 1 tile is 1² and 1³.
- Bigger targets and longer chains (up to 6 tiles) score more, a hint or a wrong name halves the points, and each
  number scores once a round.
- The game never says which number to look for. A hint lights up tiles one at a time.
- Until the round is complete, the board can always make a missing number from a chain of 2 to 4 tiles,
  and it has a 1 while 1 is missing. Few other tiles are a square or a cube by themselves. The tests play
  whole rounds at eight sizes to check it.
- A round in progress is saved after every pop (`pp-round`), and best scores for each pair of settings
  (`pp-bests`).

## Math Crossword

`site/math-crossword/` makes crossword-style equation puzzles on a 7×7 grid. Rows 1, 3, 5 and 7 and
columns 1, 3, 5 and 7 are equations of four numbers and three signs, one of them "=" (such as
`8 = 9 + 4 − 5` or `5 − 3 = 8 ÷ 4`), worked with the order of operations. Eight numbers are blank,
and the number bank holds each of them once. The student types a number (Tab or Enter moves to the
next box), drags one from the bank onto a box, or taps a box and then a bank number. Bank numbers
gray out once they are in a box. Check marks every box right or wrong.

```
math-crossword/
  index.html          the puzzle, the level setting and the Clear, Check and New puzzle buttons
  css/app.css         styles for this page only (on top of ../css/style.css)
  js/crossword.js     no DOM, unit tested: the equations, the grid, the blanks, the uniqueness check
  js/page.js          draws the puzzle and the bank, typing, tapping, dragging and checking
```

- Numbers: up to 10, 25, 50 or 99. Above 10, at least two bank numbers are bigger than the
  setting below allows.
- Level A uses + − × ÷. Level B also puts a power or a square root on 2 to 4 numbers (`7²`, `2³`,
  `√49`), at least one of them on a blank. The tile is the number under the mark, it counts in both
  its row and its column, and it is worked out first. Settings are saved in `mc-settings`
  (`level` for the numbers, `kind` for A or B).
- The board is wooden, with a tile rack: a tile leaves the rack once it is on the board (dragged,
  tapped or typed) and comes back when its square is cleared or it is dragged back.
- Every step is a whole number from 0 up: divisions come out even and a subtraction never goes
  below 0. In a × or ÷ step, one of the two numbers (or the answer of a ÷) is 12 or less.
- The first three rows are made on their own; then every way to finish each column is listed and
  the last row is picked from those. The blanks are picked so that only one way of placing the bank
  numbers makes all eight equations true as plain math (`countSolutions`; this counts
  answers whose steps go below 0 or through a fraction too, since a student could find one), and every new puzzle is checked again
  from scratch before it is shown (`verifyPuzzle`). Its answers stay hidden.
- The page remembers the last 2,000 puzzles in localStorage (`mc-seen`) and never shows one of them
  again; the level is kept in `mc-settings`.

## Cross My Math

`apps/cross-my-math/` is Jesse Hart's game, based on Math Crossword: drag wooden tiles onto the board so all
eight lines are true, in runs of five boards, with levels, hints, medals and a tutorial. It is written in
React and TypeScript, and is MIT licensed. Its README says how to run and test it. Progress is saved in
localStorage under `cross-my-math/`.

## Block Factory

`site/block-factory/` is a building game for recognizing perfect squares up to N² and perfect cubes up to P³.
Piles of loose blocks ride in on a belt. The student stretches a frame to the side length they think fits and
presses Build, and the blocks fly in row by row (or layer by layer) with a running count. Leftovers go in a bin
that holds 10, and saved blocks can fill the gap in a pile that is a little short: 47 and 2 make 7².

```
block-factory/
  index.html          the settings, the stage and its controls, the summary
  css/app.css         styles for this page only (on top of ../css/style.css)
  js/game.js          no DOM, unit tested: piles, what a frame does, the bin, points, hints, what comes back
  js/stage.js         draws the factory on a canvas, moves the blocks, dragging the frame
  js/page.js          the turn from pile to pile, buttons and keys, saving (uses ../characters/js/audio.js)
```

- N is 5 to 30 and P is 3 to 12, or either one off. The belt moves (and speeds up), stands still, or stands still
  while the blocks fill the frame as it stretches. Saved in `bf-settings`.
- A shift is 12 piles (`PILES`). Every pile can be built with the bin as it is; the tests play whole shifts at
  eight sizes to check it.
- A frame that comes up short, or leaves more than the bin has room for, is a jam. The page says why and gives one
  more try, then shows a build that works. A pile costs at most one jam, and three jams end a shift on a moving belt.
- A missed number comes back two piles later, and is more likely in later shifts. A number that is both a square
  and a cube (64, 729) turns golden once it is built, with a bonus for the other shape.
- What has been built, how well each one is known and the best scores are saved in `bf-progress`.

## Calculus Flash Cards

`site/calculus-flash-cards/` deals flash cards from a table of derivatives and integrals, one at a
time, with four choices on each. Missed cards are dealt again at the end until every card is right.

```
calculus-flash-cards/
  index.html          the three screens: build a deck, play it, the end-of-deck summary
  css/app.css         styles for this page only (on top of ../css/style.css)
  js/lib/cards.js     no DOM, unit tested: every pair from the table (16 derivatives, 20 integrals,
                      6 rules), the wrong answers offered for each, and the cards made from them
  js/lib/session.js   no DOM, unit tested: dealing, the right and missed piles, rounds, the counter
  js/page.js          draws the cards, the piles and the summary
  vendor/katex/       KaTeX 0.19.1 (MIT), which draws the math; kept here so the page needs no CDN
```

Each pair makes a forward card (find the derivative or integral) and a reverse card (find the
function). The student picks a topic (derivatives, integrals or both), a difficulty (easy, medium, hard or
all levels) and a direction. `LEVEL_OF` in `cards.js` puts each pair in a level; the rules join
their topic (by parts with the integrals, the rest with the derivatives). The wrong answers are written by hand from common mistakes: a wrong sign, a missing 1/a,
a neighbouring formula, or a missing + c. The chosen deck (`cf-settings`) and a deck in progress
(`cf-session`) are saved in localStorage, so a reload can resume it.

To add a card, add a pair to `DERIVATIVES`, `INTEGRALS` or `RULES` in `cards.js`; the tests check
that its math renders and that it has three different wrong answers.

## Sieve of Eratosthenes

`site/sieve/` walks a student through the sieve on a hundreds chart, one step at a time: cross out
1, then for 2, 3, 5 and 7 click the prime (it turns green) and click each of its multiples that is
still open (it gets an ✕ in that prime's color). Then find 11 and see that the rest are all prime.

A wrong click (a number that isn't a multiple, the prime itself, or not the smallest open number)
is stopped: nothing changes, the number shakes red, and a hint shows. Done checks that no multiple
was missed before the next step opens. The Hint button gives a nudge first, then points at the next
number. The end shows the 25 primes and how many mistakes were fixed.

```
sieve/
  index.html          the page
  css/app.css         styles for this page only (on top of ../css/style.css)
  js/sieve.js         no DOM, unit tested: the steps, the click and Done checks, the hints
  js/page.js          draws the chart and runs the steps
```

## Equation Steps

`site/equation-steps/` makes a linear equation and solves it one line at a time, written the way a
teacher writes it on the board: the equals signs line up, each +, − or × is written in red under
both sides (right under the term it works on) with a dotted line under it, a division is written
as a fraction (a solid bar under each side with the number under it), a note beside each step says
what was done, the answer is boxed, and a check puts the answer back into the first equation.
Each operation's line is written out in full first (`10x + 0 = 20`, `1x = 2`), then tidied up
(`10x = 20` under a dotted line; `x = 2` with no dotted line, boxed). A division's numbers get a
dotted line under them too, before the `1x` line.
The board starts with what the problem asks ("Solve for x.").
Next step shows one more line, Show all shows the rest, Start over hides them again, and New
problem makes another.

```
equation-steps/
  index.html          the board, and the settings under it
  css/app.css         styles for this page only (on top of ../css/style.css)
  js/equations.js     no DOM, unit tested: the solver and the check
  js/make.js          no DOM, unit tested: the settings' choices, and the equation makers
  js/form.js          the settings themselves, the same in Showing Work
  js/coach.js         no DOM, unit tested: what Delta says (hints for each move, greetings, cheers)
  js/page.js          writes the steps on the board and places each operation under its term
  fonts/              Kalam (SIL Open Font License, OFL.txt), the handwriting font for the chalk
```

The board is a chalkboard: the math is in a handwriting font with grainy chalk edges (an SVG
filter in `index.html`). With the **Write each line in chalk** switch on, Next step, Show all and
New equation write each new line in chalk from left to right, one piece after another (a new
step waits for the chalk to finish the last one). With it off, lines appear at once. The switch
is saved with the other settings, and starts off on devices set to reduce motion.
Under it, **Beta does the writing** (off by default, and only with the chalk switch on) brings in
Beta from Meet the Helpers (`site/characters/js/characters.js`): she goes to each piece and the tip
of her chalk follows the writing, then steps aside. In v4 the helpers have their own look, the second
argument of `characterSvg`: Beta has a chalk holder and no pencil, and Delta holds the clipboard in front and
has an open hand.

**Delta coaches** (on by default) puts Delta, the coach from Meet the Helpers, in the lower left
corner of the board with a speech bubble, a **Hint** button under the board, and **Delta's
notes** beside the board (under it on narrow screens): every line Delta says, with what prompted
it and the time. Each step records which move it is (`step.move`), and for the next step Delta
has two hints: first a question that points the way, then the move and why it works. A third
press says that's all the hints for that step. Delta also greets each new problem with something
to look for, cheers the answer and the check, and says when a hinted step was the one shown.
Tapping the bubble hides it.

- Kinds (pick any): one-step, two-step, distributing, combine like terms, variables on both sides.
  Every equation has all the picked kinds. One-step and two-step can't both be true, so with both
  picked each equation is one or the other.
- Number types (pick any): integers, fractions, decimals. Each equation uses one of the picked types.
- Negatives on or off. Off still allows subtraction, but no line of the work has a negative number.
- One variable, or literal equations: several letters, solved for the one the board names. Some are
  known formulas (`FORMULAS` in `make.js`). The variable's terms always share the same letters, so
  none of them need factoring.
- Answers are always integers, or can be fractions or decimals.
- Number of solutions (pick any): one, none or infinitely many. The last two need variables on both
  sides and one variable.
- Level A: small numbers, positive coefficients, the variable first. Level B: bigger numbers,
  negative coefficients, terms in any order, the variable on either side. Level C: the biggest
  numbers, coefficients inside parentheses, more terms to combine, parentheses on both sides.
- Numbers are exact fractions all the way through (`js/lib/terms.js`, shared with Showing Work), and
  are written as decimals in decimal problems. Each new equation is solved before it is shown, and it is only
  used if the solver gets back the answer it was built from and the numbers stay small.
- The order of steps: distribute, combine like terms, move x to the side with the bigger x
  coefficient, move the number, then divide (or multiply for x/3). If x ends up on the right,
  a last line writes it with x first.
- The settings are saved in localStorage (`es-settings`). Easy, Medium and Hard from before are read
  as Levels A, B and C.

## v4 Equation Steps

`site/equation-steps-v4/` started as a copy of v3 Equation Steps and is where the new chalkboard is
being built. v3 and the other applets don't change until the look here is final. Its settings are
saved on their own (`es4-settings`).

```
equation-steps-v4/
  css/chalkboard.css  the board: frame, chalk writing, Beta, Delta and the notes
  css/app.css         styles for this page only
  js/choices.js       unit tested: the moves to pick from, at each level of support
  js/board/           the board itself. It knows nothing about equations, so other tools can use it
    chalkboard.js     pieces of work in a grid, shown a line at a time and written in chalk
    beta.js           Beta, taking the chalk along each line and writing it
    ink.js            unit tested: when each piece is written, and how long each line and swing back takes
    moves.js          unit tested: the helpers' waves, jumps, nods and celebration
    swing.js          Beta's swing; how its ropes hang is unit tested
    strokes.js        unit tested: how Beta's hand moves while she writes
    walk.js           unit tested: the helpers' paths, and their legs while they walk
    delta.js          Delta, the speech bubble, and the notes drawer opened from the tab on the board
    notes.js          no DOM, unit tested: the notes for each problem, and going back to them
    ink.js            unit tested: how long writing takes and when each piece starts
    reading.js        no DOM, unit tested: when finished steps are muted, and when the student is looking back
    follow.js         no DOM, unit tested: where to scroll so the line being written shows
    zoom.js           a step opened large in a popover, with its marks drawn again at that size
    place.js          no DOM, unit tested: where the popover goes
    tray.js           the tray, its menu button, the panels it opens, and fullscreen
    box.js            the hand-drawn box around the answer
  js/marks.js         the rings and arrows drawn over the work
  js/page.js          the page: picking moves, reading the solution, hints and settings
  js/steps.js, make.js, equations.js, coach.js, form.js   as in v3
```

The solving screen fills the window: the tray at the top, the board, then Delta and the controls. The
tray holds the way back to all tools, how to solve, Settings, Sign rules and Fullscreen (where the
browser has it). It shows on the first visit with a tip, tucks away when the student starts working, and
the menu button in the corner of the board brings it back. Settings and Sign rules open in a panel over
the side of the board. The
problem stays pinned in a strip at the top of the board. The work scrolls under it and follows the
chalk, so nothing is erased. On wide windows the math takes about two thirds of the board, in writing
that grows with the window, and the explanations wrap in the last third. Long lines are written smaller to fit, and scroll sideways only if they
still don't.
The board hangs on a classroom wall, a little off the board's green. A strip of wall is kept free for the
helpers (`#margin`): at the side on wide screens and under the board on upright tablets, with a strip for Beta's
shelf (`#shelf`) at the side when she is on. Phones have
no wall. Delta stands there, on the ledge that holds the chalk and the eraser. Delta's
notes open from a tab in the middle of the board's bottom edge.
Beta waits on a wooden shelf halfway up the wall at the left of the board (at the end of the problem's strip on
phones), rides a small swing over to write with a chalk holder (its
pulley rolls along the top of the frame), crosses each line in one steady glide, swings back for the next (a slider on the ledge sets Beta's speed from 0.1 to 1, in the settings on phones; going on finishes the line being written), and stays on the empty side of the line, so neither helper stands
over the current work. She is smaller while she writes, so she covers less of it. Both walk in for a new problem. With **The helpers move** on (it starts off on devices set to reduce motion) both also wave for
a new problem, jump for a good pick, nod to encourage after a wrong one, and celebrate with stars when it is solved
(`js/board/moves.js`). Beta does hers after writing, so nothing waits for them. With it off, Beta still writes,
because whoever turns that switch on is asking for it. Delta's praise names the math (`praiseFor` in `js/coach.js`),
counts steps right in a row, says so when a student gets a step after a wrong try, and offers a hint after two
wrong picks or a quiet minute. The chalk writes the next line (or goes
to the moves to pick from). The eraser starts the problem over, like **Start over**, and an Undo on the
board brings the work back until the student goes on.
**Support when picking a step** in Settings sets how much the choices say (`js/choices.js`). Level A, the default,
has four moves that each say what they give ("Combine like terms to get 7x + 3"), Level B has four that name the
terms but not the result, and Level C has the whole list of moves, the same on every step, then asks what to add,
subtract, multiply or divide by. In A and B the mistakes come from a big pool of real ones and keep changing, and
the tests check that none of them happens to be right. A move that keeps both sides equal is never called wrong:
it is made and can be undone, or Delta says what is easier first.
In the work, a number multiplied into parentheses is ringed with the one sign in front of it. The sign
rules (+ × − = −) are hidden: a tap on a result with a dotted line shows the rule under it.
Distributing and combining like terms are worked out inside the equation: a full line with its = sign, the
answers under it. Like terms are first written with every sign, such as (+8x + −3x), and then with only the signs
they need: (8x − 3x) when what comes before is larger, and (3x + (−8x)) when it isn't. The first of the two lines is
left out when every term is negative, since no + sign goes away. What the step leaves alone stays under itself. 
Adding or subtracting on both sides shows its scratch work in small writing, −14 − 2 = −16 and 2 − 2 = 0, before the next line
(`scratchWork` in `js/steps.js`). Fractions with different denominators show the common denominator there.
Dividing shows how the fraction simplifies: 252/28 is written (4 · 7 · 9)/(4 · 7) with the 4s and the 7s crossed
out. It uses common facts first (up to 12 × 12), breaks a number down only as far as it helps, and takes out bigger
primes when it must: 78/52 is (2 · 3 · 13)/(4 · 13), where the 13s cancel and the 2 over 4 becomes 1 over 2.
In all the words, a sign stays on the same line as its number (`keepSigns` in `js/coach.js`).
The notes beside the steps are a column that starts closed. "Step notes" on the board opens and closes it
(`js/board/column.js`), and the setting is remembered. On phones the notes go under each step's heading.
Finished steps are muted. When the student scrolls back, everything returns to full strength and the
view stays put until they press **Back to current** or scroll down again. The helpers' bubbles do the
same as the buttons: Delta's gives the next hint, and Beta's writes the next line (or goes to the
moves to pick from) and hides while she is writing. The magnifier in a step's heading opens
that step large, in a plain font, with its whole explanation; the board stays where it was.

## Showing Work

`site/showing-work/` gives the same equations as Equation Steps, but the student does the work. They
pick a move (distribute, combine like terms, or add, subtract, multiply or divide both sides), boxes
open where that move is written on paper, and they type it under the matching term on each side.
Then a box opens under each column that changed and they type what is left. Terms that don't change
are brought down for them.

```
showing-work/
  index.html          the settings, the board and the buttons
  css/app.css         styles for this page only (on top of ../css/style.css and work-board.css)
  js/work.js          no DOM, unit tested: the moves, the checks and their hints, undo
  js/view.js          no DOM, unit tested: turns the work into lines for the board
  js/page.js          connects the settings, buttons and board
js/lib/work-board.js  the board itself: lines of math with typing boxes under them
css/work-board.css    its styles
```

- The equations and their settings come from `equation-steps/js/make.js` and `form.js`.
- When variables are on both sides, **No solution** and **Infinitely many solutions** buttons are
  there too. They are checked like a step, once the variable has canceled out.
- In a literal equation the student types terms such as `-3b`, `c/a` or `5/(3a)`. Unlike terms go in
  the empty column.
- **Check my work** is after each step (a wrong step gets a hint and stays open) or only at the end
  (the student writes all of it, then Check my work marks the first wrong step, and Fix this step
  goes back to it with what they typed still there).
- Any balanced move is allowed, helpful or not, and fractions are fine along the way.
- Settings are saved in localStorage (`sw-settings`).

The work board knows nothing about equations. A page describes each line (its columns, what is
written or typed under them, the notes) and gets back what was typed, so other tools can use it for
their own kind of work. The format is at the top of `work-board.js`.

## Showing Work v2

`site/showing-work-v2/` is Showing Work on the v4 Equation Steps chalkboard. The first version stays as it is.

```
showing-work-v2/
  index.html          the solving screen, laid out like v4 Equation Steps
  css/app.css         the boxes, what can be tapped, the number pad and the printed page, on top of v4's chalkboard.css and app.css
  css/theme.css       the look of this page: a black board with white writing, or white with black (a setting), and the softer buttons.
                      Factoring and Show Work: Calculus use app.css, so the look is kept out of it. Without this file the page looks like v4
  js/make.js          no DOM, unit tested: the kind of equation, and the one-step and two-step equations
  js/form.js          the settings for the kind of equation, above v4's settings for the rest
  js/steps.js         no DOM, unit tested: this version's moves, tapping a term, going on and back, the tally
  js/build.js         no DOM, unit tested: the lines between a move and what is left, as stages the student does
  js/sums.js          no DOM, unit tested: which boxes adding the opposite opens, and how it is written
  js/match.js         no DOM, unit tested: the step v4 takes for the same move, for its title, words and side work
  js/cancels.js       no DOM, unit tested: which pairs add to 0
  js/margin.js        the "Show your work" space beside a step: adding two numbers at a time, and what is wrong with a line
  js/cross.js         tapping two numbers that cancel; it knows nothing about equations
  js/view.js          no DOM, unit tested: turns the work into rows for the board
  js/coach.js         no DOM, unit tested: Delta's hints and praise, and the words beside each step
  js/page.js          connects the settings, buttons, boxes and board
  js/score.js         no DOM, unit tested: what a step or a calculation is worth, its skill, and what went wrong
  js/record.js        no DOM, unit tested: what the student did on one problem, as scored items
  js/store.js         no DOM, unit tested: solved problems, saved in the browser under a username
  js/student.js       asks for the username
  report.html         the student's report, with css/report.css
  js/look.js          no DOM, unit tested: what is saved of a finished board, and the rows that show it again
  js/report.js        no DOM, unit tested: the report as HTML, its filters and its line graph
  js/report-page.js   draws the report, and keeps track of what is picked and open
```

- **Adaptive** gives one equation after another that get harder (`RUNGS` in `adaptive.js`, with the buttons in `adaptive-page.js`). It goes up two levels at a time until something
  is missed, then one. Skipping is free. The level is saved for each username under `sw2-adaptive`.
- **Scoring** has two parts: algebra, which is the steps, and number operations, which is the arithmetic in them. Each is worth 1 point if it is right the
  first time without a hint, and 0 if not. A move that works but brings in fractions too early, or gets no closer, is worth ½ (`rateMove`). Simplifying
  is scored by itself: ½ for finding a common factor and ½ for simplest form. Every calculation the student works out counts, even times 1, anything with 0, and a number divided by itself (`COUNT_EASY` in `score.js` leaves those out). Points show
  on each finished step and under the board. The overall score is all the points over all there were.
  The three boxes under the board have this problem's score once it is solved. Until then they have the scores of every saved problem, as at the top of the report (`soFar` in `page.js`).
- **Checked only at the end:** nothing is scored until the work is right. Each time it is checked, the first step that is wrong loses its points.
- **The report** has only solved problems (`sw2-students` in localStorage). My report in the top row and by the overall score opens it, with the username after the #. Equations are sorted by how they
  are solved, and calculations by their own numbers (`sortCalc`): −8 ÷ 4 is Integers even in an equation with fractions. The positive and negative choice at
  the top is for the whole report. Problems checked only at the end are shown separately.
- **The Reports tab** lays the reports over the board, which stays as it was underneath (`reports-tab.js`). `LIST` in it has every report in the drop-down; the full
  report is one of them, shown in a frame. The others get the saved problems from `facts.js`, and draw with `charts.js`. `sample.js` makes the sample work, which is never saved.
- **Looking back:** Back and Forward put a finished problem on the board, only to look at. The work in progress isn't touched: `page.js` draws `looking` in its place.
  Each solved board is saved as the work itself, not as HTML (`boardOf` in `look.js`), under its own `sw2-board` key, about 3 KB each. The newest 500 in the browser are kept, and the oldest
  go first when it runs out of room, never the scores. A problem with no saved board is put together from its scores.
- **Shared code:** the rules are `showing-work/js/work.js`. The board, the helpers, the equations and their settings
  are imported from `equation-steps-v4/`, so a change there reaches this page too. Test both after changing either.
- **The kind of equation** is this page's own setting (`make.js`). It is one-step or two-step by itself, or any mix of distributing, like terms and variables
  on both sides. One-step and two-step also pick their operations (`solveBy`), named for how the equation is solved: x + 5 = 12 is Subtract. Longer equations are made by v4.
- **Tap to choose, type to answer.** In every step the student taps the term they are working on, and types what it makes. Nothing is dragged.
- **The lines are v4's**, in v4's order: the pairs of a distribution, like terms in parentheses, what is added under both sides, the LCD in
  front of every term, a fraction split into numbers that multiply, and what cancels. When v4's lines change, change `build.js` and `view.js` to match.
- **Add** and **Subtract** work the same way. The student taps the term to turn into 0. To add, they
  type its opposite, and to subtract, they type the term itself, with its sign. The boxes under both sides open together (`sums.js`), on the other side under the like term or at the end, and one Next checks them both. They see −65 + 65 = 0, or 24 − 24 = 0. The opposite of 6 is written + (−6), and
  Delta says it is the same as subtracting 6. Subtracting −65 is written − (−65), the same as adding 65. The 0 is already shown, so it isn't asked for again (`given` in `scratchWork`).
- **Distributing** opens with the plain equation too. The student taps the number outside and then each term it multiplies (`share` in `build.js`), which
  draws the circle and one arrow at a time. After the last arrow, the pairs are written under it, and the next line under that with a box for each pair (`pairsSide` and
  `nextSide` in `view.js`). What each pair makes is worked out in the margin: (−10)(−24) = with a box, in the pair's color. A wrong sign gets its
  reason (`askOff` in `margin.js`). When the number outside or inside is a fraction, its numbers can be split and crossed out there.
- **Combining** opens with the plain equation, with nothing around its terms. Tapping a term circles it (x terms) or boxes it (numbers), and tapping it
  again lets go (`pick` in `build.js`). A term that doesn't go with the ones picked is explained right away, and isn't picked. The last term of a group
  finishes it, with no button to press, and then it asks for the next group until there are none left. Then the ( + ) line is written under it, and the next line under
  that with a box for each group, as close under its group as it fits (`combinedSide` in `view.js`). A group, its box and its work in the margin are
  one color. The arithmetic is in the margin, so there is no row for it here: if the margin goes, that row has to come back.
- **Simplifying is always offered and never required** (`simplifyChoices` in `steps.js`), and all of it is in the margin. The answer boxes are open
  the whole time (`canType` in `build.js`), and the student types the sign as part of the answer: each term after dividing, a
  number times a fraction when clearing or distributing, and any answer that can be simplified, such as 18/12, all use
  the same factor boxes (`cutHtml` in `view.js`). A right answer that isn't simplified is offered them once.
- **Under both sides**, the pair that makes 0 is crossed out, and the next line opens under the bar with the 0 already in it and a box for each term
  that changed (`carriedOver` in `build.js`, `resultSide` in `view.js`). The arithmetic is in the margin: 24 + (−24) = 0, already done, and then
  −6 + (−24) = with a box (`scratchWork` in `build.js`). It is written the way it was done, so Subtract has −6 − 24. If the margin goes, the side work under
  the amounts has to come back.
- **Multiplying and dividing** start with a tap on the number to clear: the one next to the variable, or the bottom of a fraction (`needsTap`). Then
  a box opens for the whole side: in front of it, with parentheses, or under one fraction line. Any number can be typed, except 0. With more
  than one term on a side, the student then types it for every term. A move that doesn't leave 1x is explained once, with a button for the
  other one, and can still be done. The next line then opens with a box right under each term (`nextSide` in `view.js`), and 30/6 is worked out in the
  margin, with its numbers to split and cross out. A whole number that multiplies a fraction is written over 1, 12/1 · 3/16
  (`productCell` in `build.js`). In front of parentheses only the number is worked out. The multiples v4 lists for the LCD are there too. The 1 in −(x − 3) and −x is left for the student to write.
- **Splitting:** a fraction starts plain, and tapping a number on the top or bottom splits it into numbers that
  multiply. Another box appears, with the · written in, until they make the number, and any of them can be split again. Numbers that match light up. Tapping one number and then another
  they share a factor with works too. No way is shown as the right one.
- **The final step** is under a dashed line of its own. When the variable is by itself, the answer is written again there and boxed, with nothing to do. When the
  variable is gone, the moves make way for One solution, No solution and Infinitely many solutions (`choosing` and `endWith` in `steps.js`), and the problem isn't
  finished until the student picks the right one. That is an algebra step in the score.
- **The simpler form is written beside the work** in the margin: 19/6 − (−11/6) = 19/6 + 11/6, and 2 + (−3) = 2 − 3 (`plainSum` in `margin.js`).
  A fraction with numbers to split stays as it is, and the work is on a copy after it: 24/3 = (8 · 3)/3 = 8 (`lastHtml` in `view.js`).
  Dividing with a fraction is written as multiplying, 5/6 ÷ 2/3 = 5/6 · 3/2, and it is there that numbers are split and crossed out (`flipCell` in
  `build.js`). Each part goes on a line of its own when there is no room (`sw-bit`).
- **Show your work** (`margin.js`) is a space in the right margin for the arithmetic behind the algebra. It opens beside *Combine like terms*, *Add* and
  *Subtract*, for every group or term that needs adding up, and beside *Distribute*, *Multiply* and *Divide* for
  everything that is multiplied or divided (`askSheet`). With two terms, the student types what they make. With more, they tap or type two numbers at a time, and the next line opens as
  soon as a line is filled in. On the last line only two numbers are left, so they are written already. Its answer and the box in the step always say the same,
  whichever one is typed in (`typeWork` and `typeAnswer` in `steps.js`). Nothing is checked until the step is: one press checks every line and box
  (`checkMargin`), and marks all that is wrong. Changing a number that a later line used empties that line's answer. It is optional: unfinished work
  is left out once the step is right. Fractions with different bottoms are written over the same one first, with a box for each top and bottom (a line with
  `over`). An answer there that can be simplified gets a second box after it as soon as it is typed, 30/6 = 5, with its numbers
  to split and cross out under it (`offerHelp` in `steps.js`, `openHelp` in `build.js`). What is typed there goes in the step. 5 or 7/6 opens nothing and
  goes in the step as it is. The step's note goes above it, and it stays
  when the notes are closed. There is room for it from the start of a problem (`sw-room`), and it takes no height of its own
  (`fitMargins` in `page.js`), so the algebra doesn't move. On a phone it is under the step. To give another step this space, make its sheets in
  `openMargin` in `steps.js`: a sheet is the terms to add and the id of the box the answer goes in.
- **Finished work stays put:** each step has a heading, the line it starts from, what is written under both sides, and what is left. A row
  keeps its key from when it is first shown, so going on writes only what is new under it (`sameRows`). A box that is done turns into chalk that takes
  up the same room (`settled` in `view.js`), except in the line that ends Distribute, Combine, Multiply and Divide, which closes up (`doneSide`). Rows of a step
  share columns, which `alignColumns` in `page.js` sizes, so a term stays over what is typed under it.
- The rings, arrows and slashes are v4's. A canceled pair is slashed only once its step is finished, and a leftover 0
  is written and then dropped (`dropZeros`).
- **Step notes:** the sentences beside the finished steps are v4's column (`createColumn`), closed to start and remembered. Opening or
  closing it sizes the step columns again. Prompts and what Delta says are elsewhere, so nothing needed is hidden.
- Delta gives two hints for whatever the student is doing: picking a move, each of the lines in between, or
  working out one box. A box has one more in between, with the sign rule and how to start (`startHint` in `coach.js`). The last hint for a box says what goes in it.
- **The moves match:** tap, type under both sides, cross out, work it out in the margin, and Check this step, which shows the whole time. Every move ends with
  the same words (`WORK_OUT` in `steps.js`).
- When every step is checked, each heading says how it went: First try, Got it on try 2, or With a hint. When the work
  is checked at the end, nothing is said until Check my work.
- **The way is shown** by `css/guide.css`: words on an empty board, a key for the numbers in a fraction (dashed: tap to split, yellow: tap both to cross out), and a check button that fills in when
  nothing is empty. Splitting a number goes on by itself (`splitStep` in `build.js`). A fraction that could be simpler is written simplified on the next line, marked "simplified for you", and Delta says
  why it cost the point. Delta also says why a right move earned half a point.
- **The videos** open from a button at the top of the settings and play over them, with a list of titles to pick from. To add one, put `demos/<name>.mp4` and a picture of it, `demos/<name>.jpg`, in
  the folder, and a button with `data-demo="<name>"` in `#demo-list` in `index.html`. Keep a video to a few MB. Nothing loads until they are opened. When the steps or wording change, record them again.
- **Number pad** (on by default on touch screens) types in the boxes and keeps the device's keyboard from
  covering the board. **Print** prints the work in black on white, with lines for a name and date.
- Settings are saved in localStorage (`sw2-settings`). The first visit starts with the first version's.

## Showing Work v3

`site/showing-work-v3/` started as a copy of v2, and v2 stays as it is. The math, the steps, the scores, Adaptive and the
reports are the same, so read the v2 section for those. What is different is the layout, the colors and the helpers.

```
showing-work-v3/
  css/layout.css      where everything goes
  css/looks.css       the four color schemes
  css/moves.css       the color of each move, on its button and on the board
  js/layout.js        the card, the tabs, the menu, and the helpers' eyes
  js/looks.js         picks the color scheme and remembers it
```

- **Layout:** Practice, Adaptive and Reports are tabs at the top, with the Adaptive level and the scores beside them. The
  tools are at the left, and the board has the rest of the window. `showMode` in `js/layout.js` says what is going on, as
  `data-mode` on `.sw-app`: `pick`, `work`, `solved` or `look`. The card with the moves lies over the right of the board
  for `pick`, and goes away for `work`, when a row under the board has the question and the Check button. On a window at
  least 1180px wide, the work stays clear of the card. Up to 900px wide, the card is under the board, the menu button is on
  the board, and the tools are in a row at the bottom.
- **Helpers:** Delta's eyes peek over the bottom left corner and Beta's over the bottom right, each with its sign and name.
  Delta pops up to say something, then goes back after a few seconds (`tuckAfter`). A hint, or something to fix, stays until
  the next step. Tapping Delta's eyes gives a hint. Tapping Beta's turns her writing on and off. A helper that is off has
  half-closed eyes. They are v4's Delta and Beta underneath (`equation-steps-v4/js/board/`).
- **Color schemes:** Grayscale, Whiteboard (the one it starts with), Green chalkboard and Twilight, in Settings or with
  Colors in the menu. To start with another one, change `data-look` and `data-board` in `index.html`.
- **Telling the moves apart:** each move has a sign, the same on its button and in the heading of its step on the board, so
  it never depends on color. The chalk colors also differ in how light they are, for color blindness.
- **Saved work:** usernames, finished problems, Adaptive levels and the report dashboard are shared with v2 (the `sw2-`
  keys), so a student can go back and forth. The settings and the color scheme are v3's own (`sw3-settings`, `sw3-look`).
  Keep the two formats the same, or move v3 to keys of its own.
- The videos are v2's, from `showing-work-v2/demos/`.
- `rufus.html` is a page that nothing links to. Its button puts 420 made-up problems in the browser under the username Rufus
  (`js/rufus.js`), to see the reports with a lot of work, and another button takes them out.

## Factoring

`site/factoring/` has the student factor ax² + bx + c on the v4 chalkboard, one step at a time.

```
factoring/
  index.html          the solving screen, laid out like Showing Work v2
  css/app.css         the lines, the table of pairs and the boxed answer
  js/factor.js        no DOM, unit tested: the steps, the checks and what they say, reading what is typed
  js/make.js          no DOM, unit tested: the kinds of problem and the quadratics made for them
  js/view.js          no DOM, unit tested: turns the work into rows for the board
  js/coach.js         no DOM, unit tested: headings, prompts, step notes and Delta's hints
  js/page.js          connects the settings, buttons, boxes and board
```

- **Steps:** a common factor (or No common factor), then the primes of c, then factor pairs with their sums until one
  adds to b, then the factors. When the number in front of x² isn't 1, the pair multiplies to a · c instead, and the
  middle term is split and factored in two groups before the factors are written.
- A common factor that isn't the greatest is accepted, and the step comes again until nothing is left to take out.
- Any pair that multiplies to the right number can be listed, with any signs. The student taps the one that works.
- The answer is checked by multiplying it back, and a wrong one is told what it multiplies to.
- **Shared code:** the board, Delta, Beta and the tray are imported from `equation-steps-v4/js/board/`, and the boxes and
  number pad use the styles in `showing-work-v2/css/app.css`. Test this page after changing either.
- `?q=2,7,3` on the address opens 2x² + 7x + 3 first. It has to factor with whole numbers, with a above 0 and c not 0.
- Settings are saved in localStorage (`fa-settings`).

## Calculus Steps

`site/calculus-steps/` writes out a derivative one line at a time on the same kind of chalkboard,
with the same switches (chalk writing, Beta does the writing, Delta coaches) and buttons. It
started as a copy of Equation Steps (its own `page.js`, `coach.js`, `app.css` and fonts), so the
two can be changed on their own and brought back together later if that works better.

```
calculus-steps/
  index.html          the settings (kind of problem, level) and the board
  css/app.css         styles for this page only (started as a copy of Equation Steps')
  js/functions.js     no DOM, unit tested: the kinds of function (xⁿ, ln, log_b, eˣ, bˣ and the six
                      trig functions), their rules, and the algebra to multiply, combine and write them
  js/derivatives.js   no DOM, unit tested: power, term-by-term, product and quotient rule problems
  js/integrals.js     no DOM, unit tested: integrals (indefinite or definite), their rules, and
                      exact answers (fractions and multiples of π, e², √2, ln 2, 1/ln 3 …)
  js/graph.js         no DOM, unit tested: the chalk sketch of y = f(x) with the area shaded
  js/coach.js         no DOM, unit tested: what Delta says about each derivative step
  js/page.js          writes the steps on the board
  fonts/              Kalam (SIL Open Font License, OFL.txt)
```

- **Power rule**, **Product rule** and **Quotient rule**, at three levels. Each writes the rule,
  names the pieces (f, f′, g, g′), puts them in, multiplies out, combines like terms and boxes
  the derivative. Hard power-rule problems have terms like 4/x², rewritten as 4x⁻² and back. The
  tests check every answer against a numeric derivative.
- **Functions in the problems**: checkboxes for powers of x, ln x, log_b x, eˣ, bˣ, sin, cos, tan,
  csc, sec and cot (at least one stays on; saved with the settings). **Term by term**, **Product
  rule** and **Quotient rule** problems use only the checked ones; **Power rule** problems stay
  polynomials. Term by term writes the rule for each kind of function in the problem, then each
  term's derivative with its number in front, then multiplies. With only powers of x checked, the
  product and quotient rules make the same polynomial problems as before. The list is kept in
  `functions.js` so integrals can use the same kinds of function.
- The tests check every answer, for every set of functions, against a numeric derivative.
- **Integrals** (a second group of problems, using the same checked functions): the rule for each
  kind of function (∫xⁿ, ∫1/x, ∫ln x, ∫log_b x, ∫eˣ, ∫bˣ and the six trig functions), each
  term's integral with its number in front, then tidied. The **Integral** setting picks
  **Indefinite** (ends with + C) or **Definite**: the board first draws a sketch of y = f(x) with
  the area between the limits shaded (green above the x-axis, red below), then writes the
  antiderivative in brackets with the limits, puts in the top and bottom limits, and boxes the
  exact answer with a decimal. Definite problems go between whole numbers, or between angles
  (0, π/6, π/4, π/3, π/2, π) when they have trig, so the answer is exact; the numbers in front
  are picked so the power rule's division comes out whole. The tests check every indefinite
  answer by differentiating it, and every definite one against F(b) − F(a) and Simpson's rule.
- A long problem is written smaller so the whole solution, notes and all, fits on the board.
- The board starts with what is asked: "Find the derivative of f(x)." (or h(x)), "Find the
  integral of f(x)." or "Find the integral of f(x) from 2 to 4."
- Settings are saved in localStorage (`cs-settings`), apart from Equation Steps'.

## Show Work Calculus

`site/show-work-calculus/` has the student find a derivative on the v4 chalkboard. They pick each move, do it, and every
part is checked. It is laid out like Showing Work v2, with the problems from Calculus Steps and its own chain rule problems.

```
show-work-calculus/
  index.html          the solving screen
  css/app.css         the lines, the boxes that grow, and the buttons for the moves
  js/work.js          no DOM, unit tested: the moves, their stages, the checks and what they say, and the score
  js/read.js          no DOM, unit tested: reads what is typed, such as 12x^3, 5cos x or 1/(x ln 2)
  js/chain.js         no DOM, unit tested: chain rule problems, and writing a function inside another one
  js/make.js          no DOM, unit tested: the kinds of problem and their settings
  js/view.js          no DOM, unit tested: turns the work into rows for the board
  js/coach.js         no DOM, unit tested: headings, prompts, step notes and Delta's hints
  js/rules.js         the Derivative rules panel
  js/page.js          connects the settings, buttons, boxes and board
```

- **Moves:** differentiate each term, product rule, quotient rule, chain rule, put the inside back for u, rewrite with negative exponents, multiply out, multiply the
  numbers, distribute the minus sign, combine like terms, write with positive exponents. A move that can't be done says why.
  Any move that can be done is allowed, so a product of polynomials can be multiplied out first.
- **Inside a move:** pick the rule for each term, type each derivative, tap f, f′, g and g′ into the product or quotient rule,
  or tap like terms. The signs are tapped when a minus is distributed.
- **Tap or type:** in the power rule line, the numbers in the line above can be tapped to go in the box the student is on.
  Something is tapped when it only moves (an exponent coming down, the inside going back for u), and typed when it is worked out.
- **Chain rule:** tap the inside, which is named u, write the outside f(u), find f′(u) and u′, tap them into f′(u) · u′, put the
  inside back, and multiply what is in front. The answer stays factored.
- **Show your work** in the margin has the arithmetic, by the same rules in every step (a test checks them): two numbers that
  are multiplied get a line unless one is 1, a new exponent is written up where it goes (x⁴⁻¹ = x³), and x⁰ becomes 1. Once
  every line for a box is filled in, the box is too, and typing in the box fills in its lines.
- x⁰ is turned into 1 by the student before the numbers are multiplied, and a 0 is slashed before it is dropped.
- An equal answer in another form is accepted, or asked to be tidied when it isn't finished. That doesn't cost a point.
- **Score:** Calculus (moves, rules and derivatives) and Algebra (the rest). A part earns its point when it is right the
  first time without a hint. Undo and Start over don't give a point back.
- The last step checks the answer against the slope of the original function over a tiny step.
- **Shared code:** the board, Delta, Beta and the tray come from `equation-steps-v4/js/board/`, the boxes and number pad use
  the styles in `showing-work-v2/css/app.css`, and the problems and algebra come from `derivatives.js` and `functions.js` in
  `calculus-steps/js/`. Test this page after changing any of them.
- Settings are saved in localStorage (`swc-settings`).

## Prime factorization game

`site/tools/prime-factors.html` is a game: the student builds a factor tree instead of the app
doing the factoring. They split the number into two factors (checked by multiplying back), keep
splitting until every branch ends on a prime, mark each prime (or let the app circle them), then
type the answer, such as `2² × 3 × 7` (typing `^` turns the next digits into a superscript), which gets one check.

- Levels: Easy (4 to 100), Medium (40 to 500, at least 3 prime factors) and Hard (150 to 1,000, a
  prime of 7 to 31 in every number).
- Points: 10, 15 or 20 a number, −2 per wrong split or prime mark, −3 per hint, +3 for exponents on
  repeated primes and +2 for smallest to largest. A wrong final answer shows the answer and scores 0.
- Timer: off, or a 1, 2 or 3 minute round; the best round for each level is kept.
- `js/lib/prime-game.js` (no DOM, unit tested) holds the numbers, checks, points and saved data
  (`pf-settings`, `pf-scores` in localStorage); `js/tools/prime-factors.js` draws the page.

## Word Flash Cards

`site/word-flash-cards/` lets a student make their own vocabulary cards (none come preset) and
practice them by category.

```
word-flash-cards/
  index.html          two tabs: Make cards (the card maker and My cards) and Practice
  css/app.css         styles for this page only (on top of ../css/style.css)
  js/lib/words.js     no DOM, unit tested: reading the three dictionaries, merging their
                      definitions, the saved cards and categories, practice decks and runs
  js/page.js          the card maker, the card list, the card faces and the practice loop
```

- Making a card: type the word, press Find definitions, and pick what goes on the back: a blank
  row at the top of the list takes the student's own definition (typing in it checks it), and below
  it are the top two suggestions, with Show more for the rest. Any mix can be checked, and any
  suggestion can be edited (part of speech, wording, example). Then tag it with categories (none are
  preset: the student types their own, and after that they're offered as chips). The preview shows
  both sides as they're built.
- Definitions come from three free dictionaries at once, straight from the browser: the Free
  Dictionary API, Wiktionary's REST API (English entries only) and WordNet through Datamuse.
  Repeats are dropped and the rest are grouped by part of speech. If one is down the others still
  answer; if all fail, the page says so and the student can write their own.
- The front shows the word (and its pronunciation, when the Free Dictionary has one); the border is
  split into one colored slice per category, and the category names sit on the edge in labels of
  the same color. The back lists the chosen definitions under their part of speech, with examples.
- Practice: toggle buttons turn categories on (All cards, or any mix, plus No category for untagged
  cards). With two or more on, the deck is the cards in any of them, or in all of them. The word or
  the definitions can go first. It plays like the Calculus Flash Cards: a deck on the left, right
  and missed piles on the right, and Answered, Left, Score and Streak at the top. Flip the card,
  then mark it Got it right or Missed it, and it flies to its pile. When the deck runs out, the
  missed pile is dealt again (round 2, 3, ...) until every card is right. The missed pile can be
  clicked (or M pressed) at any time to look through its cards.
- Multiple choice (a toggle on the practice setup, from 4 cards up): instead of flipping and
  self-checking, the student picks one of four answers (definitions, or words when the definitions
  go first). The three wrong answers come from their other cards (`choicesFor`): the same part of
  speech first, then a shared category, ties at random, never the same text twice. A pick flips the
  card, marks the right answer green (and says whose definition a wrong pick was), and Next card
  sends it to its pile.
- My cards: category toggles at the top (All shows every card; turn on one or more categories to
  see only their cards), plus a word search.
- Cards are kept in localStorage (`wf-cards`): the cards and each category's color. Save cards to a
  file / Load cards from a file move them to another browser (a word already there is skipped).

## Math Meet Practice

`site/math-meet/` gives students questions from past math meets. They start by
meet (a paper, then one of its rounds) or by topic (one kind of question from every paper, picked by
points). Each of the year's meets has its own five topics. So far it has Meet 1
(October), Meet 2 (November) and Meet 3 (December) from 2021 to 2025, Meet 4
(February) from 2022 to 2026, and Meet 5 (March) from 2022 to 2025. Meet 1 also has
older papers from 1988 to 2009, Meets 2 and 3 from 1988 to 2016, and Meets 4 and 5 from 1989 to 2016. Few of those have a Team Round, and some are missing other rounds. A meet is
scored out of the rounds it has. The State Meet comes last in the year, with rounds of its own (below). On the first screen each
meet is a title that opens to show its cards, newest first. A paper's title has its year and no month.

- **By meet**, a round is one screen with all its questions: three, or nine in the Team Round. The
  student submits each answer, and can change it until they press Submit round. Then the round is
  scored and shows the right answers and solutions. A meet has two scores, never added together:
  individual, out of 60, once all five individual rounds are submitted, and team, out of 36. Try this
  round again keeps the old score until the round is submitted again.
- **By topic**, each answer is checked right away, and the solution can be opened at any time.
- **State Meets** have six individual rounds, four relays (1 Blue, 1 Green, 2 Pink, 2 Yellow) and two Team Rounds of eight (nine in 2008)
  questions. The three kinds have separate scores. A relay has seats A to E. Each seat solves its question, then uses its
  answer and the number from the seat before (X) to get the number it passes back, which is what the student types. The
  number they receive stays hidden until they click. The papers give relays no points, so each seat counts as 1. By topic,
  State questions are grouped by kind and then by points or seat; each one's `category` is the topic it fits best.
  Some PDFs are missing pages, so 1999, 2000 and 2004 have no relays, and 2006 has only Individual 5 and 6. The 1998
  relays were not colored. They are shown as Blue, Green, Pink and Yellow in the order of the paper.
- **Make a new problem**, at the top of the first screen, makes problems like the real ones, for Meets 1 to 5. The student
  picks a category and points, and gets a problem with an answer box, a solution and links to the real questions it is like.
  Most are made on the spot from a recipe with new numbers, and a few per category and points are pre-made, written by hand. The
  code on each problem (such as b4821) is in its address, so the same link always opens the same problem. They don't count
  toward the solved marks or scores. The codes already seen are saved in `mm-new`.
- **Problem recipes** (`site/math-meet/#/recipes`) is for the teacher, behind the same password. It lists each category's
  types of question, the real questions of each type, the recipes and the pre-made problems. The teacher can change the
  numbers, see examples with them, take one out, set how often it comes up, and leave notes. The changes are saved in that
  browser only (`mm-recipes`). Copy my changes makes a list to send to whoever edits `js/recipes/`.
- **Question review** (`site/math-meet/#/review`) is for the teacher. It lists the questions that differ from their
  PDF, with the reason, to confirm or deny. Two more groups there have the new problems: every pre-made one,
  and one example from each recipe. Two rows of buttons pick the group and the meet, and work together. A link at the bottom of the first screen opens it, with a
  password. Only a slow hash of the password is saved (`js/lib/lock.js`). It keeps students out, but it is not real security,
  because the site's files are public. Choices are
  saved in that browser only (`mm-review`), and Copy my choices makes a list to send to whoever edits the questions.

```
math-meet/
  index.html          one page; page.js draws each screen from the address (#/topic/matrices/4)
  css/app.css         styles for this page only (on top of ../css/style.css)
  js/meets/           one file per PDF: the questions, answers and solution steps
  js/lib/library.js   no DOM, unit tested: the papers, their rounds and the topics
  js/recipes/         no DOM, unit tested (tests/math-meet-new.test.js): a file for each category with its types of question,
                      every real question sorted into one, and the recipes: what each new problem is, its numbers, and the
                      real questions it is based on. index.js explains each part, and numbers.js reads the number rules
  js/generate/        no DOM, unit tested: new problems. meet1.js, meet2.js and so on have a maker for each recipe (the words, the answer and the
                      steps), written.js, written2.js and so on the pre-made problems, kit.js the random numbers and fractions, and index.js puts
                      them together
  js/lib/drafts.js    no DOM, unit tested: the teacher's changes to the recipes (`mm-recipes`)
  js/recipes.js       the Problem recipes page
  js/new.js           Make a new problem, and a new problem's screen
  js/draw.js          no DOM: the pieces the diagrams are drawn with
  js/figures.js       no DOM, unit tested: the diagrams, drawn to scale as SVG (a question or a step
                      names one with `figure`)
  js/lib/answers.js   no DOM, unit tested: reads and checks answers as exact fractions
  js/lib/progress.js  no DOM, unit tested: which questions are solved (`mm-progress`)
  js/lib/rounds.js    no DOM, unit tested: submitted answers, round and meet scores (`mm-rounds`)
  js/lib/review.js    no DOM, unit tested: the questions to review, and the teacher's choices (`mm-review`)
  js/lib/lock.js      no DOM, unit tested: checks the review screen's password
  js/page.js          the screens, and the round screen's saved data
  js/round.js         the round screen: open, and marked
  js/review.js        the review screen
  js/view.js          the pieces every screen is drawn with: math, diagrams, solutions
```

- Equal forms all count: −11/5, −2 1/5 and −2.2. A decimal that never ends can be rounded, to at
  least 2 places and 3 digits.
- An answer can also be a letter, letters in order, a date, a ratio, an angle, an ordered pair, several values,
  points, complex numbers, an inequality, one or more equations, or an expression with roots, π, letters, sin x or logs; the types are listed at `checkAnswer` in `answers.js`.
- In a problem's text, `$...$` and `$$...$$` are math (`js/lib/math-text.js`), and a dollar sign is `\$`.
- To find, edit or take out a pre-made problem: look for its category and code (such as `3w1`) in `js/generate/written.js` (Meet 1) or
  `written2.js` (Meet 2), `written3.js` (Meet 3), `written4.js` (Meet 4)
  and `written5.js` (Meet 5).
  Codes never change and are never used again. `off(...)` around one takes it out but keeps old links to it working.
- When a paper is added, put each of its questions in a type in `js/recipes/`. A test lists any that are missing.
- To change a recipe's numbers, or take it out (`off: true`): edit `js/recipes/`, then run the tests. They make 60 problems from
  each recipe and work every answer out another way.
- To add a recipe: give it the next letter for its points in `js/recipes/`, write a maker with the same code in `js/generate/`,
  and add a check to `CHECKS` in `tests/math-meet-new.test.js` (Meet 1) or `math-meet-new-2.js` (Meet 2) and so on that works the answer out another way from the `given` numbers.
  For the State Meet, start a `state.js` and add it to `MAKERS` in `generate/index.js`.
- `notes/math-meet/` has the notes on how the recipes were chosen, what makes a good one, and ideas for more.
- To add a PDF: write its file in `js/meets/`, list it in `PAPERS` and add any new topics to `TOPICS`
  in `library.js`. A paper's Team Round is its `team` round, which is also a topic;
  each Team question's `category` is the topic it is grouped under there. By topic, each meet has its
  own Team Round card, with the questions from that meet's papers. In a
  topic with several questions for the same points, New question moves between them.
- Work every answer out again before adding it, and add that check to `tests/math-meet.test.js`, or for the older papers
  to `math-meet-older.test.js` (Meet 2), `math-meet-older-3.test.js` (Meet 3),
  `math-meet-older-4.test.js` (Meet 4) or `math-meet-older-5.test.js` (Meet 5). They all use the helpers in `tests/math-meet-check.js`.
- If a question's wording or answer differs from its PDF, give it a `review` (see `js/lib/review.js`), so it shows up on the
  review screen. Look at the PDF page itself first, because text copied from a PDF can lose signs and lines. When a choice
  comes back: for a confirm, delete the `review`. For a deny, go back to what the PDF says, then delete it.
- The older papers use the short forms in `js/meets/helpers.js` (`older`, `q`, `steps`) and are listed in `js/meets/older.js`
  for Meet 1, `older-2.js` for Meet 2 (with `older2`) and so on; their diagrams are in `js/figures-older.js`, `figures-older-2.js` and so on.
  A paper's id is its year and month, and no two papers of any meet can share one. A round from a month that already has a paper gets
  a longer id, such as `1989-02-lines`. With `topicOnly` a round shows only under its topic.
  Some years (Meet 2 in 1998 and 2012 to 2016, Meet 3 in 2011, 2013 and 2015) came as PDFs of their own with solutions. The rest came with an answer key that has mistakes and no solutions, so where the
  worked answer differs from the key, the app uses the worked one and the question has a `review`.
- The State Meets use the short forms `state`, `p` and `s` (a relay seat) in `js/meets/helpers.js` and are listed in
  `js/meets/state.js`; their diagrams are in `js/figures-state.js`, and `checkState` in the tests checks a whole meet.
- KaTeX is shared with the Calculus Flash Cards (`calculus-flash-cards/vendor/katex/`).

## Run it locally

```sh
npm test        # run the unit tests (Node 20+)
npm start       # serve site/ at http://localhost:3000
```

Any static server works, for example `python3 -m http.server -d site`.
Open the pages through a server rather than as files, because the scripts are ES modules.

## Add a new tool

1. Add the math to `site/js/lib/math.js` and a test in `tests/math.test.js`.
2. Copy one of the pages in `site/tools/` and change its form fields.
3. Add a script in `site/js/tools/` that calls `wireTool(formId, compute)`.
4. Add a card for it on `site/index.html`.

## Deployment

`.github/workflows/deploy.yml` runs the tests on every push and pull request.
On a push to `main`, it then publishes `site/` to GitHub Pages.

One-time setup: in the repository's **Settings → Pages**, set **Source** to **GitHub Actions**.

## Meet the Helpers

`site/characters/` is a test stage for the math helper characters (Δ Delta, ε Epsilon and β Beta),
so their look can be settled before they go into the other apps.

```
characters/
  index.html          the stage and its controls
  js/characters.js    the three characters, drawn as SVG with named parts (legs, arms, gloves,
                      eyes) and happy, thinking and oops faces
  js/motion.js        pure helpers: phrases, walk and jump poses, bubble outlines (unit tested)
  js/page.js          the animation loop, the bubbles and the controls
  js/audio.js         small Web Audio sound effects (no sound files), with mute
  fonts/              Comic Neue Bold (SIL Open Font License) for the bubble lettering
```

The letters are never mirrored when a character walks left: only the feet and eyes turn, so β
always reads as β. `characterSvg()` can be reused by another app to drop a character in.
