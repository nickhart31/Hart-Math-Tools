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
tests/                Node unit tests for js/lib
.github/workflows/    test + deploy workflow
```

There is no build step: the `site/` folder is served as is.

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
