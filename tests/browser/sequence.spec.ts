import AxeBuilder from '@axe-core/playwright';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { test, expect, enterRows, noOverflow } from './fixtures.ts';

for (const count of [1, 49, 50, 51, 100, 101, 1500]) {
  test(`cut sequence of ${count} rows keeps absolute indices and decimal coordinates`, async ({
    tool: page,
  }) => {
    let jobs = 0;
    page.on('worker', () => jobs++);
    await page.goto('./');
    await page.locator('#standard').fill('10000');
    await page.locator('#advanced summary').click();
    await page.locator('#start').fill('3,2');
    await enterRows(page, 'parts', [['1,1', String(count), 'Торец']]);
    await page.locator('#calculate').click();
    await expect(page.locator('#output')).toBeVisible();
    await page.locator('#details > summary').press('Enter');
    const section = page.locator('#list summary');
    await expect(section).toContainText('Заготовка №1');
    await expect(page.locator('#list table')).toHaveCount(0);
    await section.press('Space');
    const rows = page.locator('#list tbody tr');
    const nav = page.locator('.cut-pages');
    const previous = nav.getByRole('button', { name: /Назад/ });
    const next = nav.getByRole('button', { name: /Далее/ });
    const jump = nav.getByRole('combobox', { name: 'Страница резов' });
    const number = new Intl.NumberFormat('ru-RU');
    const check = async (index: number) => {
      const first = index * 50;
      const end = Math.min(first + 50, count);
      await expect(rows).toHaveCount(end - first);
      const data = await rows.evaluateAll((nodes) =>
        nodes.map((n) => Array.from(n.children, (cell) => cell.textContent)),
      );
      expect(data).toEqual(
        Array.from({ length: end - first }, (_, i) => {
          const from = 32 + (first + i) * 41;
          return [
            String(first + i + 1),
            'Деталь №1 · Торец',
            '1,1',
            number.format(from / 10) + ' – ' + number.format((from + 11) / 10),
          ];
        }),
      );
      if (count > 50) {
        await expect(nav.getByRole('status')).toHaveText(`Резы ${first + 1}–${end} из ${count}`);
        await expect(jump).toHaveValue(String(index + 1));
        expect(await previous.isDisabled()).toBe(index === 0);
        expect(await next.isDisabled()).toBe(end === count);
      } else await expect(nav).toHaveCount(0);
    };
    await check(0);
    await expect(section).toBeFocused();
    if (count > 50) {
      await nav.evaluate((n) => n.scrollIntoView({ block: 'center' }));
      const position = await nav.evaluate((n) => n.getBoundingClientRect().top + scrollY);
      await next.press('Enter');
      await check(1);
      // A one-row last page can shorten the document past the old viewport bottom.
      // Firefox rounds the client rect and scroll offset separately.
      expect(await nav.evaluate((n) => n.getBoundingClientRect().top + scrollY)).toBeCloseTo(
        position,
        3,
      );
      await expect(nav).toBeInViewport({ ratio: 1 });
      await expect(page.locator('#list thead')).toBeInViewport({ ratio: 1 });
      await previous.press('Space');
      await check(0);
      await expect(jump).toBeFocused();
      const last = Math.ceil(count / 50) - 1;
      await jump.selectOption(String(last + 1));
      await check(last);
      await section.press('Enter');
      await expect(page.locator('#list table, .cut-pages')).toHaveCount(0);
      await section.press('Enter');
      await check(last);
    }
    await page.locator('#details > summary').press('Enter');
    await expect(page.locator('#list details')).toHaveCount(0);
    expect(jobs).toBe(1);
  });
}

test('open cuts respond to the result width without replacing the selected page', async ({
  tool: page,
}) => {
  const name = 'Ш'.repeat(64);
  await page.goto('./');
  await page.locator('#standard').fill('1000000');
  await enterRows(page, 'parts', [['9600,1', '101', name]]);
  await page.locator('#calculate').click();
  await page.locator('#details > summary').click();
  await page.locator('#list summary').click();
  const jump = page.locator('#list select');
  await jump.selectOption('3');
  const legend = page.locator('#legend button');
  await legend.click();

  const table = page.locator('#list').getByRole('table', { name: /Заготовка №1/ });
  const row = table.locator('tbody tr');
  const original = await row.elementHandle();
  const check = async (display: string) => {
    await expect(row).toHaveCSS('display', display);
    await expect(row).toBeVisible();
    expect(await row.evaluate((node, first) => node === first, original)).toBe(true);
    await expect(jump).toHaveValue('3');
    await expect(legend).toHaveAttribute('aria-pressed', 'true');
    await expect(row).toHaveClass('active');
    await expect(table.getByRole('columnheader')).toHaveText([
      'Рез',
      'Деталь',
      'Длина, мм',
      'Начало – конец, мм',
    ]);
    const cells = row.getByRole('cell');
    await expect(cells).toHaveText(['101', 'Деталь №1 · ' + name, '9 600,1', '960 310 – 969 910,1']);
    expect(await cells.evaluateAll((list) => list.every((c) => c.scrollWidth <= c.clientWidth))).toBe(
      true,
    );
    const layout = await cells.evaluateAll((nodes) =>
      nodes.map((cell) => {
        const { top, bottom } = cell.getBoundingClientRect();
        const label = getComputedStyle(cell, '::before');
        return {
          top,
          bottom,
          label: label.content,
          align: label.textAlign,
          value: getComputedStyle(cell).textAlign,
        };
      }),
    );
    if (display === 'grid') {
      expect(layout[0].label).toContain('Рез №');
      for (let i = 1; i < layout.length; i++)
        expect(layout[i].top).toBeGreaterThan(layout[i - 1].bottom);
      for (const [i, label] of ['Длина:', 'Начало — конец:'].entries()) {
        expect(layout[i + 2].label).toContain(label);
        expect(layout[i + 2]).toMatchObject({ align: 'left', value: 'right' });
        expect(
          await cells
            .nth(i + 2)
            .locator('span')
            .evaluate((el) => getComputedStyle(el, '::after').content),
        ).toContain('мм');
      }
    } else {
      expect(layout.every((cell) => cell.top === layout[0].top && cell.label === 'none')).toBe(true);
    }
    await noOverflow(page);
  };
  for (const theme of ['light', 'dark']) {
    await page.locator('#' + theme).click();
    await page.setViewportSize({ width: 360, height: 800 });
    await check('grid');
    await page.setViewportSize({ width: 844, height: 390 });
    await check('table-row');
    await page.setViewportSize({ width: 1280, height: 800 });
    await check('table-row');
  }
  // Keep the viewport fixed and cross the container boundary in both directions.
  const details = page.locator('#details');
  await details.evaluate((el) => (el.style.width = '511px'));
  await check('grid');
  await details.evaluate((el) => (el.style.width = '512px'));
  await check('table-row');
});

test.describe('narrow cut table', () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 800 } });
  test('stock and named parts keep selection across pages, collapse and a new plan', async ({
    tool: page,
  }) => {
    await page.goto('./');
    const long = 'Рама ' + 'Ш'.repeat(59);
    await page.locator('#warehouse summary').tap();
    await enterRows(page, 'stock', [['6000', '1', long]]);
    await page.locator('#advanced summary').tap();
    await page.locator('#limit').fill('0');
    await enterRows(page, 'parts', [
      ['50', '50', 'Полка'],
      ['1', '51', long],
    ]);
    await page.locator('#calculate').tap();
    await page.locator('#details > summary').tap();
    const section = page.locator('#list summary');
    await expect(section).toContainText('Остаток №1 · ' + long);
    const chosen = page.locator('#legend [data-part=p2]');
    await chosen.tap();
    await expect(page.locator('#list [open], #list tr')).toHaveCount(0);
    await section.tap();
    const rows = page.locator('#list tbody tr');
    const active = page.locator('#list tr.active');
    await expect(rows).toHaveCount(50);
    await expect(active).toHaveCount(0);
    const jump = page.locator('#list select');
    await page.locator('#list button').last().tap();
    await expect(active).toHaveCount(50);
    await expect(active.first()).toContainText(long);
    await noOverflow(page);
    await section.tap();
    await expect(rows).toHaveCount(0);
    await section.tap();
    await expect(active).toHaveCount(50);
    await jump.selectOption('3');
    await expect(active).toHaveCount(1);
    await expect(active.first().locator('td').first()).toHaveText('101');
    for (const scheme of ['light', 'dark']) {
      await page.locator('#' + scheme).tap();
      await noOverflow(page);
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
    }
    await page.locator('#map button[data-part=p2]').tap();
    await expect(active).toHaveCount(0);
    await expect(chosen).toHaveAttribute('aria-pressed', 'false');
    await page.getByLabel('Количество детали 2').fill('1');
    await expect(page.locator('#output')).toBeHidden();
    await expect(page.locator('#list details')).toHaveCount(0);
    await page.locator('#calculate').tap();
    await expect(section).toContainText('51 деталь');
    await expect(rows).toHaveCount(0);
    await section.tap();
    await expect(jump).toHaveValue('1');
    await expect(rows).toHaveCount(50);
    await expect(active).toHaveCount(0);
  });
});

for (const length of [1, 5000]) {
  test(`maximum project of 10000 × ${length} mm loads only open cuts and exports every bar`, async ({
    tool: page,
  }, info) => {
    test.setTimeout(120000);
    const dense = length === 1;
    let jobs = 0;
    page.on('worker', () => jobs++);
    await page.goto('./');
    await enterRows(page, 'parts', [[String(length), '10000', 'Профиль']]);
    await page.locator('#calculate').click();
    await expect(page.locator('#output')).toBeVisible();
    const rows = page.locator('#list tbody tr');
    const sections = page.locator('#list summary');
    await expect(rows).toHaveCount(0);
    await page.locator('#details > summary').click();
    await expect(sections).toHaveCount(dense ? 7 : 1);
    await expect(page.locator('#list table')).toHaveCount(0);
    await expect(page.locator('#list details[open]')).toHaveCount(0);
    if (dense) {
      for (let i = 0; i < 6; i++) {
        await expect(sections.nth(i)).toContainText('Заготовка №' + (i + 1) + ' · 6 000 мм');
        await expect(sections.nth(i)).toContainText('1 500 деталей на заготовку · Без остатка');
      }
      await expect(sections.last()).toContainText(
        '1 000 деталей на заготовку · Полезный остаток 2 000 мм',
      );
    } else {
      await expect(sections).toContainText('Заготовки №1–10000 (×10000)');
      await expect(sections).toContainText('1 деталь на заготовку · Полезный остаток 997 мм');
    }
    await page.locator('#legend button').click();
    await expect(rows).toHaveCount(0);
    await sections.first().click();
    await expect(rows).toHaveCount(dense ? 50 : 1);
    await expect(page.locator('#list tr.active')).toHaveCount(dense ? 50 : 1);
    const openRows = await rows.count();
    if (dense) {
      await page.locator('#list select').selectOption('17');
      await expect(rows.first().locator('td')).toHaveText([
        '801',
        'Деталь №1 · Профиль',
        '1',
        '3 200 – 3 201',
      ]);
      await expect(page.locator('#list tr.active')).toHaveCount(50);
      await page.setViewportSize({ width: 360, height: 800 });
      await expect(rows.first()).toHaveCSS('display', 'grid');
    } else {
      await expect(page.locator('.cut-pages')).toHaveCount(0);
      await sections.first().click();
      await expect(rows).toHaveCount(0);
    }
    const beforePrint = await rows.count();
    const event = page.waitForEvent('download');
    await page.locator('#csv').click();
    const file = await event;
    const records = (await readFile(await file.path(), 'utf8')).trimEnd().split('\r\n').slice(1);
    expect(records).toHaveLength(10000);
    const perBar = dense ? 1500 : 1;
    expect(
      records.findIndex((line, i) => {
        const row = line.split(';');
        const from = (i % perBar) * (length + 3);
        return (
          row.length !== 22 ||
          +row[0] !== Math.floor(i / perBar) + 1 ||
          +row[5] !== (i % perBar) + 1 ||
          row[7] !== '"Профиль"' ||
          +row[9] !== from ||
          +row[10] !== from + length
        );
      }),
    ).toBe(-1);

    const pdf = info.outputPath('cuts-' + length + '.pdf');
    await page.pdf({ path: pdf, format: 'A4', printBackground: true });
    const printed = execFileSync('pdftotext', ['-layout', pdf, '-'], {
      encoding: 'utf8',
      maxBuffer: 10_000_000,
    });
    const pages = printed.trim().split('\f');
    expect(pages.every((s) => s.trim())).toBeTruthy();
    expect(pages.at(-1)).toContain('Рассчитано в калькуляторе «Кройметр»');
    const lines = printed
      .split('\n')
      .map((s) => s.replace(/\s/g, ''))
      .filter((s) => /^\d+Деталь№1·Профиль/.test(s));
    expect(lines).toHaveLength(dense ? 10000 : 1);
    expect(
      lines.findIndex((line, i) => {
        const from = (i % perBar) * (length + 3);
        return line !== `${(i % perBar) + 1}Деталь№1·Профиль${length}${from}–${from + length}`;
      }),
    ).toBe(-1);
    if (!dense) expect(printed.replace(/\s/g, '')).toContain('Заготовки№1–10000(×10000)');
    await expect(page.locator('#paper tr')).toHaveCount(0);
    await expect(rows).toHaveCount(beforePrint);
    if (dense) {
      await expect(page.locator('#list select')).toHaveValue('17');
      await sections.first().click();
    }
    await expect(rows).toHaveCount(0);
    expect(jobs).toBe(1);
    console.log({
      length,
      openRows,
      beforePrint,
      pages: pages.length,
      printed: lines.length,
      csv: records.length,
    });
  });
}
