import { test, expect, noOverflow } from './fixtures.ts';
import { defaults } from '../../src/domain/project.ts';

test('static language links preserve legacy keys, unfinished input, names, options and theme', async ({
  tool: page,
  baseURL,
}) => {
  await page.goto('./');
  const draft = {
    ...defaults(),
    threshold: '250,5',
    mode: 'preserve',
    stock: [{ id: 's2', label: 'Остаток склада', length: '2400', quantity: '2' }],
    parts: [{ id: 'p7', label: 'My rail', length: '800', quantity: '3' }],
  };
  await page.evaluate(
    (data) => localStorage.setItem('liner-cut:project', JSON.stringify({ version: 1, draft: data })),
    draft,
  );
  await page.reload();
  await expect(page.locator('#output')).toBeVisible();
  await page.locator('#dark').click();
  await page.locator('#parts-names').uncheck();
  await page.evaluate(() => {
    const input = document.getElementById('p7.length') as HTMLInputElement;
    input.value = '900,';
    input.dispatchEvent(new Event('input'));
    document.getElementById('language')!.click();
  });
  await expect(page).toHaveURL(baseURL! + 'en/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.brand')).toHaveText('Kroymetr');
  await expect(page.locator('[id="p7.length"]')).toHaveValue('900,');
  await expect(page.locator('[id="p7.label"]')).toHaveValue('My rail');
  await expect(page.locator('#parts-names')).not.toBeChecked();
  await expect(page.locator('[id="s2.label"]')).toHaveValue('Остаток склада');
  await expect(page.locator('#threshold')).toHaveValue('250,5');
  await expect(page.locator('[value="preserve"]')).toBeChecked();
  await expect(page.locator('#dark')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[id="p7.length"]').fill('900.2');
  await page.locator('#language').press('Enter');
  await expect(page).toHaveURL(baseURL!);
  await expect(page.locator('#output')).toBeVisible();
  await expect(page.locator('[id="p7.length"]')).toHaveValue('900.2');
  await expect(page.locator('.brand')).toHaveText('Кройметр');
});

test('failed save keeps the project open during language switch', async ({ tool: page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new Error('denied');
    };
  });
  await page.goto('./');
  await page.locator('[id="p1.length"]').fill('22.3');
  await page.locator('#language').click();
  await expect(page.locator('#saved')).toContainText('Язык не изменён');
  await expect(page.locator('[id="p1.length"]')).toHaveValue('22.3');
});

test('language switch fits the 56px header and keeps native link semantics', async ({ tool: page }) => {
  for (const route of ['./', 'en/']) {
    await page.goto(route);
    const link = page.locator('#language');
    await expect(link).toHaveAttribute('hreflang', route === 'en/' ? 'ru' : 'en');
    for (const width of [320, 350, 360, 390, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await noOverflow(page);
      expect((await page.locator('header').boundingBox())!.height).toBe(56);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(
        await link.evaluate((n) => getComputedStyle(n).getPropertyValue('-webkit-tap-highlight-color')),
      ).toMatch(/^(rgba\(0, 0, 0, 0\)|transparent)?$/);
    }
  }
});

test('the static editor reserves its natural size before the application loads', async ({
  tool: page,
}) => {
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    for (const route of ['./', 'en/']) {
      let allow!: () => void;
      const gate = new Promise<void>((resolve) => {
        allow = resolve;
      });
      await page.route('**/*.js', async (route) => {
        await gate;
        await route.continue();
      });
      const measure = () =>
        page
          .locator('#settings,#warehouse,#parts .part,#parts-add,#calculate,#saved,#result')
          .evaluateAll((nodes) =>
            nodes.map((node) => {
              const { x, y, width, height } = node.getBoundingClientRect();
              return [x, y, width, height];
            }),
          );
      await page.goto(route, { waitUntil: 'commit' });
      await page.locator('#calculate').waitFor();
      const length = page.locator('#parts [data-field="length"]');
      await expect(length).toBeDisabled();
      await expect(page.locator('#standard')).toBeDisabled();
      await expect(page.locator('#calculate')).toBeDisabled();
      const before = await measure();
      allow();
      await page.waitForLoadState('load');
      await page.unroute('**/*.js');
      await expect(page.locator('[id="p1.length"]')).toBeVisible();
      await expect(length).toBeEditable();
      await expect(page.locator('#standard')).toBeEditable();
      await expect(page.locator('#calculate')).toBeEnabled();
      expect(before).toHaveLength(7);
      expect(await measure()).toEqual(before);
    }
  }
});
