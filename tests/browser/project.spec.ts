import { test, expect, opened, reset } from './fixtures.ts';

test('first visit, unfinished restore, protected replacements and cleared reload', async ({
  tool: page,
}) => {
  let jobs = 0;
  page.on('worker', () => jobs++);
  await page.goto('./');
  const first = page.getByLabel('Длина детали 1', { exact: true });
  await expect(page.locator('#standard')).toHaveValue('6000');
  await expect(page.locator('#kerf')).toHaveValue('3');
  await expect(page.locator('#sample')).toBeHidden();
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
  for (const id of ['reset', 'example']) {
    const trigger = page.locator('#' + id);
    await trigger.press('Enter');
    await expect(page.locator('#keep')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(first).toHaveValue('1234,5');
  }
  await page.reload();
  await expect(page.locator('#output')).toBeVisible();
  await expect(first).toHaveValue('1234,5');
  await page.locator('#example').click();
  await page.locator('#replace').press('Enter');
  await expect(page.locator('#example')).toBeFocused();
  await expect(page.locator('#buy')).toHaveText('2 шт.');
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

test('visible numbers follow order, undo preserves IDs and names through additions, TSV and reload', async ({
  tool: page,
}) => {
  await opened(page);
  const titles = page.locator('#parts .row-title');
  const second = page.locator('[id="p2.length"]');
  const colour = () => page.locator('#p2-meter').evaluate((el) => el.style.backgroundColor);
  const original = await colour();
  await page.getByLabel('Указать названия деталей').check();
  const name = page.getByLabel('Название детали 2', { exact: true });
  await name.fill('Боковина');
  await page.locator('#parts-names').press('Space');
  await expect(name).toBeHidden();
  await page.locator('#parts-names').press('Space');
  await expect(name).toHaveValue('Боковина');
  await page.getByLabel('Удалить деталь 2', { exact: true }).click();
  await expect(titles).toHaveText(['Деталь №1', 'Деталь №2']);
  await page.locator('#parts-add').click();
  await page.getByLabel('Длина детали 3', { exact: true }).fill('50');
  await page.locator('#parts-paste').click();
  await page.locator('#paste-text').fill('105\t3\tПолка');
  await page.locator('#apply').click();
  await page.locator('#parts-undo').click();
  await expect(second).toHaveValue('1500');
  expect(await colour()).toBe(original);
  await expect(name).toHaveValue('Боковина');
  await page.reload();
  await expect(titles).toHaveText(Array.from({ length: 5 }, (_, i) => 'Деталь №' + (i + 1)));
  await expect(page.getByLabel('Название детали 5', { exact: true })).toHaveValue('Полка');
  await expect(page.locator('#legend')).toContainText('Боковина');
  await expect(page.locator('#legend')).toContainText('Полка');
});
