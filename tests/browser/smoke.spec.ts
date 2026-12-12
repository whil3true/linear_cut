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
  expect(file.suggestedFilename()).toBe('liner-cut.csv');
  const csv = await (await file.createReadStream()).toArray();
  expect(Buffer.concat(csv).toString('utf8').trim().split('\r\n')).toHaveLength(7);
  await page.locator('#kerf').fill('3,1');
  await expect(page.locator('#status')).toHaveText('Данные изменились');
  await expect(page.locator('#csv')).toBeHidden();
  await expect(page.locator('#print')).toBeHidden();
  await page.goto('404.html');
  await expect(page.locator('a')).toHaveAttribute('href', new URL(baseURL!).pathname);
});
