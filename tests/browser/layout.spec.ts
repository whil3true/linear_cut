import type { Page } from '@playwright/test';
import { defaults } from '../../src/domain/project.ts';
import { slots } from '../../src/ui/assets.ts';
import AxeBuilder from '@axe-core/playwright';
import { test, expect, opened, noOverflow, enterRows } from './fixtures.ts';

async function composition(page: Page, stacked: boolean) {
  const size = await page.evaluate(() => {
    const rect = (css: string) => document.querySelector(css)!.getBoundingClientRect();
    const workspace = rect('.workspace');
    const result = rect('#result');
    const editor = rect('#editor');
    const header = rect('.header');
    return {
      center: workspace.left + workspace.right - document.documentElement.clientWidth,
      alignment: [
        rect('[data-slot=mark]').left - workspace.left,
        rect('.theme').right - workspace.right,
      ],
      header: header.height,
      stacked: result.top > editor.bottom,
      sameTop: result.top === editor.top,
      gap: result.left - editor.right,
      left: editor.width,
      right: result.width,
      map: rect('#map .cutbar').width,
      metrics: rect('#buy').top - rect('#left').top,
      metricLines: Array.from(document.querySelectorAll('#buy,#left'), (node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return new Set(Array.from(range.getClientRects(), (line) => line.top)).size;
      }),
      decorative: Array.from(
        document.querySelectorAll(
          'header,.panel, dialog, .actions button,.part,.metric,.theme button,.intro button',
        ),
        (node) => getComputedStyle(node).borderTopWidth,
      ).filter((w) => w !== '0px'),
      buttons: Array.from(document.querySelectorAll('.theme button'), (node) => {
        const target = node.getBoundingClientRect();
        const slot = node.firstElementChild!.getBoundingClientRect();
        return [
          target.width,
          target.height,
          slot.x + slot.width / 2 - target.x - target.width / 2,
          slot.y + slot.height / 2 - target.y - target.height / 2,
        ];
      }),
      icons: Array.from(
        document.querySelectorAll<HTMLElement>('.header .slot,#result .slot'),
        (node) => {
          const text = document.createRange();
          text.selectNodeContents(node);
          return {
            id: node.dataset.slot as keyof typeof slots,
            width: node.offsetWidth,
            height: node.offsetHeight,
            lines: new Set(Array.from(text.getClientRects(), (r) => r.top)).size,
          };
        },
      ),
    };
  });
  expect(Math.abs(size.center)).toBeLessThan(1);
  expect(size.alignment).toEqual([0, 0]);
  expect(size.header).toBeGreaterThanOrEqual(52);
  expect(size.header).toBeLessThanOrEqual(60);
  expect(size.buttons).toEqual([
    [44, 44, 0, 0],
    [44, 44, 0, 0],
  ]);
  expect(size.decorative).toEqual([]);
  expect(size.metrics).toBe(0);
  expect(size.metricLines).toEqual([1, 1]);
  expect(size.icons.map((icon) => icon.id).sort()).toEqual(
    Object.keys(slots)
      .filter((name) => name !== 'favicon')
      .sort(),
  );
  for (const { id, width, height, lines } of size.icons) {
    const slot = slots[id];
    // Empty metric slots keep their declared dimensions but take no space.
    expect([width, height], id).toEqual(slot.text ? [slot.width, slot.height] : [0, 0]);
    expect(lines, id).toBe(slot.text ? 1 : 0);
  }
  expect(size.stacked).toBe(stacked);
  expect(size.map).toBeGreaterThanOrEqual(size.right - 46);
  if (stacked) expect(size.right).toBe(size.left);
  else {
    expect(size.sameTop).toBe(true);
    expect(size.gap).toBeGreaterThanOrEqual(16);
    expect(size.right).toBeGreaterThan(size.left * 1.5);
    if (page.viewportSize()!.width >= 1280) {
      expect(size.left).toBeGreaterThanOrEqual(380);
      expect(size.left).toBeLessThanOrEqual(420);
      expect(size.map).toBeGreaterThanOrEqual(700);
    }
  }
  await noOverflow(page);
}

for (const width of [360, 390, 768, 1024, 1280, 1440, 1920]) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test.describe(`${width}px ${colorScheme}`, () => {
      test.use({
        viewport: { width, height: 840 },
        colorScheme,
        hasTouch: width < 980,
        isMobile: width < 980,
      });
      test('responsive layout, contrast, keyboard/touch map and preview', async ({
        tool: page,
      }, info) => {
        await opened(page);
        await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
        await composition(page, width < 980);
        await expect(page.locator('#' + colorScheme)).toHaveAttribute('aria-pressed', 'true');
        await expect(page.locator('#light')).toHaveAccessibleName(/светлая тема/);
        await expect(page.locator('#dark')).toHaveAccessibleName(/тёмная тема/);
        await page.screenshot({ path: info.outputPath('example.png'), fullPage: true });
        const cut = page.locator('#map button').first();
        if (width < 980) await cut.tap();
        else await cut.press('Space');
        await expect(page.locator('#map button.active')).toHaveCount(2);
        await expect(page.locator('.part.active')).toHaveCount(1);
        await expect(page.locator('#legend button[aria-pressed=true]')).toHaveCount(1);
        await page.locator('#legend button').first().press('Enter');
        await expect(page.locator('#map button.active')).toHaveCount(0);
        await page.locator('#details > summary').press('Enter');
        await expect(page.locator('#list summary')).toHaveCount(2);
        for (const section of await page.locator('#list summary').all()) await section.press('Enter');
        await expect(page.locator('#list tbody tr')).toHaveCount(6);
        await expect(
          page.locator('#stats dt').filter({ hasText: 'Потери на пропил' }).locator('+ dd'),
        ).toHaveText('18 мм');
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
        if (width < 980) await expect(page.locator('#result')).toBeInViewport();
        await noOverflow(page);
      });
    });
  }
}

test('wide system font keeps example metrics on one line across phone widths', async ({
  tool: page,
}) => {
  await opened(page);
  await page.addStyleTag({ content: 'body { font-family: "DejaVu Sans", sans-serif; }' });
  for (const width of [360, 381, 390, 400]) {
    await page.setViewportSize({ width, height: 840 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await composition(page, true);
  }
});

test.describe('short landscape', () => {
  test.use({ hasTouch: true });
  for (const theme of ['light', 'dark']) {
    test('stacked editor and reachable result in ' + theme, async ({ tool: page }) => {
      await opened(page);
      await page.locator('#' + theme).tap();
      for (const [width, height] of [
        [844, 390],
        [932, 430],
        [1024, 450],
      ]) {
        await page.setViewportSize({ width, height });
        await composition(page, true);
        await page.locator('#calculate').tap();
        await expect(page.locator('#result')).toBeFocused();
        await expect(page.locator('#status')).toBeInViewport();
        await page.locator('#details > summary').press('Enter');
        await expect(page.locator('#list summary')).toHaveCount(2);
        for (const section of await page.locator('#list summary').all()) await section.press('Enter');
        await expect(page.locator('#list tbody tr')).toHaveCount(6);
        await page.locator('#csv').focus();
        await expect(page.locator('#csv')).toBeInViewport({ ratio: 0.99 });
        await page.locator('#details > summary').press('Enter');
        await noOverflow(page);
      }
    });
  }
});

test('named equal lengths select by ID without moving any editor controls', async ({ tool: page }) => {
  await page.goto('./');
  await enterRows(page, 'parts', [
    ['1200', '2', 'Стойка'],
    ['1200', '2', 'Рама'],
    ['1600', '1', 'Полка'],
  ]);
  await page.locator('#calculate').click();
  await expect(page.locator('#output')).toBeVisible();
  const geometry = () =>
    page.locator('#parts .part, #parts .part > *, #parts .meter b').evaluateAll((nodes) =>
      nodes.map((node) => {
        if (!node.getClientRects().length) return null;
        const { x, top, width, bottom } = node.getBoundingClientRect();
        return [x, +(top + scrollY).toFixed(3), width, +(bottom + scrollY).toFixed(3)];
      }),
    );
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    for (const theme of ['light', 'dark']) {
      await page.locator('#' + theme).click();
      const before = await geometry();
      for (const [id, name] of [
        ['p1', 'Стойка'],
        ['p2', 'Рама'],
      ]) {
        await page
          .locator('#map [data-part=' + id + ']')
          .first()
          .press('Enter');
        await expect(page.locator('#map .active')).toHaveCount(2);
        await expect(page.locator('#map [data-part=' + id + '][aria-pressed=true]')).toHaveCount(2);
        await expect(page.locator('#legend .active')).toHaveText(new RegExp(name));
        const active = page.locator('#parts .part.active');
        await expect(active.locator('.label input')).toHaveValue(name);
        await expect(active).toHaveCSS('box-shadow', 'none');
        await expect(active).toHaveCSS('outline-style', 'none');
        await expect(active).toHaveCSS('border-radius', '12px');
        await expect(active).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        await expect(active.locator('.dot')).toBeVisible();
        const meter = active.locator('.meter b');
        await expect(meter).toBeVisible();
        expect(await meter.evaluate((n) => n.style.width)).toBe('20%');
        expect(
          await active.evaluate((row) => {
            const box = row.getBoundingClientRect();
            return Array.from(row.querySelectorAll('.control')).every((field) => {
              const r = field.getBoundingClientRect();
              // Firefox can report 7.99997 for an 8px gap after scrolling.
              return [
                r.left - box.left,
                box.right - r.right,
                r.top - box.top,
                box.bottom - r.bottom,
              ].every((gap) => +gap.toFixed(3) >= 8);
            });
          }),
        ).toBe(true);
        await active.locator('input').first().focus();
        await expect(active.locator('.control').first()).not.toHaveCSS('box-shadow', 'none');
        expect(await geometry()).toEqual(before);
      }
      await page.locator('#legend [data-part=p2]').press('Enter');
      await expect(page.locator('.active')).toHaveCount(0);
      expect(await geometry()).toEqual(before);
    }
  }
});

test('500 named rows and long maps allow selection, paging and keyboard access through export', async ({
  tool: page,
}) => {
  const parts = Array.from({ length: 500 }, (_, i) => ({
    id: 'p' + (i + 1),
    length: '3500',
    quantity: '1',
    label: 'Профиль ' + (i + 1),
  }));
  await page.addInitScript(
    (draft) => localStorage.setItem('liner-cut:project', JSON.stringify({ version: 1, draft })),
    { ...defaults(), parts },
  );
  await page.goto('./');
  await expect(page.locator('#page')).toHaveText('1 из 21');
  for (const scheme of ['dark', 'light']) {
    await page.locator('#' + scheme).click();
    await page.locator('#legend [data-part=p25]').press('Space');
    await page.locator('#next').press('Enter');
    await expect(page.locator('#map button.active')).toHaveAttribute('data-part', 'p25');
    const selected = page.locator('#parts .part.active .label input');
    await expect(selected).toHaveValue('Профиль 25');
    await selected.focus();
    await expect(selected).toBeInViewport({ ratio: 0.99 });
    await page.locator('#details > summary').press('Enter');
    await page.locator('#list summary').first().press('Enter');
    await expect(page.locator('#list tr.active')).toHaveCount(1);
    await page.locator('#print').focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('#csv')).toBeFocused();
    await expect(page.locator('#csv')).toBeInViewport({ ratio: 0.99 });
    await expect(page.locator('#result')).toHaveCSS('overflow-y', 'visible');
    await page.locator('#details > summary').press('Enter');
    await page.locator('#map button.active').press('Enter');
    await expect(page.locator('#parts .active')).toHaveCount(0);
    await page.locator('#prev').press('Enter');
    await noOverflow(page);
  }
});
