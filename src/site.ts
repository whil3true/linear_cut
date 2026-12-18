import { languages, pathFor, type Locale } from './i18n/shared.ts';

// Only change by reviewed PR after the operator, public policy and tag settings are approved.
export const analyticsApproved = false;

const pagesOrigin = 'https://whil3true.github.io';
const pagesBase = '/linear_cut/';

type Config = Partial<Record<'INDEX_MODE' | 'BASE_PATH' | 'SITE_ORIGIN' | 'APPROVED_DOMAIN', string>>;

// Used by Astro before writing any files, by the page templates and by the dist audit.
export function siteConfig(env: Config) {
  const mode = env.INDEX_MODE ?? 'PREVIEW';
  if (mode !== 'PREVIEW' && mode !== 'RELEASE') throw Error('Expected INDEX_MODE=PREVIEW or RELEASE');
  const release = mode === 'RELEASE';
  const base = (env.BASE_PATH ?? pagesBase).replace(/\/?$/, '/');
  if (!/^(?:\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*)*\/$/.test(base)) throw Error('Invalid BASE_PATH');
  if (release && (base !== '/' || env.BASE_PATH !== '/')) throw Error('RELEASE requires BASE_PATH=/');

  // Do not infer the approved host from the origin or from a request header.
  let origin = base === pagesBase ? pagesOrigin : undefined;
  if (release || env.SITE_ORIGIN !== undefined || env.APPROVED_DOMAIN !== undefined) {
    const host = env.APPROVED_DOMAIN;
    if (
      !host ||
      host.length > 253 ||
      !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]+)$/.test(host) ||
      /(^|\.)(github\.io|localhost|local|invalid|test|example|internal)$/.test(host)
    )
      throw Error('Set APPROVED_DOMAIN to a public custom DNS hostname');
    origin = 'https://' + host;
    if (
      (env.SITE_ORIGIN !== origin && env.SITE_ORIGIN !== origin + '/') ||
      new URL(origin).hostname !== host
    )
      throw Error('SITE_ORIGIN must be the approved HTTPS origin without a path, credentials or port');
  }
  const url = (locale: Locale) => origin && origin + pathFor(base, locale);
  const routes = (Object.keys(languages) as Locale[]).map((lang) => ({ lang, href: url(lang) }));
  return {
    mode,
    release,
    base,
    origin,
    url,
    routes,
    alternates: [...routes, { lang: 'x-default', href: url('ru') }],
    robots: release ? 'index,follow' : 'noindex,nofollow',
  };
}

export function indexingFiles(site: ReturnType<typeof siteConfig>) {
  if (!site.release) return {};
  const urls = site.routes.map(({ href }) => '  <url><loc>' + href + '</loc></url>').join('\n');
  return {
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`,
    'robots.txt': `User-agent: *
Allow: /
Sitemap: ${site.origin}/sitemap.xml
`,
  };
}
