import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect, noOverflow } from './fixtures.ts';
import { samples } from '../../scripts/samples.ts';

async function placement(page: Page, side?: 'above' | 'below') {
  const tip = page.locator('.field-tip');
  await expect(tip).toHaveCount(1);
  await expect(tip).toBeVisible();
  await expect
    .poll(() =>
      tip.evaluate((node) => {
        const box = document.activeElement!.closest('.control')!.getBoundingClientRect();
        const rect = node.getBoundingClientRect();
        const vv = visualViewport!;
        if (
          rect.top < vv.offsetTop ||
          rect.bottom > vv.offsetTop + vv.height ||
          rect.left < vv.offsetLeft ||
          rect.right > vv.offsetLeft + vv.width ||
          rect.right < box.left ||
          rect.left > box.right ||
          node.scrollHeight > node.clientHeight ||
          node.scrollWidth > node.clientWidth
        )
          return 'clipped';
        if (Math.abs(box.top - rect.bottom - 7) < 1) return 'above';
        if (Math.abs(rect.top - box.bottom - 7) < 1) return 'below';
        return 'detached';
      }),
    )
    .toMatch(side ?? /above|below/);
  await noOverflow(page);
}

for (const scheme of ['light', 'dark'] as const) {
  test(
    'validation bubble follows viewport edges, dismissal, refocus and correction in ' + scheme,
    async ({ tool: page }) => {
      await page.setViewportSize({ width: 360, height: 390 });
      await page.goto('./');
      await page.locator('#' + scheme).click();
      const left = page.locator('#standard');
      const right = page.locator('#kerf');
      const tip = page.locator('.field-tip');
      await left.fill('0');
      await expect(left).toHaveAttribute('aria-invalid', 'true');
      await expect(left).toHaveAccessibleDescription(/0,1/);
      const move = async (y: number) =>
        left.evaluate((node, y) => window.scrollBy(0, node.getBoundingClientRect().top - y), y);
      await move(325);
      await placement(page, 'above');
      await move(10);
      await placement(page, 'below');
      await move(-90);
      await expect(tip).toBeHidden();
      await move(175);
      await placement(page, 'below');
      await page.setViewportSize({ width: 360, height: 240 });
      await placement(page, 'above');
      await page.setViewportSize({ width: 360, height: 390 });
      await placement(page, 'below');
      await page.keyboard.press('Escape');
      await expect(tip).toBeHidden();
      await expect(left).toBeFocused();
      await expect(left).toHaveAttribute('aria-invalid', 'true');
      await expect(left).toHaveAccessibleDescription(/один знак/);
      await left.fill('0.00');
      await page.evaluate(() => new Promise(requestAnimationFrame));
      await expect(tip).toBeHidden();
      await left.press('Tab');
      await page.keyboard.press('Shift+Tab');
      await placement(page);
      await right.fill('3,11');
      await expect(tip).toContainText('от 0 до');
      await placement(page);
      await page.evaluate(() => {
        const status = document.getElementById('field-status')!;
        new MutationObserver(() => {
          status.dataset.repeated = 'true';
        }).observe(status, { childList: true, subtree: true, characterData: true });
      });
      await right.fill('3,111');
      await page.evaluate(() => new Promise(requestAnimationFrame));
      await expect(page.locator('#field-status')).not.toHaveAttribute('data-repeated');
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
      await right.fill('3.1');
      await expect(tip).toBeHidden();
      await page.locator('#calculate').click();
      await expect(left).toBeFocused();
      await placement(page);
      await page.keyboard.press('Escape');
      await left.press('Enter');
      await placement(page);
      await left.fill('6000');
      await expect(tip).toBeHidden();
    },
  );
}

test('first error follows editor order, opens stock and names, no shift in rows or actions', async ({
  tool: page,
}) => {
  await page.setViewportSize({ width: 390, height: 720 });
  await page.goto('./');
  await page.locator('#warehouse summary').click();
  await page.locator('#stock-add').click();
  const length = page.locator('[id="s1.length"]');
  const qty = page.locator('[id="s1.quantity"]');
  const part = page.locator('[id="p1.length"]');
  await length.fill('2500');
  await part.fill('2000');
  const positions = () =>
    page.evaluate(() =>
      Array.from(
        document.querySelectorAll(
          '#warehouse summary, #available, .part, .part .control, .actions, #calculate',
        ),
        (node) => {
          if (!node.getClientRects().length) return null;
          const box = node.getBoundingClientRect();
          // Keep document coordinates independent of focus scrolling and float32 roundoff.
          const top = +(box.top + scrollY).toFixed(3);
          const bottom = +(box.bottom + scrollY).toFixed(3);
          return [box.x, top, bottom, box.width];
        },
      ),
    );
  await expect(page.locator('#available')).toHaveText('1 шт.');
  for (const width of [360, 768, 1280, 1920, 390]) {
    await page.setViewportSize({ width, height: 720 });
    const valid = await positions();
    await qty.fill('0');
    await expect(page.locator('#available')).toHaveText('Есть ошибка');
    expect(await positions()).toEqual(valid);
    await qty.fill('1');
    await expect(page.locator('#available')).toHaveText('1 шт.');
    expect(await positions()).toEqual(valid);
  }
  const initial = await positions();
  for (const field of [part, qty, length]) {
    // After resizing, WebKit can fill an offscreen input without scrolling.
    // Start the manual edit in view. Submission below must still reveal errors itself.
    await field.click();
    await expect(field).toBeInViewport();
    await field.fill('-1');
    await placement(page);
    expect(await positions()).toEqual(initial);
  }
  await page.locator('#warehouse summary').click();
  await page.locator('#calculate').click();
  await expect(length).toBeFocused();
  await placement(page);
  expect(await positions()).toEqual(initial);
  await length.fill('2500');
  await page.locator('#calculate').click();
  await expect(qty).toBeFocused();
  await expect(page.locator('.field-tip')).toContainText('целое');
  await qty.fill('1');
  await part.fill('2000');
  await expect(page.locator('.field-tip')).toBeHidden();
  expect(await positions()).toEqual(initial);
  await page.locator('#parts-names').check();
  const label = page.locator('[id="p1.label"]');
  await label.fill('я'.repeat(65));
  await page.locator('#parts-names').uncheck();
  await expect(label).toBeHidden();
  await page.locator('#calculate').click();
  await expect(label).toBeFocused();
  await expect(page.locator('#parts-names')).toBeChecked();
  await expect(page.locator('.field-tip')).toContainText('64');
  const named = await positions();
  await label.fill('Рама');
  await expect(page.locator('.field-tip')).toHaveCount(0);
  expect(await positions()).toEqual(named);
  await label.fill('я'.repeat(65));
  await placement(page);
  await page.locator('#reset').click();
  await expect(page.locator('.field-tip')).toBeHidden();
  await page.locator('#replace').click();
  await expect(page.locator('[aria-invalid],.field-tip')).toHaveCount(0);
});

test('scrolling and deleting a deferred row never leaves a detached hint', async ({ tool: page }) => {
  await page.setViewportSize({ width: 360, height: 620 });
  const data = structuredClone(samples.maximum);
  data.parts[249].length = '1.11';
  await page.addInitScript(
    (draft) => localStorage.setItem('liner-cut:project', JSON.stringify({ version: 1, draft })),
    data,
  );
  await page.goto('./');
  await page.locator('#calculate').click();
  const field = page.locator('[id="p250.length"]');
  await expect(field).toBeFocused();
  await placement(page);
  const tip = page.locator('.field-tip');
  await page.locator('#parts').evaluate((node) => (node.scrollTop = 0));
  await expect(tip).toBeHidden();
  await field.evaluate((node) => node.scrollIntoView({ block: 'center' }));
  await placement(page);
  await page
    .getByLabel('Удалить деталь 250', { exact: true })
    .evaluate((button: HTMLButtonElement) => button.click());
  await expect(field).toHaveCount(0);
  await expect(tip).toHaveCount(0);
  await expect(page.locator('[id="p251.length"]')).toBeFocused();
});

test('import hint stays attached inside dialog and disappears on nested help or close', async ({
  tool: page,
}) => {
  await page.setViewportSize({ width: 360, height: 580 });
  await page.goto('./');
  await page.locator('#parts-paste').click();
  const raw = page.locator('#paste-text');
  await raw.fill('2000\t1');
  await expect(page.locator('#apply')).toBeEnabled();
  const geometry = () =>
    page
      .locator('#importer')
      .evaluate((node) => [
        node.scrollHeight,
        node.clientHeight,
        document.getElementById('apply')!.offsetTop,
      ]);
  const before = await geometry();
  await raw.fill('2000\t0');
  await expect(raw).toHaveAccessibleDescription(/Строка 1/);
  await placement(page);
  expect(await geometry()).toEqual(before);
  await page.keyboard.press('Escape');
  await expect(page.locator('#importer')).toBeVisible();
  await expect(page.locator('.field-tip')).toBeHidden();
  await page.locator('#heading').focus();
  await raw.focus();
  await placement(page);
  await page.locator('[data-help=excel]').click();
  await expect(page.locator('.field-tip')).toBeHidden();
  await page.keyboard.press('Escape');
  await raw.focus();
  await placement(page);
  await page.locator('#importer').evaluate((node: HTMLDialogElement) => node.close());
  await expect(page.locator('.field-tip')).toHaveCount(0);
  await page.locator('#parts-paste').click();
  await expect(raw).not.toHaveAttribute('aria-invalid');
  await expect(raw).toHaveValue('');
});

test('visual viewport resize and pan keep the error above a simulated keyboard', async ({
  tool: page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  const right = page.locator('#kerf');
  await right.fill('1,11');
  await placement(page, 'below');
  // Simulate a keyboard and pan without changing layout viewport or window scroll.
  await right.evaluate((node) => {
    const rect = node.getBoundingClientRect();
    const vv = visualViewport!;
    Object.defineProperties(vv, {
      height: { value: 250, configurable: true },
      width: { value: 340, configurable: true },
      offsetLeft: { value: 20, configurable: true },
      offsetTop: { value: rect.bottom - 230, configurable: true },
    });
    vv.dispatchEvent(new Event('resize'));
  });
  await placement(page, 'above');
  await right.evaluate((node) => {
    Object.defineProperty(visualViewport!, 'offsetTop', {
      value: node.getBoundingClientRect().top - 10,
    });
    visualViewport!.dispatchEvent(new Event('scroll'));
  });
  await placement(page, 'below');
});

test('dismissal lasts only for the current reason and submission reopens advanced settings', async ({
  tool: page,
}) => {
  await page.goto('./');
  const field = page.locator('#start');
  const hint = page.locator('.field-tip');
  await page.locator('#advanced summary').click();
  await field.fill('1');
  await expect(hint).toContainText('не меньше ширины');
  await placement(page);
  await page.keyboard.press('Escape');
  await expect(hint).toBeHidden();
  // Refocusing schedules a new hint. Escape can arrive before its first layout.
  const dismissed = await field.evaluate((node) => {
    node.blur();
    node.focus();
    const key = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    return !node.dispatchEvent(key);
  });
  expect(dismissed).toBe(true);
  await page.evaluate(() => new Promise(requestAnimationFrame));
  await expect(hint).toHaveCount(0);
  await expect(field).toBeFocused();
  await field.fill('1,11');
  await expect(hint).toContainText('один знак');
  await field.fill('1');
  await expect(hint).toContainText('не меньше ширины');
  await page.locator('#advanced summary').click();
  await page.locator('#calculate').click();
  await expect(field).toBeFocused();
  await placement(page);
  await expect(hint).toContainText('не меньше ширины');
});

test('closed trim summary keeps its height when a wider kerf invalidates the trim', async ({
  tool: page,
}) => {
  await page.goto('./');
  const summary = page.locator('#advanced summary');
  const start = page.locator('#start');
  const kerf = page.locator('#kerf');
  await summary.click();
  await start.fill('5');
  await summary.click();
  const geometry = () =>
    page.evaluate(() =>
      ['settings', 'warehouse', 'parts', 'calculate'].map((id) => {
        const rect = document.getElementById(id)!.getBoundingClientRect();
        return [+(rect.y + scrollY).toFixed(3), rect.height];
      }),
    );
  for (const width of [360, 390, 768, 1280, 1920]) {
    await page.setViewportSize({ width, height: 720 });
    for (const scheme of ['light', 'dark']) {
      await page.locator('#' + scheme).click();
      await expect(page.getByText('Торцовка 5 / 0 мм', { exact: false })).toBeVisible();
      const before = await geometry();
      await kerf.fill('6');
      await expect(start).toHaveAttribute('aria-invalid', 'true');
      await expect(page.getByText('Проверьте дополнительные параметры.')).toBeVisible();
      expect(await geometry()).toEqual(before);
      await kerf.fill('3');
      await expect(start).not.toHaveAttribute('aria-invalid');
      await expect(page.getByText('Проверьте дополнительные параметры.')).toBeHidden();
      expect(await geometry()).toEqual(before);
    }
  }
});
