import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect, noOverflow } from './fixtures.ts';
import { topics } from '../../src/ui/topics.ts';

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])])).toEqual([]);
}
async function fits(page: Page, id: string) {
  expect(
    await page.locator('#' + id).evaluate((node) => {
      const rect = node.getBoundingClientRect();
      return (
        rect.left >= 0 &&
        rect.right <= innerWidth &&
        rect.top >= 0 &&
        rect.bottom <= innerHeight &&
        node.scrollWidth <= node.clientWidth
      );
    }),
  ).toBe(true);
  await noOverflow(page);
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe('help in ' + scheme, () => {
    const mobile = scheme === 'light';
    test.use({
      colorScheme: scheme,
      viewport: { width: mobile ? 360 : 1280, height: mobile ? 690 : 850 },
      hasTouch: mobile,
    });
    test('reusable contextual topics, keyboard return and isolated verified guide', async ({
      tool: page,
    }) => {
      test.setTimeout(80000);
      let workers = 0;
      page.on('worker', () => workers++);
      await page.goto('./');
      await page.locator('#standard').fill('4321,2');
      await page.locator('#advanced summary').click();
      await page.locator('#warehouse summary').click();
      const saved = () => page.evaluate(() => localStorage.getItem('liner-cut:project'));
      const original = await saved();
      expect(original).toContain('4321,2');
      await expect(page.locator('[data-help]')).toHaveCount(10);
      await audit(page);
      for (const [key, title] of Object.entries(topics)) {
        if (key === 'guide' || key === 'excel') continue;
        const trigger = page.locator('[data-help="' + key + '"]');
        if (mobile) await trigger.tap();
        else await trigger.press('Enter');
        await expect(page.locator('#help-title')).toHaveText(title);
        await expect(page.locator('#tip-' + key + ' .illustration')).toBeVisible();
        await fits(page, 'help');
        if (key === 'mode') await audit(page);
        await page.keyboard.press('Escape');
        await expect(trigger).toBeFocused();
      }
      const next = page.locator('#guide-next');
      const open = page.locator('[data-help=guide]');
      for (const [k, q, remaining] of [
        ['3', '2', '1 994'],
        ['0', '1', '4 000'],
      ]) {
        await open.press('Enter');
        await expect(page.locator('#step-title')).toContainText('1 из 5');
        await fits(page, 'help');
        await page.locator('[data-kerf="' + k + '"]').click();
        await next.click();
        await page.locator('[data-qty="' + q + '"]').click();
        await next.click();
        await expect(next).toBeDisabled();
        await page.locator('#try-calc').press('Enter');
        await expect(page.locator('#guide-total')).toContainText('остаток ' + remaining + ' мм');
        await next.press('Enter');
        await fits(page, 'help');
        await page.locator('#guide-map button').first().press('Space');
        await expect(page.locator('#guide-map button.active')).toHaveCount(Number(q));
        await expect(page.locator('#guide-map')).toContainText(remaining + ' мм');
        if (k === '3') await audit(page);
        await next.click();
        await fits(page, 'help');
        await expect(page.locator('#guide-export tbody tr')).toHaveCount(Number(q));
        await page.locator('[data-format="print"]').click();
        await expect(page.locator('#guide-export .cutrow')).toBeVisible();
        await page.locator('#guide-back').click();
        await expect(page.locator('#step-title')).toContainText('4 из 5');
        await next.click();
        await next.click();
        await expect(open).toBeFocused();
      }
      expect(await saved()).toBe(original);
      expect(workers).toBe(0);
      await expect(page.locator('#output')).toBeHidden();
      await page.locator('#reset').click();
      await fits(page, 'confirmation');
      await audit(page);
    });
  });
}

test('Excel instructions and copied examples follow order and optional header, preview before applying', async ({
  tool: page,
  context,
}) => {
  await context.grantPermissions(['clipboard-write', 'clipboard-read']);
  await page.setViewportSize({ width: 360, height: 710 });
  await page.goto('./');
  await page.locator('#parts-paste').click();
  await fits(page, 'importer');
  await expect(page.locator('#importer')).toContainText('Файлы XLSX не загружаются');
  await page.locator('[data-help=excel]').click();
  await expect(page.locator('#tip-excel')).toBeVisible();
  await page.locator('#help-close').click();
  await expect(page.locator('[data-help=excel]')).toBeFocused();
  for (const first of [false, true])
    for (const header of [false, true]) {
      await page.locator('#layout').selectOption(first ? 'first' : 'last');
      await page.locator('#heading').setChecked(header);
      await page.locator('#copy-table').click();
      await expect(page.locator('#copy-status')).toContainText('Скопировано');
      const text = await page.evaluate(() => navigator.clipboard.readText());
      expect(text.split('\n')).toHaveLength(header ? 3 : 2);
      expect(text.split('\n')[+header]).toBe(first ? 'Стойка\t1250,5\t2' : '1250,5\t2\tСтойка');
      await page.locator('#importer .paste-button').click();
      await expect(page.locator('.review tbody td')).toHaveText([
        '1250,5',
        '2',
        'Стойка',
        '700',
        '1',
        'Полка',
      ]);
      await expect(page.locator('#apply')).toBeEnabled();
      await expect(page.locator('#parts .part')).toHaveCount(1);
      await fits(page, 'importer');
    }
  await audit(page);
  await page.locator('#apply').click();
  await expect(page.locator('#parts .part')).toHaveCount(2);
  await expect(page.locator('#parts-names')).toBeChecked();
  await expect(page.getByLabel('Название детали 1', { exact: true })).toHaveValue('Стойка');
});

test('manual copy fallback and nested help leave pending import intact', async ({ tool: page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.goto('./');
  await page.locator('#parts-paste').click();
  await page.locator('#paste-text').fill('50 1');
  await page.locator('#copy-table').click();
  await expect(page.locator('#copy-fallback')).toHaveValue('1250,5\t2\tСтойка\n700\t1\tПолка');
  await page.locator('[data-help=excel]').click();
  await page.locator('#open-guide').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#paste-text')).toHaveValue('50 1');
  await expect(page.locator('#apply')).toBeEnabled();
});

test('queued dialog close never takes focus or clears a reopened import', async ({ tool: page }) => {
  await page.goto('./');
  await page.locator('#standard').fill('4100');
  await page.locator('#warehouse summary').click();
  const results = await page.evaluate(async () => {
    const field = document.getElementById('kerf')!;
    async function moveOn(id: string, button: string) {
      const dialog = document.getElementById(id) as HTMLDialogElement;
      const source = document.querySelector<HTMLElement>(button)!;
      source.focus();
      source.click();
      const closed = new Promise((resolve) => dialog.addEventListener('close', resolve, { once: true }));
      dialog.close();
      const restored = document.activeElement === source;
      field.focus();
      await closed;
      return [restored, document.activeElement === field];
    }
    const help = await moveOn('help', '[data-help=stock]');
    const confirm = await moveOn('confirmation', '#reset');
    const importer = document.getElementById('importer') as HTMLDialogElement;
    const paste = document.getElementById('paste-text') as HTMLTextAreaElement;
    const close = new Promise((resolve) => importer.addEventListener('close', resolve, { once: true }));
    document.getElementById('parts-paste')!.click();
    paste.value = '2500\t1';
    importer.close();
    document.getElementById('parts-paste')!.click();
    const empty = paste.value === '';
    paste.value = '400\t2';
    paste.dispatchEvent(new Event('input', { bubbles: true }));
    await close;
    return { help, confirm, empty, text: paste.value };
  });
  expect(results).toEqual({ help: [true, true], confirm: [true, true], empty: true, text: '400\t2' });
  await expect(page.locator('#apply')).toBeEnabled();
  await expect(page.locator('.review tbody td')).toHaveText(['400', '2', '']);
});
