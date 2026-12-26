import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync, globSync } from 'node:fs';

// Files without a version tag can be mixed with another deploy's, and then a page half works.
test('the deploy tags the files of every tool', () => {
  const root = new URL('../', import.meta.url).pathname;
  const lines = readFileSync(`${root}.github/workflows/deploy.yml`, 'utf8').split('\n').filter((l) => /^\s*sed -i/.test(l));
  const tagged = new Set(lines.flatMap((l) => l.match(/site\/\S*\*\S*/g) ?? []).flatMap((g) => globSync(g, { cwd: root })));
  for (const dir of readdirSync(`${root}site`)) {
    if (!existsSync(`${root}site/${dir}/index.html`)) continue;
    for (const file of globSync([`site/${dir}/*.html`, `site/${dir}/js/**/*.js`], { cwd: root })) {
      const text = readFileSync(root + file, 'utf8');
      if (/(\.css|\.js)"/.test(text) && file.endsWith('.html') || /from '[^']+\.js'|import\('[^']+\.js'\)/.test(text)) assert.ok(tagged.has(file), file);
    }
  }
});
