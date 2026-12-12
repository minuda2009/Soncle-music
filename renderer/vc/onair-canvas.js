// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
// Canvas version of the on-air card, used for the recorded video. It draws the same design as
// renderer/vc/show.js (station lockup, role, title, artist, next, live badge, snow, progress) at
// 1920x1080, so a show recording is the on-air picture plus the final mix, not audio alone.
// The canvas is never added to the page; `stream()` feeds it to MediaRecorder.
import { onAirLabels } from './show.js';

export const ONAIR_W = 1920, ONAIR_H = 1080;
const FONT = '"Nirmala UI","Iskoola Pota",system-ui,sans-serif';
const GOLD = '#e8c9a0', PALE = '#f0dcc0', COLD = '#b9c9ea';
const LOGO = new URL('./vc-logo.png', import.meta.url).href;

const loadImage = (url, cors = true) => new Promise((res, rej) => {
  const img = new Image();
  if (cors) img.crossOrigin = 'anonymous';
  img.decoding = 'async';
  img.onload = () => res(img);
  img.onerror = () => rej(new Error('image failed'));
  img.src = url;
});

const ellipsize = (ctx, text, maxW) => {
  if (ctx.measureText(text).width <= maxW) return text;
  let s = String(text || '');
  while (s.length > 1 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
  return s + '…';
};

const wrapLines = (ctx, text, font, maxW, maxLines) => {
  ctx.font = font;
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const all = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (!line || ctx.measureText(t).width <= maxW) line = t;
    else { all.push(line); line = w; }
  }
  if (line) all.push(line);
  const out = all.slice(0, maxLines);
  if (all.length > maxLines) out[maxLines - 1] = all.slice(maxLines - 1).join(' ');
  return out.map((l) => ellipsize(ctx, l, maxW));
};

const roundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

/**
 * @param {{ background?: string, width?: number, height?: number }} opts
 * @returns {{ canvas: HTMLCanvasElement, update(cur: object, next: object): void,
 *   progress(now: number, dur: number): void, setBackground(url: string): Promise<void>,
 *   start(): void, stream(fps?: number): MediaStream, destroy(): void }}
 */
export function createOnAirCanvas({ background, live = true, width = ONAIR_W, height = ONAIR_H } = {}) {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  const ctx = canvas.getContext('2d');
  const u = width / ONAIR_W;
  let labels = onAirLabels(null, null);
  let isLive = live;
  let progress = 0;
  let bgImg = null, bgObj = null, logo = null;
  let raf = 0, started = false, lastPaint = 0, snowAt = 0, t0 = 0;
  const flakes = Array.from({ length: 230 }, () => ({
    x: Math.random() * width, y: Math.random() * height,
    r: (0.6 + Math.random() * 2.2) * u, s: (0.25 + Math.random() * 0.9) * u, d: Math.random() * Math.PI * 2,
  }));

  const loadBg = async (url) => {
    if (bgObj) { URL.revokeObjectURL(bgObj); bgObj = null; }
    bgImg = null;
    if (!url) return;
    try {
      if (/^(blob:|data:)/.test(url)) { bgImg = await loadImage(url, false); return; }
      const res = await fetch(url, { mode: 'cors' });
      if (!res.ok) throw new Error(`image ${res.status}`);
      const blob = await res.blob();
      bgObj = URL.createObjectURL(blob);
      bgImg = await loadImage(bgObj, false);
    } catch { bgImg = null; }
  };

  const backgroundFallback = () => {
    const g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, '#06111c'); g.addColorStop(0.38, '#16323c'); g.addColorStop(0.66, '#52695f');
    g.addColorStop(0.84, '#bd875d'); g.addColorStop(1, '#e3ad77');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  };

  const drawBackground = (time) => {
    if (!bgImg) return backgroundFallback();
    const p = 0.5 - 0.5 * Math.cos((time / 60) * Math.PI * 2);
    const s = 1.04 + 0.06 * p;
    const tx = -width * 0.015 * p, ty = -height * 0.01 * p;
    const scale = Math.max((width * s) / bgImg.width, (height * s) / bgImg.height);
    const dw = bgImg.width * scale, dh = bgImg.height * scale;
    ctx.drawImage(bgImg, (width - dw) / 2 + tx, (height - dh) / 2 + ty, dw, dh);
  };

  const drawScrim = () => {
    const vignette = ctx.createRadialGradient(width / 2, height * 0.38, 0, width / 2, height * 0.38, Math.max(width, height) * 0.75);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(0.42, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.5)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);

    const lowerLeft = ctx.createRadialGradient(0, height, 0, 0, height, width * 0.9);
    lowerLeft.addColorStop(0, 'rgba(0,0,0,0.72)');
    lowerLeft.addColorStop(0.58, 'rgba(0,0,0,0)');
    lowerLeft.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lowerLeft;
    ctx.fillRect(0, 0, width, height);

    const bottom = ctx.createLinearGradient(0, height * 0.72, 0, height);
    bottom.addColorStop(0, 'rgba(0,0,0,0)');
    bottom.addColorStop(1, 'rgba(0,0,0,0.5)');
    ctx.fillStyle = bottom;
    ctx.fillRect(0, height * 0.72, width, height * 0.28);
  };

  const drawSnow = (now) => {
    const dt = Math.min(0.1, (now - snowAt) / 1000 || 0.033);
    snowAt = now;
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (const f of flakes) {
      f.y += f.s * dt * 60;
      f.d += 0.01 * dt * 60;
      f.x += Math.sin(f.d) * 0.4 * u * dt * 60;
      if (f.y > height + 5) { f.y = -5; f.x = Math.random() * width; }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawLogo = () => {
    if (!logo) return;
    const size = Math.max(54 * u, width * 0.058);
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 14 * u;
    ctx.shadowOffsetY = 2 * u;
    ctx.drawImage(logo, width - width * 0.026 - size, height * 0.032, size, size);
    ctx.restore();
  };

  const drawLive = () => {
    const label = isLive ? 'LIVE' : 'REHEARSAL';
    const size = Math.max(9 * u, width * 0.0056);
    const padX = width * 0.0075, padY = height * 0.0045;
    const gap = width * 0.0045, dot = Math.max(5 * u, width * 0.0045);
    const font = `600 ${size}px ${FONT}`;
    ctx.font = font;
    ctx.letterSpacing = `${size * 0.2}px`;
    const tw = ctx.measureText(label).width;
    const h = Math.max(dot, size) + padY * 2;
    const w = padX * 2 + dot + gap + tw;
    const x = width * 0.032, y = height * 0.032;
    ctx.save();
    roundRect(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = 'rgba(10,14,18,0.42)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1 * u;
    ctx.stroke();
    ctx.shadowColor = isLive ? 'rgba(255,90,95,0.8)' : 'rgba(232,201,160,0.7)';
    ctx.shadowBlur = 14 * u;
    ctx.fillStyle = isLive ? '#ff5a5f' : '#e8c9a0';
    ctx.beginPath();
    ctx.arc(x + padX + dot / 2, y + h / 2, dot / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + padX + dot + gap, y + h / 2 + 0.5 * u);
    ctx.restore();
  };

  const text = (value, x, y, { size, weight = 400, color = '#fff', alpha = 1, spacing = 0, maxW, shadow = true }) => {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.letterSpacing = `${spacing}px`;
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    if (shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 14 * u;
      ctx.shadowOffsetY = 2 * u;
    }
    ctx.textBaseline = 'top';
    ctx.fillText(maxW ? ellipsize(ctx, value, maxW) : String(value || ''), x, y);
    ctx.shadowColor = 'transparent';
    ctx.globalAlpha = 1;
    ctx.letterSpacing = '0px';
  };

  const drawLowerThird = () => {
    const left = width * 0.03;
    const bottom = height - height * 0.048;
    const maxW = Math.min(width * 0.6, width - left - width * 0.26);
    const showSize = 13.4 * u, roleSize = 10.75 * u, titleSize = 41.3 * u, artistSize = 17.7 * u, nextSize = 14.2 * u;
    const showH = showSize * 1.2, roleH = roleSize, titleLH = titleSize * 1.12;
    const artistH = artistSize * 1.3, nextH = nextSize * 1.3;
    const showBottom = 9.7 * u, roleBottom = 6.5 * u, artistTop = 4.9 * u, nextTop = 14 * u;
    const hasRole = !!labels.role, hasTitle = !!labels.title;
    const titleLines = hasTitle ? wrapLines(ctx, labels.title, `500 ${titleSize}px ${FONT}`, maxW, 2) : [];
    const titleH = titleLines.length * titleLH;
    const hasArtist = !!labels.artist, hasNext = !!labels.next;
    let blockH = showH + showBottom;
    if (hasRole) blockH += roleH + roleBottom;
    if (hasTitle) blockH += titleH;
    if (hasArtist) blockH += artistTop + artistH;
    if (hasNext) blockH += nextTop + nextH;
    let y = bottom - blockH;

    const ruleW = Math.max(22 * u, width * 0.022);
    const ruleGrad = ctx.createLinearGradient(left, 0, left + ruleW, 0);
    ruleGrad.addColorStop(0, GOLD);
    ruleGrad.addColorStop(1, 'rgba(232,201,160,0)');
    ctx.fillStyle = ruleGrad;
    ctx.fillRect(left, y + showH / 2 - 1 * u, ruleW, 2 * u);
    text('VIBES OF CEYLON', left + ruleW + width * 0.007, y, {
      size: showSize, weight: 600, color: PALE, alpha: 0.85, spacing: 2.4 * u,
      maxW: maxW - ruleW - width * 0.007,
    });
    y += showH + showBottom;

    if (hasRole) {
      text(labels.role.toUpperCase(), left, y, {
        size: roleSize, weight: 600, color: labels.sleep ? COLD : GOLD,
        alpha: 0.9, spacing: 2.4 * u, maxW,
      });
      y += roleH + roleBottom;
    }

    if (hasTitle) {
      titleLines.forEach((line, i) => text(line, left, y + i * titleLH, { size: titleSize, weight: 500, maxW }));
      y += titleH;
    }

    if (hasArtist) {
      y += artistTop;
      text(labels.artist, left, y, { size: artistSize, alpha: 0.78, maxW });
      y += artistH;
    }

    if (hasNext) {
      y += nextTop;
      const label = 'NEXT';
      text(label, left, y, { size: nextSize, weight: 600, color: GOLD, alpha: 0.9, spacing: 2.55 * u });
      ctx.font = `600 ${nextSize}px ${FONT}`;
      ctx.letterSpacing = `${2.55 * u}px`;
      const labelW = ctx.measureText(label).width;
      ctx.letterSpacing = '0px';
      text(labels.next, left + labelW + width * 0.006, y, {
        size: nextSize, alpha: 0.72, maxW: maxW - labelW - width * 0.006,
      });
    }
  };

  const drawProgress = () => {
    const h = Math.max(2 * u, width * 0.001);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(0, height - h, width, h);
    if (progress <= 0) return;
    const g = ctx.createLinearGradient(0, 0, width, 0);
    g.addColorStop(0, GOLD);
    g.addColorStop(1, '#f6e6c8');
    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(232,201,160,0.45)';
    ctx.shadowBlur = 14 * u;
    ctx.fillRect(0, height - h, width * progress, h);
    ctx.shadowColor = 'transparent';
  };

  const paint = (now) => {
    const time = (now - t0) / 1000;
    ctx.clearRect(0, 0, width, height);
    drawBackground(time);
    drawScrim();
    drawSnow(now);
    drawLogo();
    drawLive();
    drawLowerThird();
    drawProgress();
  };

  const loop = (now) => {
    if (!started) return;
    raf = requestAnimationFrame(loop);
    if (now - lastPaint < 33) return;
    lastPaint = now;
    paint(now);
  };

  loadBg(background);
  loadImage(LOGO, false).then((img) => { logo = img; }).catch(() => {});

  return {
    canvas,
    update(cur, nxt) { labels = onAirLabels(cur, nxt); },
    progress(now, dur) { progress = dur > 0 ? Math.max(0, Math.min(1, now / dur)) : 0; },
    async setBackground(url) { await loadBg(url); },
    start() {
      if (started) return;
      started = true;
      t0 = performance.now();
      lastPaint = 0;
      paint(t0);
      loop(t0);
    },
    stream(fps = 30) { return canvas.captureStream(fps); },
    destroy() {
      started = false;
      cancelAnimationFrame(raf);
      if (bgObj) URL.revokeObjectURL(bgObj);
      bgObj = null;
    },
  };
}
