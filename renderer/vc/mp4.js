// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
// Hybrid MP4 for show recordings, the way OBS's "Hybrid MP4" works: while recording, the file is a
// fragmented MP4 written to disk every couple of seconds, so a crash or power cut still leaves a
// playable file. Space is kept free after the header (a `free` box); when the recording stops, the
// header is rewritten in place with the total duration and the chapters (Nero `chpl`, read by
// VLC, mpv, MPC-HC and ffmpeg), so the finished file seeks and shows chapters like a normal MP4.
//
// MediaRecorder's MP4 is fragmented: ftyp, moov (no samples), then moof+mdat pairs, maybe an mfra
// index at the end. Moving the fragments back by the reserved space is safe because their data
// offsets count from each moof (checked: a tfhd with an absolute base-data-offset turns the
// reservation off). The mfra index holds absolute offsets, so it is dropped; it is optional.

export const RESERVE = 64 * 1024;

const u32 = (b, o) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
const type = (b, o) => String.fromCharCode(b[o + 4], b[o + 5], b[o + 6], b[o + 7]);
const put32 = (b, o, v) => { b[o] = v >>> 24; b[o + 1] = v >>> 16; b[o + 2] = v >>> 8; b[o + 3] = v; };
const put64 = (b, o, v) => { put32(b, o, Math.floor(v / 2 ** 32)); put32(b, o + 4, v >>> 0); };
const cat = (parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };

export function box(t, ...payload) {
  const body = cat(payload);
  const b = new Uint8Array(8 + body.length);
  put32(b, 0, b.length);
  for (let i = 0; i < 4; i++) b[4 + i] = t.charCodeAt(i);
  b.set(body, 8);
  return b;
}
const free = (n) => { const b = new Uint8Array(n); put32(b, 0, n); b.set([102, 114, 101, 101], 4); return b; };

/** Children of a container box's payload: [{ type, start, end }] (offsets in `b`). */
export function children(b, start = 0, end = b.length) {
  const out = [];
  for (let o = start; o + 8 <= end;) {
    let size = u32(b, o), head = 8;
    if (size === 1) { size = u32(b, o + 8) * 2 ** 32 + u32(b, o + 12); head = 16; }
    else if (size === 0) size = end - o;
    if (size < head || o + size > end) break;
    out.push({ type: type(b, o), start: o, end: o + size, body: o + head });
    o += size;
  }
  return out;
}
const child = (b, parent, t) => children(b, parent.body, parent.end).find((c) => c.type === t);

/** Nero chapter box: chapters [{ at (seconds), title }], at most 255, titles up to 255 UTF-8 bytes. */
export function chpl(chapters, pad = 0) {
  const enc = new TextEncoder();
  const list = chapters.slice(0, 255).map((c) => {
    let t = enc.encode(String(c.title || ''));
    if (t.length > 255) { t = t.slice(0, 255); while (t.length && (t[t.length - 1] & 0xc0) === 0x80) t = t.slice(0, -1); if (t.length && t[t.length - 1] >= 0xc0) t = t.slice(0, -1); }
    const e = new Uint8Array(9 + t.length);
    put64(e, 0, Math.round(Math.max(0, c.at) * 1e7));   // 100 ns units
    e[8] = t.length; e.set(t, 9);
    return e;
  });
  const head = new Uint8Array(9);
  head[0] = 1;            // version 1: flags (3), reserved (4), then the count
  head[8] = list.length;
  return box('chpl', head, ...list, new Uint8Array(pad));
}

/**
 * The finished header: `moov` with the duration (mvhd, and mvex/mehd for fragmented readers) and
 * a udta/chpl with the chapters. Other udta children stay.
 */
export function finishMoov(moov, { durationSec = 0, chapters = [], pad = 0 } = {}) {
  const top = { start: 0, end: moov.length, body: 8 };
  const parts = [];
  let scale = 1000;
  for (const c of children(moov, top.body, top.end)) {
    const raw = moov.slice(c.start, c.end);
    if (c.type === 'mvhd') {
      const v1 = raw[8] === 1;
      scale = u32(raw, v1 ? 28 : 20) || 1000;
      const d = Math.round(durationSec * scale);
      if (v1) put64(raw, 32, d); else put32(raw, 24, Math.min(d, 0xffffffff));
      parts.push(raw);
    } else if (c.type === 'mvex') {
      const kids = children(moov, c.body, c.end).filter((k) => k.type !== 'mehd').map((k) => moov.slice(k.start, k.end));
      const mehd = new Uint8Array(12); mehd[0] = 1; put64(mehd, 4, Math.round(durationSec * scale));
      parts.push(box('mvex', box('mehd', mehd), ...kids));
    } else if (c.type !== 'udta') parts.push(raw);
  }
  const udta = child(moov, top, 'udta');
  const keep = udta ? children(moov, udta.body, udta.end).filter((k) => k.type !== 'chpl').map((k) => moov.slice(k.start, k.end)) : [];
  parts.push(box('udta', ...keep, chpl(chapters, pad)));
  return box('moov', ...parts);
}

/**
 * Splits MediaRecorder's MP4 into what goes to disk. `push(bytes)` returns the pieces to append;
 * `finish({ durationSec, chapters })` returns `{ offset, bytes }` to write over the header (or null
 * when the stream wasn't safe to move, and nothing was reserved).
 */
export function createHybridMp4({ reserve = RESERVE } = {}) {
  let head = new Uint8Array(0);   // until ftyp, moov and the first moof's tfhd are in
  let ready = false, moov = null, moovAt = 0, room = 0;
  let skip = 0, partial = new Uint8Array(0), written = 0;   // skip > 0: bytes to drop; < 0: bytes to pass
  const out = (pieces) => { for (const p of pieces) written += p.length; return pieces; };

  return {
    get written() { return written; },
    get reserved() { return room; },
    push(chunk) {
      const b = chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk);
      if (ready) return out(walk(b));
      head = cat([head, b]);
      const top = children(head);
      const ftyp = top.find((c) => c.type === 'ftyp'), mv = top.find((c) => c.type === 'moov');
      const moof = top.find((c) => c.type === 'moof');
      if (!ftyp || !mv) return [];
      if (!moof && head.length < 4 << 20) return [];   // wait for the first fragment to check tfhd
      const safe = moof ? children(head, moof.body, moof.end).filter((c) => c.type === 'traf')
        .every((tf) => { const h = child(head, tf, 'tfhd'); return h && !(u32(head, h.body) & 1); }) : false;
      ready = true;
      moov = head.slice(mv.start, mv.end); moovAt = mv.start;
      room = safe ? reserve : 0;
      const before = head.slice(0, mv.end), after = head.slice(mv.end);
      head = null;
      return out([before, ...(room ? [free(room)] : []), ...walk(after)]);
    },
    /** Anything still held back (a recording stopped before its first fragment). */
    end() {
      if (ready || !head?.length) return [];
      ready = true;
      const b = head; head = null;
      return out([b]);
    },
    finish({ durationSec = 0, chapters = [] } = {}) {
      if (!room || !moov) return null;
      const space = moov.length + room;
      let list = chapters;
      let m = finishMoov(moov, { durationSec, chapters: list });
      while (m.length > space && list.length) { list = list.slice(0, -1); m = finishMoov(moov, { durationSec, chapters: list }); }
      if (m.length > space) return null;
      const gap = space - m.length;
      // a free box needs 8 bytes; a smaller gap is padding at the end of chpl
      if (gap > 0 && gap < 8) m = finishMoov(moov, { durationSec, chapters: list, pad: gap });
      const bytes = gap >= 8 ? cat([m, free(gap)]) : m;
      return { offset: moovAt, bytes };
    },
  };

  // whole-box walker over the stream after the head
  function walk(b) {
    const pieces = [];
    let o = 0;
    while (o < b.length) {
      if (skip > 0) { const n = Math.min(skip, b.length - o); skip -= n; o += n; continue; }        // dropping (mfra)
      if (skip < 0) { const n = Math.min(-skip, b.length - o); pieces.push(b.subarray(o, o + n)); skip += n; o += n; continue; }   // passing
      const n = Math.min(8 - partial.length, b.length - o);
      partial = cat([partial, b.subarray(o, o + n)]); o += n;
      if (partial.length < 8) break;
      const size = u32(partial, 0), t = type(partial, 0);
      if (size === 0) { pieces.push(partial); skip = -Infinity; }
      else if (t === 'mfra') skip = size - 8;
      else { pieces.push(partial); skip = -(size - 8); }
      partial = new Uint8Array(0);
    }
    return pieces;
  }
}
