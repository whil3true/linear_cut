import { test, expect, opened, noOverflow } from './fixtures.ts';

test('production path, live Worker, example, responsive map, CSV, stale guards and 404', async ({
  tool: page,
  baseURL,
}) => {
  const worker = page.waitForEvent('worker');
  await opened(page);
  expect((await worker).url()).toMatch(/_astro\/worker-.*\.js$/);
  await expect(page.locator('#buy')).toHaveText('2 шт.');
  await expect(page.locator('#usage')).toHaveText('86,7%');
  await expect(page.locator('#left')).toHaveText('1 582 мм');
  await expect(page.locator('#map .cutrow')).toHaveCount(2);
  await page.locator('#map button').first().press('Enter');
  await expect(page.locator('#map .active')).toHaveCount(2);
  await expect(page.locator('#selection')).toContainText('2 500 мм');
  await noOverflow(page);
  const event = page.waitForEvent('download');
  await page.locator('#csv').click();
  const file = await event;
  expect(file.suggestedFilename()).toBe('Кройметр.csv');
  const csv = await (await file.createReadStream()).toArray();
  expect(Buffer.concat(csv).toString('utf8').trim().split('\r\n')).toHaveLength(7);
  await page.locator('#kerf').fill('3,1');
  await expect(page.locator('#status')).toHaveText('Данные изменились');
  await expect(page.locator('#csv')).toBeHidden();
  await expect(page.locator('#print')).toBeHidden();
  await page.goto('404.html');
  await expect(page.locator('a[hreflang=ru]')).toHaveAttribute('href', new URL(baseURL!).pathname);
  await expect(page.locator('a[hreflang=en]')).toHaveAttribute(
    'href',
    new URL(baseURL!).pathname + 'en/',
  );
});

test('raster slots retain geometry and controls without images', async ({ page }) => {
  const geometry = () =>
    page.locator('.slot:visible,.metric,.theme button').evaluateAll((nodes) =>
      nodes.map((node) => {
        const { x, y, width, height } = node.getBoundingClientRect();
        return [x + scrollX, y + scrollY, width, height];
      }),
    );
  await opened(page);
  const loaded = await geometry();
  await page.route('**/*.png', (route) => route.abort());
  await page.evaluate(() => localStorage.clear());
  await opened(page);
  await expect(page.locator('.slot.loaded')).toHaveCount(0);
  expect(await geometry()).toEqual(loaded);
  for (const id of ['mark', 'day', 'night', 'help', 'verified']) {
    const slot = page.locator(`[data-slot="${id}"]`).first();
    await expect(slot.locator('img')).toBeHidden();
    expect(await slot.evaluate((node) => getComputedStyle(node, '::after').content)).not.toMatch(
      /^(none|""|normal)$/,
    );
  }
  await page.locator('#dark').press('Enter');
  await expect(page.locator('#dark')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-help=result]').press('Space');
  await expect(page.locator('#help')).toBeVisible();
});
