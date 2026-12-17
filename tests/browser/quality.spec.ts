import { test, expect, noOverflow, opened, enterRows } from './fixtures.ts';

for (const touch of [true, false]) {
  test.describe(touch ? 'touch' : 'mouse', () => {
    test.use({ hasTouch: touch, viewport: { width: touch ? 360 : 1280, height: 840 } });
    test('stable selection from long labels to reset, including actual hint and report positions', async ({
      tool: page,
    }) => {
      const long = 'Профиль ' + 'Ш'.repeat(56);
      await page.goto('./');
      await enterRows(page, 'parts', [
        ['1250', '2', long],
        ['1250', '1', 'Балка'],
      ]);
      await page.locator('#calculate').click();
      await page.locator('#details > summary').click();
      await page.locator('#list summary').click();
      await expect(page.locator('#list tbody tr')).toHaveCount(3);
      const geometry = () =>
        page
          .locator(
            '#result,#selection,#map .cutbar,#legend,#legend button,#details,#list tr,#print,#csv,.part',
          )
          .evaluateAll((nodes) =>
            nodes.map((node) => {
              const { x, y, width, height } = node.getBoundingClientRect();
              return [x, y + scrollY, width, height].map((n) => +n.toFixed(2));
            }),
          );
      const key = page.locator('#legend button').first();
      const visual = () =>
        key.evaluate((n) => [
          getComputedStyle(n, '::before').backgroundColor,
          getComputedStyle(n).textDecorationLine,
        ]);
      const press = () => (touch ? key.tap() : key.click());
      for (const scheme of ['light', 'dark']) {
        await page.locator('#' + scheme).click();
        const original = await geometry();
        const initial = await visual();
        if (!touch) {
          await key.hover();
          expect(await visual()).not.toEqual(initial);
          await page.mouse.down();
          expect(await key.evaluate((n) => getComputedStyle(n).filter)).not.toBe('none');
          await page.mouse.up();
        } else await press();
        const selected = await visual();
        expect(selected[1]).toBe('underline');
        await expect(key).toHaveAttribute('aria-pressed', 'true');
        await expect(page.locator('#selection')).toContainText(long);
        await expect(page.locator('#selection')).toContainText('1 250 мм × 2 шт.');
        await expect(page.locator('#list tr.active')).toHaveCount(2);
        await expect(page.locator('#map button.active')).toHaveCount(2);
        await expect(page.locator('.part.active')).toHaveCount(1);
        expect(
          await page.locator('.part.active').evaluate((n) => {
            const row = n.getBoundingClientRect();
            const title = n.closest('section')!.querySelector('.heading')!.getBoundingClientRect();
            return [row.left - title.left, row.right - title.right];
          }),
        ).toEqual([0, 0]);
        expect(await geometry()).toEqual(original);
        await press();
        await expect(key).toHaveAttribute('aria-pressed', 'false');
        expect(await visual()).not.toEqual(selected);
        if (touch) expect(await visual()).toEqual(initial);
        await expect(page.locator('.active')).toHaveCount(0);
        await expect(page.locator('#selection')).toHaveText('Нажмите на деталь, чтобы выделить её');
        expect(await geometry()).toEqual(original);
        await key.focus();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Shift+Tab');
        await expect(key).toBeFocused();
        await page.keyboard.press('Space');
        await expect(key).toHaveCSS('outline-style', 'solid');
        await page.locator('#map [data-part=p2]').press('Enter');
        await expect(page.locator('#selection')).toContainText('Деталь №2 · Балка');
        expect(await geometry()).toEqual(original);
        await page.locator('#legend button').last().press('Enter');
        expect(await geometry()).toEqual(original);
        await noOverflow(page);
      }
    });
  });
}

test.describe('theme and tap feedback', () => {
  test.use({ reducedMotion: 'no-preference', hasTouch: true, viewport: { width: 390, height: 844 } });
  test('ten immediate theme cycles update tokens, interaction surfaces and dialog colors', async ({
    tool: page,
    browserName,
  }) => {
    await opened(page);
    await page.locator('#advanced summary').click();
    await page.locator('#legend button').first().tap();
    const samples = await page.evaluate(() => {
      const css = (s: string) => getComputedStyle(document.querySelector(s)!);
      const controls = [
        'body',
        '.panel',
        '.control',
        '#parts-add',
        '#stock-add',
        'summary',
        '.mode-card',
        '#help',
        '#confirmation',
        '.illustration',
        '.metric',
        '#legend button',
        '.cutbar',
        '.field .unit',
      ];
      const read = () => controls.map((s) => css(s).backgroundColor);
      const light = read();
      document.getElementById('dark')!.click();
      const dark = read();
      const mismatch = [];
      for (let i = 0; i < 20; i++) {
        document.getElementById(i % 2 ? 'dark' : 'light')!.click();
        const expected = i % 2 ? dark : light;
        mismatch.push(...read().flatMap((v, j) => (v === expected[j] ? [] : [controls[j]])));
      }
      const blue = Array.from(document.querySelectorAll('button,a,summary,label,input,textarea,select'))
        .filter(
          (n) =>
            getComputedStyle(n).getPropertyValue('-webkit-tap-highlight-color') !== 'rgba(0, 0, 0, 0)',
        )
        .map((n) => n.tagName);
      return {
        changes: controls.filter((s, i) => s !== '#legend button' && dark[i] === light[i]),
        mismatch,
        blue,
      };
    });
    expect(samples.changes).toEqual([]);
    expect(samples.mismatch).toEqual([]);
    if (browserName !== 'firefox') expect(samples.blue).toEqual([]);
    await expect(page.locator('#legend button').first()).toHaveAttribute('aria-pressed', 'true');
  });
});

test('metrics center content with large totals and larger type, diagrams share a physical scale', async ({
  tool: page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('./');
  await page.locator('#advanced summary').click();
  await page.locator('[data-help=mode]').click();
  const cases = page.locator('.comparison-case');
  await expect(cases).toHaveCount(2);
  await expect(cases.first()).toContainText('Полезный остаток 497 мм');
  await expect(cases.last()).toContainText('Короткий отход 97 мм');
  for (const [i, rest, untouched] of [
    [0, 497, 1600],
    [1, 97, 2000],
  ]) {
    const ratios = await cases.nth(i).evaluate((n) => {
      const w = n.querySelector('.example-bar')!.getBoundingClientRect().width;
      return [...n.querySelectorAll('.example-bar > *, .untouched')].map((e) =>
        Math.round((e.getBoundingClientRect().width * 2000) / w),
      );
    });
    expect(ratios).toEqual([1500, 3, rest, untouched]);
  }
  await page.locator('#help-close').click();
  await page.locator('#standard').fill('1000000');
  await page.locator('[id="p1.length"]').fill('500000,1');
  await page.locator('[id="p1.quantity"]').fill('98');
  await page.locator('#calculate').click();
  await expect(page.locator('#buy')).toHaveText('98 шт.');
  await expect(page.locator('#left')).toHaveText('48 999 696,2 мм');
  await page.addStyleTag({
    content: 'html {font-size:125%} body {font-family:"DejaVu Sans", sans-serif;}',
  });
  for (const width of [360, 390, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (const theme of ['dark', 'light']) {
      await page.locator('#' + theme).click();
      const bounds = await page.locator('.metric').evaluateAll((cards) =>
        cards.map((card) => {
          const rect = card.getBoundingClientRect();
          const content = Array.from(card.children)
            .map((c) => c.getBoundingClientRect())
            .filter((r) => r.height > 0);
          const offset = Math.abs(rect.top + rect.bottom - content[0].top - content.at(-1)!.bottom);
          const aligned = content.every((r) => Math.abs(rect.left + rect.right - r.left - r.right) < 1);
          return [
            Math.round(rect.width),
            rect.height,
            offset < 1,
            aligned,
            card.scrollWidth <= card.clientWidth,
          ];
        }),
      );
      for (const row of bounds) expect(row).toEqual([bounds[0][0], bounds[0][1], true, true, true]);
      await noOverflow(page);
    }
  }
});

for (const touch of [false, true]) {
  test.describe(touch ? 'mobile touch' : 'desktop mouse', () => {
    test.use({ hasTouch: touch, viewport: { width: touch ? 360 : 1280, height: 800 } });
    test('brand selection stays local and text actions keep their padding and focus', async ({
      tool: page,
    }) => {
      await opened(page);
      const selection = () => page.evaluate(() => getSelection()?.toString().trim());
      const header = page.getByRole('banner');
      await expect(header.locator('.brand')).toHaveText('Liner Cut');
      await expect(header.getByRole('button')).toHaveCount(2);
      for (const selector of ['.brand', '.sub', '[data-slot=mark]']) {
        const node = header.locator(selector);
        await expect(node).toHaveCSS('user-select', 'none');
        if (touch && selector === '.sub') continue;
        if (touch) await node.tap();
        else await node.dblclick();
        expect(await selection()).toBe('');
      }
      const result = page.locator('#consumed');
      await expect(result).not.toHaveCSS('user-select', 'none');
      if (!touch) {
        await result.dblclick({ position: { x: 12, y: 9 } });
        expect(await selection()).toBeTruthy();
      }
      for (const scheme of ['light', 'dark']) {
        const theme = page.locator('#' + scheme);
        if (touch) await theme.tap();
        else await theme.click();
        await expect(theme).toHaveAttribute('aria-pressed', 'true');
        const clear = page.getByRole('button', { name: 'Очистить проект' });
        await clear.scrollIntoViewIfNeeded();
        const before = await clear.boundingBox();
        await expect(clear).toHaveCSS('padding', '8px 14px');
        await expect(clear).toHaveCSS('border-radius', '10px');
        expect(before!.height).toBeGreaterThanOrEqual(44);
        await page.locator('#calculate').press('Tab');
        await expect(clear).toBeFocused();
        await expect(clear).toHaveCSS('outline-style', 'solid');
        expect(await clear.boundingBox()).toEqual(before);
        if (touch) await clear.tap();
        else {
          await clear.hover();
          await expect(clear).toHaveCSS('text-decoration-line', 'underline');
          expect(await clear.boundingBox()).toEqual(before);
          await page.mouse.down();
          expect(await clear.boundingBox()).toEqual(before);
          await page.mouse.up();
        }
        await expect(page.locator('#keep')).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(clear).toBeFocused();
        await page.locator('[data-help=material]').click();
        const text = page.locator('#tip-material p');
        await expect(text).not.toHaveCSS('user-select', 'none');
        if (!touch) {
          await text.dblclick({ position: { x: 12, y: 9 } });
          expect(await selection()).toBeTruthy();
        }
        const action = page.getByRole('button', { name: 'Открыть руководство по шагам' });
        const rect = await action.boundingBox();
        expect(rect!.height).toBeGreaterThanOrEqual(44);
        await expect(action).toHaveCSS('padding', '8px 14px');
        await expect(action).toHaveCSS('border-radius', '10px');
        await page.locator('#help-close').press('Tab');
        await expect(action).toBeFocused();
        await expect(action).toHaveCSS('outline-style', 'solid');
        expect(await action.boundingBox()).toEqual(rect);
        if (touch) await action.tap();
        else {
          await action.hover();
          await expect(action).toHaveCSS('text-decoration-line', 'underline');
          expect(await action.boundingBox()).toEqual(rect);
          await page.mouse.down();
          await expect(action).not.toHaveCSS('filter', 'none');
          expect(await action.boundingBox()).toEqual(rect);
          await page.mouse.up();
        }
        await expect(page.locator('#step-title')).toContainText('1 из 5');
        await page.keyboard.press('Escape');
      }
      const input = page.locator('#standard');
      await input.selectText();
      await page.keyboard.insertText('3000');
      await expect(input).toHaveValue('3000');
      await noOverflow(page);
    });
  });
}
