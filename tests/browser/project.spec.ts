import { test, expect, opened, reset, enterRows } from './fixtures.ts';

test('first visit, unfinished restore, protected reset and cleared reload', async ({ tool: page }) => {
  let jobs = 0;
  page.on('worker', () => jobs++);
  await page.goto('./');
  const first = page.getByLabel('Длина детали 1', { exact: true });
  await expect(page.locator('#standard')).toHaveValue('6000');
  await expect(page.locator('#kerf')).toHaveValue('3');
  await expect(page.locator('#sample,#example')).toHaveCount(0);
  await expect(page.getByText('Загрузить пример')).toHaveCount(0);
  await expect(first).toHaveValue('');
  await expect(page.getByLabel('Количество детали 1', { exact: true })).toHaveValue('1');
  await page.locator('#kerf').fill('4');
  await page.reload();
  await expect(page.locator('#kerf')).toHaveValue('4');
  await expect(page.locator('[aria-invalid=true]')).toHaveCount(0);
  await expect(page.locator('#output')).toBeHidden();
  expect(jobs).toBe(0);
  await page.locator('#calculate').press('Enter');
  await expect(first).toBeFocused();
  await expect(first).toHaveAttribute('aria-invalid', 'true');
  await first.fill('1234,5');
  const trigger = page.locator('#reset');
  await trigger.press('Enter');
  await expect(page.locator('#keep')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(first).toHaveValue('1234,5');
  await page.reload();
  await expect(page.locator('#output')).toBeVisible();
  await expect(first).toHaveValue('1234,5');
  await expect(page.locator('#buy')).toHaveText('1 шт.');
  await first.fill('1375');
  await reset(page);
  await page.reload();
  await expect(first).toHaveValue('');
  await expect(page.locator('#kerf')).toHaveValue('3');
  await expect(page.locator('#parts .part')).toHaveCount(1);
  await expect(page.locator('#output')).toBeHidden();
  await expect(page.locator('[aria-invalid=true]')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('liner-cut:project'))).toBeNull();
});

test('visible numbers follow order and surviving IDs keep names and colours through deletion, additions and reload', async ({
  tool: page,
}) => {
  await opened(page);
  const titles = page.locator('#parts .row-title');
  const second = page.locator('[id="p2.length"]');
  const colour = () => page.locator('#p2-meter').evaluate((el) => el.style.backgroundColor);
  const original = await colour();
  await page.getByLabel('Указать названия деталей').check();
  const name = page.locator('[id="p2.label"]');
  await name.fill('Боковина');
  await page.locator('#parts-names').press('Space');
  await expect(name).toBeHidden();
  await page.locator('#parts-names').press('Space');
  await expect(name).toHaveValue('Боковина');
  await page.locator('#calculate').click();
  await expect(page.locator('#output')).toBeVisible();
  await page.getByLabel('Удалить деталь 1', { exact: true }).press('Enter');
  await expect(second).toBeFocused();
  await expect(page.locator('#output')).toBeHidden();
  await expect(page.locator('dialog[open], [id$="-undo"]')).toHaveCount(0);
  await expect(page.getByText('Вернуть удалённую строку')).toHaveCount(0);
  await expect(titles).toHaveText(['Деталь №1', 'Деталь №2']);
  await page.locator('#parts-add').click();
  await page.getByLabel('Длина детали 3', { exact: true }).fill('50');
  await page.locator('#parts-add').click();
  await page.getByLabel('Длина детали 4').fill('105');
  await page.getByLabel('Количество детали 4').fill('3');
  await page.getByLabel('Название детали 4').fill('Полка');
  await expect(second).toHaveAccessibleName('Длина детали 1');
  await expect(second).toHaveValue('1500');
  expect(await colour()).toBe(original);
  await expect(name).toHaveValue('Боковина');
  await page.reload();
  await expect(second).toHaveValue('1500');
  expect(await colour()).toBe(original);
  await expect(titles).toHaveText(Array.from({ length: 4 }, (_, i) => 'Деталь №' + (i + 1)));
  await expect(page.getByLabel('Название детали 4', { exact: true })).toHaveValue('Полка');
  await expect(page.locator('#legend')).toContainText('Боковина');
  await expect(page.locator('#legend')).toContainText('Полка');
});

test('warehouse deletion updates validation, focus, numbering and the saved list without a restore action', async ({
  tool: page,
}) => {
  await opened(page);
  await page.locator('#warehouse summary').click();
  await enterRows(page, 'stock', [
    ['1200', '1', 'А'],
    ['1450', '2', 'Б'],
    ['2000', '1', 'В'],
  ]);
  const first = page.locator('[id="s1.length"]');
  const last = page.locator('[id="s3.length"]');
  await page.locator('[id="s2.quantity"]').fill('0');
  await expect(page.locator('#available')).toHaveText('Есть ошибка');
  await page.getByLabel('Удалить остаток 2', { exact: true }).click();
  await expect(last).toBeFocused();
  await expect(page.locator('#stock-undo,dialog[open],#stock [aria-invalid=true]')).toHaveCount(0);
  await expect(page.locator('#available')).toHaveText('2 шт.');
  await expect(page.locator('#stock .row-title')).toHaveText(['Остаток №1', 'Остаток №2']);
  await page.reload();
  await expect(last).toHaveValue('2000');
  await expect(last).toHaveAccessibleName('Длина остатка 2');
  await expect(page.locator('#output')).toBeVisible();
  await page.getByLabel('Удалить остаток 2', { exact: true }).press('Enter');
  await expect(first).toBeFocused();
  await expect(page.locator('#output')).toBeHidden();
  await page.locator('#stock .remove').click();
  await expect(page.locator('#stock-add')).toBeFocused();
  await page.reload();
  await expect(page.locator('#stock .part')).toHaveCount(0);
});

test('priority cards and hidden names survive reload, including named additions to empty lists', async ({
  tool: page,
}) => {
  await page.goto('./');
  await page.locator('#warehouse summary').click();
  await page.locator('#parts .remove').click();
  for (const list of ['stock', 'parts']) {
    const toggle = page.locator('#' + list + '-names');
    await expect(toggle).toBeHidden();
    await page.locator('#' + list + '-add').click();
    await expect(toggle).toBeVisible();
    await page.locator('#' + list + ' .remove').click();
    await expect(toggle).toBeHidden();
    await page.locator('#' + list + '-add').click();
    await toggle.check();
    await page.locator('#' + list + ' [id$=".length"]').fill(list === 'parts' ? '1500' : '2000');
    await page.locator('#' + list + ' .label input').fill('Имя ' + list);
    await expect(toggle).toBeChecked();
  }
  await page.locator('#calculate').click();
  await expect(page.locator('#output')).toBeVisible();
  for (const list of ['stock', 'parts']) await page.locator('#' + list + '-names').uncheck();
  await expect(page.locator('#output')).toBeVisible();
  await page.locator('#advanced summary').click();
  const radios = page.getByRole('radiogroup', { name: 'Приоритет раскроя' }).getByRole('radio');
  await expect(radios).toHaveCount(2);
  await expect(radios.first()).toBeChecked();
  await expect(radios.last()).toBeVisible();
  await radios.first().press('ArrowDown');
  await expect(radios.last()).toBeChecked();
  await expect(radios.last()).toBeFocused();
  await expect(page.locator('#mode label').last()).toHaveCSS('outline-style', 'solid');
  await expect(page.locator('#output')).toBeHidden();
  await page.reload();
  await expect(radios.last()).toBeChecked();
  await expect(page.locator('#output')).toBeVisible();
  for (const list of ['stock', 'parts']) {
    const field = page.locator('#' + list + ' .label input');
    await expect(field).toBeHidden();
    await page.locator('#' + list + '-names').check();
    await expect(field).toHaveValue('Имя ' + list);
  }
  await expect(page.locator('#output')).toBeVisible();
});

test('both add buttons fill their panels and no spreadsheet controls or tips remain', async ({
  tool: page,
}) => {
  await page.goto('./');
  await page.locator('#warehouse summary').click();
  await expect(page.locator('#importer, [id$="-paste"], #copy-table, #tip-excel')).toHaveCount(0);
  expect(await page.locator('body').textContent()).not.toMatch(/Excel|XLSX|табуляци|предпросмотр/iu);
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const theme of ['light', 'dark']) {
      await page.locator('#' + theme).click();
      for (const list of ['parts', 'stock']) {
        const add = page.locator('#' + list + '-add');
        const panel = await page.locator('#' + list).boundingBox();
        const rect = await add.boundingBox();
        expect([rect!.x, rect!.width, rect!.height]).toEqual([panel!.x, panel!.width, 44]);
        await expect(add).toHaveCSS('border-radius', '10px');
        await expect(add).toHaveCSS('text-align', 'center');
      }
    }
  }
});

test('older v1 projects without visibility flags keep named rows and nonsequential IDs', async ({
  tool: page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'liner-cut:project',
      JSON.stringify({
        version: 1,
        draft: {
          standard: '6000',
          kerf: '3',
          start: '0',
          end: '0',
          threshold: '200',
          limit: '0',
          mode: 'economy',
          parts: [{ id: 'p19', length: '1500,5', quantity: '1', label: 'Рама' }],
          stock: [{ id: 's8', length: '2000', quantity: '1', label: 'Полка' }],
        },
      }),
    ),
  );
  await page.goto('./');
  await expect(page.locator('#output')).toBeVisible();
  await expect(page.locator('#parts-names')).toBeChecked();
  await expect(page.locator('#stock-names')).toBeChecked();
  await expect(page.locator('#legend [data-part=p19]')).toContainText('Рама');
  await expect(page.locator('#map')).toContainText('Остаток №1 · Полка');
  await expect(page.locator('[id="s8.label"]')).toHaveValue('Полка');
  await expect(page.locator('#left')).toHaveText('496,5 мм');
});
