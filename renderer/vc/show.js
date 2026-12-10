// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
import { createHybridMp4 } from './mp4.js';
// VC Broadcast, full show: the show clock and chapter log (YouTube description timestamps),
// recording the final mix, and the on-air screen for OBS. Pure parts are exported for tests.

const pad = (n) => String(n).padStart(2, '0');
export function stamp(sec, long) {
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return long ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/**
 * YouTube chapters from what played: [{ at: seconds into the show, title, artist, kind: 'song'|'jingle'|'sleep' }].
 * The opening jingle is "Intro"; other jingles fold into the song after them; the sleep section is one
 * chapter; chapters closer than `minGap` seconds are merged (YouTube needs ≥ 10 s each, first at 0:00).
 */
/** Chapters as [{ at, text }]: Intro first at 0, jingles folded in, sleep as one, none closer than minGap. */
export function chapterList(log, { minGap = 10, sleepLabel = 'Winter Sleep', introLabel = 'Intro' } = {}) {
  const out = [];
  let sleeping = false;
  for (const [i, e] of log.entries()) {
    if (e.kind === 'jingle') { if (i === 0) out.push({ at: e.at, text: introLabel }); continue; }
    if (e.kind === 'sleep') { if (!sleeping) out.push({ at: e.at, text: sleepLabel }); sleeping = true; continue; }
    sleeping = false;
    out.push({ at: e.at, text: e.artist ? `${e.title} - ${e.artist}` : e.title });
  }
  const merged = [];
  for (const c of out) {
    const last = merged[merged.length - 1];
    if (last && c.at - last.at < minGap) { last.text = c.text; continue; }   // too close: the later one names it
    merged.push({ ...c });
  }
  if (merged.length) merged[0].at = 0;
  return merged;
}

export function formatChapters(log, o) {
  const merged = chapterList(log, o);
  const long = merged.some((c) => c.at >= 3600);
  return merged.map((c) => `${stamp(c.at, long)} ${c.text}`).join('\n');
}

/** A show clock that only runs while music plays (so it matches a recording that pauses with it). */
export function createClock(isPlaying) {
  let sec = 0, last = performance.now(), timer = null;
  const tick = () => { const now = performance.now(); if (isPlaying()) sec += (now - last) / 1000; last = now; };
  return {
    start() { sec = 0; last = performance.now(); clearInterval(timer); timer = setInterval(tick, 250); },
    stop() { tick(); clearInterval(timer); timer = null; },
    get now() { tick(); return sec; },
    get running() { return !!timer; },
  };
}

/** Record a MediaStream (the engine's final output) to an Opus/WebM file, pausing with the music. */
/**
 * Records the show. MP4 (AAC) when the browser can, written as a hybrid MP4 (see mp4.js): to disk
 * as it records when `open` gives a file sink, and finished with the duration and chapters on stop.
 * Falls back to WebM/Opus held in memory. `open(ext)` → { write(bytes), patch(offset, bytes),
 * close() → { path?, blob? } }, or null for memory.
 */
export function createRecorder(stream, { kbps = 256, open = null, slice = 2000 } = {}) {
  const types = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4;codecs=opus', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
  const type = types.find((t) => window.MediaRecorder?.isTypeSupported?.(t));
  if (!type) throw new Error('Recording is not supported here');
  const ext = type.startsWith('audio/mp4') ? 'mp4' : type.includes('ogg') ? 'ogg' : 'webm';
  const rec = new MediaRecorder(stream, { mimeType: type, audioBitsPerSecond: kbps * 1000 });
  const hybrid = ext === 'mp4' ? createHybridMp4() : null;
  let sink = null, chain = Promise.resolve(), failed = null, active = 0, since = 0;
  const mem = () => {
    const parts = [];
    return {
      write: (b) => { parts.push(b.slice()); },
      patch: (offset, bytes) => {   // the header is always in the first pieces
        let o = 0;
        for (const p of parts) {
          const from = Math.max(offset, o), to = Math.min(offset + bytes.length, o + p.length);
          if (from < to) p.set(bytes.subarray(from - offset, to - offset), from - o);
          o += p.length;
          if (o >= offset + bytes.length) break;
        }
      },
      close: () => ({ blob: new Blob(parts, { type: type.split(';')[0] }) }),
    };
  };
  const run = (fn) => { chain = chain.then(fn).catch((e) => { failed = failed || e; }); return chain; };
  // the file couldn't be made: keep the recording in memory instead
  const ensure = async () => { if (!sink) { try { sink = (open && (await open(ext))) || mem(); } catch { sink = mem(); } } };
  rec.ondataavailable = (e) => {
    if (!e.data?.size) return;
    run(async () => {
      if (failed) return;   // a write failed: what is on disk stays a playable (unfinished) file
      await ensure();
      const b = new Uint8Array(await e.data.arrayBuffer());
      for (const piece of hybrid ? hybrid.push(b) : [b]) await sink.write(piece);
    });
  };
  const tick = () => { if (since) { active += (performance.now() - since) / 1000; since = 0; } };
  return {
    ext,
    get error() { return failed; },
    get seconds() { return active + (since ? (performance.now() - since) / 1000 : 0); },
    start() { rec.start(slice); since = performance.now(); },
    pause() { if (rec.state === 'recording') { rec.pause(); tick(); } },
    resume() { if (rec.state === 'paused') { rec.resume(); since = performance.now(); } },
    get state() { return rec.state; },
    /** Stop and finish the file; chapters: [{ at (s from the start of the recording), title }]. */
    async stop({ chapters = [] } = {}) {
      tick();
      if (rec.state !== 'inactive') await new Promise((resolve) => { rec.onstop = resolve; rec.stop(); });
      await run(async () => {
        await ensure();
        if (failed) return;
        for (const piece of hybrid ? hybrid.end() : []) await sink.write(piece);
        const fix = hybrid?.finish({ durationSec: active, chapters });
        if (fix) await sink.patch(fix.offset, fix.bytes);
      });
      await ensure();
      let res = {};
      try { res = await sink.close(); } catch (e) { failed = failed || e; }
      return { ...res, ext, seconds: active, size: res.blob?.size ?? hybrid?.written ?? 0, error: failed };
    },
  };
}

/**
 * The on-air screen: a full-window view to capture in OBS. Background image (yours, or the
 * playlist cover), falling snow, the VC name, the show title, now playing and up next.
 * `h` is the app's element helper. Returns { el, update(now, next), close() }.
 */
export function createOnAir(h, { background, onClose, onPick }) {
  const canvas = h('canvas', { class: 'vc-snow' });
  const now = h('div', { class: 'vc-now' });
  const next = h('div', { class: 'vc-next' });
  const bg = h('div', { class: 'vc-bg', style: background ? `background-image:url("${background}")` : '' });
  const el = h('div', { class: 'vc-onair', tabindex: '-1', oncontextmenu: (e) => { e.preventDefault(); onPick?.(); } },
    bg,
    h('div', { class: 'vc-shade' }),
    canvas,
    // minimal on purpose: the channel mark top right, the song (title · artist) and, quieter, the next one
    h('img', { class: 'vc-mark', src: new URL('./vc-logo.png', import.meta.url).href, alt: '' }),
    h('div', { class: 'vc-lower' }, now, next),
    h('div', { class: 'vc-hint' }, 'Esc to leave · right-click to change the background'));
  // snow: a few hundred soft flakes, drawn at the screen's own pixel density
  const ctx = canvas.getContext('2d');
  let flakes = [], raf = 0, w = 0, ht = 0;
  const size = () => {
    const r = window.devicePixelRatio || 1;
    w = canvas.width = Math.round(window.innerWidth * r); ht = canvas.height = Math.round(window.innerHeight * r);
    const k = Math.max(1, window.innerWidth / 1920) * r;   // 4K: same look as 1080p, just sharper
    flakes = Array.from({ length: 230 }, () => ({ x: Math.random() * w, y: Math.random() * ht, r: (0.6 + Math.random() * 2.2) * k, s: (0.25 + Math.random() * 0.9) * k, d: Math.random() * Math.PI * 2 }));
  };
  const draw = () => {
    ctx.clearRect(0, 0, w, ht);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (const f of flakes) {
      f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.4 * (w / 1920);
      if (f.y > ht + 5) { f.y = -5; f.x = Math.random() * w; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  };
  const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  const close = () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size); window.removeEventListener('keydown', onKey, true); el.remove(); onClose?.(); };
  document.body.append(el);
  size(); draw(); el.focus();
  window.addEventListener('resize', size);
  window.addEventListener('keydown', onKey, true);
  const swap = (node, text) => {
    if (node.textContent === text) return;
    node.classList.add('fading');
    setTimeout(() => { node.textContent = text; node.classList.remove('fading'); }, 600);
  };
  return {
    el,
    update(cur, nxt) {
      const meta = (t) => (t && !t.vcJingle ? `${t.title}${t.artists?.[0]?.name ? ' · ' + t.artists[0].name : ''}` : '');
      swap(now, meta(cur));   // a jingle shows nothing
      swap(next, meta(nxt) ? 'Next · ' + meta(nxt) : '');
    },
    /** A new background, fading in over the old one. */
    setBackground(url) {
      bg.style.transition = 'opacity .8s';
      bg.style.opacity = '0';
      setTimeout(() => { bg.style.backgroundImage = url ? `url("${url}")` : ''; bg.style.opacity = '1'; }, 800);
    },
    close,
  };
}

export const ONAIR_CSS = `
.vc-onair{position:fixed;inset:0;z-index:9999;background:#0b1016;overflow:hidden;outline:none;cursor:none}
.vc-onair .vc-bg{position:absolute;inset:-2%;background-size:cover;background-position:center;filter:saturate(1.05);animation:vcdrift 60s ease-in-out infinite alternate}
@keyframes vcdrift{from{transform:scale(1.04) translate(0,0)}to{transform:scale(1.1) translate(-1.5%,-1%)}}
.vc-onair .vc-shade{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,transparent 45%,rgba(0,0,0,.45) 100%),linear-gradient(transparent 75%,rgba(0,0,0,.45))}
.vc-onair .vc-snow{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.vc-onair .vc-mark{position:absolute;top:3.2vh;right:2.4vw;width:max(56px,6.2vw);height:auto;opacity:.82;filter:drop-shadow(0 .05vw .3vw rgba(0,0,0,.55));pointer-events:none;user-select:none}
.vc-onair .vc-lower{position:absolute;left:3.2vw;right:30vw;bottom:4.5vh;color:#fff;text-shadow:0 .05vw .5vw rgba(0,0,0,.75)}
.vc-onair .vc-now{font:500 max(12px,1.05vw)/1.35 'Nirmala UI','Iskoola Pota',system-ui;opacity:.92;letter-spacing:.01em;transition:opacity .6s}
.vc-onair .vc-next{font:400 max(10px,.75vw)/1.35 'Nirmala UI','Iskoola Pota',system-ui;opacity:.55;margin-top:.25em;transition:opacity .6s}
.vc-onair .fading{opacity:0}
.vc-onair .vc-hint{position:absolute;top:2vh;left:2vw;color:rgba(255,255,255,.45);font:12px system-ui;animation:vchint 4s forwards}
@keyframes vchint{0%,70%{opacity:1}100%{opacity:0}}
.vc-bar{position:fixed;right:16px;bottom:104px;z-index:50;display:flex;gap:6px;align-items:center;padding:6px 8px;border-radius:22px;background:var(--surface-3,#2a2d33);box-shadow:0 6px 20px rgba(0,0,0,.35);font-size:13px}
.vc-bar .rec-dot{width:9px;height:9px;border-radius:50%;background:#e5484d;animation:vcrec 1.2s infinite}
@keyframes vcrec{50%{opacity:.25}}
body.vc-live #pbShuffle,body.vc-live #pbPrev,body.vc-live #pbPlay,body.vc-live #pbNext,body.vc-live #pbRepeat,body.vc-live #pbSeek,body.vc-live #npShuffle,body.vc-live #npPrev,body.vc-live #npPlay,body.vc-live #npNext,body.vc-live #npRepeat,body.vc-live #npSeek{opacity:.35;pointer-events:none}
.vc-bar .vc-tag{padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;background:rgba(255,255,255,.1)}
.vc-bar .vc-tag.live{background:#e5484d;color:#fff}
.vc-bar .vc-time{min-width:58px;text-align:right;font-variant-numeric:tabular-nums;opacity:.8}
`;
