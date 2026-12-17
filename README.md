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
tests/                Node unit tests for js/lib
.github/workflows/    test + deploy workflow
```

There is no build step: the `site/` folder is served as is.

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
