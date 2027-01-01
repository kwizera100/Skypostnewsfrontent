// @ts-nocheck
// XML sitemap — served at /sitemap.xml via vercel.json rewrite.

const API_URL = process.env.VITE_API_URL || process.env.API_URL || 'https://api.skypostnews.com';
const SITE_URL = process.env.SITE_URL || 'https://www.skypostnews.com';

const LANGS = [
  { code: 'en', prefix: '' },
  { code: 'fr', prefix: '/fr' },
  { code: 'rw', prefix: '/rw' },
];

const MAX_PAGES_PER_LANG = 20; // 20 x 50 = up to 1000 articles per language

function fetchWithTimeout(url: string, ms: number, opts: Record<string, any> = {}): Promise<Response> {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return fetch(url, { ...opts, signal: AbortSignal.timeout(ms) });
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return fetch(url, { ...opts, signal: controller.signal }).finally(() => clearTimeout(timer));
}

function escapeXml(text: string): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function fetchArticles(lang: string): Promise<any[]> {
  const articles: any[] = [];
  try {
    const first = await fetchWithTimeout(`${API_URL}/api/articles?page=1&pageSize=50&lang=${lang}`, 8000, {
      headers: { Accept: 'application/json' },
    });
    if (!first.ok) return articles;
    const body = await first.json();
    const list = Array.isArray(body) ? body : (body.data || []);
    articles.push(...list);
    const totalPages = Math.min(body?.pagination?.totalPages || 1, MAX_PAGES_PER_LANG);
    const rest = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) =>
        fetchWithTimeout(`${API_URL}/api/articles?page=${i + 2}&pageSize=50&lang=${lang}`, 8000, {
          headers: { Accept: 'application/json' },
        }).then(r => (r.ok ? r.json() : null)).catch(() => null)
      )
    );
    for (const page of rest) {
      const items = Array.isArray(page) ? page : (page?.data || []);
      articles.push(...items);
    }
  } catch (error) {
    console.error(`Sitemap: failed to fetch ${lang} articles`, error);
  }
  return articles;
}

async function fetchCategories(): Promise<any[]> {
  try {
    const res = await fetchWithTimeout(`${API_URL}/api/categories`, 8000, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const body = await res.json();
      return Array.isArray(body) ? body : (body.data || []);
    }
  } catch (error) {
    console.error('Sitemap: failed to fetch categories', error);
  }
  return [];
}

export default async function handler(_req: any, res: any) {
  res.setHeader('Cache-Control', 'public, max-age=1800, s-maxage=3600');
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');

  const urls: string[] = [];
  const url = (loc: string, lastmod?: string, freq = 'daily', priority = '0.8') =>
    urls.push(
      `  <url>\n    <loc>${escapeXml(loc)}</loc>` +
      (lastmod ? `\n    <lastmod>${escapeXml(lastmod)}</lastmod>` : '') +
      `\n    <changefreq>${freq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`
    );

  const [categories, ...articlesByLang] = await Promise.all([
    fetchCategories(),
    ...LANGS.map(l => fetchArticles(l.code)),
  ]);

  for (const l of LANGS) {
    url(`${SITE_URL}${l.prefix}/`, undefined, 'hourly', '1.0');
    url(`${SITE_URL}${l.prefix}/about`, undefined, 'monthly', '0.5');
    url(`${SITE_URL}${l.prefix}/privacy`, undefined, 'yearly', '0.3');
  }

  for (const cat of categories) {
    if (!cat?.slug) continue;
    for (const l of LANGS) {
      url(`${SITE_URL}${l.prefix}/category/${cat.slug}`, undefined, 'hourly', '0.7');
    }
  }

  LANGS.forEach((l, i) => {
    for (const a of articlesByLang[i]) {
      if (!a?.slug) continue;
      const lastmod = a.publishedAt ? new Date(a.publishedAt).toISOString().split('T')[0] : undefined;
      url(`${SITE_URL}${l.prefix}/article/${a.slug}`, lastmod, 'weekly', '0.8');
    }
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

  return res.status(200).send(xml);
}
