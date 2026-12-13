import { expect, test, type Page } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

test.use({ reducedMotion: 'reduce', hasTouch: true });

test.beforeEach(async ({ page }) => {
  await page.goto(pathToFileURL(resolve('insel/insel.html')).href);
});

async function bounds(page: Page, selector = '#world') {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw new Error('Missing ' + selector);
  return box;
}

async function touchControls(page: Page) {
  const input = await page.context().newCDPSession(page);
  return async (x: number, y: number, dx: number, dy: number) => {
    await input.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y }],
    });
    for (let i = 1; i <= 5; i++) {
      await input.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: x + (dx * i) / 5, y: y + (dy * i) / 5 }],
      });
    }
    await input.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
}

test('only the overview locks vertical swipes on the island and minimap', async ({ page }) => {
  const swipe = await touchControls(page);
  const before = await bounds(page);
  const map = await bounds(page, '#map');
  const mini = await bounds(page, '#mini');
  const miniX = mini.x + mini.width / 2;
  const miniY = mini.y + mini.height / 2;
  await swipe(180, 400, 6, -130);
  expect(await bounds(page)).toEqual(before);
  await swipe(180, 400, -6, 130);
  expect(await bounds(page)).toEqual(before);
  await swipe(miniX, miniY, 2, 25);
  expect(await bounds(page)).toEqual(before);
  await expect(page.locator('dialog')).not.toBeVisible();

  await swipe(180, 400, -85, 32);
  const sideways = await bounds(page);
  expect(sideways.y).toBe(before.y);
  if (before.width > map.width) expect(sideways.x).toBeLessThan(before.x);

  await page.locator('#plus').click();
  const zoomed = await bounds(page);
  await swipe(180, 400, 0, -60);
  const up = await bounds(page);
  expect(up.y).toBeCloseTo(zoomed.y - 60, 2);
  expect(up.x).toBe(zoomed.x);
  await swipe(180, 400, 43, 35);
  const diagonal = await bounds(page);
  expect(diagonal.x).toBeCloseTo(up.x + 43, 2);
  expect(diagonal.y).toBeCloseTo(up.y + 35, 2);

  await swipe(miniX, miniY, 0, 25);
  expect((await bounds(page)).y).toBeLessThan(diagonal.y);
  await page.locator('#minus').click();
  await swipe(180, 400, 0, 80);
  expect((await bounds(page)).y).toBe(before.y);
  await expect(page.locator('dialog')).not.toBeVisible();
});

test('the mouse wheel zooms around the cursor and horizontal scrolling still pans', async ({
  page,
}) => {
  const before = await bounds(page);
  const x = 130,
    y = 310;
  await page.mouse.move(x, y);
  await page.mouse.wheel(0, -140);
  await expect.poll(async () => (await bounds(page)).width).toBeGreaterThan(before.width);
  const zoomed = await bounds(page);
  const factor = zoomed.width / before.width;
  expect(zoomed.x).toBeCloseTo(x - (x - before.x) * factor, 1);
  expect(zoomed.y).toBeCloseTo(y - (y - before.y) * factor, 1);

  await page.mouse.wheel(60, 0);
  await expect.poll(async () => (await bounds(page)).x).toBeCloseTo(zoomed.x - 60, 1);
  const moved = await bounds(page);
  expect(moved.width).toBeCloseTo(zoomed.width, 2);
  expect(moved.y).toBe(zoomed.y);
  await page.mouse.wheel(0, 180);
  await expect(page.locator('#minus')).toBeDisabled();
  expect((await bounds(page)).width).toBeCloseTo(before.width, 2);
});

test('a wide screen keeps its original height after zooming back out', async ({ page }) => {
  await page.setViewportSize({ width: 1680, height: 680 });
  const swipe = await touchControls(page);
  await expect.poll(async () => (await bounds(page)).width).toBeCloseTo(1680, 1);
  const before = await bounds(page);
  expect(before.height).toBeGreaterThan(680);
  await swipe(850, 360, 0, -120);
  expect(await bounds(page)).toEqual(before);
  await page.locator('#plus').click();
  await swipe(850, 360, 0, -120);
  expect((await bounds(page)).y).toBeLessThan(before.y - 120);
  await page.locator('#minus').click();
  expect(await bounds(page)).toEqual(before);
  await swipe(850, 360, 0, 90);
  expect(await bounds(page)).toEqual(before);
});
