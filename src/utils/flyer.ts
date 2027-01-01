// Branded social-media flyer generator.
// Renders an HD card matching the Sky Post News flyer style at the featured
// image's own resolution: photo background, AMAKURU badge over a solid
// royal-blue band, bold headline, site URL and social handle.

import { resolveUploadUrl } from '../utils/images';

type FlyerLang = 'en' | 'fr' | 'rw';

const LANG_LABEL: Record<FlyerLang, string> = {
  en: 'NEWS',
  fr: 'INFOS',
  rw: 'AMAKURU',
};

const SITE_BASE = 'www.skypostnews.com';
const BAND_BLUE = '#1449af'; // sampled from the site's shared flyer cards
const URL_BLUE = '#38b7ff';
const BADGE_TEXT = '#0d5ca8';
const MAX_EDGE = 3200; // cap the longest side so exports stay manageable

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image could not be loaded for flyer generation'));
    img.src = src;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Word-wrap helper: returns lines that fit `maxWidth`, capped at `maxLines`.
// If the last allowed line overflows, it is truncated with an ellipsis.
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): { lines: string[]; truncated: boolean } {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      lines.push(line);
      line = word;
    }
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && line) lines.push(line);
  const consumed = lines.join(' ').split(/\s+/).filter(Boolean).length;
  const truncated = consumed < words.length;
  if (truncated && lines.length) {
    let last = lines[lines.length - 1];
    while (last.length && ctx.measureText(last + '…').width > maxWidth) {
      last = last.slice(0, last.lastIndexOf(' '));
    }
    lines[lines.length - 1] = last + '…';
  }
  return { lines, truncated };
}

// Small white social glyphs (X, Instagram, Facebook, YouTube) drawn as vector
// shapes so no external assets are needed. `centerY` is the shared vertical
// centerline — every glyph is centred on it so the row reads as one line.
function drawSocialIcons(ctx: CanvasRenderingContext2D, x: number, centerY: number, size: number): number {
  const y = centerY - size / 2;
  const gap = size * 0.45;
  let cx = x;
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = size * 0.16;
  ctx.lineCap = 'round';

  // X
  ctx.beginPath();
  ctx.moveTo(cx, y); ctx.lineTo(cx + size, y + size);
  ctx.moveTo(cx + size, y); ctx.lineTo(cx, y + size);
  ctx.stroke();
  cx += size + gap;

  // Instagram: rounded square + circle
  roundRect(ctx, cx, y, size, size, size * 0.28);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + size / 2, y + size / 2, size * 0.24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + size * 0.74, y + size * 0.26, size * 0.05, 0, Math.PI * 2);
  ctx.fill();
  cx += size + gap;

  // Facebook "f"
  ctx.font = `900 ${size * 1.2}px Arial, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillText('f', cx, centerY - size * 0.04);
  cx += size * 0.7 + gap;

  // YouTube play button
  roundRect(ctx, cx, y + size * 0.08, size * 1.25, size * 0.84, size * 0.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + size * 0.48, y + size * 0.3);
  ctx.lineTo(cx + size * 0.48, y + size * 0.7);
  ctx.lineTo(cx + size * 0.82, y + size * 0.5);
  ctx.closePath();
  ctx.fill();
  cx += size * 1.25;

  return cx;
}

export async function generateFlyer(opts: {
  title: string;
  imageUrl: string;
  language: FlyerLang;
}): Promise<HTMLCanvasElement> {
  const lang = opts.language || 'en';
  const badge = LANG_LABEL[lang] || LANG_LABEL.en;
  const siteUrl = `${SITE_BASE}${lang === 'en' ? '' : '/' + lang}`;

  // Load the photo first — the flyer is rendered at the image's own
  // resolution (HD), capped at MAX_EDGE on the longest side.
  const photo = await loadImage(resolveUploadUrl(opts.imageUrl));
  const downScale = Math.min(1, MAX_EDGE / Math.max(photo.width, photo.height));
  const W = Math.round(photo.width * downScale);
  const H = Math.round(photo.height * downScale);
  const u = Math.min(W, H) / 1080; // scale unit — every measure derives from this

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  // ── Background photo (native size) ──────────────────────────────────────
  ctx.drawImage(photo, 0, 0, W, H);

  // ── Solid royal-blue band at the bottom ─────────────────────────────────
  const bandH = H * 0.31;
  const bandTop = H - bandH;
  ctx.fillStyle = BAND_BLUE;
  ctx.fillRect(0, bandTop, W, bandH);

  let logoImg: HTMLImageElement | null = null;
  try {
    logoImg = await loadImage('/logo-bird.png');
  } catch { /* logo optional */ }

  // ── Top-left brand mark on a dark plate ─────────────────────────────────
  // The plate covers the small watermark some featured photos already carry,
  // so only ONE logo is visible — and it keeps the mark readable on bright
  // photos. Small and corner-tucked so it never covers faces.
  const markX = 34 * u;
  const markY = 32 * u;
  const birdH = 86 * u;

  // Measure the mark block to size the plate — it must span the full area
  // where photos carry the baked watermark (~x 1–26%, y 1–12% of a 1080 card).
  ctx.font = `900 ${44 * u}px Arial, sans-serif`;
  const spW = ctx.measureText('Sky Post').width;
  ctx.font = `900 ${28 * u}px Arial, sans-serif`;
  const newsW = ctx.measureText('NEWS').width + 18 * u;
  const birdW = logoImg ? (logoImg.width / logoImg.height) * birdH + 15 * u : 0;
  const markW = birdW + Math.max(spW, newsW);
  const markH = birdH;
  const platePadX = 22 * u;
  const platePadY = 16 * u;
  const plateX = Math.max(0, markX - platePadX);
  const plateY = Math.max(0, markY - platePadY);
  const plateW = Math.max(markW + platePadX * 2, 285 * u);
  const plateH = Math.max(markH + platePadY * 2, 135 * u);
  ctx.fillStyle = 'rgba(5, 10, 25, 0.45)';
  roundRect(ctx, plateX, plateY, plateW, plateH, 14 * u);
  ctx.fill();

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 7 * u;
  ctx.shadowOffsetY = 2 * u;
  let mx = markX;
  if (logoImg) {
    const bw = (logoImg.width / logoImg.height) * birdH;
    ctx.drawImage(logoImg, mx, markY, bw, birdH);
    mx += bw + 15 * u;
  }
  const textMidY = markY + birdH / 2;
  ctx.font = `900 ${44 * u}px Arial, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Sky Post', mx, textMidY - 13 * u);
  ctx.font = `900 ${28 * u}px Arial, sans-serif`;
  const chipY = textMidY + 12 * u;
  ctx.fillStyle = '#d9232e';
  roundRect(ctx, mx, chipY, newsW, 40 * u, 7 * u);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText('NEWS', mx + 9 * u, chipY + 21 * u);
  ctx.restore();

  // ── White badge straddling the band's top-left edge ─────────────────────
  const badgeH = 95 * u;
  const badgeY = bandTop - badgeH * 0.78;
  const margin = 48 * u;
  ctx.font = `900 ${44 * u}px Arial, sans-serif`;
  ctx.textBaseline = 'middle';
  const badgeTextW = ctx.measureText(badge).width;
  const badgeIcon = 60 * u;
  const badgeW = badgeIcon + 16 * u + badgeTextW + 30 * u;
  const badgeX = 0; // flush with the card's left edge, like the shared flyers
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 12 * u);
  ctx.fill();
  if (logoImg) {
    const ih = badgeIcon - 10 * u;
    const iw = (logoImg.width / logoImg.height) * ih;
    ctx.drawImage(logoImg, badgeX + 14 * u, badgeY + (badgeH - ih) / 2, iw, ih);
  }
  ctx.fillStyle = BADGE_TEXT;
  ctx.fillText(badge, badgeX + badgeIcon + 16 * u, badgeY + badgeH / 2 + 1);

  // ── Headline inside the band ────────────────────────────────────────────
  const headline = (opts.title || '').toUpperCase();
  const maxWidth = W - margin * 2;
  let fontSize = 62 * u;
  let lines: string[] = [];
  for (; fontSize > 30 * u; fontSize -= 4 * u) {
    ctx.font = `900 ${fontSize}px 'Arial Black', Arial, sans-serif`;
    const res = wrapText(ctx, headline, maxWidth, 3);
    lines = res.lines;
    if (!res.truncated) break;
  }
  const lineH = fontSize * 1.18;
  let textY = bandTop + 26 * u;
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'top';
  for (const ln of lines) {
    ctx.fillText(ln, margin, textY);
    textY += lineH;
  }

  // ── Bottom row inside the band: site URL + social handle ────────────────
  // Everything shares one vertical centerline so the row reads as one line.
  const bottomY = H - 46 * u;
  ctx.font = `700 ${34 * u}px Arial, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = URL_BLUE;
  ctx.fillText(siteUrl, margin, bottomY);

  const handle = 'SkyPost01';
  ctx.font = `900 ${34 * u}px Arial, sans-serif`;
  const handleW = ctx.measureText(handle).width;
  const iconSize = 32 * u;
  // X + IG + f + YouTube widths plus 3 gaps of 0.45×size = 5.3×size total
  const iconsBlockW = iconSize * 5.3;
  const rightX = W - margin - iconsBlockW - 18 * u - handleW;
  drawSocialIcons(ctx, rightX, bottomY, iconSize);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(handle, rightX + iconsBlockW + 18 * u, bottomY);

  return canvas;
}
