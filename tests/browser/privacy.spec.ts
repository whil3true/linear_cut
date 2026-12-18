import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempDisposableSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Page, Route } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { enterRows, expect, noOverflow, test } from './fixtures.ts';

const origin = 'https://kroymetr.ru';
const tag = 'https://mc.yandex.ru/metrika/tag.js?id=115183025';
const key = 'kroymetr:analytics:v1';

test('owner gate excludes collection and consent UI, policy works in both themes and languages', async ({
  tool: page,
  baseURL,
}) => {
  await page.addInitScript((key) => {
    localStorage.setItem(key, JSON.stringify({ choice: 'allow', time: Date.now() }));
  }, key);
  for (const [path, name, message] of [
    ['./', 'Политика конфиденциальности', 'Сбор статистики отключён'],
    ['en/', 'Privacy policy', 'Analytics is off'],
  ]) {
    await page.goto(path);
    await expect(page.locator('.privacy :is(input,button), [src*="yandex"]')).toHaveCount(0);
    expect(await page.content()).not.toContain('mc.yandex');
    const link = page.getByRole('link', { name, exact: true });
    const policyUrl = new URL(path + 'privacy/', baseURL);
    await expect(link).toHaveAttribute('href', policyUrl.pathname);
    await enterRows(page, 'parts', [['1234.5', '2', 'Personal']]);
    await page.locator('#calculate').click();
    await expect(page.locator('#output')).toBeVisible();
    for (const theme of ['light', 'dark']) {
      await page.setViewportSize({ width: theme === 'light' ? 1280 : 360, height: 800 });
      await page.locator('#' + theme).click();
      const tab = page.waitForEvent('popup');
      await link.press('Enter');
      const policy = await tab;
      await expect(policy).toHaveURL(policyUrl.href);
      await expect(policy.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(policy.locator('#privacy')).toContainText(message);
      await expect(policy.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,nofollow');
      await noOverflow(policy);
      const { violations } = await new AxeBuilder({ page: policy }).analyze();
      expect(violations.map((v) => v.id)).toEqual([]);
      await page.emulateMedia({ media: 'print' });
      await expect(page.locator('.privacy')).toBeHidden();
      await page.emulateMedia({ media: 'screen' });
      await policy.close();
      await expect(page.locator('#output')).toBeVisible();
      await expect(page.locator('[id="p1.label"]')).toHaveValue('Personal');
    }
    await page.evaluate(() => localStorage.removeItem('liner-cut:project'));
  }
});

test('privacy pages follow the system theme if storage is unavailable', async ({ tool: page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage blocked', 'SecurityError');
      },
    });
  });
  for (const colorScheme of ['dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto(colorScheme === 'dark' ? 'privacy/' : 'en/privacy/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
});

// Build the optional path only in a disposable copy. No environment variable,
// URL or browser setting can enable it in the uploaded Pages artifact.
test.describe('post-approval build, all requests intercepted', () => {
  test.use({ serviceWorkers: 'block' });
  let copy: ReturnType<typeof mkdtempDisposableSync>;
  const env = {
    ...process.env,
    BASE_PATH: '/',
    SITE_ORIGIN: origin,
    APPROVED_DOMAIN: 'kroymetr.ru',
    INDEX_MODE: 'PREVIEW',
    ASTRO_TELEMETRY_DISABLED: '1',
  };
  function audit() {
    execFileSync(process.execPath, ['scripts/check-dist.mjs'], { cwd: copy.path, env, stdio: 'pipe' });
  }
  test.beforeAll(() => {
    mkdirSync('work', { recursive: true });
    copy = mkdtempDisposableSync(resolve('work/analytics-'));
    for (const f of [
      'astro.config.mjs',
      'package.json',
      'tsconfig.json',
      'src',
      'public',
      'scripts/check-dist.mjs',
      'docs/PRIVACY_RU.md',
      'docs/PRIVACY_EN.md',
    ]) {
      cpSync(f, join(copy.path, f), { recursive: true });
    }
    const config = join(copy.path, 'src/site.ts');
    writeFileSync(
      config,
      readFileSync(config, 'utf8').replace('analyticsApproved = false', 'analyticsApproved = true'),
    );
    execFileSync(process.execPath, [resolve('node_modules/astro/bin/astro.mjs'), 'build'], {
      cwd: copy.path,
      env,
    });
    audit();
  });
  test.afterAll(() => copy?.remove());

  async function intercept(
    page: Page,
    serveTag: (r: Route) => Promise<void> = (r) =>
      r.fulfill({ contentType: 'text/javascript', body: '/* offline */' }),
  ) {
    const external: string[] = [];
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.context().route('**/*', async (r) => {
      const req = r.request();
      const url = new URL(req.url());
      if ([origin, 'http://127.0.0.1:4361', 'https://kroymetr.ru.invalid'].includes(url.origin)) {
        const path = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
        return r.fulfill({ path: join(copy.path, 'dist', path) });
      }
      external.push(req.url());
      if (req.url() !== tag) return r.abort();
      expect(req.headers().referer).toBeUndefined();
      return serveTag(r);
    });
    return { external, errors };
  }

  const calls = (page: Page) =>
    page.evaluate(() => {
      const ym = (window as Window & { ym?: { a?: IArguments[] } }).ym;
      return ym?.a?.map((call) => Array.from(call)) ?? [];
    });

  test('only opt-in loads one async counter, with a fixed pageview and no project data', async ({
    page,
  }) => {
    const { external, errors } = await intercept(page);
    await page.goto(origin + '/?name=secret#privacy', { referer: origin + '/secret' });
    const consent = page.locator('#consent');
    await expect(consent).not.toBeChecked();
    await expect(page.locator('#editor')).toHaveClass(/ym-disable-submit/);
    await enterRows(page, 'parts', [['3456.7', '1', 'Secret label']]);
    await page.locator('#calculate').click();
    await expect(page.locator('#output')).toBeVisible();
    await expect(page.locator('#editor input[inputmode]:not(.ym-disable-keys)')).toHaveCount(0);
    expect(external).toEqual([]);
    await consent.check();
    await expect
      .poll(() => calls(page))
      .toEqual([
        [
          115183025,
          'init',
          {
            ssr: false,
            url: origin + '/',
            referrer: 'about:blank',
            sendTitle: false,
            trackLinks: false,
            trackHash: false,
            accurateTrackBounce: false,
            webvisor: false,
            disableFormAnalytics: true,
            clickmap: false,
            ecommerce: false,
            disableYtm: true,
          },
        ],
        [115183025, 'destruct'],
      ]);
    expect(
      await page.locator('script[src*="mc.yandex"]').evaluate((s: HTMLScriptElement) => s.async),
    ).toBe(true);
    await page.evaluate(() => window.dispatchEvent(new Event('pageshow')));
    await page.locator('#calculate').click();
    const download = page.waitForEvent('download');
    await page.locator('#csv').click();
    await download;
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    await expect(page.locator('#paper')).toContainText('Secret label');
    expect(await calls(page)).toHaveLength(2);
    expect(external).toEqual([tag]);

    await page.locator('#language').click();
    await expect.poll(async () => (await calls(page))[0]?.[2]).toMatchObject({ url: origin + '/en/' });
    await expect(consent).toBeChecked();
    await consent.uncheck();
    await expect(page.locator('script[src*="mc.yandex"]')).toHaveCount(0);
    await consent.check();
    await expect(page.locator('#consent-status')).toContainText('next page load');
    await consent.uncheck();
    await page.reload();
    await expect(consent).not.toBeChecked();
    expect(external).toEqual([tag, tag]);
    expect(errors).toEqual([]);
  });

  test('revocation in another tab during download cancels init', async ({ page, context }) => {
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const { external } = await intercept(page, async (r) => {
      await pending;
      await r.fulfill({ contentType: 'text/javascript', body: 'window.tagReturned=true' });
    });
    await page.goto(origin + '/#privacy');
    const second = await context.newPage();
    await second.goto(origin + '/en/#privacy');
    await page.locator('#consent').check();
    await expect.poll(() => external.length).toBe(2);
    await second.locator('#consent').uncheck();
    await expect(page.locator('#consent')).not.toBeChecked();
    release();
    await expect.poll(() => page.evaluate(() => Reflect.get(window, 'tagReturned'))).toBe(true);
    expect(await calls(page)).toEqual([]);
    expect(await calls(second)).toEqual([]);
  });

  test('local and lookalike origins, stale choices and storage denial fail closed', async ({ page }) => {
    const { external, errors } = await intercept(page);
    for (const host of ['http://127.0.0.1:4361', 'https://kroymetr.ru.invalid']) {
      await page.goto(host + '/#privacy');
      await page.locator('#consent').check();
      await page.reload();
      await expect(page.locator('#consent')).toBeChecked();
    }
    await page.goto(origin + '/#privacy');
    for (const saved of [
      'invalid',
      JSON.stringify({ choice: 'allow', time: 1 }),
      JSON.stringify({ choice: 'allow', time: Date.now() + 86400000 }),
    ]) {
      await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, saved]);
      await page.reload();
      await expect(page.locator('#consent')).not.toBeChecked();
    }
    await page.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new Error('blocked');
      };
    });
    await page.locator('#consent').click();
    await expect(page.locator('#consent-status')).toContainText('не сохранён');
    await expect(page.locator('#consent')).not.toBeChecked();
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });

  for (const failure of ['blockedbyclient', 'failed', 'stub']) {
    test(failure + ' does not block the Worker or the reports', async ({ page }) => {
      const { external, errors } = await intercept(page, (r) =>
        failure === 'stub'
          ? r.fulfill({ contentType: 'text/javascript', body: 'window.ym=()=>{throw Error("blocked")}' })
          : r.abort(failure),
      );
      await page.goto(origin + '/en/#privacy');
      await page.locator('#consent').check();
      await enterRows(page, 'parts', [['1200', '2']]);
      await page.locator('#calculate').click();
      await expect(page.locator('#output')).toBeVisible();
      await expect(page.locator('#print')).toBeEnabled();
      await expect(page.locator('#csv')).toBeEnabled();
      expect(external).toEqual([tag]);
      expect(errors).toEqual([]);
    });
  }

  test.describe('JavaScript disabled', () => {
    test.use({ javaScriptEnabled: false });
    test('no fallback pixel on either page', async ({ page }) => {
      const { external } = await intercept(page);
      for (const path of ['/', '/en/']) {
        await page.goto(origin + path);
        await expect(page.locator('#privacy-link')).toBeVisible();
        await expect(page.locator('noscript img')).toHaveCount(0);
      }
      expect(external).toEqual([]);
    });
  });

  test('audit rejects other ids, extra scripts, pixels, preloads and widened CSP', () => {
    const file = join(copy.path, 'dist/index.html');
    const html = readFileSync(file, 'utf8');
    try {
      for (const changed of [
        html.replace(tag, tag + '0'),
        html.replace(tag, tag + '&extra=1'),
        html.replace('https://mc.yandex.com/watch/115183025', 'https://mc.yandex.com/'),
        html + '<script src="' + tag + '"></script>',
        html + '<script type="module">const srcUrl="https://other.invalid/script.js"</script>',
        html + '<noscript><img src="https://mc.yandex.ru/watch/115183025"></noscript>',
        html + '<link rel="preload" href="' + tag + '">',
      ]) {
        expect(changed).not.toBe(html);
        writeFileSync(file, changed);
        expect(audit).toThrow();
      }
    } finally {
      writeFileSync(file, html);
    }
  });
});
