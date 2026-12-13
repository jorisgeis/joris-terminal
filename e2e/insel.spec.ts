import { expect, test } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

test.use({ reducedMotion: 'reduce', hasTouch: true });

test('swiping the zoomed island moves only sideways', async ({ page }) => {
  await page.goto(pathToFileURL(resolve('insel/insel.html')).href);
  await page.locator('#plus').click();
  const bounds = async () => {
    const box = await page.locator('#world').boundingBox();
    if (!box) throw new Error('Missing island');
    return box;
  };
  const input = await page.context().newCDPSession(page);
  async function swipe(x: number, y: number, dx: number, dy: number) {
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
  }

  const before = await bounds();
  await swipe(180, 400, 6, -130);
  await swipe(180, 400, -6, 130);
  expect(await bounds()).toEqual(before);
  await expect(page.locator('dialog')).not.toBeVisible();

  await swipe(180, 400, -85, 32);
  const moved = await bounds();
  expect(moved.x).toBeLessThan(before.x);
  expect(moved.y).toBe(before.y);
  await swipe(180, 400, 85, -32);
  expect(await bounds()).toEqual(before);

  const mini = await page.locator('#mini').boundingBox();
  if (!mini) throw new Error('Missing overview');
  await swipe(mini.x + 8, mini.y + 8, 2, 45);
  expect(await bounds()).toEqual(before);

  await page.mouse.move(180, 400);
  await page.mouse.wheel(0, 130);
  await page.mouse.wheel(60, 0);
  await expect.poll(async () => (await bounds()).x).toBeLessThan(before.x);
  expect((await bounds()).y).toBe(before.y);
});
