import { chromium } from '@playwright/test';

// Pass a local static build or preview URL, including its base and language path.
const url = new URL(process.argv[2] ?? 'http://127.0.0.1:4321/linear_cut/');
if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) throw Error('Use a local build');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  console.log(browser.version(), url.href);
  for (const width of [390, 1440]) {
    const mobile = width === 390;
    for (let i = 0; i < 3; i++) {
      const page = await browser.newPage({
        viewport: { width, height: mobile ? 844 : 900 },
        isMobile: mobile,
      });
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: mobile ? 4 : 1 });
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 80,
        downloadThroughput: 200000,
        uploadThroughput: 100000,
      });
      await page.addInitScript(() => {
        const sample = { cls: 0, shifts: [], longTasks: 0 };
        window.labSample = sample;
        let first = 0,
          last = 0,
          sum = 0;
        for (const type of ['layout-shift', 'largest-contentful-paint', 'longtask', 'paint']) {
          new PerformanceObserver((list) => {
            for (const e of list.getEntries()) {
              if (type === 'layout-shift' && !e.hadRecentInput) {
                if (!sum || e.startTime - last >= 1000 || e.startTime - first >= 5000) {
                  sum = 0;
                  first = e.startTime;
                }
                last = e.startTime;
                sum += e.value;
                sample.cls = Math.max(sample.cls, sum);
                sample.shifts.push(e.sources.map((s) => s.node?.id || s.node?.className));
              }
              if (type === 'longtask') sample.longTasks += Math.max(0, e.duration - 50);
              if (type === 'largest-contentful-paint') sample.lcp = e.startTime;
              if (e.name === 'first-contentful-paint') sample.fcp = e.startTime;
            }
          }).observe({ type, buffered: true });
        }
      });
      const response = await page.goto(url.href);
      if (!response?.ok()) throw Error('Page unavailable');
      await page.locator('[id="p1.length"]').waitFor();
      await page.waitForTimeout(1000);
      console.log(width, JSON.stringify(await page.evaluate(() => window.labSample)));
      await page.close();
    }
  }
} finally {
  await browser.close();
}
