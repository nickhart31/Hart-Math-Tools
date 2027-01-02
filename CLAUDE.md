# Hart Math Tools: notes for Claude

A static site of math applets for students. `site/` is published as is, with no build step, except for
Dawnward and Cross My Math. Those two live in `apps/` and the deploy builds them.
`README.md` describes how each applet works. This file is how we work on them.

## Where to look

- Each big applet has its own section in `README.md`. Find it with `grep -n '^## ' README.md` and
  read only the one you need.
- v3 Equation Steps (`site/equation-steps-v3/`) has no README section yet. Start with the comment at
  the top of its `js/steps.js`.
- Dawnward and Cross My Math each have a README in their `apps/` folder with how to run and test them.
  Dawnward has its own `CLAUDE.md` too.
- The small calculators are one page each in `site/tools/`, with a script in `site/js/tools/`.

## How we build

- Each new applet gets its own folder in `site/`, with its own `css/app.css` and `js/`.
- A big redesign goes in a new applet, and the old one stays available and unchanged. Copy what you
  need. For example, v4 Equation Steps started as a copy of v3.
- Changes come as a pull request. Hart merges them, and merging to `main` publishes the site.
- Keep the math in files that never touch the page (no DOM), with tests in `tests/`. Run `npm test`.
- Check page changes in a browser at desktop and phone widths, in light and dark mode.
- Some code is shared, so check every applet that uses it after a change:
  - Showing Work uses `make.js`, `form.js` and `equations.js` from `site/equation-steps/js/`.
  - Showing Work v2 uses the rules in `site/showing-work/js/work.js`, and the board, steps and settings
    from `site/equation-steps-v4/`.
  - Showing Work v3 uses the same files as v2, plays the videos in `site/showing-work-v2/demos/`, and shares v2's saved
    student work (`sw2-` keys).
  - Factoring uses the v4 board too, and styles from `site/showing-work-v2/css/app.css`.
  - Show Work Calculus uses the v4 board, styles from `site/showing-work-v2/css/app.css`, and `functions.js` and
    `derivatives.js` from `site/calculus-steps/js/`.
  - Many applets use the helpers and sounds in `site/characters/js/`. Search for `characters/js`.
  - Dawnward uses Fact Fluency's files.
  - Math Meet Practice uses KaTeX from `site/calculus-flash-cards/vendor/`.

A new applet also needs:

- a card on `site/index.html`
- its HTML and JS paths in both `sed` lines of `.github/workflows/deploy.yml`, or browsers can mix old
  and new files after an update (`tests/deploy.test.js` checks this)
- its own prefix for saved settings and scores in localStorage (such as `es4-`). Students have saved
  work, so keep old saved data readable when its format changes.

## Teaching style

For applets that write out worked solutions:

- Name each step, and say in a sentence what it does and why.
- Show the sign work: write each product with its sign, and the side work when signs differ.
- Slash what cancels, and show the 0 or 1 it leaves before dropping it.
- End with a check that puts the answer back into the original problem.

v4 Equation Steps is the model for this. Write for students: short sentences and plain words.

## Math meets

- Round 5 and the Team Round allow calculators. Rounds 1 to 4 do not.
- A meet has two separate scores, never added together: individual out of 60, and team out of 36.
- Work every answer out again from the problem before adding it, and put that check in
  `tests/math-meet.test.js`. Don't rely on the answer key alone.
- The steps for adding a meet are in the README's Math Meet Practice section.
