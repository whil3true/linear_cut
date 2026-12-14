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
        await expect(page.locator('#help')).toBeHidden();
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
      await page.locator('#paste-text').press('Control+a');
      await page.keyboard.press('Control+v');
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

for (const theme of ['light', 'dark']) {
  test(
    'stable guide geometry across demo choices, viewport changes and text zoom in ' + theme,
    async ({ tool: page }) => {
      await page.goto('./');
      await page.locator('#' + theme).click();
      await page.locator('[data-help=material]').click();
      const compact = await page.locator('#help').boundingBox();
      await page.locator('#open-guide').click();
      expect((await page.locator('#help').boundingBox())!.height).toBeGreaterThan(compact!.height);
      for (const [width, height] of [
        [360, 740],
        [390, 844],
        [768, 900],
        [1280, 800],
        [1920, 1080],
        [740, 360],
        [360, 500],
      ]) {
        await page.setViewportSize({ width, height });
        if (height === 500)
          await page.evaluate(() => (document.documentElement.style.fontSize = '150%'));
        const result = await page.evaluate(() => {
          const id = (key: string) => document.getElementById(key)!;
          const body = id('guide-body');
          const rect = (key: string) => id(key).getBoundingClientRect();
          const fixed = () =>
            ['help', 'help-title', 'help-close', 'steps', 'guide-back', 'guide-next'].map((key) => {
              const { x, y, width, height } = rect(key);
              return [x, y, width, height];
            });
          const baseline = JSON.stringify(fixed());
          const errors: string[] = [];
          let scrollable = false;
          function check(step: number) {
            const box = body.getBoundingClientRect();
            if (JSON.stringify(fixed()) !== baseline) errors.push('moved ' + step);
            if (
              rect('help').top < 0 ||
              rect('help').bottom > innerHeight ||
              rect('steps').bottom > box.top ||
              box.bottom > rect('guide-next').top ||
              box.height <= 0
            )
              errors.push('bounds ' + step);
            if (
              body.scrollWidth > body.clientWidth ||
              id('help').scrollHeight > id('help').clientHeight ||
              id('help').scrollWidth > id('help').clientWidth
            )
              errors.push('overflow ' + step);
            if ((id('steps') as HTMLProgressElement).value !== step || body.scrollTop !== 0)
              errors.push('step ' + step);
            scrollable ||= body.scrollHeight > body.clientHeight;
            body.scrollTop = body.scrollHeight;
            const end = body.querySelector('section:not([hidden])')!.getBoundingClientRect().bottom;
            if (end > box.bottom + 1 || JSON.stringify(fixed()) !== baseline)
              errors.push('clipped ' + step);
            body.scrollTop = 0;
          }
          const next = () => id('guide-next').click();
          const option = (attr: string, value: string | number) =>
            body.querySelector<HTMLButtonElement>('[data-' + attr + '="' + value + '"]')!.click();
          for (const kerf of [0, 3])
            for (const qty of [1, 2]) {
              option('kerf', kerf);
              check(1);
              next();
              option('qty', qty);
              check(2);
              next();
              check(3);
              id('try-calc').click();
              check(3);
              const remainder = 6000 - qty * (2000 + kerf);
              if (
                !id('guide-total')
                  .textContent?.replace(/\s/g, '')
                  .includes('остаток' + remainder + 'мм')
              )
                errors.push('total');
              next();
              check(4);
              const segment = id('guide-map').querySelector('button')!;
              segment.click();
              check(4);
              segment.click();
              check(4);
              next();
              option('format', 'csv');
              check(5);
              option('format', 'print');
              check(5);
              for (let step = 4; step > 0; step--) {
                id('guide-back').click();
                check(step);
              }
            }
          return { errors, scrollable };
        });
        expect(result.errors, String(width) + '×' + height).toEqual([]);
        if (height <= 500) expect(result.scrollable).toBe(true);
        await noOverflow(page);
      }
      await page.keyboard.press('Escape');
      await expect(page.locator('[data-help=material]')).toBeFocused();
      await expect(page.locator('#help')).toBeHidden();
    },
  );
}
