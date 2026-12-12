import AxeBuilder from '@axe-core/playwright';
import { test, expect, opened, noOverflow } from './fixtures.ts';

for (const width of [360, 390, 768, 1280, 1920]) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test.describe(`${width}px ${colorScheme}`, () => {
      test.use({
        viewport: { width, height: 840 },
        colorScheme,
        hasTouch: width < 850,
        isMobile: width < 850,
      });
      test('responsive layout, contrast, keyboard/touch map and preview', async ({
        tool: page,
      }, info) => {
        await opened(page);
        await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
        const input = await page.locator('#editor').boundingBox();
        const result = await page.locator('#result').boundingBox();
        if (width < 850) expect(result!.y).toBeGreaterThan(input!.y + input!.height);
        else expect(result!.x).toBeGreaterThan(input!.x + input!.width);
        await noOverflow(page);
        await page.screenshot({ path: info.outputPath('example.png'), fullPage: true });
        const cut = page.locator('#map button').first();
        if (width < 850) await cut.tap();
        else await cut.press('Space');
        await expect(page.locator('#map button.active')).toHaveCount(2);
        await expect(page.locator('.part.active')).toHaveCount(1);
        await expect(page.locator('#legend button[aria-pressed=true]')).toHaveCount(1);
        await page.locator('#legend button').first().press('Enter');
        await expect(page.locator('#map button.active')).toHaveCount(0);
        await page.locator('#details summary').press('Enter');
        await expect(page.locator('#list tbody tr')).toHaveCount(6);
        await expect(page.locator('#stats')).toContainText('Пропил 18 мм');
        await page.locator('#advanced summary').press('Enter');
        await noOverflow(page);
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
        const first = page.getByLabel('Длина детали 1', { exact: true });
        await first.fill('3000');
        const meter = page.locator('.preview b').first();
        await expect(meter).toHaveCSS('transition-duration', '0s');
        await page.evaluate(() => new Promise(requestAnimationFrame));
        expect(await meter.evaluate((n) => n.style.width)).toEqual('50%');
        await page.locator('#standard').fill('4000');
        await page.evaluate(() => new Promise(requestAnimationFrame));
        expect(await meter.evaluate((n) => n.style.width)).toEqual('75%');
        await page.locator('#calculate').press('Enter');
        await expect(page.locator('#status')).toHaveText('Ваш раскрой готов');
        if (width < 850) await expect(page.locator('#result')).toBeInViewport();
        await noOverflow(page);
      });
    });
  }
}
