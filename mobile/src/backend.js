// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
// Android backend: provides the same `window.api` the desktop preload exposes, so the shared UI
// (renderer/) runs unchanged. YouTube access is the shared src/yt.mjs, bundled with youtubei.js's
// web build; network requests go through CapacitorHttp (native, no CORS).
import * as yt from '../../src/yt.mjs';
import { getLyrics } from '../../src/lyrics-engine.mjs';
import * as autoeq from '../../src/autoeq.mjs';
import * as spotify from '../../src/spotify.mjs';
import { defaultSettings, defaults } from '../../src/defaults.mjs';
import { upgradeSettings, isBackupMarker, BACKUP_MARKER } from '../../src/legacy.mjs';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { StatusBar, Style } from '@capacitor/status-bar';
import { mediaSourceUrl } from './mse.js';
import { Soncle, nativeFetch, mintPoToken, resetPoToken, nativeSignIn, nativeSignOut, nativeAudioOutput, nativeOnAudioOutput, nativeBtDevices, nativeBluetoothPermission, nativeRequestBluetoothPermission } from './native.js';

const VERSION = '0.1.6';
const native = Capacitor.isNativePlatform();
// The Windows app (uno/heads/Soncle.Windows) runs this same bundle in WebView2, built with
// `node build.mjs --desktop`: desktop layout, window actions through its host (desktop/host.js).
// eslint-disable-next-line no-undef
const DESKTOP = typeof SONCLE_DESKTOP !== 'undefined' && SONCLE_DESKTOP === true;
const hostPost = (msg) => { try { window.chrome?.webview?.postMessage(msg); } catch { /* no host */ } };
// Windows: the page's errors go to soncle.log too (a few a minute at most, URLs without their query,
// so no stream signatures or tokens), so a "playing but silent" report has something to go on.
if (DESKTOP) {
  let sent = 0, minute = 0;
  const clean = (s) => String(s).replace(/(https?:\/\/[^\s?#'"]+)\?[^\s'"]*/g, '$1?…').slice(0, 400);
  const send = (kind, parts) => {
    const now = Math.floor(Date.now() / 60e3);
    if (now !== minute) { minute = now; sent = 0; }
    if (++sent > 20) return;
    hostPost({ type: 'log', text: `page ${kind}: ${clean(parts.map((p) => (p instanceof Error ? `${p.name}: ${p.message}` : typeof p === 'object' ? JSON.stringify(p) : p)).join(' '))}` });
  };
  const orig = console.error.bind(console), origW = console.warn.bind(console);
  console.error = (...a) => { send('error', a); orig(...a); };
  console.warn = (...a) => { send('warn', a); origW(...a); };
  window.addEventListener('error', (e) => send('error', [e.message, e.filename?.split('/').pop() + ':' + e.lineno]));
  window.addEventListener('unhandledrejection', (e) => send('unhandled', [e.reason]));
}
const TEST = globalThis.SONCLE_TEST || null;   // headless test harness only
// Recent messages for "Copy diagnostic log" (Settings). Web addresses are cut to their host, so
// no tokens, signatures or cookies end up in a bug report.
const LOG = [];
const clean = (x) => String(x instanceof Error ? x.message : typeof x === 'object' ? JSON.stringify(x) : x)
  .replace(/https?:\/\/([^/\s?#]+)[^\s]*/g, 'https://$1/…').replace(/(SAPISID|SID|HSID|SSID|APISID|cookie)[^\s;]*/gi, '$1=…').slice(0, 500);
function remember(kind, args) {
  LOG.push(new Date().toISOString().slice(11, 23) + ' ' + kind + ' ' + args.map(clean).join(' '));
  if (LOG.length > 300) LOG.shift();
}
for (const k of ['warn', 'error']) { const orig = console[k].bind(console); console[k] = (...a) => { remember(k, a); orig(...a); }; }
window.addEventListener('error', (e) => remember('uncaught', [e.message]));
window.addEventListener('unhandledrejection', (e) => remember('unhandled', [e.reason?.message || e.reason]));
const log = (...a) => {
  remember('log', a);
  console.log('[soncle]', ...a);
  // Windows preview: page logs go to the host's soncle.log too (URLs are redacted there)
  if (DESKTOP) { try { window.chrome?.webview?.postMessage({ type: 'log', text: a.map(String).join(' ').slice(0, 300) }); } catch { /* no host */ } }
};

// ---------- files in the app's private storage ----------
const files = {
  async read(name) { return (await Filesystem.readFile({ path: name, directory: Directory.Data, encoding: Encoding.UTF8 })).data; },
  async write(name, text) { await Filesystem.writeFile({ path: name, directory: Directory.Data, encoding: Encoding.UTF8, data: text, recursive: true }); }
};
const readJson = async (name) => { try { return JSON.parse(await files.read(name)); } catch { return null; } };
function saver(name, get, ms = 600) {
  let timer = null;
  return (now = false) => {
    clearTimeout(timer);
    const write = () => files.write(name, JSON.stringify(get())).catch((e) => log('save failed', name, e.message));
    if (now) return write();
    timer = setTimeout(write, ms);
  };
}

// Things the phone app doesn't do (yet) are switched off rather than shown broken.
const MOBILE_SETTINGS = { mica: false, closeToTray: false, smartDuck: 'off', discord: false };
// Windows preview: what it can't do yet (Mica and the tray it can)
const DESKTOP_SETTINGS = { smartDuck: 'off', discord: false };
let store = structuredClone(defaults);
let flowDb = {};
let langSnap = '';
let cookie = '';            // YouTube session cookie: kept here and in auth.json, never in the UI's store
const saveAuth = () => files.write('auth.json', JSON.stringify({ cookie })).catch((e) => log('auth save failed', e.message));
const save = saver('library.json', () => store);
const flowSave = saver('flow-features.json', () => flowDb, 1500);

// Windows: on the first start, bring over the desktop app's library (liked songs, playlists,
// history, settings, Flow data) from %APPDATA%\\Soncle. Copy only; the sign-in cookie is left behind.
async function carryOverDesktop() {
  try {
    const r = await Soncle.carryOver();
    if (!r?.library) return null;
    const lib = JSON.parse(r.library);
    delete lib.cookie;
    if (r.flow) await files.write('flow-features.json', r.flow).catch(() => {});
    log('carried over the desktop library');
    return lib;
  } catch (e) {
    log('carry-over skipped', e.message);
    return null;
  }
}

const ready = (async () => {
  let raw = await readJson('library.json');
  let carried = false;
  if (!raw && DESKTOP) { raw = await carryOverDesktop(); carried = !!raw; }
  if (raw) {
    upgradeSettings(raw.settings);
    store = { ...defaults, ...raw, settings: { ...defaultSettings, ...(raw.settings || {}), eq: { ...defaultSettings.eq, ...(raw.settings?.eq || {}) } } };
  }
  Object.assign(store.settings, DESKTOP ? DESKTOP_SETTINGS : MOBILE_SETTINGS);
  if (DESKTOP) hostPost({ type: 'tray', enabled: !!store.settings.closeToTray });
  if (!DESKTOP && !store.settings.mobileQuality) { store.settings.quality = 'auto'; store.settings.mobileQuality = 1; }   // phones start on Auto
  // Older Android builds forced per-device profiles off (the phone couldn't tell the output); now
  // that it can, turn them on once for people who already had the app.
  if (!DESKTOP && !store.settings.mobileProfiles) { store.settings.perDeviceSound = true; store.settings.autoDeviceEq = true; store.settings.mobileProfiles = 1; }
  flowDb = (await readJson('flow-features.json')) || {};
  if (carried) save(true);
  yt.configure({ cache: 'yt', lang: store.settings.lang, location: store.settings.location });
  langSnap = store.settings.lang + '|' + store.settings.location;
  cookie = (await readJson('auth.json'))?.cookie || '';
  if (cookie) yt.configure({ cookie });
  yt.setLogger((m) => log(m));
  if (native || DESKTOP) {
    // Same stream clients and order as desktop: PO tokens come from BotGuard in a hidden
    // (on Windows: the host's hidden WebView2, see desktop/core.js)
    // youtube.com WebView (native.js / SonclePlugin.java).
    yt.setPoTokenProvider((id) => mintPoToken(id, log));
    yt.setSessionResetHook(() => resetPoToken());
    // Windows preview: start BotGuard now, so the first song doesn't wait for it (seconds)
    if (DESKTOP) setTimeout(() => { const t0 = performance.now(); mintPoToken('warmup', log).then(() => log(`PO token ready in ${Math.round(performance.now() - t0)} ms`), (e) => log('PO token warmup failed: ' + e.message)); }, 1500);
  } else {
    yt.setStreamClients(['IOS', 'ANDROID_VR', 'TV', 'WEB_EMBEDDED']);
  }
  autoeq.init({ read: (n) => files.read('autoeq/' + n), write: (n, t) => files.write('autoeq/' + n, t) }, (u) => fetch(u), (m) => log(m));
  if (TEST?.client) yt.__setClient(TEST.client);
  return true;
})();

// ---------- streaming ----------
const ytLufs = (db) => (db != null && isFinite(db) ? -14 + db : null);
// "Auto" quality: the lighter stream on slow or metered-saving connections (2G/3G, Data Saver),
// the best one otherwise. Checked per song, so it follows the signal as you move.
function quality() {
  const q = store.settings.quality;
  if (q !== 'auto') return q;
  const c = navigator.connection;
  return c && (c.saveData || /2g|3g/.test(c.effectiveType || '')) ? 'low' : 'best';
}
async function stream(id, force = false) {
  if (TEST?.stream) return TEST.stream;
  if (!DESKTOP) return yt.resolveStream(id, { quality: quality(), force, fetchImpl: gv });
  const t0 = performance.now();
  return yt.resolveStream(id, { quality: quality(), force, fetchImpl: gv }).then(
    (r) => { log(`stream ${id} via ${r.client} in ${Math.round(performance.now() - t0)} ms`); return r; },
    (e) => { log(`stream ${id} failed after ${Math.round(performance.now() - t0)} ms: ${e.message}`); throw e; });
}
// googlevideo requests go through native code so Origin/Referer/User-Agent reach the server as set
const gv = (url, opts) => (native ? nativeFetch(url, opts) : fetch(url, opts));
async function fetchRange(s, from, to) {
  const url = s.url + (s.url.includes('?') ? '&' : '?') + `range=${from}-${to - 1}`;
  const r = await gv(url, { headers: s.headers || {} });
  if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
  return new Uint8Array(await r.arrayBuffer());
}
// Bytes from one particular stream (the file a player or analysis started on). On a 403 the URL
// is refreshed, but only a refresh that serves the same file (same length) is used.
async function rangeOf(s, id, from, to) {
  to = Math.min(to, s.length || to);
  try {
    return { buf: await fetchRange(s, from, to), total: s.length, s };
  } catch (e) {
    if (e.status !== 403 || TEST) throw e;
    yt.invalidateStream(id);
    const again = await yt.resolveStreamRotating(id, s.client, { quality: s.quality || quality(), fetchImpl: gv });
    if (again.length !== s.length) { yt.invalidateStream(id); throw new Error('stream changed'); }
    return { buf: await fetchRange(again, from, to), total: again.length, s: again };
  }
}
async function range(id, from, to) { return rangeOf(await stream(id), id, from, to); }

// On the phone songs play from https://localhost/_soncle/stream/<key>, answered natively by
// SoncleStreams.java (the phone's version of desktop's mstream: proxy): the audio element gets a
// normal seekable file, and the bytes come from googlevideo in 1 MB pieces. Each load gets its own
// key; the stream behind it is registered here once resolved, and refreshed when its URL expires.
const streamKeys = new Map();   // key → { id, s }, oldest first
const keyFor = new Map();       // video id → its current key
let streamSeq = 0;
function dropKey(k) { streamKeys.delete(k); Soncle.forgetStream({ key: k }).catch(() => {}); }
let desktopStreamsOff = false;   // Windows preview: set once the host's stream proxy keeps failing
// One failed song used to switch the native proxy off for the whole session, so every later song
// went through the slower in-page path (slow starts, stalls). Now only that song falls back; the
// proxy is switched off only after 3 failures within 10 minutes.
const desktopFallbackIds = new Set();
const songBlobs = new Map();   // Windows preview: id → Promise<blob URL> (current, next, jingles…)
// Dropped songs keep their URL for 10 minutes: one still playing or fading out never loses its source.
function dropBlob(id) { const p = songBlobs.get(id); songBlobs.delete(id); p?.then((u) => setTimeout(() => URL.revokeObjectURL(u), 10 * 60e3)).catch(() => {}); }
// read a whole file from the host piece by piece (it answers ranges in pieces) into one blob
async function wholeBlob(url) {
  const parts = []; let pos = 0, total = null, type = '';
  while (total == null || pos < total) {
    const r = await fetch(url, { headers: { Range: `bytes=${pos}-` } });
    if (r.status !== 200 && r.status !== 206) throw new Error(`HTTP ${r.status} ${r.statusText}`);
    type = r.headers.get('content-type') || type;
    const buf = await r.arrayBuffer();
    if (!buf.byteLength) break;
    parts.push(buf);
    if (r.status === 200) total = pos + buf.byteLength;
    else { const m = /\/(\d+)\s*$/.exec(r.headers.get('content-range') || ''); total = m ? +m[1] : pos + buf.byteLength; }
    pos += buf.byteLength;
  }
  return URL.createObjectURL(new Blob(parts, { type }));
}
const desktopFailTimes = [];
function nativeStreamUrl(id, force) {
  let key = keyFor.get(id);
  if (force || !key) {
    if (key) dropKey(key);
    key = id + '~' + (++streamSeq);
    keyFor.set(id, key);
    const k = key;
    streamKeys.set(k, { id, s: null });
    while (streamKeys.size > 4) { const oldest = streamKeys.keys().next().value; if (keyFor.get(streamKeys.get(oldest)?.id) === oldest) keyFor.delete(streamKeys.get(oldest).id); dropKey(oldest); }
    (async () => {
      await ready;
      const s = await stream(id, force);
      if (!streamKeys.has(k)) return;
      streamKeys.get(k).s = s;
      await Soncle.registerStream({ key: k, url: s.url, headers: s.headers || {}, length: s.length, mime: s.mime });
    })().catch((e) => {
      log('stream ' + id + ' failed: ' + e.message);
      if (keyFor.get(id) === k) keyFor.delete(id);
      Soncle.registerStream({ key: k, error: e.message || 'stream failed' }).catch(() => {});
    });
  }
  return (DESKTOP ? 'https://host.soncle.local' : location.origin) + '/_soncle/stream/' + encodeURIComponent(key);
}
if (native || DESKTOP) {
  Soncle.addListener('streamExpired', async ({ key }) => {
    const cur = streamKeys.get(key);
    if (!cur?.s) return Soncle.registerStream({ key, error: 'stream expired' }).catch(() => {});
    try {
      yt.invalidateStream(cur.id);
      const again = await yt.resolveStreamRotating(cur.id, cur.s.client, { quality: quality(), fetchImpl: gv });
      if (again.length !== cur.s.length) throw new Error('stream changed');
      cur.s = again;
      log('stream ' + cur.id + ' refreshed via ' + again.client);
      await Soncle.registerStream({ key, url: again.url, headers: again.headers || {}, length: again.length, mime: again.mime });
    } catch (e) {
      log('stream ' + cur.id + ' refresh failed: ' + e.message);
      Soncle.registerStream({ key, error: e.message }).catch(() => {});
    }
  });
}

// ---------- lyrics (LRCLIB, then YouTube Music) ----------
const lrclib = (t) => getLyrics(t, { fetchImpl: fetch, preferId: t.lyricsId }).catch(() => null);
async function lyrics(t) {
  if (TEST) return { synced: Array.from({ length: 14 }, (_, i) => `[00:${String(i * 2).padStart(2, '0')}.00] Line ${i + 1} of the song`).join('\n'), plain: null, source: 'LRCLIB (test)' };
  const a = await lrclib(t);
  if (a?.synced) return a;
  try {
    const b = await yt.ytLyrics(t.id);
    if (b?.plain) return { synced: null, plain: b.plain, source: b.source?.replace(/^Source:\s*/i, '') || 'YouTube Music' };
  } catch {}
  return a;
}

// ---------- backup / restore ----------
async function backup() {
  const { cookie: _c, session: _s, downloads: _d, ...rest } = store;
  const name = `soncle-backup-${new Date().toISOString().slice(0, 10)}.json`;
  await Filesystem.writeFile({ path: name, directory: Directory.Documents, encoding: Encoding.UTF8, data: JSON.stringify({ app: BACKUP_MARKER, version: 1, at: Date.now(), ...rest }, null, 1) });
  return true;
}
function pickFile(accept) {
  return new Promise((resolve) => {
    const inp = Object.assign(document.createElement('input'), { type: 'file', accept });
    inp.onchange = () => resolve(inp.files[0] || null);
    inp.addEventListener('cancel', () => resolve(null));   // closing the picker must not leave this hanging
    inp.click();
  });
}
async function restore() {
  const f = await pickFile('application/json,.json');
  if (!f) return false;
  const data = JSON.parse(await f.text());
  if (!isBackupMarker(data.app)) throw new Error('Not a Soncle backup file');
  upgradeSettings(data.settings);
  for (const k of ['liked', 'playlists', 'savedAlbums', 'savedPlaylists', 'followedArtists', 'history', 'searchHistory', 'eqPresets']) if (Array.isArray(data[k])) store[k] = data[k];
  for (const k of ['lyricsOffsets', 'lyricsChoice', 'deviceProfiles']) if (data[k] && typeof data[k] === 'object') store[k] = data[k];
  if (data.settings) store.settings = { ...defaultSettings, ...data.settings, eq: { ...defaultSettings.eq, ...(data.settings.eq || {}) }, ...MOBILE_SETTINGS };
  await save(true);
  setTimeout(() => location.reload(), 200);
  return true;
}

// ---------- system media controls (notification + lock screen + headset buttons) ----------
// The shared UI already drives navigator.mediaSession; Android's WebView doesn't surface that to
// the system, so on the phone it is forwarded to a native MediaSession (foreground service).
// The Windows app forwards it the same way: its host shows it in Windows' media controls
// (WebMediaSession.cs) and its tray menu sends play/pause/next back as mediaAction events.
if (native || DESKTOP) {
  // Everything the system shows (notification, lock screen, Google Maps, car, watch) comes from
  // one native state; the shared UI keeps using the standard navigator.mediaSession API.
  const now = { title: '', artist: '', album: '', artwork: '', state: 'none', position: 0, duration: 0, rate: 1 };
  const handlers = new Map();
  let sent = null, timer = null;
  const push = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const playing = now.state === 'playing';
      sent = { pos: now.position, at: Date.now(), rate: now.rate, playing };
      Soncle.mediaUpdate({ title: now.title, artist: now.artist, album: now.album, artwork: now.artwork, playing, position: now.position, duration: now.duration, rate: now.rate }).catch((e) => log('media update failed', e.message));
    }, 40);
  };
  const shim = {
    get metadata() { return now.meta || null; },
    set metadata(m) {
      now.meta = m;
      if (!m) return;
      const art = [...(m.artwork || [])].filter((a) => /^https:/.test(a.src || ''));
      Object.assign(now, { title: m.title || '', artist: m.artist || '', album: m.album || '', artwork: art.length ? art[0].src : '' });
      push();
    },
    get playbackState() { return now.state; },
    set playbackState(s) { if (s !== now.state) { now.state = s; push(); } },
    setActionHandler(action, fn) { if (fn) handlers.set(action, fn); else handlers.delete(action); },
    setPositionState(p) {
      if (!p) return;
      now.position = p.position || 0;
      now.duration = p.duration || 0;
      now.rate = p.playbackRate || 1;
      // the system extrapolates the position itself; only resend after a seek or a drift
      const expected = sent ? sent.pos + (sent.playing ? ((Date.now() - sent.at) / 1000) * sent.rate : 0) : -99;
      if (!sent || Math.abs(expected - now.position) > 1.5 || sent.rate !== now.rate) push();
    }
  };
  Soncle.addListener('mediaAction', (d) => {
    const fn = handlers.get(d.action);
    if (fn) fn({ action: d.action, seekTime: d.seekTime });
  });
  try { Object.defineProperty(navigator, 'mediaSession', { value: shim, configurable: true }); } catch (e) { log('media session shim failed', e.message); }
  globalThis.MediaMetadata = globalThis.MediaMetadata || class { constructor(o) { Object.assign(this, o); } };
  StatusBar.setOverlaysWebView({ overlay: true }).catch(() => {});
  StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
}

// Android back: close the open sheet, then go back a page, then send the app to the background
// (music keeps playing).
App.addListener?.('backButton', () => {
  const np = document.getElementById('nowPlaying');
  const modal = document.getElementById('modal');
  const queue = document.getElementById('queuePanel');
  if (modal && !modal.hidden && modal.childElementCount) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return; }
  if (np && !np.hidden) { document.getElementById('npClose')?.click(); return; }
  if (queue && !queue.hidden && document.body.classList.contains('queue-open')) { document.getElementById('qpClose')?.click(); return; }
  const back = document.getElementById('navBack');
  if (back && !back.disabled) { back.click(); return; }
  App.minimizeApp().catch(() => {});
}).catch?.(() => {});

const noop = () => {};
const later = (what) => { throw new Error(`${what} isn't in this app yet.`); };
const withReady = (fn) => async (...a) => { await ready; return fn(...a); };

const api = {
  platform: DESKTOP ? 'win32' : 'android',
  mobile: !DESKTOP,
  home: withReady((chip) => yt.home(chip)),
  homeMore: withReady(() => yt.homeMore()),
  explore: withReady(() => yt.explore()),
  browse: withReady((id, params) => yt.browse(id, params)),
  suggestions: withReady((q) => yt.suggestions(q)),
  search: withReady((q, type) => yt.search(q, type)),
  searchMore: withReady((q, type) => yt.searchMore(q, type)),
  album: withReady((id) => yt.album(id)),
  artist: withReady((id) => yt.artist(id)),
  playlist: withReady((id, all) => yt.playlist(id, all)),
  upNext: withReady((id, pl) => yt.upNext(id, pl)),
  radio: withReady((pl, params) => yt.radio(pl, params)),
  related: withReady((id) => yt.related(id)),
  library: withReady(() => yt.library()),
  songInfo: withReady((id) => yt.songInfo(id)),
  rate: withReady((id, like) => (store.settings.syncLikes && cookie ? yt.rate(id, like) : false)),
  prefetch: withReady(async (id) => {
    const s = await stream(id);
    if ((native || (DESKTOP && !desktopStreamsOff)) && !TEST) nativeStreamUrl(id, false);   // start downloading it now (SoncleStreams.java / WebStreams.cs)
    return { client: s.client, lufs: ytLufs(s.loudnessDb), mime: s.mime, bitrate: s.bitrate };
  }),
  lyrics: withReady((t) => lyrics(t)),
  // Android-only: the player's source and raw byte ranges (Flow analysis)
  srcFor: (t, bust) => {
    // On the phone a reload keeps the song's download (it retries and refreshes its own URL);
    // only a song whose lookup failed is looked up again.
    // Windows: the C# host's port of the same stream proxy (Web/WebStreams.cs)
    if (native) return nativeStreamUrl(t.id, false);
    if (DESKTOP && !desktopStreamsOff && !desktopFallbackIds.has(t.id)) return nativeStreamUrl(t.id, false);
    if (bust) yt.invalidateStream(t.id);
    return mediaSourceUrl(t.id, { stream: async (id) => { await ready; return { ...(await stream(id, !!bust)), quality: quality() }; }, range: (s, a, b) => rangeOf(s, t.id, a, b), log });
  },
  // Windows preview: the host's stream proxy failed for this song. Note why in the host's log,
  // then play through the in-page path (as the phone's web build does) from now on.
  // Windows preview: the player refused a song (local files have no fallback); note why in the host's log
  // Windows preview: songs (local files and streams) play from an in-memory copy (blob URL). The
  // media element here refuses the host's answers while fetch() reads them fine, and a fully loaded
  // song can't stall halfway. The next song is loaded while the current one plays (app.js).
  blobSrc: DESKTOP ? (t, { fresh = false } = {}) => {
    if (fresh) dropBlob(t.id);
    if (songBlobs.has(t.id)) {   // used again: now the most recent, last to be dropped
      const p = songBlobs.get(t.id); songBlobs.delete(t.id); songBlobs.set(t.id, p);
    } else {
      const url = /^lc_[0-9a-f]{16}$/.test(t.id) ? `https://host.soncle.local/_soncle/local/${t.id}` : nativeStreamUrl(t.id, fresh);
      const p = wholeBlob(url).catch((e) => { songBlobs.delete(t.id); throw e; });
      songBlobs.set(t.id, p);
      while (songBlobs.size > 10) dropBlob(songBlobs.keys().next().value);
    }
    return songBlobs.get(t.id);
  } : undefined,
  playerError: DESKTOP ? (t, err) => hostPost({ type: 'log', text: `player refused ${t?.id}: ${err?.name || 'Error'}: ${err?.message || err} src=${t?.id && /^lc_/.test(t.id) ? 'local' : 'stream'}` }) : undefined,
  srcFallback: DESKTOP ? async (t, err) => {
    if (desktopStreamsOff || desktopFallbackIds.has(t.id)) return null;
    desktopFallbackIds.add(t.id);
    const now = Date.now();
    desktopFailTimes.push(now);
    while (desktopFailTimes.length && now - desktopFailTimes[0] > 10 * 60e3) desktopFailTimes.shift();
    if (desktopFailTimes.length >= 3) desktopStreamsOff = true;
    // "no supported source" is this machine's player refusing the proxy outright: it does it for every
    // song, so stop using the proxy now. Retrying it per song broke crossfades: the next song's deck
    // failed 10 s before the end and playback jumped to it with a hard cut.
    if (err?.name === 'NotSupportedError') desktopStreamsOff = true;
    const why = err ? ` (player: ${err.name || 'Error'}: ${err.message || err})` : '';
    try {
      const r = await fetch(nativeStreamUrl(t.id, false), { headers: { Range: 'bytes=0-1' } });
      hostPost({ type: 'log', text: `native stream failed for playback: HTTP ${r.status} ${r.statusText} ${r.headers.get('content-type') || ''}${why}${desktopStreamsOff ? ' - proxy off for this session' : ' - this song only'}` });
    } catch (e) {
      hostPost({ type: 'log', text: 'native stream failed for playback: ' + (e?.message || e) + why });
    }
    return mediaSourceUrl(t.id, { stream: async (id) => { await ready; return { ...(await stream(id, false)), quality: quality() }; }, range: (s, a, b) => rangeOf(s, t.id, a, b), log });
  } : undefined,
  range: withReady((id, from, to) => range(id, from, to)),

  signIn: withReady(async () => {
    if (!native) return later('Signing in');
    const c = await nativeSignIn();
    if (!c) return false;
    cookie = c;
    await saveAuth();
    yt.configure({ cookie });
    return true;
  }),
  signInBrowser: async () => null,
  signOut: withReady(async () => {
    cookie = '';
    await saveAuth();
    yt.configure({ cookie: '' });
    if (native) await nativeSignOut().catch(() => {});
    return true;
  }),
  authStatus: withReady(() => !!cookie),
  premiumStatus: withReady(() => (cookie ? yt.premiumStatus() : false)),

  storeGet: withReady(() => { const { cookie: _c, ...rest } = store; return structuredClone(rest); }),
  storeSet: withReady((key, value) => {
    if (key === 'cookie' || key === 'downloads') return false;
    store[key] = value;
    if (key === 'settings' && value) {
      Object.assign(value, DESKTOP ? DESKTOP_SETTINGS : MOBILE_SETTINGS);
      if (DESKTOP) hostPost({ type: 'tray', enabled: !!value.closeToTray });
      // only when the content language/region actually changed (it restarts the YouTube session)
      const snap = value.lang + '|' + value.location;
      if (snap !== langSnap) { langSnap = snap; yt.configure({ lang: value.lang, location: value.location }); }
    }
    save();
    return true;
  }),

  download: async () => later('Downloads'),
  removeDownload: async () => true,
  downloads: async () => ({ done: [], active: [] }),
  downloadsSize: async () => 0,
  openDownloads: async () => false,
  btDevices: async () => nativeBtDevices(),
  // The phone tells us what the sound is going to (SonclePlugin.java), so the desktop device-profile
  // path in renderer/app.js works here too.
  audioOutput: async () => nativeAudioOutput(),
  onAudioOutput: (fn) => nativeOnAudioOutput(fn),
  bluetoothPermission: async () => nativeBluetoothPermission(),
  requestBluetoothPermission: async () => (await nativeRequestBluetoothPermission()).granted === true,
  setMini: DESKTOP ? (on) => Soncle.setMini({ on: !!on }).then((r) => !!r?.mini).catch(() => false) : async () => false,
  backup: withReady(backup),
  restore: withReady(restore),
  clearCache: withReady(async () => { yt.configure({}); return true; }),
  openExternal: async (u) => { if (/^https?:\/\//.test(u)) await Browser.open({ url: u }); return true; },
  info: async () => ({ version: DESKTOP ? VERSION + ' (Windows preview)' : VERSION, discord: false, platform: DESKTOP ? 'win32' : 'android', mobile: !DESKTOP, mica: DESKTOP && store.settings.mica !== false, micaSupported: DESKTOP, preview: DESKTOP, dark: matchMedia('(prefers-color-scheme: dark)').matches }),
  licences: async () => (await fetch('THIRD_PARTY_NOTICES.md')).text(),
  hpSearch: withReady((q) => autoeq.search(String(q || '').slice(0, 80))),
  hpMatch: withReady((m) => autoeq.match(String(m || '').slice(0, 120)).catch(() => null)),
  hpProfile: withReady((p) => autoeq.profile(p)),

  flowGet: withReady((ids) => Object.fromEntries((ids || []).filter((id) => flowDb[id]).map((id) => [id, flowDb[id]]))),
  flowPut: withReady((id, f) => { if (id && f && typeof f === 'object') { flowDb[id] = { ...f, at: Date.now() }; flowSave(); } return true; }),
  flowCount: withReady(() => Object.keys(flowDb).length),
  flowClear: withReady(() => { flowDb = {}; flowSave(); return true; }),
  // Phones are always on battery; Flow analysis is a few hundred KB per song, so it isn't held back.
  power: async () => ({ onBattery: false }),

  localFolders: async () => [],
  localAddFolder: async () => later('Local music'),
  localRemoveFolder: async () => [],
  localScan: async () => ({ count: 0 }),
  localTracks: async () => [],
  localOpen: async () => [],
  localPending: async () => [],
  localReveal: async () => false,
  pathForFile: () => '',
  onLocalProgress: noop,
  onLocalPlay: noop,

  importSpotify: withReady((link) => spotify.fetchSpotify(link, (u, o) => fetch(u, o), (p) => importListeners.forEach((f) => f(p)))),
  importParse: async (text, name) => spotify.parseTrackList(text, name),
  importFile: async () => {
    const f = await pickFile('.csv,.txt,.tsv,text/*');
    if (!f) return null;
    const text = await f.text();
    return spotify.parseTrackList(f.name.endsWith('.tsv') ? text.replace(/\t/g, ',') : text, f.name.replace(/\.[^.]+$/, ''));
  },
  importMatch: withReady(async (tracks) => {
    importCancelled = false;
    const searchSongs = async (q) => (await yt.search(q, 'song')).sections.flatMap((s) => s.items || []).filter((x) => x.type === 'song');
    const searchVideos = async (q) => (await yt.search(q, 'video')).sections.flatMap((s) => s.items || []).filter((x) => x.type === 'video' || x.type === 'song').map((x) => ({ ...x, isVideo: true }));
    return spotify.matchAll(tracks, searchSongs, { onProgress: (p) => importListeners.forEach((f) => f(p)), isCancelled: () => importCancelled, searchVideos });
  }),
  importCancel: async () => { importCancelled = true; return true; },
  onImportProgress: (fn) => importListeners.push(fn),

  diagnostics: async () => [`Soncle ${VERSION} (Android) · ${navigator.userAgent.replace(/\s*\(KHTML.*$/, '')}`, ...LOG].join('\n'),
  sendState: noop,
  saveSession: (s) => { store.session = s; save(); },
  titlebarColor: DESKTOP ? (c) => hostPost({ type: 'titlebar', color: c }) : noop,
  toggleFullscreen: DESKTOP ? () => hostPost({ type: 'fullscreen' }) : noop,
  windowControl: DESKTOP ? (action) => hostPost({ type: 'window', action }) : undefined,
  onWindowState: DESKTOP ? (cb) => window.chrome?.webview?.addEventListener('message', (e) => { if (e.data?.type === 'windowState') cb(e.data); }) : undefined,
  onMediaAction: noop,       // handled through navigator.mediaSession above
  onDownload: noop,
  onWinState: noop,
  onDuck: noop
};
// The Windows app finds its output device the desktop way (in the shared UI), not through the
// phone's native output reporting.
if (DESKTOP) {
  // Local music: the C# host's port of the desktop app's local library (Web/WebLocalFiles.cs);
  // files play from /_soncle/local/<id>, like mstream:// did on the desktop app.
  Object.assign(api, {
    localFolders: () => Soncle.localFolders(),
    localAddFolder: () => Soncle.localAddFolder(),
    localRemoveFolder: (dir) => Soncle.localRemoveFolder({ dir }),
    // the page expects the scanned list back (as the desktop app's local.scan() gives); the host
    // answers with a count, so read the list after it
    localScan: async () => { await Soncle.localScan(); return Soncle.localTracks(); },
    localTracks: () => Soncle.localTracks(),
    localOpen: (paths) => Soncle.localOpen({ paths: paths || [] }),
    // drag and drop: the page can't see a dropped file's path in WebView2, so the File objects
    // themselves go to the host (postMessageWithAdditionalObjects), which reads their paths
    localOpenFiles: (files) => Soncle.localOpenFiles({ files }),
    localPending: () => Soncle.localPending(),
    localReveal: (id) => Soncle.localReveal({ id }),
    // VC Broadcast recordings: written to Videos\Soncle Broadcasts as they record (hybrid MP4)
    recOpen: (name) => Soncle.recOpen({ name }),
    recWrite: (id, data) => Soncle.recWrite({ id, data }),
    recPatch: (id, offset, data) => Soncle.recPatch({ id, offset, data }),
    recClose: (id) => Soncle.recClose({ id }),
    recText: (name, text) => Soncle.recText({ name, text }),
    recReveal: (path) => Soncle.recReveal({ path }),
    // live VC broadcast: High priority for Soncle and its WebView2 processes, no throttling, PC awake
    broadcastMode: (on) => Soncle.broadcastMode({ on: !!on }),
    // installed app updates (Velopack): state, check now, restart into a downloaded version
    updateState: () => Soncle.updateState(),
    updateCheck: () => Soncle.updateCheck(),
    updateApply: () => Soncle.updateApply(),
    showActive: (on) => Soncle.showActive({ on: !!on }),
    onUpdateReady: (fn) => { Soncle.addListener('updateReady', fn); },
    onLocalProgress: (fn) => { Soncle.addListener('localProgress', fn); },
  });
  // Local files never go to YouTube: the desktop app answered these itself for lc_ ids (src/main.mjs).
  const isLocalId = (id) => /^lc_[0-9a-f]{16}$/.test(String(id || ''));
  const yt = { prefetch: api.prefetch, upNext: api.upNext, related: api.related, rate: api.rate, songInfo: api.songInfo };
  Object.assign(api, {
    prefetch: async (id) => {
      if (!isLocalId(id)) return yt.prefetch(id);
      const t = (await Soncle.localTracks().catch(() => [])).find((x) => x.id === id);
      if (!t) throw new Error('File not found — it may have been moved or deleted.');
      return { client: 'LOCAL', lufs: t.loudnessDb != null ? -18 + t.loudnessDb : null, offline: true };
    },
    upNext: (id, pl) => (isLocalId(id) ? Promise.resolve([]) : yt.upNext(id, pl)),
    related: (id) => (isLocalId(id) ? Promise.resolve({ sections: [] }) : yt.related(id)),
    rate: (id, like) => (isLocalId(id) ? Promise.resolve(false) : yt.rate(id, like)),
    songInfo: (id) => (isLocalId(id) ? Promise.resolve(null) : yt.songInfo(id)),
  });
  const phoneSrcFor = api.srcFor;
  api.srcFor = (t, bust) => (/^lc_[0-9a-f]{16}$/.test(t?.id || '') ? `https://host.soncle.local/_soncle/local/${t.id}${bust ? '?r=' + Date.now() : ''}` : phoneSrcFor(t, bust));
  for (const k of ['audioOutput', 'onAudioOutput', 'bluetoothPermission', 'requestBluetoothPermission']) delete api[k];
}
let importCancelled = false;
const importListeners = [];

// Save straight away when the app is sent to the background (Android may kill it later).
App.addListener?.('pause', () => { save(true); flowSave(true); })?.catch?.(() => {});

globalThis.api = api;
document.documentElement.classList.add('mobile');

// Now playing on the phone stacks the panel under the controls; picking a tab scrolls to it.
document.addEventListener('click', (e) => {
  if (e.target.closest?.('.np-tabs .chip')) setTimeout(() => document.getElementById('npPanel')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
}, true);
