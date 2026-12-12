import { test, expect } from './fixtures.ts';
import { demo } from '../../src/domain/project.ts';
import { parse } from '../../src/domain/parse.ts';
import { solve, type Outcome } from '../../src/solver/solve.ts';

test('late replies and worker deadlines never restore an unverified or obsolete result', async ({
  tool: page,
}) => {
  const parsed = parse(demo());
  if (!parsed.ok) throw Error('Invalid example');
  const found = solve(parsed.project);
  if (found.status !== 'found') throw Error('Example must solve');
  await page.clock.install();
  await page.addInitScript(() => {
    let id = 0;
    class DelayedWorker {
      onmessage?: (e: MessageEvent) => void;
      postMessage() {
        // Retain the handler after termination to simulate an already queued reply.
        window.addEventListener('reply' + ++id, (event) => {
          this.onmessage?.(new MessageEvent('message', { data: (event as CustomEvent).detail }));
        });
      }
      terminate() {}
    }
    Object.defineProperty(window, 'Worker', { value: DelayedWorker });
  });
  const reply = (id: number, outcome: Outcome) =>
    page.evaluate(
      ({ id, outcome }) => {
        window.dispatchEvent(new CustomEvent('reply' + id, { detail: outcome }));
      },
      { id, outcome },
    );
  await page.goto('./');
  await page.locator('#example').click();
  await page.locator('#kerf-range').press('ArrowRight');
  await expect(page.locator('#status')).toHaveText('Данные изменились');
  await page.locator('#calculate').click();
  await reply(1, found);
  await expect(page.locator('#status')).toContainText('Рассчитываем');
  await page.clock.fastForward(8001);
  await expect(page.locator('#message')).toContainText('Время поиска истекло');
  await expect(page.locator('#calculate')).toBeFocused();
  await reply(2, found);
  await expect(page.locator('#output')).toBeHidden();
  await page.locator('#kerf').fill('3');
  await page.locator('#calculate').click();
  await reply(3, { status: 'timeout', plan: found.plan });
  await expect(page.locator('#message')).toContainText('полностью проверенных');
  await expect(page.locator('#left')).toHaveText('1 582 мм');
  const download = page.waitForEvent('download');
  await page.locator('#csv').click();
  const data = await (await (await download).createReadStream()).toArray();
  expect(Buffer.concat(data).toString('utf8')).toContain('Остановлен по времени');
});
