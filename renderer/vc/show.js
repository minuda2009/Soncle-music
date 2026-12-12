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

/**
 * Records the show. MP4 (AAC, or H.264 + AAC with the on-air video) when the browser can, written
 * as a hybrid MP4 (see mp4.js): to disk as it records when `open` gives a file sink, and finished
 * with the duration and chapters on stop. Falls back to WebM/Opus held in memory.
 * `open(ext)` → { write(bytes), patch(offset, bytes), close() → { path?, blob? } }, or null for memory.
 */
export function createRecorder(stream, { kbps = 256, videoKbps = 4000, open = null, slice = 2000 } = {}) {
  const hasVideo = !!stream.getVideoTracks?.().length;
  const types = hasVideo
    ? ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
    : ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4;codecs=opus', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
  const type = types.find((t) => window.MediaRecorder?.isTypeSupported?.(t));
  if (!type) throw new Error('Recording is not supported here');
  const ext = type.includes('mp4') ? 'mp4' : type.includes('ogg') ? 'ogg' : 'webm';
  const opts = { mimeType: type, audioBitsPerSecond: kbps * 1000 };
  if (hasVideo) opts.videoBitsPerSecond = videoKbps * 1000;
  const rec = new MediaRecorder(stream, opts);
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
 * playlist cover), falling snow, the Vibes of Ceylon mark, what is playing (song, jingle or the
 * sleep section) and what comes next. The show/playlist name is deliberately not shown.
 * `h` is the app's element helper. Returns { el, update(cur, next), progress(now, dur), close() }.
 */
const cleanTitle = (t) => {
  const raw = String(t?.title || '').trim();
  if (!t?.vcJingle) return raw;
  const stripped = raw.replace(/^VC\s+Jingle\s*\d*\s*(?:[-–—:·]\s*)?/i, '').trim();
  return stripped || raw;
};
const metaOf = (t) => {
  if (!t) return '';
  const a = t.artists?.[0]?.name || '';
  const title = cleanTitle(t);
  return a ? `${title} · ${a}` : title;
};
const roleOf = (t) => (t?.vcSleep ? 'Winter sleep' : t?.vcOutro ? 'Outro' : t?.vcJingle ? 'Jingle' : 'Now playing');
const nextOf = (t) => {
  if (!t) return '';
  if (t.vcJingle) return `Jingle · ${cleanTitle(t)}`;
  if (t.vcSleep) return `Winter sleep · ${cleanTitle(t)}`;
  return metaOf(t);
};
/** What the on-air card says for the current and next queue item. Shared with the canvas recorder. */
export function onAirLabels(cur, nxt) {
  const jingle = !!cur?.vcJingle;
  return {
    // A jingle is a station ident, not a song: leave the current-playing slot empty.
    role: jingle ? '' : roleOf(cur),
    title: jingle ? '' : cleanTitle(cur),
    artist: cur && !cur.vcJingle && !cur.vcSleep ? (cur.artists?.[0]?.name || '') : '',
    next: nextOf(nxt),
    jingle,
    sleep: !!cur?.vcSleep,
  };
}

export function createOnAir(h, { background, live = true, onClose, onPick }) {
  const canvas = h('canvas', { class: 'vc-snow' });
  const showLine = h('div', { class: 'vc-showline' }, h('span', { class: 'vc-rule' }), h('span', { class: 'vc-show' }, 'Vibes of Ceylon'));
  const role = h('div', { class: 'vc-role' }, 'Now playing');
  const song = h('div', { class: 'vc-title' });
  const artist = h('div', { class: 'vc-artist' });
  const nextText = h('span', { class: 'vc-next' });
  const nextLine = h('div', { class: 'vc-nextline' }, h('span', { class: 'vc-nextlabel' }, 'Next'), nextText);
  const bar = h('i');
  const progress = h('div', { class: 'vc-progress' }, bar);
  const hint = h('div', { class: 'vc-hint' }, 'Esc to leave · right-click to change the background');
  const bg = h('div', { class: 'vc-bg', style: background ? `background-image:url("${background}")` : '' });
  const el = h('div', { class: 'vc-onair', tabindex: '-1', oncontextmenu: (e) => { e.preventDefault(); onPick?.(); } },
    bg,
    h('div', { class: 'vc-shade' }),
    canvas,
    h('div', { class: 'vc-top' },
      h('div', { class: 'vc-live' + (live ? '' : ' rehearsal') }, h('span', { class: 'vc-live-dot' }), h('span', null, live ? 'Live' : 'Rehearsal')),
      h('img', { class: 'vc-mark', src: new URL('./vc-logo.png', import.meta.url).href, alt: '' })),
    h('div', { class: 'vc-lower' },
      showLine,
      h('div', { class: 'vc-card' }, role, song, artist),
      nextLine),
    progress,
    hint);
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
  let hintT = 0;
  const showHint = () => {
    hint.classList.add('show');
    clearTimeout(hintT);
    hintT = setTimeout(() => hint.classList.remove('show'), 2600);
  };
  const close = () => {
    cancelAnimationFrame(raf); clearTimeout(hintT);
    window.removeEventListener('resize', size); window.removeEventListener('keydown', onKey, true);
    el.removeEventListener('pointermove', showHint);
    el.remove(); onClose?.();
  };
  document.body.append(el);
  size(); draw(); el.focus();
  window.addEventListener('resize', size);
  window.addEventListener('keydown', onKey, true);
  el.addEventListener('pointermove', showHint);
  showHint();
  const swap = (node, text) => {
    if (node.textContent === text) return;
    node.classList.add('fading');
    setTimeout(() => { node.textContent = text; node.classList.remove('fading'); }, 500);
  };
  const setText = (node, text, show) => {
    if (!show) { node.hidden = true; return; }
    const wasHidden = node.hidden;
    node.hidden = false;
    if (wasHidden) { node.textContent = text; node.classList.remove('fading'); }   // no empty gap after a jingle
    else swap(node, text);
  };
  return {
    el,
    update(cur, nxt) {
      const l = onAirLabels(cur, nxt);
      role.className = 'vc-role' + (l.jingle ? ' jingle' : l.sleep ? ' sleep' : '');
      setText(role, l.role, !!l.role);
      setText(song, l.title, !!l.title);
      setText(artist, l.artist, !!l.artist);
      nextLine.hidden = !l.next;
      swap(nextText, l.next);
      bar.style.width = '0%';   // the show clock fills it from here
    },
    /** How far through the current item the show is (0..1), for the thin bottom line. */
    progress(now, dur) {
      const p = dur > 0 ? Math.max(0, Math.min(1, now / dur)) : 0;
      bar.style.width = (p * 100).toFixed(2) + '%';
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
.vc-onair .vc-shade{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 38%,transparent 42%,rgba(0,0,0,.5) 100%),radial-gradient(120% 95% at 0% 100%,rgba(0,0,0,.72),transparent 58%),linear-gradient(transparent 72%,rgba(0,0,0,.5))}
.vc-onair .vc-snow{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.vc-onair .vc-top{position:absolute;top:3.2vh;left:3.2vw;right:2.6vw;display:flex;align-items:flex-start;justify-content:space-between;gap:2vw}
.vc-onair .vc-live{display:flex;align-items:center;gap:.45vw;padding:.45vh .75vw;border-radius:999px;background:rgba(10,14,18,.42);border:1px solid rgba(255,255,255,.14);color:#fff;font:600 max(9px,.56vw)/1 'Nirmala UI','Iskoola Pota',system-ui;letter-spacing:.2em;text-transform:uppercase;text-shadow:0 .05vw .3vw rgba(0,0,0,.6);backdrop-filter:blur(6px)}
.vc-onair .vc-live-dot{width:.45vw;height:.45vw;min-width:5px;min-height:5px;border-radius:50%;background:#ff5a5f;box-shadow:0 0 .8vw rgba(255,90,95,.8);animation:vclive 1.8s ease-in-out infinite}
.vc-onair .vc-live.rehearsal .vc-live-dot{background:#e8c9a0;box-shadow:0 0 .8vw rgba(232,201,160,.7)}
@keyframes vclive{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.82)}}
.vc-onair .vc-mark{width:max(54px,5.8vw);height:auto;opacity:.9;filter:drop-shadow(0 .08vw .45vw rgba(0,0,0,.6));pointer-events:none;user-select:none}
.vc-onair .vc-lower{position:absolute;left:3vw;right:26vw;bottom:4.8vh;color:#fff;text-shadow:0 .08vw .7vw rgba(0,0,0,.65)}
.vc-onair .vc-showline{display:flex;align-items:center;gap:.7vw;margin-bottom:.9vh;min-width:0}
.vc-onair .vc-rule{display:block;width:max(22px,2.2vw);height:2px;border-radius:2px;background:linear-gradient(90deg,#e8c9a0,rgba(232,201,160,0));box-shadow:0 0 .6vw rgba(232,201,160,.35);flex:none}
.vc-onair .vc-show{font:600 max(9px,.7vw)/1.2 'Nirmala UI','Iskoola Pota',system-ui;letter-spacing:.18em;text-transform:uppercase;color:#f0dcc0;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vc-onair .vc-card{max-width:60vw}
.vc-onair .vc-role{font:600 max(8px,.56vw)/1 'Nirmala UI','Iskoola Pota',system-ui;letter-spacing:.22em;text-transform:uppercase;color:#e8c9a0;opacity:.9;margin-bottom:.6vh;transition:opacity .5s}
.vc-onair .vc-role.jingle{color:#f3d7a8}
.vc-onair .vc-role.sleep{color:#b9c9ea}
.vc-onair .vc-role[hidden]{display:none}
.vc-onair .vc-title{font:500 max(21px,2.15vw)/1.12 'Nirmala UI','Iskoola Pota',system-ui;letter-spacing:.005em;text-wrap:balance;transition:opacity .5s}
.vc-onair .vc-title[hidden]{display:none}
.vc-onair .vc-artist{font:400 max(12px,.92vw)/1.3 'Nirmala UI','Iskoola Pota',system-ui;opacity:.78;margin-top:.45vh;transition:opacity .5s}
.vc-onair .vc-artist[hidden]{display:none}
.vc-onair .vc-nextline{display:flex;align-items:baseline;gap:.6vw;margin-top:1.3vh;font:400 max(10px,.74vw)/1.3 'Nirmala UI','Iskoola Pota',system-ui;opacity:.72}
.vc-onair .vc-nextline[hidden]{display:none}
.vc-onair .vc-nextlabel{font-weight:600;letter-spacing:.18em;text-transform:uppercase;font-size:.72em;color:#e8c9a0;opacity:.9}
.vc-onair .vc-next{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:50vw;transition:opacity .5s}
.vc-onair .vc-progress{position:absolute;left:0;right:0;bottom:0;height:max(2px,.1vw);background:rgba(255,255,255,.12)}
.vc-onair .vc-progress i{display:block;height:100%;width:0;background:linear-gradient(90deg,#e8c9a0,#f6e6c8);box-shadow:0 0 .8vw rgba(232,201,160,.45);transition:width .45s linear}
.vc-onair .vc-hint{position:absolute;bottom:2.2vh;right:3.2vw;color:rgba(255,255,255,.42);font:12px system-ui;opacity:0;transition:opacity .5s;pointer-events:none}
.vc-onair .vc-hint.show{opacity:1}
.vc-onair .fading{opacity:0}
.vc-bar{position:fixed;right:16px;bottom:104px;z-index:50;display:flex;gap:6px;align-items:center;padding:6px 8px;border-radius:22px;background:var(--surface-3,#2a2d33);box-shadow:0 6px 20px rgba(0,0,0,.35);font-size:13px}
.vc-bar .rec-dot{width:9px;height:9px;border-radius:50%;background:#e5484d;animation:vcrec 1.2s infinite}
@keyframes vcrec{50%{opacity:.25}}
body.vc-live #pbShuffle,body.vc-live #pbPrev,body.vc-live #pbPlay,body.vc-live #pbNext,body.vc-live #pbRepeat,body.vc-live #pbSeek,body.vc-live #npShuffle,body.vc-live #npPrev,body.vc-live #npPlay,body.vc-live #npNext,body.vc-live #npRepeat,body.vc-live #npSeek{opacity:.35;pointer-events:none}
.vc-bar .vc-tag{padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;background:rgba(255,255,255,.1)}
.vc-bar .vc-tag.live{background:#e5484d;color:#fff}
.vc-bar .vc-tag.warm{display:flex;align-items:center;gap:4px;background:rgba(232,201,160,.18);color:#f0dcc0;border:0;cursor:pointer;font:inherit;font-size:11px;font-weight:600;letter-spacing:.03em;text-transform:uppercase;padding:2px 8px;border-radius:10px}
.vc-bar .vc-tag.warm svg{width:14px;height:14px}
.vc-bar .vc-more{padding:2px 4px;opacity:.7}
.vc-bar .vc-more:hover{opacity:1}
.vc-bar .vc-more svg{width:16px;height:16px}
.vc-bar .vc-sep{width:1px;height:18px;background:rgba(255,255,255,.12);margin:0 2px}
.vc-bar .vc-time{min-width:58px;text-align:right;font-variant-numeric:tabular-nums;opacity:.8}
`;
