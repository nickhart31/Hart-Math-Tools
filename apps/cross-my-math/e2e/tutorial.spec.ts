import {expect, Page, test} from '@playwright/test';
import {startRun} from '../src/engine/run';
import {packRun} from '../src/save';

const press = (page: Page, name: string) => page.getByRole('button', {name, exact: true}).click();
const learned = (page: Page) => page.evaluate(() => localStorage.getItem('cross-my-math/v2/learned'));
const note = (page: Page) => page.locator('.lesson-note');

async function middle(page: Page, selector: string) {
  const box = (await page.locator(selector).boundingBox())!;
  return [box.x + box.width / 2, box.y + box.height / 2] as const;
}
async function drag(page: Page, tile: number, blank: number) {
  await page.waitForTimeout(350);
  await page.mouse.move(...await middle(page, `[data-tile="${tile}"] .tile-face`));
  await page.mouse.down();
  await page.mouse.move(...await middle(page, `[data-blank="${blank}"]`), {steps: 3});
  await page.mouse.up();
}
async function startTutorial(page: Page) {
  await page.goto('/');
  await press(page, 'Play');
  await press(page, 'Show me how');
  await expect(page.locator('main')).toHaveAttribute('data-dealt', 'true');
}

for (const [name, width, height] of [
  ['desktop', 1280, 800], ['phone', 390, 844], ['small-phone', 360, 640], ['tiny-phone', 320, 568], ['sideways', 844, 390],
  ['short', 667, 331],
] as const) {
  test(`a new player is walked through a board: ${name}`, async ({page}) => {
    test.setTimeout(40_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({width, height});
    await startTutorial(page);
    const moves = [
      [3, 0, 'Drag the 6'], [4, 1, '× and ÷'], [2, 2, 'try the 5'], [0, 2, 'Swap in the 3'], [2, 3, 'never wrong'], [1, 4, 'orange'],
    ] as const;
    for (const [k, [tile, blank, says]] of moves.entries()) {
      await expect(note(page)).toContainText(says);
      await page.waitForTimeout(450);
      await page.screenshot({path: `test-results/tutorial-${name}-${k + 1}.png`});
      // the note must cover neither the board nor the rack, nor run off the screen
      const paper = (await note(page).locator('p').boundingBox())!;
      const rack = (await page.locator('.rack').boundingBox())!;
      expect(paper.y).toBeGreaterThanOrEqual(rack.y + rack.height);
      expect(paper.y + paper.height).toBeLessThanOrEqual(height);
      expect(paper.x).toBeGreaterThanOrEqual(0);
      expect(paper.x + paper.width).toBeLessThanOrEqual(width);
      if (k === 0) {
        await drag(page, 4, 0); // not the tile it asked for
        await expect(page.locator('.tile--placed')).toHaveCount(0);
        await drag(page, 3, 2); // nor the square
        await expect(page.locator('.tile--placed')).toHaveCount(0);
      }
      await drag(page, tile, blank);
      if (k === 2) {
        await expect(page.locator('[data-look="bad"]')).toHaveCount(2);
        await expect(page.locator('.sticker--lost')).toHaveAttribute('data-fruit', 'cherries');
        await page.waitForTimeout(350);
        await page.screenshot({path: `test-results/tutorial-${name}-squash.png`});
      }
    }
    await expect(page.getByRole('dialog', {name: 'Tutorial finished'})).toBeVisible();
    await page.waitForTimeout(450);
    await page.screenshot({path: `test-results/tutorial-${name}-done.png`});
    await press(page, 'Start playing');
    await expect(page.getByRole('heading', {name: 'Level 1'})).toBeVisible();
    expect(await learned(page)).toBe('["tutorial"]');
    expect(await page.evaluate(() => [localStorage.getItem('cross-my-math/v2/profile'), localStorage.getItem('cross-my-math/v2/run')]))
      .toEqual([null, null]);
    expect(errors).toEqual([]);
  });
}

test('the tutorial is offered until it is answered, and stays on the home screen', async ({page}) => {
  await page.goto('/');
  await press(page, 'Play');
  await page.waitForTimeout(450);
  await page.screenshot({path: 'test-results/tutorial-offer.png'});
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await press(page, 'Play');
  await press(page, 'Show me how');
  await press(page, 'Skip');
  await press(page, 'How to play');
  await expect(note(page)).toContainText('Drag the 6');
  await press(page, 'Skip');
  await expect(page.locator('.screen--home')).toBeVisible();
  await page.reload();
  await press(page, 'Play');
  await expect(page.locator('.screen--home')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('powers and the mystery tile are explained once, with the clock stopped', async ({page}) => {
  await page.goto('/');
  await page.evaluate((run) => localStorage.setItem('cross-my-math/v2/run', run), packRun({run: startRun(1, 7, 4), table: 5}));
  await page.reload();
  await press(page, 'Play'); // a run is waiting, so they aren't new
  await press(page, 'Resume');
  for (const [title, picture] of [['Powers and roots', 'powers'], ['The mystery tile', 'mystery']]) {
    await expect(page.getByRole('dialog', {name: title})).toBeVisible();
    await page.waitForTimeout(700);
    await page.screenshot({path: `test-results/news-${picture}.png`});
    await expect(page.locator('main')).toHaveAttribute('data-dealt', 'false');
    await expect(page.getByRole('timer')).toHaveText('0:00');
    await press(page, 'Got it');
  }
  await expect(page.locator('main')).toHaveAttribute('data-dealt', 'true');
  expect(await learned(page)).toBe('["powers","mystery"]');
  await page.reload();
  await press(page, 'Play');
  await press(page, 'Resume');
  await expect(page.locator('main')).toHaveAttribute('data-dealt', 'true');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
