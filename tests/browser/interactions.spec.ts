import { test, expect, opened, enterSample, noOverflow, reset } from './fixtures.ts';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';

test('keyboard inputs, deletion, validation, reset, theme and local recovery', async ({
  tool: page,
}) => {
  await page.goto('./');
  await page.keyboard.press('Tab');
  await expect(page.locator('#light')).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await enterSample(page);
  await expect(page.locator('#status')).toHaveText('Ваш раскрой готов');
  await page.locator('#dimension').press('Enter');
  await expect(page.locator('#standard')).toBeFocused();
  await page.locator('#parts-add').click();
  const length = page.getByLabel('Длина детали 4', { exact: true });
  await expect(length).toBeFocused();
  await length.fill('103,55');
  await page.locator('#calculate').click();
  await expect(length).toHaveAttribute('aria-invalid', 'true');
  await expect(length).toBeFocused();
  await expect(page.locator('#output')).toBeHidden();
  await length.fill('103,5');
  await page.getByLabel('Количество детали 4', { exact: true }).fill('2');
  await page.locator('#parts-names').click();
  await page.getByLabel('Название детали 4', { exact: true }).fill('Рама');
  await page.locator('#parts-add').click();
  await page.getByLabel('Удалить деталь 5').click();
  await expect(length).toBeFocused();
  await expect(page.locator('#parts-undo')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#sample,#example')).toHaveCount(0);
  await expect(length).toHaveValue('103,5');
  await expect(page.getByLabel('Название детали 4', { exact: true })).toHaveValue('Рама');
  await expect(page.getByLabel('Количество детали 4', { exact: true })).toHaveValue('2');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('#advanced summary').click();
  await page.locator('#start').fill('2');
  await page.locator('#advanced summary').click();
  await page.locator('#calculate').click();
  await expect(page.locator('#start')).toBeFocused();
  await expect(page.locator('#start-error')).toContainText('не меньше ширины');
  await page.locator('#reset').click();
  await page.locator('#keep').click();
  await expect(page.locator('#reset')).toBeFocused();
  await expect(length).toHaveValue('103,5');
  await reset(page);
  expect(await page.evaluate(() => localStorage.getItem('liner-cut:project'))).toBeNull();
  await page.locator('#calculate').click();
  await expect(page.getByLabel('Длина детали 1', { exact: true })).toBeFocused();
  await page.getByLabel('Удалить деталь 1', { exact: true }).click();
  await page.locator('#calculate').click();
  await expect(page.locator('#parts-error')).toContainText('хотя бы одну');
  await expect(page.locator('#parts-names')).toBeHidden();
  await page.locator('#parts-add').click();
  await expect(page.locator('#parts-names')).toBeVisible();
});

test('clipboard TSV preview, correction, stock priorities, safe export and actual print PDF', async ({
  tool: page,
  context,
}, info) => {
  await context.grantPermissions(['clipboard-write', 'clipboard-read']);
  await page.setViewportSize({ width: 360, height: 800 });
  await opened(page);
  await reset(page);
  await page.locator('#parts-paste').click();
  await page.evaluate(() => navigator.clipboard.writeText('a'.repeat(100001)));
  await page.locator('#paste-text').focus();
  await page.keyboard.press('Control+v');
  await expect(page.locator('#paste-error')).toContainText('100 000');
  await expect(page.locator('#paste-text')).toHaveValue('');
  await page.locator('#paste-text').fill('1200\t-1\n2000\t1');
  await expect(page.locator('#apply')).toBeDisabled();
  await expect(page.locator('#parts .part')).toHaveCount(1);
  await expect(page.getByLabel('Длина детали 1', { exact: true })).toHaveValue('');
  await expect(page.locator('#paste-error')).toContainText('Строка 1');
  await page.locator('#heading').check();
  await page.locator('#layout').selectOption('first');
  await page.evaluate(() => navigator.clipboard.writeText('Метка\tмм\tшт\n=1+2\t1500\t1'));
  await page.locator('#paste-text').focus();
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Control+v');
  await expect(page.locator('.review tbody td')).toHaveText(['1500', '1', '=1+2']);
  await page.locator('#apply').click();
  await page.locator('#warehouse summary').click();
  await page.locator('#stock-paste').click();
  await page.locator('#paste-text').fill('1600\t1\tПолка А\n2000\t1\tПолка Б');
  await page.locator('#apply').click();
  await page.locator('#advanced summary').click();
  await page.locator('#limit').fill('0');
  await page.locator('#calculate').click();
  await expect(page.locator('#consumed')).toContainText('2 000 мм');
  await expect(page.locator('#buy')).toHaveText('0 шт.');
  await page.locator('#mode label').last().click();
  await expect(page.locator('#output')).toBeHidden();
  await page.locator('#calculate').click();
  await expect(page.locator('#consumed')).toContainText('1 600 мм');
  await expect(page.locator('#map')).toContainText('Отход 97 мм');
  await page.locator('#details summary').click();
  await expect(page.locator('#stats dt').filter({ hasText: 'Общие потери' }).locator('+ dd')).toHaveText(
    '100 мм',
  );
  await expect(page.locator('#list')).toContainText('Полка А');
  await noOverflow(page);
  const event = page.waitForEvent('download');
  await page.locator('#csv').click();
  const download = await event;
  const text = await readFile(await download.path(), 'utf8');
  expect(text).toContain('"\u0027=1+2"');
  expect(text).toContain('"Полка А"');
  expect(text).toContain(';97;"Короткий отход"');
  await page.locator('#dark').click();
  await page.locator('#details summary').click();
  const pdf = info.outputPath('stock.pdf');
  await page.pdf({ path: pdf, format: 'A4', printBackground: true });
  const printed = execFileSync('pdftotext', [pdf, '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
  for (const value of [
    'Карта раскроя материала',
    'Рассчитано в Liner Cut',
    'Деталь №1',
    'Полка А',
    'Полка Б',
    'Торцовка',
    'Сохранение имеющегося материала',
    '1 500',
    '=1+2',
    '97 мм',
    'Пропил',
  ])
    expect(printed).toContain(value);
  expect(printed).not.toContain('Вставить из Excel');
  expect(printed).not.toMatch(/закуп|купить|покуп|\b[ps]\d+\b/iu);
  await page.evaluate(() => {
    window.print = () => (document.body.dataset.printed = 'yes');
  });
  await page.locator('#print').click();
  await expect(page.locator('body')).toHaveAttribute('data-printed', 'yes');
  await page.locator('#kerf').fill('4');
  const obsolete = info.outputPath('obsolete.pdf');
  await page.pdf({ path: obsolete });
  const stale = execFileSync('pdftotext', [obsolete, '-'], { encoding: 'utf8' });
  expect(stale).not.toContain('Полка А');
});

test('denied storage leaves calculation available', async ({ tool: page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('denied');
      },
    });
  });
  await opened(page);
  await page.locator('#kerf').fill('0');
  await page.locator('#calculate').click();
  await expect(page.locator('#status')).toHaveText('Ваш раскрой готов');
  await expect(page.locator('#saved')).toContainText('Не удалось сохранить');
});
test('unknown project version remains untouched until explicit reset', async ({ tool: page }) => {
  await page.addInitScript(() => localStorage.setItem('liner-cut:project', '{"version":9}'));
  await page.goto('./');
  await expect(page.locator('#saved')).toContainText('Не удалось прочитать');
  await page.locator('#standard').fill('1234');
  expect(await page.evaluate(() => localStorage.getItem('liner-cut:project'))).toBe('{"version":9}');
  await page.getByLabel('Длина детали 1', { exact: true }).fill('300');
  await page.locator('#calculate').click();
  await expect(page.locator('#output')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('liner-cut:project'))).toBe('{"version":9}');
  await reset(page);
  expect(await page.evaluate(() => localStorage.getItem('liner-cut:project'))).toBeNull();
});

test('proved impossibility, unknown feasibility, corrected input and tiny segments', async ({
  tool: page,
}) => {
  await opened(page);
  await reset(page);
  const length = page.getByLabel('Длина детали 1', { exact: true });
  await length.fill('6000');
  await page.locator('#calculate').click();
  await expect(page.locator('#status')).toHaveText('Раскрой невозможен');
  await expect(page.locator('.part .error').first()).toContainText('Не помещается');
  await page.locator('#advanced summary').click();
  await page.locator('#limit').fill('2');
  await length.fill('3100');
  await page.getByLabel('Количество детали 1', { exact: true }).fill('3');
  await page.locator('#calculate').click();
  await expect(page.locator('#status')).toHaveText('Вариант не найден');
  await page.locator('#limit').fill('1');
  await page.locator('#calculate').click();
  await expect(page.locator('#message')).toContainText('Суммарной длины недостаточно');
  await length.fill('0,1');
  await page.locator('#calculate').click();
  await expect(page.locator('#map button')).toHaveCount(3);
  await page.locator('#legend button').press('Enter');
  await expect(page.locator('#map button.active')).toHaveCount(3);
  await expect(page.locator('#selection')).toContainText('0,1 мм × 3');
});

test('cancel and edit while worker loads, then recompute without a late result', async ({
  tool: page,
}) => {
  await opened(page);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/worker-.*\.js/, async (route) => {
    await gate;
    await route.continue().catch(() => {});
  });
  await page.locator('#calculate').click();
  await expect(page.locator('#status')).toContainText('Рассчитываем');
  await page.locator('#cancel').click();
  await expect(page.locator('#status')).toHaveText('Расчёт отменён');
  await page.locator('#calculate').click();
  await page.locator('#kerf').fill('4');
  await expect(page.locator('#status')).toHaveText('Данные изменились');
  release();
  await page.unrouteAll({ behavior: 'wait' });
  await page.locator('#calculate').click();
  await expect(page.locator('#left')).toHaveText('1 576 мм');
});

test('long A4 sequence repeats its bar and column headings with every coordinate in order', async ({
  tool: page,
}, info) => {
  await page.goto('./');
  await page.getByLabel('Длина детали 1', { exact: true }).fill('30,5');
  await page.getByLabel('Количество детали 1', { exact: true }).fill('154');
  await page.locator('#parts-names').check();
  await page.getByLabel('Название детали 1', { exact: true }).fill('Вертикаль А');
  await page.locator('#calculate').click();
  await expect(page.locator('#output')).toBeVisible();
  const pdf = info.outputPath('sequence.pdf');
  await page.pdf({ path: pdf, format: 'A4', printBackground: false });
  const pages = execFileSync('pdftotext', ['-layout', pdf, '-'], { encoding: 'utf8' })
    .trim()
    .split('\f');
  expect(pages.length).toBeGreaterThan(2);
  const records: string[] = [];
  for (const sheet of pages) {
    const normalized = sheet.replace(/[ \u00a0]+/g, ' ');
    expect(normalized.trim()).not.toBe('');
    if (!normalized.includes('Вертикаль А')) continue;
    expect(normalized).toContain('Заготовка №1');
    expect(normalized).toContain('Начало – конец, мм');
    for (const line of normalized.split('\n'))
      if (line.includes('Вертикаль А')) records.push(line.replace(/\s/g, ''));
  }
  expect(records).toHaveLength(154);
  const mm = (n: number) => String(n / 10).replace('.', ',');
  records.forEach((line, i) =>
    expect(line).toBe(i + 1 + 'Деталь№1·ВертикальА30,5' + mm(i * 335) + '–' + mm(i * 335 + 305)),
  );
  expect(pages.at(-1)).toContain('Рассчитано в Liner Cut');
});
