import { demo } from '../../scripts/demo.ts';
import { test as base, expect, type Page } from '@playwright/test';

export const test = base.extend<{ tool: Page }>({
  tool: async ({ page, baseURL }, use) => {
    const problems: string[] = [];
    const requests: string[] = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') problems.push(m.text());
    });
    page.on('response', (r) => {
      if (r.status() >= 400) problems.push(r.status() + ' ' + r.url());
    });
    page.on('request', (req) => {
      if (!req.url().startsWith(baseURL!) && !req.url().startsWith('blob:')) requests.push(req.url());
    });
    await use(page);
    expect(problems, 'Console/HTTP errors').toEqual([]);
    expect(requests, 'Requests outside the base path').toEqual([]);
  },
});
export { expect };

// Fill a fresh list through the same controls as the user.
export async function enterRows(page: Page, list: 'parts' | 'stock', rows: [string, string, string?][]) {
  const names = page.locator('#' + list + '-names');
  for (const [i, [length, quantity, label]] of rows.entries()) {
    if (i || list === 'stock') await page.locator('#' + list + '-add').click();
    const row = page.locator('#' + list + ' .part').nth(i);
    await row.locator('[id$=".length"]').fill(length);
    await row.locator('[id$=".quantity"]').fill(quantity);
    if (label) {
      await names.check();
      await row.locator('[id$=".label"]').fill(label);
    }
  }
}

export async function enterSample(page: Page) {
  await enterRows(
    page,
    'parts',
    demo().parts.map((r) => [r.length, r.quantity]),
  );
  await page.locator('#calculate').click();
}
export async function opened(page: Page) {
  await page.goto('./');
  await enterSample(page);
  await expect(page.locator('#status')).toHaveText('Ваш раскрой готов');
}
export async function noOverflow(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);
}
export async function reset(page: Page) {
  await page.locator('#reset').click();
  await expect(page.locator('#keep')).toBeFocused();
  await page.locator('#replace').click();
  await expect(page.locator('#reset')).toBeFocused();
  await expect(page.locator('#parts .part')).toHaveCount(1);
  await expect(page.getByLabel('Длина детали 1', { exact: true })).toHaveValue('');
}
