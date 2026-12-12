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
  await expect(page.locator('[id="p1.length-range"]')).toHaveValue('123.4');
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

test('every dimension keeps exact tenths and contextual bounds without solving on edit', async ({
  tool: page,
}) => {
  let jobs = 0;
  page.on('worker', () => jobs++);
  await page.goto('./');
  await page.locator('#advanced summary').click();
  await page.locator('#warehouse summary').click();
  await page.locator('#stock-add').click();
  const field = (id: string) => page.locator('[id="' + id + '"]');
  const range = (id: string) => field(id + '-range');
  await expect(page.getByRole('slider')).toHaveCount(7);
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
    await expect(range(id)).toHaveValue(value + '.1');
    await expect(range(id)).toHaveAttribute('step', '0.1');
    await range(id).press('ArrowRight');
    await expect(field(id)).toHaveValue(value + ',2');
  }
  await expect(range('kerf')).toHaveAttribute('max', '10');
  await expect(range('standard')).toHaveAttribute('max', '12000');
  await field('s1.length').fill('13500,5');
  await expect(range('p1.length')).toHaveAttribute('max', '13500.5');
  await field('p1.length').fill('9100.3');
  await field('s1.length').fill('1000');
  await field('standard').fill('4000');
  await expect(range('p1.length')).toHaveAttribute('max', '9100.3');
  await expect(field('p1.length')).toHaveValue('9100.3');
  await expect(field('p1.length')).toHaveAttribute('aria-invalid', 'true');
  await range('p1.length').press('ArrowLeft');
  await expect(field('p1.length')).toHaveValue('9100,2');
  await field('standard').fill('1000000');
  await expect(range('standard')).toHaveValue('1000000');
  await range('standard').press('ArrowLeft');
  await expect(field('standard')).toHaveValue('999999,9');
  await field('threshold').fill('0.01');
  await expect(field('threshold')).toHaveAttribute('aria-invalid', 'true');
  await field('standard').fill('3000');
  await expect(field('threshold')).toHaveValue('0.01');
  await range('p1.length').press('Home');
  await expect(field('p1.length')).toHaveValue('0,1');
  await range('kerf').press('Home');
  await expect(field('kerf')).toHaveValue('0');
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
        const rect = (id: string) => document.getElementById(id)!.getBoundingClientRect();
        return [
          ['standard', 'kerf'],
          ['start', 'end'],
          ['threshold', 'limit'],
        ].map(([a, b]) => {
          const top = rect(a).top;
          const next = document
            .querySelector(
              a === 'standard' ? '#advanced summary' : a === 'start' ? '#threshold' : '#mode',
            )!
            .getBoundingClientRect();
          const errors = [a, b].map((id) => rect(id + '-error')).filter((e) => e.height > 0);
          return {
            delta: top - rect(b).top,
            fits: errors.every((e) => e.top >= rect(a + '-range').bottom && e.bottom <= next.top),
          };
        });
      });
    const check = async () => {
      await page.evaluate(() => new Promise(requestAnimationFrame));
      expect(await geometry()).toEqual(Array(3).fill({ delta: 0, fits: true }));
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
      await expect(page.locator('#standard-error')).toBeVisible();
      await check();
      await page.locator('#kerf').fill('3,55');
      await page.locator('#start').fill('-1');
      await page.locator('#limit').fill('-1');
      await expect(page.locator('.field .error:visible')).toHaveCount(4);
      await check();
      await left.fill('6000');
      await expect(page.locator('#standard-error')).toBeHidden();
      await check();
      await page.locator('#kerf').fill('3');
      await page.locator('#start').fill('0');
      await page.locator('#limit').fill('');
      await expect(page.locator('.field .error:visible')).toHaveCount(0);
      await check();
    }
  });
}

test('warehouse preview and both thumbs share the longest valid scale while adjusting it', async ({
  tool: page,
}) => {
  await page.goto('./');
  await page.locator('#warehouse summary').click();
  await page.locator('#stock-add').click();
  await page.getByLabel('Длина остатка 1', { exact: true }).fill('8000');
  await page.locator('#stock-add').click();
  await page.getByLabel('Длина остатка 2', { exact: true }).fill('4000');
  const a = page.locator('[id="s1.length-range"]');
  const b = page.locator('[id="s2.length-range"]');
  await expect(b).toHaveAttribute('max', '8000');
  await expect(page.locator('#s2-meter')).toHaveCSS('display', 'block');
  expect(await page.locator('#s2-meter').evaluate((el) => el.style.width)).toBe('50%');
  await a.press('ArrowLeft');
  await expect(a).toHaveValue('7999.9');
  await expect(a).toHaveAttribute('max', '8000');
  await a.press('ArrowRight');
  await expect(a).toHaveValue('8000');
  await b.press('ArrowRight');
  await expect(page.getByLabel('Длина остатка 2', { exact: true })).toHaveValue('4000,1');
});
