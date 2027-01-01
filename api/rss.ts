// @ts-nocheck
// RSS 2.0 feed — served at /rss.xml (and /feed) via vercel.json rewrites.

const API_URL = process.env.VITE_API_URL || process.env.API_URL || 'https://api.skypostnews.com';
const SITE_URL = process.env.SITE_URL || 'https://www.skypostnews.com';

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

function resolveImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  if (url.startsWith('/uploads/')) return `${API_URL}${url}`;
  if (url.startsWith('/')) return `${SITE_URL}${url}`;
  return `${SITE_URL}/${url}`;
}

const LANG_META: Record<string, { lang: string; prefix: string; title: string }> = {
  en: { lang: 'en-us', prefix: '', title: 'Sky Post News' },
  fr: { lang: 'fr-fr', prefix: '/fr', title: 'Sky Post News (Français)' },
  rw: { lang: 'rw-rw', prefix: '/rw', title: 'Sky Post News (Kinyarwanda)' },
};

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=600');
  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');

  const langKey = LANG_META[req.query?.lang as string] ? (req.query.lang as string) : 'en';
  const meta = LANG_META[langKey];
  const feedUrl = `${SITE_URL}${meta.prefix}/rss.xml`;

  let items: any[] = [];
  try {
    const apiRes = await fetchWithTimeout(
      `${API_URL}/api/articles?pageSize=50&lang=${langKey}`, 8000,
      { headers: { Accept: 'application/json' } }
    );
    if (apiRes.ok) {
      const body = await apiRes.json();
      items = Array.isArray(body) ? body : (body.data || []);
    }
  } catch (error) {
    console.error('RSS feed fetch error:', error);
  }

  const lastBuild = items[0]?.publishedAt
    ? new Date(items[0].publishedAt).toUTCString()
    : new Date().toUTCString();

  const itemXml = items.map(a => {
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

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(meta.title)}</title>
    <link>${escapeXml(SITE_URL + meta.prefix + '/')}</link>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    <description>True News Every Day — latest articles from Sky Post News.</description>
    <language>${meta.lang}</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <ttl>15</ttl>
${itemXml}
  </channel>
</rss>`;

  return res.status(200).send(xml);
}
