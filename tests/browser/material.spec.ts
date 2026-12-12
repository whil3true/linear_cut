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
        expect(right.side).not.toEqual(right.right);
        const rapid = await page.evaluate(() => {
          const canvas = document.querySelector('canvas')!;
          const result = [];
          for (let i = 0; i < 20; i++) {
            document.getElementById(i % 2 ? 'light' : 'dark')!.click();
            const ctx = canvas.getContext('2d')!;
            const p = ctx.getTransform().transformPoint({ x: 325, y: 40 });
            const style = getComputedStyle(canvas.parentElement!);
            result.push([
              style.backgroundColor,
              style.transitionDuration,
              getComputedStyle(canvas).backgroundColor,
              ctx.getImageData(p.x, p.y, 1, 1).data[0],
            ]);
          }
          return result;
        });
        rapid.forEach((v, i) =>
          expect(v).toEqual(['rgba(0, 0, 0, 0)', '0s', 'rgba(0, 0, 0, 0)', i % 2 ? 234 : 239]),
        );
        const tiny = await set('0', '3');
        expect(tiny.nearEnd).toEqual(zero.face);
        expect(tiny.side).not.toEqual(zero.side);
        await expect(page.locator('#dimension')).toHaveAccessibleName(/в конце 3 мм/);
      }
    });
  });
}
