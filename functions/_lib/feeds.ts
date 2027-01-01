// Shared helpers for the RSS feed and XML sitemap Pages Functions.

const API_URL = 'https://api.skypostnews.com';
const SITE_URL = 'https://www.skypostnews.com';

export const LANGS = [
  { code: 'en', prefix: '', langTag: 'en-us', title: 'Sky Post News' },
  { code: 'fr', prefix: '/fr', langTag: 'fr-fr', title: 'Sky Post News (Français)' },
  { code: 'rw', prefix: '/rw', langTag: 'rw-rw', title: 'Sky Post News (Kinyarwanda)' },
];

const MAX_PAGES_PER_LANG = 20;

function escapeXml(text: string): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function resolveImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  if (url.startsWith('/uploads/')) return `${API_URL}${url}`;
  if (url.startsWith('/')) return `${SITE_URL}${url}`;
  return `${SITE_URL}/${url}`;
}

async function fetchJson(url: string): Promise<any | null> {
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export async function fetchArticles(lang: string): Promise<any[]> {
  const articles: any[] = [];
  const first = await fetchJson(`${API_URL}/api/articles?page=1&pageSize=50&lang=${lang}`);
  if (!first) return articles;
  articles.push(...(Array.isArray(first) ? first : first.data || []));
  const totalPages = Math.min(first?.pagination?.totalPages || 1, MAX_PAGES_PER_LANG);
  const rest = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, i) =>
      fetchJson(`${API_URL}/api/articles?page=${i + 2}&pageSize=50&lang=${lang}`)
    )
  );
  for (const page of rest) {
    if (page) articles.push(...(Array.isArray(page) ? page : page.data || []));
  }
  return articles;
}

export async function fetchCategories(): Promise<any[]> {
  const body = await fetchJson(`${API_URL}/api/categories`);
  return Array.isArray(body) ? body : body?.data || [];
}

export function buildRss(articles: any[], langCode: string): string {
  const meta = LANGS.find(l => l.code === langCode) || LANGS[0];
  const feedUrl = `${SITE_URL}${meta.prefix}/rss.xml`;
  const lastBuild = articles[0]?.publishedAt
    ? new Date(articles[0].publishedAt).toUTCString()
    : new Date().toUTCString();

  const itemXml = articles.map(a => {
    const link = `${SITE_URL}${meta.prefix}/article/${a.slug}`;
    const image = resolveImageUrl(a.imageUrl || a.thumbnailUrl);
    const pubDate = a.publishedAt ? new Date(a.publishedAt).toUTCString() : '';
    return [
      '    <item>',
      `      <title>${escapeXml(a.title)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      pubDate ? `      <pubDate>${pubDate}</pubDate>` : '',
      `      <description>${escapeXml(a.excerpt || '')}</description>`,
      a.author?.name ? `      <author>${escapeXml(a.author.name)}</author>` : '',
      a.category?.name ? `      <category>${escapeXml(a.category.name)}</category>` : '',
      image ? `      <enclosure url="${escapeXml(image)}" type="image/jpeg" />` : '',
      image ? `      <media:thumbnail url="${escapeXml(image)}" />` : '',
      '    </item>',
    ].filter(Boolean).join('\n');
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(meta.title)}</title>
    <link>${escapeXml(SITE_URL + meta.prefix + '/')}</link>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    <description>True News Every Day — latest articles from Sky Post News.</description>
    <language>${meta.langTag}</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <ttl>15</ttl>
${itemXml}
  </channel>
</rss>`;
}

export function buildSitemap(categories: any[], articlesByLang: any[][]): string {
  const urls: string[] = [];
  const url = (loc: string, lastmod?: string, freq = 'daily', priority = '0.8') =>
    urls.push(
      `  <url>\n    <loc>${escapeXml(loc)}</loc>` +
      (lastmod ? `\n    <lastmod>${escapeXml(lastmod)}</lastmod>` : '') +
      `\n    <changefreq>${freq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`
    );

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

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;
}
