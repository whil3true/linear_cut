import { test, expect } from './fixtures.ts';

for (const deviceScaleFactor of [1, 1.5, 2]) {
  test.describe('Canvas DPR ' + deviceScaleFactor, () => {
    test.use({ deviceScaleFactor, reducedMotion: 'no-preference' });
    test('transparent label, synchronous tokens, scaled trim on all visible faces', async ({
      tool: page,
    }) => {
      await page.goto('./');
      await page.locator('#advanced summary').click();
      const sample = () =>
        page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
          const ctx = canvas.getContext('2d')!;
          const matrix = ctx.getTransform();
          const pixel = (x: number, y: number) => {
            const p = matrix.transformPoint({ x, y });
            return Array.from(ctx.getImageData(Math.floor(p.x), Math.floor(p.y), 1, 1).data);
          };
          return {
            crisp:
              canvas.width === Math.round(devicePixelRatio * canvas.clientWidth) &&
              canvas.height === Math.round(devicePixelRatio * canvas.clientHeight),
            blank: pixel(193, 72)[3],
            gap: pixel(150, 81)[3],
            line: pixel(60, 81)[3],
            left: pixel(34, 40),
            right: pixel(325, 40),
            face: pixel(120, 40),
            side: pixel(350, 36),
            topLeft: pixel(48, 21),
            topRight: pixel(337, 21),
            top: pixel(180, 21),
            pastLeft: pixel(55, 40),
            insideLeft: pixel(49, 40),
            nearEnd: pixel(337, 40),
          };
        });
      const set = async (start: string, end: string) => {
        await page.locator('#start').fill(start);
        await page.locator('#end').fill(end);
        await page.evaluate(() => new Promise(requestAnimationFrame));
        return sample();
      };
      for (const width of [1280, 360]) {
        await page.setViewportSize({ width, height: 840 });
        const zero = await set('0', '0');
        expect(zero.crisp).toBe(true);
        expect(zero.blank).toBe(0);
        expect(zero.gap).toBe(0);
        expect(zero.line).toBeGreaterThan(0);
        expect(zero.left).toEqual(zero.face);
        expect(zero.topRight).toEqual(zero.top);
        expect(zero.side).toEqual([68, 72, 79, 255]);
        const left = await set('600', '0');
        expect(left.left).not.toEqual(zero.left);
        expect(left.left).toEqual([187, 81, 74, 255]);
        expect(left.topLeft).toEqual([223, 129, 121, 255]);
        expect(left.insideLeft).toEqual(left.left);
        expect(left.pastLeft).toEqual(zero.left);
        expect(left.topLeft).not.toEqual(zero.top);
        expect(left.topLeft).not.toEqual(left.left);
        expect(left.side).toEqual(zero.side);
        const right = await set('0', '600');
        expect(right.right).toEqual(left.left);
        expect(right.left).toEqual(zero.left);
        expect(right.topRight).toEqual(left.topLeft);
        expect(right.side).not.toEqual(zero.side);
        expect(right.side).toEqual([137, 51, 45, 255]);
        expect(right.side).not.toEqual(right.right);
        const rapid = await page.evaluate(() => {
          const canvas = document.querySelector('canvas')!;
          const result = [];
          for (let i = 0; i < 20; i++) {
            document.getElementById(i % 2 ? 'light' : 'dark')!.click();
            const ctx = canvas.getContext('2d')!;
            const pixel = (x: number, y: number) => {
              const p = ctx.getTransform().transformPoint({ x, y });
              return Array.from(ctx.getImageData(p.x, p.y, 1, 1).data);
            };
            const style = getComputedStyle(canvas.parentElement!);
            result.push([
              style.backgroundColor,
              style.transitionDuration,
              getComputedStyle(canvas).backgroundColor,
              pixel(325, 40),
              pixel(337, 21),
              pixel(350, 36),
              pixel(193, 72)[3],
            ]);
          }
          return result;
        });
        rapid.forEach((v, i) =>
          expect(v).toEqual([
            'rgba(0, 0, 0, 0)',
            '0s',
            'rgba(0, 0, 0, 0)',
            ...(i % 2
              ? [right.right, right.topRight, right.side]
              : [
                  [201, 93, 85, 255],
                  [235, 147, 138, 255],
                  [158, 64, 57, 255],
                ]),
            0,
          ]),
        );
        const tiny = await set('0', '3');
        expect(tiny.nearEnd).toEqual(zero.face);
        expect(tiny.side).not.toEqual(zero.side);
        await expect(page.locator('#dimension')).toHaveAccessibleName(/в конце 3 мм/);
      }
    });
  });
}

test('trim colours only the removed ends in the lesson, map and legend', async ({ tool: page }) => {
  await page.goto('./');
  await page.getByLabel('Длина детали 1', { exact: true }).fill('1200');
  await page.locator('#advanced summary').click();
  for (const [theme, red] of [
    ['light', 'rgb(187, 81, 74)'],
    ['dark', 'rgb(201, 93, 85)'],
  ]) {
    await page.locator('#' + theme).click();
    await page.locator('[data-help=trim]').click();
    await expect(page.locator('.trim-demo')).toHaveCSS(
      'background-image',
      new RegExp(red.replace(/[()]/g, '\\$&')),
    );
    await page.keyboard.press('Escape');
    await page.locator('#end').fill('600');
    await page.locator('#calculate').click();
    await expect(page.locator('#map .trim')).toHaveCount(1);
    for (const selector of ['#map .trim', '#legend .trim']) {
      expect(
        await page.locator(selector).evaluate((node) => getComputedStyle(node).backgroundImage),
      ).toContain(red);
    }
    expect(
      await page
        .locator('#map .trim')
        .evaluate(
          (node) =>
            node.getBoundingClientRect().width / node.parentElement!.getBoundingClientRect().width,
        ),
    ).toBeCloseTo(0.1);
    const others = await page
      .locator('#map .segment')
      .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).backgroundColor));
    expect(others).toHaveLength(2);
    expect(others).not.toContain(red);
    await page.locator('#end').fill('0');
    await page.locator('#calculate').click();
    await expect(page.locator('#map .cutrow')).toHaveCount(1);
    await expect(page.locator('#map .trim, #legend .trim')).toHaveCount(0);
  }
});

test('trim geometry survives an invalid neighbour or kerf without bypassing calculation checks', async ({
  tool: page,
}) => {
  let jobs = 0;
  page.on('worker', () => jobs++);
  await page.goto('./');
  await page.locator('#advanced summary').click();
  await page.locator('[id="p1.length"]').fill('1000');
  const dimension = page.locator('#dimension');
  // Sample 5 canvas units from each edge, inside a true 200/6000 band.
  const read = () =>
    page.locator('#bar').evaluate(async (canvas: HTMLCanvasElement) => {
      await new Promise(requestAnimationFrame);
      const ctx = canvas.getContext('2d')!;
      const sample = (x: number, y: number) => {
        const p = ctx.getTransform().transformPoint({ x, y });
        return Array.from(ctx.getImageData(p.x, p.y, 1, 1).data);
      };
      return {
        left: sample(25, 40),
        right: sample(335, 40),
        side: sample(350, 36),
        beyondLeft: sample(34, 40),
        beyondRight: sample(325, 40),
        middle: sample(180, 40),
      };
    });
  const ends = async (start: string, end: string) => {
    await page.locator('#start').fill(start);
    await page.locator('#end').fill(end);
    return read();
  };
  for (const theme of ['light', 'dark']) {
    await page.locator('#' + theme).click();
    await page.locator('#standard').fill('6000');
    await page.locator('#kerf').fill('3');
    const plain = await ends('0', '0');
    const both = await ends('200', '200');
    expect(both.left).toEqual(both.right);
    expect(both.left).not.toEqual(plain.left);
    expect(both.side).not.toEqual(plain.side);
    expect(both.beyondLeft).toEqual(plain.left);
    expect(both.beyondRight).toEqual(plain.right);
    for (const bad of ['1', '-1', '']) {
      expect(await ends(bad, '200')).toEqual({ ...both, left: plain.left });
      await expect(page.locator('#start')).toHaveAttribute('aria-invalid', 'true');
      await expect(dimension).toHaveAccessibleName(/в конце 200 мм/);
      expect(await ends('200', bad)).toEqual({ ...both, right: plain.right, side: plain.side });
      await expect(page.locator('#end')).toHaveAttribute('aria-invalid', 'true');
      await expect(dimension).toHaveAccessibleName(/в начале 200 мм/);
    }
    await page.locator('#calculate').click();
    await expect(page.locator('#end')).toBeFocused();
    await ends('200', '200');
    await page.locator('#kerf').fill('3,11');
    expect(await read()).toEqual(both);
    await expect(dimension).toHaveAccessibleName(/Проверьте пропил.*в начале 200 мм.*в конце 200 мм/);
    await page.locator('#calculate').click();
    await expect(page.locator('#kerf')).toBeFocused();
    await expect(page.locator('#output')).toBeHidden();
    await page.locator('#kerf').fill('3');
    await page.locator('#standard').fill('0');
    const invalid = await read();
    expect(invalid.left).toEqual(invalid.middle);
    expect(invalid.right).toEqual(invalid.middle);
    expect(invalid.side).toEqual(plain.side);
    await expect(dimension).toHaveAccessibleName(/Проверьте длину/);
    await page.locator('#standard').fill('6000');
    expect(await ends('4000', '2001')).toEqual(plain);
    await expect(dimension).toHaveAccessibleName(/Торцовки длиннее заготовки/);
    expect(await ends('0', '200')).toEqual({ ...both, left: plain.left });
    expect(await ends('200', '0')).toEqual({ ...both, right: plain.right, side: plain.side });
  }
  expect(jobs).toBe(0);
  // A larger warehouse bar can still be valid when the standard cannot be trimmed.
  await ends('4000', '2001');
  await page.locator('#warehouse summary').click();
  await page.locator('#stock-add').click();
  await page.locator('[id="s1.length"]').fill('8000');
  await page.locator('#calculate').click();
  await expect(page.locator('#buy')).toHaveText('0 шт.');
  await expect(page.locator('#map .trim')).toHaveCount(2);
});
