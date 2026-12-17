import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { test, expect, enterRows, noOverflow } from './fixtures.ts';

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe('English ' + colorScheme, () => {
    test.use({ colorScheme, viewport: { width: colorScheme === 'dark' ? 360 : 1280, height: 800 } });
    test('field feedback, guide, verified plan and accessible labels', async ({ tool: page }) => {
      await page.goto('en/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
      await page.locator('#calculate').click();
      await expect(page.locator('#status')).toHaveText('Check your inputs');
      await expect(page.locator('.field-tip')).toContainText('0.1 to 1,000,000 mm');
      await page.locator('[data-help="guide"]').click();
      for (let i = 1; i <= 5; i++) {
        await expect(page.locator('#step-title')).toContainText(i + ' of 5');
        if (i === 3) {
          await page.locator('#try-calc').click();
          await expect(page.locator('#guide-total')).toContainText('1,994 mm');
        }
        if (i === 4) {
          await page.locator('#guide-map button').first().click();
          await expect(page.locator('#guide-choice')).toContainText('Upright');
        }
        if (i === 5) {
          await expect(page.locator('#guide-export table tbody tr')).toHaveCount(2);
          await page.locator('[data-format="print"]').click();
          await expect(page.locator('#guide-export')).toContainText('Print preview');
        }
        await page.locator('#guide-next').click();
      }
      await expect(page.locator('[id="p1.length"]')).toHaveValue('');
      await page.locator('#advanced summary').click();
      await page.locator('#start').fill('3,5');
      await page.locator('#warehouse summary').click();
      await enterRows(page, 'stock', [['1500', '1', 'Rack A']]);
      await enterRows(page, 'parts', [['1240.1', '1', 'Upright']]);
      await page.locator('#calculate').click();
      await expect(page.locator('#status')).toHaveText('Your cutting plan is ready');
      await expect(page.locator('#consumed')).toContainText('From offcuts 1 pc');
      await page.locator('#details > summary').click();
      await page.locator('#list summary').first().click();
      await expect(page.locator('#list')).toContainText('1 part per stock length');
      await expect(page.locator('#list td').nth(2)).toHaveText('1,240.1');
      expect(await page.locator('body').innerText()).not.toMatch(/[а-яё]/i);
      expect(
        await page.locator('main,dialog').evaluateAll((nodes) => nodes.map((n) => n.innerHTML).join('')),
      ).not.toMatch(/[а-яё]/i);
      await noOverflow(page);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])])).toEqual(
        [],
      );
      await page.locator('#reset').click();
      await expect(page.locator('#confirmation')).toContainText('Clear this project?');
    });
  });
}

test('English PDF and CSV use the full plan from a partial screen page', async ({
  tool: page,
  browserName,
}, info) => {
  await page.goto('en/');
  await enterRows(page, 'parts', [['10,1', '51', 'Rail']]);
  await page.locator('#calculate').click();
  await expect(page.locator('#output')).toBeVisible();
  await page.locator('#details > summary').click();
  await page.locator('#list summary').click();
  await page.locator('.cut-pages select').selectOption('2');
  await expect(page.locator('#list tbody tr')).toHaveCount(1);
  const download = page.waitForEvent('download');
  await page.locator('#csv').click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('Kroymetr.csv');
  const raw = await readFile(await file.path(), 'utf8');
  expect(raw.startsWith('\uFEFFStock number,')).toBe(true);
  expect(raw).not.toMatch(/[а-яё]/i);
  const lines = raw.trimEnd().split('\r\n');
  expect(lines).toHaveLength(52);
  for (const [i, line] of lines.entries()) {
    const row = line.split(',');
    expect(row).toHaveLength(22);
    if (i) expect(row.slice(5, 9)).toEqual([String(i), '1', '"Rail"', '10.1']);
  }
  await page.locator('#details > summary').click();
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await expect(page.locator('#paper .sequence tbody tr')).toHaveCount(51);
  expect(await page.locator('#paper').textContent()).not.toMatch(/[а-яё]/i);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  if (browserName === 'chromium') {
    const path = info.outputPath('kroymetr.pdf');
    await page.pdf({ path, format: 'A4', printBackground: true });
    const pdf = execFileSync('pdftotext', ['-layout', path, '-'], { encoding: 'utf8' }).replace(
      /\s+/g,
      ' ',
    );
    expect(pdf).not.toMatch(/[а-яё]/i);
    for (const text of [
      'Cutting plan',
      'Saw kerf',
      'Offcuts and waste',
      'Cutting sequence',
      'Calculated with Kroymetr',
    ])
      expect(pdf).toContain(text);
    expect(pdf.match(/Part #1 · Rail/g)).toHaveLength(51);
  }
});
