import { test, expect, noOverflow } from './fixtures.ts';

test('paste is explicit, local and validated across fields, quantity, names and TSV', async ({
  tool: page,
  context,
}) => {
  await context.grantPermissions(['clipboard-write', 'clipboard-read']);
  await page.goto('./');
  const write = (text: string) => page.evaluate((t) => navigator.clipboard.writeText(t), text);
  const paste = (name: string) =>
    page.getByRole('button', { name: 'Вставить из буфера обмена — ' + name, exact: true });
  await write('123.45');
  const length = paste('Длина детали 1');
  await expect(length).toHaveAttribute('title', /Вставить/);
  await expect(length).not.toContainText('Вставить');
  await length.press('Enter');
  await expect(page.locator('[id="p1.length-error"]')).toContainText('один знак');
  await write('123,4\r\n');
  await length.click();
  await expect(page.locator('[id="p1.length"]')).toHaveValue('123,4');
  await write('3');
  await paste('Количество детали 1').click();
  await expect(page.getByLabel('Количество детали 1', { exact: true })).toHaveValue('3');
  await page.locator('#parts-names').check();
  await write('<b>рама</b>');
  await paste('Название детали 1').click();
  await page.locator('#calculate').click();
  await expect(page.locator('#legend')).toContainText('<b>рама</b>');
  await expect(page.locator('#legend b')).toHaveCount(0);
  await write('2\n3');
  await paste('Ширина пропила').click();
  await expect(page.locator('#kerf')).toHaveValue('3');
  await expect(page.locator('.paste-note')).toContainText('ячейку');
  await page.locator('#parts-paste').click();
  await write('1800\t2');
  await paste('Таблица').click();
  await expect(page.locator('#apply')).toBeEnabled();
  await write('9'.repeat(100001));
  await paste('Таблица').click();
  await expect(page.locator('#paste-error')).toContainText('100 000');
  await expect(page.locator('#apply')).toBeDisabled();
  await expect(page.locator('#paste-text')).toHaveValue('1800\t2');
});

test('missing or denied Clipboard API preserves content and stale reads never win', async ({
  tool: page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }),
  );
  await page.goto('./');
  const paste = page.locator('#editor .paste-button').first();
  const field = page.locator('#standard');
  await paste.click();
  await expect(page.locator('.paste-note')).toContainText('вручную');
  await expect(field).toBeFocused();
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        readText: async () => {
          throw new DOMException('Denied', 'NotAllowedError');
        },
      },
    }),
  );
  await paste.press('Enter');
  await expect(page.locator('.paste-note')).toContainText('Нет доступа');
  await expect(field).toHaveValue('6000');
  await page.evaluate(() => {
    navigator.clipboard.readText = () =>
      new Promise((resolve) =>
        window.addEventListener('resolve-read', () => resolve('25'), { once: true }),
      );
  });
  await paste.click();
  await field.fill('5100');
  await page.evaluate(() => window.dispatchEvent(new Event('resolve-read')));
  await expect(field).toHaveValue('5100');
  await expect(page.locator('.paste-note')).toHaveCount(0);
});

test('every dimension keeps exact tenths and manual limits without solving on edit', async ({
  tool: page,
}) => {
  let jobs = 0;
  page.on('worker', () => jobs++);
  await page.goto('./');
  await page.locator('#advanced summary').click();
  await page.locator('#warehouse summary').click();
  await page.locator('#stock-add').click();
  const field = (id: string) => page.locator('[id="' + id + '"]');
  await expect(page.locator('input[type=range], [role=slider]')).toHaveCount(0);
  for (const [id, value] of Object.entries({
    standard: 6000,
    kerf: 3,
    start: 5,
    end: 6,
    threshold: 200,
    'p1.length': 1234,
    's1.length': 1200,
  })) {
    await field(id).fill(value + '.1');
    await expect(field(id)).toHaveValue(value + '.1');
    await field(id).fill(value + ',2');
    await expect(field(id)).toHaveValue(value + ',2');
    await expect(field(id)).toHaveAttribute('inputmode', 'decimal');
  }
  await expect(page.locator('[aria-invalid=true]')).toHaveCount(0);
  await field('s1.length').fill('13500,5');
  await field('p1.length').fill('9100.3');
  await field('s1.length').fill('1000');
  await field('standard').fill('4000');
  await expect(field('p1.length')).toHaveValue('9100.3');
  await expect(field('p1.length')).toHaveAttribute('aria-invalid', 'true');
  await field('standard').fill('1000000');
  await expect(field('p1.length')).not.toHaveAttribute('aria-invalid');
  await expect(field('standard')).toHaveValue('1000000');
  await field('standard').fill('999999,9');
  await expect(field('standard')).toHaveValue('999999,9');
  await field('threshold').fill('0.01');
  await expect(field('threshold')).toHaveAttribute('aria-invalid', 'true');
  await field('standard').fill('3000');
  await expect(field('threshold')).toHaveValue('0.01');
  await field('p1.length').fill('0,1');
  await field('kerf').fill('0');
  await expect(field('p1.length')).not.toHaveAttribute('aria-invalid');
  await expect(field('kerf')).not.toHaveAttribute('aria-invalid');
  await field('limit').fill('1,2');
  await expect(field('limit')).toHaveAttribute('aria-invalid', 'true');
  expect(jobs).toBe(0);
});

for (const width of [360, 390, 768, 1280, 1920]) {
  test('paired errors, keyboard focus and layout at ' + width, async ({ tool: page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto('./');
    await page.locator('#advanced summary').click();
    const geometry = () =>
      page.evaluate(() => {
        const box = (el: Element) => {
          const { x, y, width, height } = el.getBoundingClientRect();
          return [x, y + window.scrollY, width, height];
        };
        return [
          ...document.querySelectorAll('.field .control'),
          ...document.querySelectorAll('#advanced summary, #mode, #warehouse, .order, #calculate'),
        ].map(box);
      });
    const initial = await geometry();
    for (const i of [0, 2, 4]) expect(initial[i][1]).toBe(initial[i + 1][1]);
    const check = async () => {
      await page.evaluate(() => new Promise(requestAnimationFrame));
      expect(await geometry()).toEqual(initial);
      await noOverflow(page);
    };
    for (const theme of ['light', 'dark']) {
      await page.locator('#' + theme).click();
      const left = page.locator('#standard');
      const control = page.locator('.field .control').first();
      const before = await control.boundingBox();
      const color = await control.evaluate((el) => getComputedStyle(el).borderTopColor);
      await left.focus();
      expect(await control.evaluate((el) => getComputedStyle(el).borderTopColor)).not.toBe(color);
      await expect(left).toHaveCSS('outline-style', 'none');
      await left.press('Tab');
      await expect(control.locator('button')).toBeFocused();
      await expect(control.locator('button')).toHaveCSS('outline-style', 'solid');
      const after = await control.boundingBox();
      expect([after!.width, after!.height]).toEqual([before!.width, before!.height]);
      await left.fill('0');
      await expect(left).toHaveAccessibleDescription(/один знак/);
      await expect(page.locator('.field-tip')).toBeVisible();
      await check();
      await page.locator('#kerf').fill('3,55');
      await page.locator('#start').fill('-1');
      await page.locator('#limit').fill('-1');
      await expect(page.locator('.field [aria-invalid=true]')).toHaveCount(4);
      await expect(page.locator('.field-tip')).toHaveCount(1);
      await expect(page.locator('.field-tip')).toContainText('целое');
      await check();
      await left.fill('6000');
      await expect(page.locator('#standard-error')).toBeEmpty();
      await expect(page.locator('.field-tip')).toHaveCount(0);
      await check();
      await page.locator('#kerf').fill('3');
      await page.locator('#start').fill('0');
      await page.locator('#limit').fill('');
      await expect(page.locator('.field [aria-invalid]')).toHaveCount(0);
      await expect(page.locator('.field-tip')).toHaveCount(0);
      await check();
    }
  });
}

test('warehouse preview and parts keep a shared scale without interactive handles', async ({
  tool: page,
}) => {
  await page.goto('./');
  await page.locator('#warehouse summary').click();
  await page.locator('#stock-add').click();
  await page.getByLabel('Длина остатка 1', { exact: true }).fill('8000');
  await page.locator('#stock-add').click();
  await page.getByLabel('Длина остатка 2', { exact: true }).fill('4000');
  await page.getByLabel('Длина детали 1', { exact: true }).fill('2000');
  const proportion = (id: string) =>
    page.locator('#' + id + '-meter').evaluate((meter) => {
      const rect = meter.getBoundingClientRect();
      return rect.height > 0 ? rect.width / meter.parentElement!.getBoundingClientRect().width : 0;
    });
  await expect.poll(() => proportion('s2')).toBeCloseTo(0.5);
  expect(await proportion('p1')).toBeCloseTo(0.25);
  await page.getByLabel('Длина остатка 1', { exact: true }).fill('5000');
  await expect.poll(() => proportion('s2')).toBeCloseTo(2 / 3);
  expect(await proportion('p1')).toBeCloseTo(1 / 3);
  await expect(page.locator('.preview :is(input, button, [tabindex])')).toHaveCount(0);
});

test('paste stays transparent and centred inside all controls even during activation', async ({
  tool: page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        readText: async () => {
          document.body.dataset.read = 'yes';
          return '42';
        },
      },
    });
  });
  await page.goto('./');
  await page.locator('#advanced summary').click();
  await page.locator('#warehouse summary').click();
  await page.locator('#stock-add').click();
  for (const list of ['stock', 'parts']) await page.locator('#' + list + '-names').check();
  for (const width of [360, 390, 768, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    for (const theme of ['light', 'dark']) {
      await page.locator('#' + theme).click();
      for (const scope of ['#editor', '#importer']) {
        if (scope === '#importer') await page.locator('#parts-paste').click();
        const all = page.locator(scope + ' .paste-button');
        await expect(all).toHaveCount(scope === '#editor' ? 12 : 1);
        expect(
          await all.evaluateAll((buttons) =>
            buttons.every((button) => {
              const parent = button.parentElement!;
              const rect = parent.getBoundingClientRect();
              const icon = button.querySelector('[data-slot=paste]')!.getBoundingClientRect();
              const box = button.getBoundingClientRect();
              const style = getComputedStyle(button);
              const field = parent.querySelector('input,textarea')!;
              const input = field.getBoundingClientRect();
              const textEnd = input.right - parseFloat(getComputedStyle(field).paddingRight);
              // Adjacent flex item edges differ by ~0.00002px in Firefox.
              const epsilon = 0.001;
              const suffix = parent.querySelector('.suffix')?.getBoundingClientRect();
              return (
                button.ariaLabel?.startsWith('Вставить') &&
                style.backgroundColor === 'rgba(0, 0, 0, 0)' &&
                style.borderWidth === '0px' &&
                box.width >= 32 &&
                box.height >= 40 &&
                box.right < rect.right &&
                box.top > rect.top &&
                box.bottom < rect.bottom &&
                icon.width === 18 &&
                icon.height === 18 &&
                Math.abs(icon.top + icon.bottom - rect.top - rect.bottom) < 1 &&
                Math.abs(icon.left + icon.right - box.left - box.right) < 1 &&
                input.width > 0 &&
                input.right <= box.left + epsilon &&
                (!suffix ||
                  (textEnd + 2 < suffix.left &&
                    input.right <= suffix.left + epsilon &&
                    suffix.right <= box.left + epsilon))
              );
            }),
          ),
        ).toBe(true);
        if (scope === '#importer') await page.locator('#dismiss').click();
      }
    }
  }
  for (const scope of ['.unit', '.qty', '.label', '.clipboard-text']) {
    if (scope === '.clipboard-text') await page.locator('#parts-paste').click();
    const paste = page.locator(scope + ' .paste-button').first();
    const transparent = async () => {
      await expect(paste).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await expect(paste).toHaveCSS('background-image', 'none');
      await expect(paste).toHaveCSS('box-shadow', 'none');
    };
    await paste.focus();
    await transparent();
    await paste.hover();
    await transparent();
    await page.mouse.down();
    await transparent();
    await expect(page.locator('body')).not.toHaveAttribute('data-read');
    await page.mouse.move(0, 0);
    await page.mouse.up();
  }
  await page.locator('#importer .paste-button').press('Enter');
  await expect(page.locator('#paste-text')).toHaveValue('42');
});

test('one inset field contour with error priority and forced colour focus', async ({ tool: page }) => {
  await page.goto('./');
  for (const theme of ['light', 'dark']) {
    await page.locator('#' + theme).click();
    const field = page.locator('#standard');
    const control = page.locator('.field .control').first();
    const state = () =>
      control.evaluate((node) => {
        const css = getComputedStyle(node);
        const probe = document.createElement('span');
        node.append(probe);
        const token = (name: string) => {
          probe.style.color = 'var(--' + name + ')';
          return getComputedStyle(probe).color;
        };
        const colours = ['control', 'strong', 'error'].map(token);
        probe.remove();
        const { width, height } = node.getBoundingClientRect();
        return {
          colours,
          border: css.borderColor,
          shadow: css.boxShadow,
          outline: css.outlineStyle,
          width,
          height,
        };
      });
    const initial = await state();
    const [normal, focus, error] = initial.colours;
    expect(initial.border).toBe(normal);
    expect(initial.shadow).toBe('none');
    const check = async (colour: string, depth: number) => {
      const st = await state();
      expect(st.border).toBe(colour);
      expect(st.shadow).toContain(colour);
      expect(st.shadow.match(/inset/g)).toHaveLength(1);
      expect(st.shadow).toContain('0px 0px 0px ' + depth + 'px');
      expect(st.outline).toBe('none');
      expect([st.width, st.height]).toEqual([initial.width, initial.height]);
    };
    await field.focus();
    await check(focus, 2);
    await field.fill('0');
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await check(error, 3);
    await field.press('Tab');
    await expect(control.locator('button')).toBeFocused();
    await check(error, 3);
    await page.locator('#kerf').focus();
    await check(error, 1);
    await field.fill('6000');
    await expect(field).not.toHaveAttribute('aria-invalid');
    await check(focus, 2);
  }
  await page.emulateMedia({ forcedColors: 'active' });
  const control = page.locator('.field .control').first();
  await page.locator('#standard').fill('0');
  await expect(control).toHaveCSS('border-style', 'dashed');
  await expect(control).toHaveCSS('outline-offset', '-3px');
  await page.keyboard.press('Tab');
  await expect(control.locator('button')).toBeFocused();
  await expect(control.locator('button')).toHaveCSS('outline-style', 'solid');
});
