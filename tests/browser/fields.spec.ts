import { test, expect, noOverflow } from './fixtures.ts';

test('native paste validates fields, names and quantities without requesting clipboard reads', async ({
  tool: page,
  context,
}) => {
  await context.grantPermissions(['clipboard-write']);
  await page.addInitScript(() => {
    navigator.clipboard.readText = () => {
      throw Error('Unexpected clipboard read');
    };
  });
  await page.goto('./');
  const paste = async (id: string, text: string) => {
    const field = page.locator('[id="' + id + '"]');
    await page.evaluate((t) => navigator.clipboard.writeText(t), text);
    await field.press('Control+a');
    await field.press('Control+v');
    await expect(field).toHaveValue(text);
  };
  await page.locator('#advanced summary').click();
  await page.locator('#warehouse summary').click();
  await page.locator('#stock-add').click();
  await page.locator('#parts-names').check();
  await page.locator('#stock-names').check();
  for (const [id, value] of Object.entries({
    standard: '6000,5',
    kerf: '3.1',
    start: '4',
    end: '6',
    threshold: '250',
    limit: '5',
    's1.length': '1350',
    's1.quantity': '1',
    's1.label': 'Склад А',
    'p1.length': '123.45',
    'p1.quantity': '3',
    'p1.label': '<b>рама</b>',
  }))
    await paste(id, value);
  await expect(page.locator('[id="p1.length-error"]')).toContainText('один знак');
  await paste('p1.length', '123,4');
  await page.locator('#calculate').click();
  await expect(page.locator('#legend')).toContainText('<b>рама</b>');
  await expect(page.locator('#legend b')).toHaveCount(0);
});

test('plain quantity fields validate whole units and keep manual editing without Clipboard API', async ({
  tool: page,
}) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.goto('./');
  await page.locator('#warehouse summary').click();
  await page.locator('#stock-add').click();
  for (const list of ['parts', 'stock']) {
    const row = page.locator('#' + list + ' .part');
    const field = row.locator('[id$=".quantity"]');
    await expect(row.locator('button')).toHaveCount(1);
    await expect(row.locator('button')).toHaveClass('remove');
    await expect(field).toHaveAttribute('inputmode', 'numeric');
    await expect(row.locator('.suffix')).toHaveText(['мм', 'шт.']);
    for (const text of ['', '0', '-1', '1.2', '1e2', '10001']) {
      await field.fill(text);
      await expect(field).toHaveAttribute('aria-invalid', 'true');
      await expect(field).toHaveAccessibleDescription(/целое число/);
    }
    await field.fill('10000');
    await expect(field).not.toHaveAttribute('aria-invalid');
    await field.fill('2');
  }
  await page.reload();
  for (const list of ['parts', 'stock'])
    await expect(page.locator('#' + list + ' [id$=".quantity"]')).toHaveValue('2');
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
      await expect(page.locator('[data-help=kerf]')).toBeFocused();
      await expect(page.locator('[data-help=kerf]')).toHaveCSS('outline-style', 'solid');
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

test('unobstructed controls and numeric suffixes fit in both lists and settings', async ({
  tool: page,
}) => {
  await page.goto('./');
  await page.locator('#advanced summary').click();
  await page.locator('#warehouse summary').click();
  await page.locator('#stock-add').click();
  for (const list of ['parts', 'stock']) await page.locator('#' + list + '-names').check();
  await page.locator('#editor .unit input').evaluateAll((fields) => {
    for (const node of fields as HTMLInputElement[])
      node.value = node.inputMode === 'numeric' ? '10000' : '999999,9';
  });
  for (const width of [360, 390, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 820 });
    for (const theme of ['light', 'dark']) {
      await page.locator('#' + theme).click();
      await expect(
        page.locator('.control button,.paste-button,[data-slot=paste],#paste-template'),
      ).toHaveCount(0);
      const issues = await page.locator('#editor .control').evaluateAll((nodes) =>
        nodes.flatMap((node) => {
          const field = node.querySelector('input')!;
          const box = field.getBoundingClientRect();
          const unit = node.querySelector('.suffix')?.getBoundingClientRect();
          const control = node.getBoundingClientRect();
          return field.scrollWidth > field.clientWidth ||
            box.width < 65 ||
            box.height < 42 ||
            (unit &&
              (unit.left < box.right - 0.1 ||
                unit.right > control.right - 5 ||
                Math.abs(unit.top + unit.height / 2 - box.top - box.height / 2) > 1))
            ? [field.id]
            : [];
        }),
      );
      expect(issues).toEqual([]);
      await noOverflow(page);
    }
  }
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
        const colours = ['strong', 'error'].map(token);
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
    const [focus, error] = initial.colours;
    expect(initial.border).toBe('rgba(0, 0, 0, 0)');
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
    await expect(page.locator('[data-help=kerf]')).toBeFocused();
    await check(error, 1);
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
  await expect(page.locator('[data-help=kerf]')).toBeFocused();
  await expect(page.locator('[data-help=kerf]')).toHaveCSS('outline-style', 'solid');
});

test('both editors keep neutral cards aligned through errors, focus and keyboard deletion', async ({
  tool: page,
}) => {
  await page.goto('./');
  await page.locator('#warehouse summary').click();
  await page.locator('#stock-add').click();
  for (const list of ['parts', 'stock']) {
    const add = page.locator('#' + list + '-add');
    await add.click();
    const rows = page.locator('#' + list + ' .part');
    const remove = rows.first().getByRole('button', {
      name: list === 'parts' ? 'Удалить деталь 1' : 'Удалить остаток 1',
    });
    await expect(remove).toHaveText('×');
    await expect(remove).toHaveCSS('user-select', 'none');
    const input = rows.first().locator('input').first();
    await expect(input).not.toHaveCSS('user-select', 'none');
    const geometry = () =>
      rows.evaluateAll((nodes) =>
        nodes.map((row) => {
          const rect = (s: string) => row.querySelector(s)!.getBoundingClientRect();
          const card = row.getBoundingClientRect();
          const add = row.closest('.panel')!.querySelector('.actions button')!.getBoundingClientRect();
          const center = (s: string) => rect(s).top + rect(s).height / 2;
          const unit = rect('.unit');
          const track = rect('.meter');
          // Firefox rounds viewport coordinates independently when the page scrolls.
          const px = (...values: number[]) => values.map((n) => +n.toFixed(3));
          return {
            gap: row.previousElementSibling
              ? px(card.top - row.previousElementSibling.getBoundingClientRect().bottom)[0]
              : null,
            button: px(rect('.remove').width, rect('.remove').height),
            edges: px(card.left - add.left, card.right - add.right, add.height),
            padding: px(unit.left - card.left, card.right - track.right, card.bottom - track.bottom),
            centers: px(
              center('.dot') - center('.quantity-title'),
              center('.remove') - center('.unit'),
            ).map(Math.abs),
            size: px(unit.width, unit.height, rect('input').height, card.height),
            surfaces: new Set(
              [row.closest('.panel')!, row, row.querySelector('.unit')!].map(
                (el) => getComputedStyle(el).backgroundColor,
              ),
            ).size,
          };
        }),
      );
    for (const width of [360, 844, 1280]) {
      await page.setViewportSize({ width, height: width === 844 ? 390 : 800 });
      for (const theme of ['light', 'dark']) {
        await page.locator('#' + theme).click();
        await expect(rows.first()).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        const before = await geometry();
        expect(before.map((row) => row.gap)).toEqual([null, 8]);
        for (const row of before) {
          expect(row.button).toEqual([36, 40]);
          expect(row.edges).toEqual([0, 0, 44]);
          expect(row.padding).toEqual([8, 8, 8]);
          expect(row.centers.every((n) => n < 0.1)).toBe(true);
          expect(row.size.slice(1, 3)).toEqual([44, 42]);
          expect(row.surfaces).toBe(3);
        }
        await input.fill('1,23');
        await expect(input).toHaveAttribute('aria-invalid', 'true');
        expect(await geometry()).toEqual(before);
        await input.selectText();
        await page.keyboard.insertText('100');
        await expect(input).toHaveValue('100');
        await page.mouse.move(0, 0);
        for (const hover of [false, true]) {
          if (hover) await remove.hover();
          // Measure the visible ink, excluding the rounded edges of the hover background.
          const png = await remove.screenshot();
          const offset = await page.evaluate(
            async (src) => {
              const image = new Image();
              image.src = src;
              await image.decode();
              const canvas = document.createElement('canvas');
              const ctx = canvas.getContext('2d')!;
              ctx.drawImage(image, 0, 0);
              const { width, height } = image;
              const { data } = ctx.getImageData(0, 0, width, height);
              let mass = 0,
                moment = 0;
              for (let y = 8; y < height - 8; y++) {
                const start = 4 * y * width;
                for (let x = 8; x < width - 8; x++) {
                  const contrast = Math.abs(data[start + 4 * x] - data[start + 4 * 4]);
                  mass += contrast;
                  moment += contrast * (y + 0.5 - height / 2);
                }
              }
              return Math.abs(moment / mass);
            },
            'data:image/png;base64,' + png.toString('base64'),
          );
          expect(offset).toBeLessThan(1);
        }
        await remove.focus();
        expect(await geometry()).toEqual(before);
      }
    }
    await remove.press('Enter');
    await expect(rows).toHaveCount(1);
    await expect(rows.first().locator('input').first()).toBeFocused();
  }
});
