// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
// VC Broadcast: plays a playlist as a radio-style show for the Vibes of Ceylon channel.
//  - songs arranged with Flow (tempo / key / energy), first and last song kept where they are
//  - jingles slotted every few songs, at the seam that needs a bridge most, best-fitting jingle
//  - an ambience bed (fireplace, soft music) under everything, dipped while a jingle plays
//  - song features can come from a Chosic "export to CSV" file instead of local analysis
// Pure planning functions are exported for tests; `createBed` needs Web Audio.
import { planFlow, refineSet, transition, parseCamelot } from '../flow/flow.js';

const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/[^a-z0-9඀-෿]+/g, ' ').trim();
const isOpener = (t) => /\b(intro|opener|open)\b/i.test(t.title || '');

// Curation rules for a soothing themed set (the sinhala-playlist-curation playbook):
// one energy shape for the whole set, the theme's core songs gathered at the emotional peak,
// eras kept together, live takes away from crossfades.
export const ARCS = {
  soft: (x) => 0.34 + 0.22 * Math.exp(-((x - 0.58) ** 2) / 0.09) - 0.07 * x,   // calm open → gentle peak ~60 % → settle low
  descent: (x) => 0.55 - 0.3 * x,                                                // sleep / late night: only ever winds down
  plateau: () => 0.42,                                                           // study / work: a narrow steady band
};
export const CHRISTMAS = /naththal|nattal|christmas|xmas|carol|bethlehem|mariyani|santa|noel|නත්තල්|බෙත්ලෙහෙම්|නමෝ මරියනී/i;
export function curation(o = {}) {
  const arc = typeof o.arc === 'function' ? o.arc : ARCS[o.arc ?? 'soft'];
  const themes = (o.themes ?? [{ re: CHRISTMAS, at: 0.5, spread: 0.12 }]).map((t) => ({ match: (x) => t.re.test(`${x.title || ''} ${x.album?.name || ''}`), at: t.at, spread: t.spread, pull: t.pull }));
  return { arc, themes, eraOf: (t) => t.year || 0, avoidLive: true, soothe: true, relWeight: 0.05, band: 0.08, ...(o.seam ? { seam: o.seam } : {}) };
}

/**
 * Arrange the songs and slot the jingles in.
 * @param songs   tracks in the user's order (first and last stay put)
 * @param feat    id → { bpm, camelot, energy } | null
 * @param jingles jingle tracks; one whose title says "intro" opens the show
 * @param o       { minGap = 3, maxGap = 7, arrange = true, pinEnds = true, curate = true, arc = 'soft'|'descent'|'plateau'|fn, themes, noOpener, since = songs already played since the last jingle }
 * @returns [{ track, jingle: bool }]
 */
export function planShow(songs, feat, jingles = [], o = {}) {
  const minGap = Math.max(1, o.minGap ?? 3), maxGap = Math.max(minGap, o.maxGap ?? 7);
  songs = songs.filter((t) => t?.id);
  let order = songs;
  if (o.arrange !== false && songs.length > 3) {
    const cur = o.curate === false ? {} : curation(o);
    if (o.pinEnds === 'first') {
      // re-planning mid-show: the song playing now leads, the closer is free
      const first = songs[0];
      order = [first, ...planFlow(first, songs.slice(1), feat, { lookahead: true, ...cur }).map((x) => x.track)];
      if (o.curate !== false) order = refineSet(order, feat, { ...cur, pinLast: false });
    } else if (o.pinEnds === false) {
      // Nothing pinned: open on the calmest fit for the start of the arc, close on the calmest fit for
      // the end, and let the polish arrange everything between them. Try both the greedy flow and an
      // energy-sorted starting order; the polish keeps whichever ends up smoother.
      const start = cur.arc ? cur.arc(0) : 0.4, end = cur.arc ? cur.arc(1) : 0.4;
      const fit = (t, target) => { const e = feat(t.id)?.energy; return e == null ? 9 : Math.abs(e - target); };
      const first = songs.reduce((a, b) => (fit(b, start) < fit(a, start) ? b : a), songs[0]);
      const planned = [first, ...planFlow(first, songs.filter((t) => t !== first), feat, { lookahead: true, ...cur }).map((x) => x.track)];
      if (o.curate !== false) {
        const last = planned.slice(1).reduce((a, b) => (fit(b, end) < fit(a, end) ? b : a), planned[planned.length - 1]);
        const middle = planned.slice(1).filter((t) => t !== last);
        const polish = (mid) => refineSet([first, ...mid, last], feat, { ...cur, pinFirst: true, pinLast: true });
        let best = polish(middle);
        if (cur.arc && middle.length > 2) {
          const target = (t) => {
            const e = feat(t.id)?.energy;
            if (e == null) return 0.5;
            let bx = 0, bd = 9;
            for (let x = 0; x <= 1.0001; x += 0.02) { const d = Math.abs(cur.arc(x) - e); if (d < bd) { bd = d; bx = x; } }
            return bx;
          };
          const arcOrder = polish(middle.slice().sort((a, b) => target(a) - target(b)));
          if ((arcOrder.cost ?? Infinity) < (best.cost ?? Infinity)) best = arcOrder;
        }
        order = best;
      } else order = planned;
    } else {
      const first = songs[0], last = songs[songs.length - 1];
      order = [first, ...planFlow(first, songs.slice(1, -1), feat, { lookahead: true, ...cur }).map((x) => x.track), last];
      if (o.curate !== false) order = refineSet(order, feat, cur);
    }
  }
  const out = [];
  const opener = o.noOpener ? null : jingles.find(isOpener);
  const pool = jingles.filter((j) => j.id);
  const usedCount = new Map();
  let lastJingle = null;
  if (opener) { out.push({ track: opener, jingle: true }); usedCount.set(opener.id, 1); lastJingle = opener; }
  if (!pool.length || order.length < 2) return [...out, ...order.map((track) => ({ track, jingle: false }))];

  // seams: k = between order[k] and order[k+1]
  const seamCost = (k) => {
    const a = order[k], b = order[k + 1];
    const fa = feat(a.id), fb = feat(b.id);
    const tr = transition(a, fa, b, fb);
    let c = tr.score * (0.5 + 0.5 * tr.sure);     // low = rough handover = a jingle helps most here
    if (o.seam) c -= (o.seam(a, b) ?? 0) * 0.25;  // a jarring loudness join benefits from a bridge
    if (o.soothe) {
      const rise = (fb?.energy ?? 0.5) - (fa?.energy ?? 0.5);
      if (rise > 0) c -= rise * 0.25;             // a rising seam is a good place for a jingle
    }
    return c;
  };
  const slots = new Set();
  let since = o.since || 0;    // songs already played since the last jingle, before order[0]
  for (let k = 0; k < order.length - 1;) {
    const lo = k + Math.max(0, minGap - since - 1), hi = Math.min(order.length - 2, k + Math.max(0, maxGap - since - 1));
    if (lo > order.length - 2) break;
    let best = lo, bc = 1e9;
    for (let s = lo; s <= hi; s++) {
      const c = seamCost(s) + (s - lo) * 0.015;     // ties go to the earlier seam
      if (c < bc) { bc = c; best = s; }
    }
    slots.add(best);
    k = best + 1; since = 0;
  }
  const energyAt = (k) => {
    const es = [order[k], order[k + 1]].map((t) => feat(t.id)?.energy).filter((e) => e != null);
    return es.length ? es.reduce((a, b) => a + b, 0) / es.length : 0.5;
  };
  order.forEach((track, k) => {
    out.push({ track, jingle: false });
    if (!slots.has(k)) return;
    const e = energyAt(k);
    let pick = null, ps = 1e9;
    for (const j of pool) {
      const je = feat(j.id)?.energy ?? (isOpener(j) ? 0.4 : 0.6);
      const s = Math.abs(je - e) + (j.id === lastJingle?.id ? 0.5 : 0) + (usedCount.get(j.id) || 0) * 0.08 + (isOpener(j) ? 0.1 : 0);
      if (s < ps) { ps = s; pick = j; }
    }
    out.push({ track: pick, jingle: true });
    usedCount.set(pick.id, (usedCount.get(pick.id) || 0) + 1);
    lastJingle = pick;
  });
  return out;
}

// ---- Chosic CSV ----
const KEYS = { c: 0, 'c#': 1, db: 1, d: 2, 'd#': 3, eb: 3, e: 4, f: 5, 'f#': 6, gb: 6, g: 7, 'g#': 8, ab: 8, a: 9, 'a#': 10, bb: 10, b: 11 };
const CAM_MAJ = [8, 3, 10, 5, 12, 7, 2, 9, 4, 11, 6, 1], CAM_MIN = [5, 12, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10];
function splitCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',' || c === ';' || c === '\t') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}
function toCamelot(key, mode) {
  const s = String(key || '').trim();
  if (parseCamelot(s.toUpperCase())) return s.toUpperCase();
  const m = /^([A-Ga-g])\s*([#♯b♭]?)\s*(m|min|minor|maj|major)?$/i.exec(s.replace(/\s+/g, ' '));
  if (!m) return null;
  const t = KEYS[m[1].toLowerCase() + (m[2] === '♯' ? '#' : m[2] === '♭' ? 'b' : m[2].toLowerCase())];
  if (t == null) return null;
  const minor = m[3] ? /^m(in|inor)?$/i.test(m[3]) : /minor|^0$/i.test(String(mode || ''));
  return minor ? CAM_MIN[t] + 'A' : CAM_MAJ[t] + 'B';
}
/** Parse a Chosic playlist-analyzer CSV export → [{ title, artist, bpm, camelot, energy }] (columns found by name). */
export function parseChosicCsv(text) {
  const rows = splitCsv(String(text || '').replace(/^﻿/, ''));
  if (rows.length < 2) return [];
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = (...names) => head.findIndex((h) => names.some((n) => h === n || h.includes(n)));
  const ci = { title: col('song', 'title', 'track name', 'track'), artist: col('artist'), bpm: col('bpm', 'tempo'), cam: col('camelot'), key: col('key'), mode: col('mode'), energy: col('energy') };
  if (ci.title < 0) return [];
  return rows.slice(1).map((r) => {
    const num = (i) => (i >= 0 ? parseFloat(String(r[i]).replace('%', '')) : NaN);
    let energy = num(ci.energy);
    if (energy > 1) energy /= 100;
    const bpm = num(ci.bpm);
    return {
      title: (r[ci.title] || '').trim(), artist: ci.artist >= 0 ? (r[ci.artist] || '').trim() : '',
      bpm: bpm > 0 ? bpm : null, camelot: toCamelot(ci.cam >= 0 ? r[ci.cam] : r[ci.key], ci.mode >= 0 ? r[ci.mode] : ''),
      energy: Number.isFinite(energy) ? energy : null,
    };
  }).filter((x) => x.title);
}
/** Match Chosic rows to tracks by title (and artist when both have one) → Map(id → features). */
export function matchChosic(rows, tracks) {
  const out = new Map();
  for (const t of tracks) {
    const tt = norm(t.title), ta = norm(t.artists?.[0]?.name);
    const hit = rows.find((r) => norm(r.title) === tt && (!ta || !r.artist || norm(r.artist).includes(ta) || ta.includes(norm(r.artist))))
      || rows.find((r) => norm(r.title) && (tt.includes(norm(r.title)) || norm(r.title).includes(tt)));
    if (hit && (hit.bpm || hit.camelot || hit.energy != null)) out.set(t.id, { bpm: hit.bpm, bpmConf: hit.bpm ? 0.9 : 0, camelot: hit.camelot, energy: hit.energy, src: 'chosic' });
  }
  return out;
}

/**
 * Ambience bed: looping files mixed in after the songs' processing and before the limiter
 * (the limiter stays last). `connect(node)` is the engine's master input.
 */
export function createBed(ctx, connect, { level = 0.12, jingleDip = 0.45 } = {}) {
  const gain = ctx.createGain(); gain.gain.value = 0;
  connect(gain);
  const els = [];
  let on = false, dip = 1, stopped = false;
  const target = () => (on ? level * dip : 0);
  const ramp = (s = 1.5) => { const g = gain.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(target(), t + s); };
  return {
    setSources(urls) {
      for (const e of els.splice(0)) { e.pause(); e.src = ''; }
      for (const u of urls) {
        const el = new Audio(); el.loop = true; el.crossOrigin = 'anonymous'; el.src = u; el.preload = 'auto';
        const src = ctx.createMediaElementSource(el), g = ctx.createGain(); g.gain.value = 1 / Math.sqrt(Math.max(1, urls.length));
        src.connect(g).connect(gain);
        els.push(el);
      }
    },
    play() { if (stopped) return; on = true; for (const e of els) e.play().catch(() => {}); ramp(2); },
    pause() { on = false; ramp(0.6); setTimeout(() => { if (!on) for (const e of els) e.pause(); }, 700); },
    jingle(isJingle) { dip = isJingle ? jingleDip : 1; ramp(isJingle ? 1.2 : 3); },
    setLevel(v) { level = v; ramp(0.5); },
    stop(fade = 0.8) { stopped = true; on = false; ramp(fade); setTimeout(() => { for (const e of els.splice(0)) { e.pause(); e.src = ''; } gain.disconnect(); }, fade * 1000 + 100); },
    get playing() { return on; },
  };
}

/**
 * Trim a big pool to a target length by dropping the songs that fit a calm show worst:
 * repeats of the same song (cover/original, same title), live takes, the most energetic songs,
 * too many by one artist, songs that could not be measured. Songs of the theme (Christmas,
 * cold, mist, winter) are kept longer. Keeps the pool's order (the arrangement happens after).
 * @param songs     tracks with .duration in seconds
 * @param feat      id → { energy } | null
 * @param o         { targetSec, calm = 0.55, themeRe, keep: Set of ids never dropped }
 */
const SEASON = /seetha|seethala|sisil|hima|meedum|pini|hemantha|naththal|christmas|carol|bethlehem|mariyani|snow|winter|hanthana|සීත|හිම|මීදුම|පිනි|නත්තල්/i;
export function trimSet(songs, feat, o = {}) {
  const target = o.targetSec || Infinity;
  const calm = o.calm ?? 0.55, themeRe = o.themeRe ?? SEASON;
  const total = (xs) => xs.reduce((a, t) => a + (t.duration || 210), 0);   // unknown length: count ~3.5 min
  if (total(songs) <= target) return songs.slice();
  const key = (t) => norm(t.title).replace(/\b(cover|instrumental|piano|version|official|audio|video|lyrics?|remix|live)\b/g, '').replace(/\s+/g, ' ').trim();
  const seen = new Map(), perArtist = new Map();
  const bad = new Map();
  for (const t of songs) {
    const f = feat(t.id), k = key(t), a = norm(t.artists?.[0]?.name);
    let b = 0;
    if (seen.has(k)) b += 3; else seen.set(k, t.id);                           // the same song twice: keep the first
    if (/\blive\b|\(live|concert/i.test(t.title || '')) b += 2;               // applause / stage talk
    if (f?.energy != null) b += Math.max(0, f.energy - calm) * 4;              // too lively for the vibe
    else b += 0.25;                                                            // not measured: unsure
    if (a) { const n = (perArtist.get(a) || 0) + 1; perArtist.set(a, n); if (n > 3) b += 0.4 * (n - 3); }
    if (themeRe.test(`${t.title || ''} ${t.album?.name || ''}`)) b -= 0.6;     // seasonal songs stay longer
    bad.set(t.id, b);
  }
  const keep = o.keep || new Set();
  const out = songs.slice();
  const order = songs.filter((t) => !keep.has(t.id)).sort((x, y) => bad.get(y.id) - bad.get(x.id));
  for (const t of order) {
    if (total(out) <= target) break;
    out.splice(out.indexOf(t), 1);
  }
  return out;
}

/**
 * A sleep section after the show: the tracks play on in a shuffled order until `targetSec`, each
 * coming back here and there but never within `gap` of its last play.
 */
export function sleepTail(tracks, targetSec, { seed = 1, gap = 2 } = {}) {
  tracks = tracks.filter((t) => t?.id);
  if (!tracks.length || !(targetSec > 0)) return [];
  let s = seed >>> 0 || 1;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const g = Math.min(gap, tracks.length - 1);
  const out = []; let sec = 0;
  while (sec < targetSec && out.length < 500) {
    const recent = new Set(out.slice(-g).map((t) => t.id));
    const pool = tracks.filter((t) => !recent.has(t.id));
    const t = pool[Math.floor(rnd() * pool.length)];
    out.push(t); sec += t.duration || 180;
  }
  return out;
}
