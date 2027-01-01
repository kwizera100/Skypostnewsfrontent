// @ts-nocheck
// Edge OG-image function — renders the same branded flyer card the article
// page's FLYER button produces, so shared links show the flyer as og:image.
// Falls back to the plain featured image on any failure.

import { ImageResponse } from '@vercel/og';

export const config = { runtime: 'edge' };

const API_URL = process.env.VITE_API_URL || process.env.API_URL || 'https://api.skypostnews.com';
const SITE_URL = process.env.SITE_URL || 'https://www.skypostnews.com';
const DEFAULT_IMAGE = `${SITE_URL}/logo-rect.jpg`;

const BAND_BLUE = '#1449af';
const URL_BLUE = '#38b7ff';
const BADGE_TEXT = '#0d5ca8';

const BADGE: Record<string, string> = { en: 'NEWS', fr: 'INFOS', rw: 'AMAKURU' };

const FONTS = [
  { name: 'Archivo', url: 'https://cdn.jsdelivr.net/npm/@fontsource/archivo-black@5.2.5/files/archivo-black-latin-400-normal.woff', weight: 400 },
  { name: 'Inter', url: 'https://cdn.jsdelivr.net/npm/@fontsource/inter@5.2.5/files/inter-latin-800-normal.woff', weight: 800 },
  { name: 'Inter', url: 'https://cdn.jsdelivr.net/npm/@fontsource/inter@5.2.5/files/inter-latin-600-normal.woff', weight: 600 },
];

let fontCache: { name: string; data: ArrayBuffer; weight: number; style: string }[] | null = null;

async function loadFonts() {
  if (fontCache) return fontCache;
  const fonts = await Promise.all(
    FONTS.map(async (f) => {
      const res = await fetch(f.url);
      if (!res.ok) throw new Error(`font ${f.name} ${res.status}`);
      return { name: f.name, data: await res.arrayBuffer(), weight: f.weight, style: 'normal' };
    })
  );
  fontCache = fonts;
  return fonts;
}

function resolveImageUrl(url: string | null | undefined): string {
  if (!url) return DEFAULT_IMAGE;
  if (/web\.archive\.org\/web\/\d+/.test(url) && !/web\.archive\.org\/web\/\d+im_/.test(url)) {
    url = url.replace(/^(https?:\/\/web\.archive\.org\/web\/)(\d+)(\/)/, '$1$2im_$3');
  }
  if (url.startsWith('http')) return url;
  if (url.startsWith('/uploads/')) return `${API_URL}${url}`;
  if (url.startsWith('/')) return `${SITE_URL}${url}`;
  return `${SITE_URL}/${url}`;
}

const ICON = {
  x: (s: number) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round">
      <path d="M4 4 L20 20 M20 4 L4 20" />
    </svg>
  ),
  ig: (s: number) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.6" />
      <circle cx="17.4" cy="6.6" r="1.4" fill="#fff" stroke="none" />
    </svg>
  ),
  fb: (s: number) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="#fff">
      <path d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.25-1.5 1.55-1.5h1.65V4.6c-.29-.04-1.27-.12-2.42-.12-2.4 0-4.04 1.46-4.04 4.15v2.3H7.5V14h2.7v8h3.3z" />
    </svg>
  ),
  yt: (s: number) => (
    <svg width={s * 1.25} height={s} viewBox="0 0 30 24" fill="none" stroke="#fff" stroke-width="2.2">
      <rect x="1.5" y="2.5" width="27" height="19" rx="5" />
      <path d="M12.5 8l6.5 4-6.5 4z" fill="#fff" stroke="none" />
    </svg>
  ),
};

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const origin = url.origin;
  const slug = (url.searchParams.get('slug') || '').replace(/\/+$/, '');
  const lang = ['fr', 'rw'].includes(url.searchParams.get('lang') || '') ? url.searchParams.get('lang')! : 'en';
  const badge = BADGE[lang];
  const siteText = `www.skypostnews.com${lang === 'en' ? '' : '/' + lang}`;

  if (!slug || !/^[a-z0-9][a-z0-9-]*$/i.test(slug)) {
    return Response.redirect(DEFAULT_IMAGE, 302);
  }

  let article: any;
  try {
    const r = await fetch(`${API_URL}/api/articles/${encodeURIComponent(slug)}`, {
      headers: { Accept: 'application/json' },
    });
    if (!r.ok) throw new Error(String(r.status));
    article = await r.json();
    if (!article?.id) throw new Error('no article');
  } catch {
    return Response.redirect(DEFAULT_IMAGE, 302);
  }

  const photoUrl = resolveImageUrl(article.imageUrl || article.thumbnailUrl);
  const title = String(article.title || 'Sky Post News').toUpperCase();
  const logoUrl = `${origin}/logo-bird.png`;

  let fonts;
  try {
    fonts = await loadFonts();
  } catch {
    // Fonts are required for text rendering — fall back to the raw photo.
    return Response.redirect(photoUrl, 302);
  }

  try {
    return new ImageResponse(
      (
        <div
          style={{
            display: 'flex',
            position: 'relative',
            width: 1200,
            height: 630,
            background: '#0b1220',
            overflow: 'hidden',
            fontFamily: 'Inter',
          }}
        >
          {/* photo */}
          <img
            src={photoUrl}
            style={{ position: 'absolute', top: 0, left: 0, width: 1200, height: 630, objectFit: 'cover' }}
          />

          {/* top-left plate + brand mark */}
          <div
            style={{
              position: 'absolute',
              top: 18,
              left: 14,
              display: 'flex',
              alignItems: 'center',
              background: 'rgba(5,10,25,0.72)',
              borderRadius: 14,
              padding: '12px 18px',
            }}
          >
            <img src={logoUrl} width={52} height={52} style={{ objectFit: 'contain' }} />
            <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 12 }}>
              <span style={{ color: '#ffffff', fontSize: 27, fontFamily: 'Archivo', lineHeight: 1 }}>Sky Post</span>
              <span
                style={{
                  background: '#0284c7',
                  color: '#ffffff',
                  fontSize: 15,
                  fontWeight: 800,
                  borderRadius: 6,
                  padding: '3px 9px',
                  marginTop: 6,
                  alignSelf: 'flex-start',
                  lineHeight: 1.1,
                }}
              >
                NEWS
              </span>
            </div>
          </div>

          {/* badge straddling the band's top-left edge */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 630 - 195 - 40,
              display: 'flex',
              alignItems: 'center',
              background: '#ffffff',
              borderRadius: 10,
              padding: '9px 22px 9px 12px',
            }}
          >
            <img src={logoUrl} width={36} height={36} style={{ objectFit: 'contain' }} />
            <span style={{ color: BADGE_TEXT, fontSize: 26, fontFamily: 'Archivo', marginLeft: 10, lineHeight: 1 }}>
              {badge}
            </span>
          </div>

          {/* solid royal-blue band */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 435,
              width: 1200,
              height: 195,
              background: BAND_BLUE,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '16px 34px 18px 34px',
            }}
          >
            <div
              style={{
                color: '#ffffff',
                fontSize: 37,
                fontFamily: 'Archivo',
                lineHeight: 1.16,
                letterSpacing: 0.5,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {title}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: URL_BLUE, fontSize: 20, fontWeight: 600 }}>{siteText}</span>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {ICON.x(19)}
                <span style={{ width: 12 }} />
                {ICON.ig(19)}
                <span style={{ width: 12 }} />
                {ICON.fb(19)}
                <span style={{ width: 12 }} />
                {ICON.yt(19)}
                <span style={{ width: 14 }} />
                <span style={{ color: '#ffffff', fontSize: 21, fontWeight: 800 }}>SkyPost01</span>
              </div>
            </div>
          </div>
        </div>
      ),
      { width: 1200, height: 630, fonts }
    );
  } catch {
    return Response.redirect(photoUrl, 302);
  }
}
