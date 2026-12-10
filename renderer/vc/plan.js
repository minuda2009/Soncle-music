// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
// VC Broadcast plans: a show arranged once, then listened to and hand-edited over a few days
// (rehearsal), and finally broadcast exactly as saved. A plan is an ordinary local playlist with a
// `vc` record next to its tracks: what each item is (song, jingle, outro, sleep) and where the
// rehearsal stopped, so it also shows up and plays as a normal playlist.

export const JINGLE = 1, OUTRO = 2, SLEEP = 4;

/** What a queue item is, from its own flags or, for something added by hand, from where it came from. */
export function flagOf(t, { jingleIds = new Set(), sleepIds = new Set(), outroRe = null } = {}) {
  let f = 0;
  if (t.vcJingle || jingleIds.has(t.id)) f |= JINGLE;
  if (t.vcOutro || (f & JINGLE && outroRe?.test(t.title || ''))) f |= OUTRO | JINGLE;
  if (t.vcSleep || sleepIds.has(t.id)) f |= SLEEP;
  return f;
}

/** The plan record for a queue: slimmed tracks plus their flags. */
export function planFromQueue(queue, slim, lists = {}) {
  return { tracks: queue.map(slim), flags: queue.map((t) => flagOf(t, lists)) };
}

/**
 * Queue items back from a saved plan. If the playlist was edited as a playlist (flags no longer line
 * up), each item's role is worked out again from the jingle and sleep playlists.
 */
export function queueFromPlan(pl, withQid, lists = {}) {
  const flags = pl.vc?.flags?.length === pl.tracks.length ? pl.vc.flags : pl.tracks.map((t) => flagOf(t, lists));
  return pl.tracks.map((t, i) => {
    const f = flags[i] || 0;
    return { ...withQid(t), ...(f & JINGLE ? { vcJingle: true } : {}), ...(f & OUTRO ? { vcOutro: true } : {}), ...(f & SLEEP ? { vcSleep: true } : {}) };
  });
}

/** Where to resume: the saved song if it is still in the plan (it may have moved), else the saved index. */
export function resumeAt(pl) {
  const pos = pl.vc?.pos;
  if (!pos) return { idx: 0, at: 0 };
  const byId = pos.id ? pl.tracks.findIndex((t) => t.id === pos.id) : -1;
  const idx = byId >= 0 ? byId : Math.min(Math.max(0, pos.idx || 0), Math.max(0, pl.tracks.length - 1));
  let at = byId >= 0 ? Math.max(0, pos.at || 0) : 0;
  const dur = pl.tracks[idx]?.duration || 0;
  if (dur && at > dur - 5) at = 0;   // saved right at (or past) the end: start that song again, not a second before its end
  return { idx, at };
}

/** One line about a plan: songs, jingles, sleep, length, where the rehearsal is. */
export function planSummary(pl) {
  const flags = pl.vc?.flags || [];
  let songs = 0, jingles = 0, sleep = 0, sec = 0;
  pl.tracks.forEach((t, i) => {
    const f = flags[i] || 0;
    if (f & SLEEP) sleep++; else if (f & JINGLE) jingles++; else songs++;
    sec += t.duration || 0;
  });
  const { idx } = resumeAt(pl);
  return { songs, jingles, sleep, minutes: Math.round(sec / 60), at: idx + 1, of: pl.tracks.length };
}

/** Where to jump to hear the blend into the next song: a little before the crossfade starts. */
export function seamSeek(duration, crossfade = 0, lead = 12) {
  if (!duration) return 0;
  return Math.max(0, duration - Math.max(crossfade, 6) - lead);
}
