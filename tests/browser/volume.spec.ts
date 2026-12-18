import { test, expect, noOverflow } from './fixtures.ts';
import { samples } from '../../scripts/samples.ts';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { solve } from '../../src/solver/solve.ts';
import { parse } from '../../src/domain/parse.ts';

for (const [name, draft] of Object.entries(samples)) {
  test(`synthetic sheet ${name} through saved draft, Worker, CSV and print`, async ({
    tool: page,
  }, info) => {
    test.setTimeout(120000);
    const input = parse(draft);
    expect(input.ok).toBeTruthy();
    if (!input.ok) throw Error('Fixture is invalid');
    const expected = solve(input.project);
    if (expected.status !== 'found') throw Error('No expected plan');
    const count = expected.plan.totals.count;
    await page.setViewportSize({ width: 360, height: 800 });
    // Restore an unfinished v1 draft to time a single, explicit request even at 500 rows.
    const start = performance.now();
    await page.addInitScript((data) => {
      data.parts[0].length = '';
      localStorage.setItem('liner-cut:project', JSON.stringify({ version: 1, draft: data }));
    }, draft);
    await page.goto('./');
    for (const list of ['parts', 'stock'] as const)
      await expect(page.locator('#' + list + ' .part')).toHaveCount(draft[list].length);
    await page.getByLabel('Длина детали 1', { exact: true }).fill(draft.parts[0].length);
    const inputMs = Math.round(performance.now() - start);
    await noOverflow(page);
    const frames = await page.evaluate(async () => {
      const initial = performance.now();
      const status = document.querySelector('#status')!;
      document.getElementById('calculate')!.click();
      let frames = 0;
      while (status.textContent?.startsWith('Рассчитываем')) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
        frames++;
      }
      return { elapsed: Math.round(performance.now() - initial), frames };
    });
    await expect(page.locator('#status')).toHaveText('Ваш раскрой готов');
    await expect(page.locator('#buy')).toHaveText(
      new Intl.NumberFormat('ru-RU').format(expected.plan.score.purchases) + ' шт.',
    );
    await noOverflow(page);
    if (name === 'maximum') {
      expect(frames.frames).toBeGreaterThan(1);
      await expect(page.locator('#map .cutrow')).toHaveCount(24);
      await page.locator('#next').click();
      await expect(page.locator('#page')).toHaveText('2 из 21');
      await page.locator('#prev').click();
    }
    const event = page.waitForEvent('download');
    await page.locator('#csv').click();
    const file = await event;
    const csv = await readFile(await file.path(), 'utf8');
    expect(csv.trim().split('\r\n').length).toBe(count + 1);

    const pdf = info.outputPath(name + '.pdf');
    await page.pdf({ path: pdf, format: 'A4', printBackground: true });
    const printText = execFileSync('pdftotext', [pdf, '-'], { encoding: 'utf8', maxBuffer: 10_000_000 });
    const last = expected.plan.bars.at(-1)!;
    const lastNumber = draft.parts.findIndex((p) => p.id === last.cuts.at(-1)!.part.id) + 1;
    const compact = printText.replace(/\s/g, '');
    expect(compact).toContain('Деталь№' + lastNumber);
    expect(compact).toContain('Рассчитановкалькуляторе«Кройметр»');
    expect(
      printText
        .trim()
        .split('\f')
        .every((page) => page.trim().length > 0),
    ).toBe(true);
    if (name === 'maximum') {
      const records = csv.trim().split('\r\n').slice(1);
      expect(new Set(records.map((r) => r.split(';')[6])).size).toBe(500);
      expect(new Set([...printText.matchAll(/Деталь\s*№(\d+)\b/g)].map((m) => m[1])).size).toBe(500);
    }
    expect(printText).toContain('Карта раскроя');
    console.log(
      JSON.stringify({ name, count, inputMs, ...frames, pages: printText.split('\f').length - 1 }),
    );
  });
}

test('500 rows: coalesce rapid stock and part length edits, flush on leave, never restart search', async ({
  tool: page,
}) => {
  let jobs = 0;
  page.on('worker', () => jobs++);
  await page.addInitScript(
    (draft) => localStorage.setItem('liner-cut:project', JSON.stringify({ version: 1, draft })),
    samples.maximum,
  );
  await page.goto('./');
  await expect(page.locator('#output')).toBeVisible();
  const result = await page.evaluate(async () => {
    const storage = Storage.prototype.setItem;
    let writes = 0;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'liner-cut:project') writes++;
      storage.call(this, key, value);
    };
    async function burst(id: string, start: number) {
      const field = document.getElementById(id) as HTMLInputElement;
      const t = performance.now();
      for (let i = 0; i < 120; i++) {
        field.value = String(start + i);
        field.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const sync = performance.now() - t;
      const hidden = document.getElementById('output')!.hidden;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return { id, sync, total: performance.now() - t, hidden };
    }
    const runs = [];
    for (const id of ['standard', 'p500.length'])
      for (let i = 0; i < 3; i++) runs.push(await burst(id, id === 'standard' ? 6000 : 3100));
    const saved = () => JSON.parse(localStorage.getItem('liner-cut:project')!).draft.standard;
    const final = saved();
    const last = document.getElementById('standard') as HTMLInputElement;
    last.value = '3900,1';
    last.dispatchEvent(new Event('input', { bubbles: true }));
    window.dispatchEvent(new PageTransitionEvent('pagehide'));
    return { runs, writes, final, leave: saved() };
  });
  console.log(JSON.stringify(result));
  expect(result.runs.every((r) => r.hidden)).toBeTruthy();
  expect(result.final).toBe('6119');
  expect(result.leave).toBe('3900,1');
  expect(result.writes).toBe(7);
  expect(jobs).toBe(1);
  await expect(page.locator('#standard')).toHaveValue('3900,1');
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('liner-cut:project')!).draft.parts[499].length,
    ),
  ).toBe('3219');
});

test('500 rows: reveal the final error, navigate back, correct a total over the limit', async ({
  tool: page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const data = structuredClone(samples.maximum);
  data.parts[499].length = '1.11';
  await page.addInitScript(
    (draft) => localStorage.setItem('liner-cut:project', JSON.stringify({ version: 1, draft })),
    data,
  );
  await page.goto('./');
  const last = page.getByLabel('Длина детали 500', { exact: true });
  await page.locator('#calculate').click();
  await expect(last).toBeFocused();
  await expect(last).toBeInViewport({ ratio: 0.99 });
  await expect(last).toHaveAccessibleDescription(/один знак/);
  await expect(page.locator('.field-tip')).toBeInViewport({ ratio: 0.99 });
  await expect(page.locator('.field-tip')).toContainText('один знак');
  await last.fill('3499');
  await page.getByLabel('Количество детали 500', { exact: true }).fill('21');
  await page.locator('#calculate').click();
  await expect(page.locator('#parts-error')).toContainText('10 000');
  const first = page.getByLabel('Количество детали 1', { exact: true });
  await expect(first).toBeFocused();
  await expect(first).toBeInViewport({ ratio: 0.99 });
  await first.fill('19');
  await expect(page.locator('#parts-error')).toBeHidden();
  await noOverflow(page);
});
