// This module receives no project data. Never pass DOM text, URL parameters,
// document.referrer or export events to ym.
const id = 115183025;
const tag = 'https://mc.yandex.ru/metrika/tag.js?id=115183025';
// Limit the tag to the initial pageview. The library selects the .ru or .com
// endpoint. No image beacons, nested frames, extra scripts or goal paths.
const policy =
  "script-src 'self' https://mc.yandex.ru/metrika/tag.js; " +
  "connect-src 'self' https://mc.yandex.ru/watch/115183025 https://mc.yandex.com/watch/115183025; " +
  "img-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
const key = 'kroymetr:analytics:v1';
const lifetime = 180 * 24 * 60 * 60 * 1000;

type Choice = 'allow' | 'decline';
type Ym = ((id: number, method: 'init' | 'destruct', options?: object) => void) & {
  a?: IArguments[];
  l?: number;
};
export function setupAnalytics(productionBuild: boolean) {
  const host = window as Window & { ym?: Ym; disableYaCounter115183025?: boolean };
  const allow = document.querySelector<HTMLButtonElement>('#allow')!;
  const decline = document.querySelector<HTMLButtonElement>('#decline')!;
  const status = document.querySelector<HTMLElement>('#consent-status')!;

  function readChoice(): Choice | undefined {
    const saved = localStorage.getItem(key);
    if (!saved) return;
    const { choice, time } = JSON.parse(saved);
    const age = Date.now() - time;
    if (
      Number.isSafeInteger(time) &&
      age >= 0 &&
      age < lifetime &&
      (choice === 'allow' || choice === 'decline')
    )
      return choice;
  }

  let script: HTMLScriptElement | undefined;
  let initialized = false;
  let stopped = false;

  function stop() {
    if (!script || stopped) return;
    stopped = true;
    host.disableYaCounter115183025 = true;
    script.onload = null;
    script.remove();
  }

  function start() {
    // CI builds the same static files as Pages. Check the actual browser origin,
    // never a canonical URL, build variable, query switch or storage flag alone.
    if (
      !productionBuild ||
      location.protocol !== 'https:' ||
      location.host !== 'kroymetr.ru' ||
      !['/', '/en/'].includes(location.pathname) ||
      window !== window.top ||
      script ||
      host.disableYaCounter115183025 ||
      [...document.scripts].some((s) => s.src === tag)
    )
      return;

    // Yandex's async loader. Delay even the init command until the script loads
    // so an opt-out during a slow download cannot leave a queued pageview.
    if (!host.ym) {
      const ym: Ym = function () {
        (ym.a ??= []).push(arguments);
      };
      ym.l = Date.now();
      host.ym = ym;
    }
    script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = tag;
    script.onload = () => {
      try {
        if (initialized || stopped || host.disableYaCounter115183025 || readChoice() !== 'allow') return;
        initialized = true;
        try {
          host.ym?.(id, 'init', {
            ssr: false,
            url: location.origin + location.pathname,
            // The tag falls back to document.referrer for an empty string.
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
          });
        } finally {
          // A separate automatic form goal can fire even with Webvisor off.
          // Release the counter and its listeners in this same turn.
          host.ym?.(id, 'destruct');
        }
      } catch {
        /* Optional, including when a blocker replaces ym. */
      }
    };
    const csp = document.createElement('meta');
    csp.httpEquiv = 'Content-Security-Policy';
    csp.content = policy;
    document.head.append(csp, script);
  }

  function sync(choice?: Choice) {
    let current: Choice | undefined;
    let message = '';
    try {
      if (choice) localStorage.setItem(key, JSON.stringify({ choice, time: Date.now() }));
      current = readChoice();
      if (choice && current !== choice) throw Error();
    } catch {
      // Don't retain a previous opt-in if writing the refusal fails.
      if (choice === 'decline') {
        try {
          localStorage.removeItem(key);
        } catch {
          /* Storage is unavailable. */
        }
      }
      current = undefined;
      message = status.dataset.unsaved!;
    }
    allow.setAttribute('aria-pressed', String(current === 'allow'));
    decline.setAttribute('aria-pressed', String(current === 'decline'));
    status.textContent = current === 'allow' && stopped ? status.dataset.next! : message;
    try {
      if (current !== 'allow') stop();
      else if (document.readyState === 'complete') start();
    } catch {
      /* A blocked tag must never interrupt the calculator. */
    }
  }

  allow.onclick = () => sync('allow');
  decline.onclick = () => sync('decline');
  allow.disabled = decline.disabled = false;
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) sync();
  });
  window.addEventListener('pageshow', () => sync());
  sync();
}
