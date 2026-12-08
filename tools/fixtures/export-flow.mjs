// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
// Generates fixtures/flow: the reference numbers the C# Flow port (M05) must match. It runs
// today's JS (renderer/flow/flow.js + analyze.js) and writes plain JSON + the synthetic groove's
// PCM. Deterministic: re-running produces byte-identical files. No network.
//
//   node tools/fixtures/export-flow.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { keyCompat, tempoCompat, transition, planFlow, refineSet, contextFor, flowCoverage, analysisOrder, afterFailure, pickNext } from '../../renderer/flow/flow.js';
import { analyze, camelotOf } from '../../renderer/flow/analyze.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, '..', '..', 'fixtures', 'flow');
fs.mkdirSync(out, { recursive: true });
const r4 = (x) => (x == null ? null : Math.round(x * 10000) / 10000);

// ---- compatibility tables ----
const keys = ['1A', '1B', '2A', '5A', '8A', '8B', '9A', '12B', '3B', null];
const keyTable = [];
for (const a of keys) for (const b of keys) keyTable.push([a, b, keyCompat(a, b)]);
const tempos = [128, 64, 60, 120, 124, 126, 175, 174, 70, 96, 90];
const tempoTable = [];
for (const a of tempos) for (const b of tempos) tempoTable.push([a, b, r4(tempoCompat(a, b))]);

// ---- synthetic groove + analysis ----
const sr = 22050, secs = 20, n = sr * secs, x = new Float32Array(n), bpm = 128, beat = 60 / bpm;
for (let i = 0; i < n; i++) {
  const t = i / sr, bt = t % beat;
  let s = Math.exp(-bt * 30) * Math.sin(2 * Math.PI * 60 * bt) * 0.8;
  for (const semi of [0, 3, 7]) s += 0.08 * Math.sin(2 * Math.PI * 220 * Math.pow(2, semi / 12) * t);
  x[i] = s * 0.5;
}
fs.writeFileSync(path.join(out, 'groove.f32'), Buffer.from(x.buffer));
const analysed = analyze(x, sr);
fs.writeFileSync(path.join(out, 'groove.json'), JSON.stringify({ sampleRate: sr, bpm, seconds: secs, expected: analysed }, null, 1) + '\n');

// ---- planFlow cases ----
const T = (id, dur = 200, artist = 'A' + id) => ({ id, title: id, duration: dur, artists: [{ name: artist }] });
const cases = [];

{
  const F = {
    s: { bpm: 124, bpmConf: 0.9, camelot: '8A', keyConf: 0.8, energy: 0.6 },
    fast: { bpm: 174, bpmConf: 0.9, camelot: '3B', keyConf: 0.8, energy: 0.95 },
    near: { bpm: 126, bpmConf: 0.9, camelot: '9A', keyConf: 0.8, energy: 0.62 },
    ballad: { bpm: 70, bpmConf: 0.8, camelot: '2B', keyConf: 0.7, energy: 0.2 },
    near2: { bpm: 122, bpmConf: 0.9, camelot: '8B', keyConf: 0.8, energy: 0.58 },
  };
  const feat = (id) => F[id] || null;
  const pool = ['fast', 'ballad', 'unknown', 'near', 'near2'].map((id) => T(id));
  cases.push({
    name: 'default',
    seed: T('s'), pool, feat: F, opts: {},
    expected: planFlow(T('s'), pool, feat).map((p) => p.track.id),
  });
  cases.push({
    name: 'no-data-falls-back-to-relevance',
    seed: T('x'), pool, feat: {}, opts: {},
    expected: planFlow(T('x'), pool, () => null).map((p) => p.track.id),
  });
}

{
  const F = {
    s: { bpm: 100, bpmConf: 0.9, camelot: '8A', keyConf: 0.8, energy: 0.5 },
    calm: { bpm: 100, bpmConf: 0.9, camelot: '8A', keyConf: 0.8, energy: 0.25 },
    hype: { bpm: 100, bpmConf: 0.9, camelot: '8A', keyConf: 0.8, energy: 0.8 },
  };
  const feat = (id) => F[id] || null;
  const fill = Array.from({ length: 18 }, (_, i) => T('f' + i, 200, 'F' + i));
  const pool = [...fill.slice(0, 9), T('hype', 200, 'X'), T('calm', 200, 'Y'), ...fill.slice(9)];
  cases.push({
    name: 'night-context', seed: T('s', 200, 'Z'), pool, feat: F, opts: { ctx: '2026-09-29T02:00:00' },
    expected: planFlow(T('s', 200, 'Z'), pool, feat, { ctx: contextFor(new Date(2026, 8, 29, 2, 0)) }).map((p) => p.track.id),
  });
  cases.push({
    name: 'day-context', seed: T('s', 200, 'Z'), pool, feat: F, opts: { ctx: '2026-09-29T15:00:00' },
    expected: planFlow(T('s', 200, 'Z'), pool, feat, { ctx: contextFor(new Date(2026, 8, 29, 15, 0)) }).map((p) => p.track.id),
  });
  cases.push({
    name: 'taste', seed: T('s', 200, 'Z'), pool, feat: F,
    opts: { taste: { artist: { y: 1 }, liked: [], skips: { hype: 3 }, recent: {} } },
    expected: planFlow(T('s', 200, 'Z'), pool, feat, {
      taste: { artist: (nm) => (nm === 'y' ? 1 : 0), liked: () => false, skips: (id) => (id === 'hype' ? 3 : 0), recent: () => 0 }
    }).map((p) => p.track.id),
  });
}

// transition cases
const trans = [];
{
  const a = T('s'), b = T('near');
  const fa = { bpm: 124, bpmConf: 0.9, camelot: '8A', keyConf: 0.8, energy: 0.6 };
  const fb = { bpm: 126, bpmConf: 0.9, camelot: '9A', keyConf: 0.8, energy: 0.62 };
  const tr = transition(a, fa, b, fb);
  trans.push({ a: a.id, b: b.id, fa, fb, score: r4(tr.score), sure: r4(tr.sure) });
}

// ---- whole-pool measuring (roadmap item 8): coverage, measuring order, retry, holdUnmeasured ----
// The C# port of flowCoverage/analysisOrder/afterFailure/pickNext (and planFlow's holdUnmeasured)
// must match these numbers exactly.
const radioPool = (n) => Array.from({ length: n }, (_, i) => ({ id: 's' + i, title: 'Song ' + i, artists: [{ name: 'Artist ' + i }], duration: 200 }));
const camelots = ['8A', '9A', '8B', '10A', '7A', '3B'];
const featFor = (i) => ({ v: 2, bpm: 120 + (i % 5), bpmConf: 0.8, camelot: camelots[i % camelots.length], keyConf: 0.7, energy: 0.3 + (i % 7) / 10 });

const wholePool = {};
// The two whole-pool cases assign features differently, exactly as the JS tests do: the scenario
// measures song i with featFor(i); the holdUnmeasured case measures only the last ten, s40+i with
// featFor(i).
wholePool.featScenario = {};
for (let i = 0; i < 50; i++) wholePool.featScenario['s' + i] = featFor(i);
wholePool.featScenario.seed = featFor(0);
wholePool.featHold = { seed: featFor(0) };
for (let i = 0; i < 10; i++) wholePool.featHold['s' + (40 + i)] = featFor(i);

{
  const pool = radioPool(10);
  const feats = new Map(pool.slice(0, 4).map((t, i) => [t.id, featFor(i)]));
  wholePool.coverage = [
    { known: [...feats.keys()], failed: ['s9'], expected: flowCoverage(pool, (id) => feats.get(id) || null, new Set(['s9'])) },
    { known: pool.map((t) => t.id), failed: [], expected: flowCoverage(pool, () => featFor(0)) },
  ];
  const order = analysisOrder(radioPool(8), (id) => (id === 's0' ? {} : null), { next: [radioPool(8)[5], radioPool(8)[2], radioPool(8)[0]], failed: new Set(['s7']) });
  wholePool.analysisOrder = [{ size: 8, known: ['s0'], next: ['s5', 's2', 's0'], failed: ['s7'], expected: order.map((t) => t.id) }];
}

{
  const tries = new Map();
  wholePool.afterFailure = [
    { id: 'a', expected: afterFailure(tries, 'a') },
    { id: 'a', expected: afterFailure(tries, 'a') },
    { id: 'b', expected: afterFailure(tries, 'b') },
  ];
}

{
  // only the LAST ten songs are measured, and YouTube lists them as the least relevant
  const pool = radioPool(50);
  const seed = { id: 'seed', title: 'Seed', duration: 200 };
  const feats = new Map(pool.slice(40).map((t, i) => [t.id, featFor(i)]));
  feats.set('seed', featFor(0));
  const feat = (id) => feats.get(id) || null;
  const held = planFlow(seed, pool, feat, { holdUnmeasured: true });
  const pick = pickNext(seed, pool, feat);
  wholePool.holdUnmeasured = {
    seed: seed.id, measuredFrom: 40,
    expectedFirstTen: held.slice(0, 10).map((x) => x.track.id),
    expectedOrder: held.map((x) => x.track.id),
    pick: { track: pick.track.id, known: pick.known, total: pick.total, partial: pick.partial },
  };
}

{
  // a 50-song radio measured one song at a time: every pick comes from measured songs, and the
  // last pick is made with the whole pool known
  const pool = radioPool(50);
  const seed = { id: 'seed', title: 'Seed', duration: 200 };
  const feats = new Map([['seed', featFor(0)]]);
  const feat = (id) => feats.get(id) || null;
  const failed = new Set();
  let queue = analysisOrder(pool, feat, { next: pool.slice(0, 3), failed });
  const known = [], partial = [];
  let measured = 0;
  while (queue.length) {
    const t = queue.shift();
    feats.set(t.id, featFor(Number(t.id.slice(1))));
    measured++;
    const pick = pickNext(seed, pool, feat, { failed });
    known.push(pick.known); partial.push(pick.partial);
    queue = analysisOrder(pool, feat, { next: [], failed });
  }
  wholePool.scenario = { seed: seed.id, expectedMeasured: measured, expectedKnown: known, expectedPartial: partial };
}

// ---- curated sets (VC Broadcast): arc, themes, eras, live takes, then the whole-set polish ----
// The arc is the "soft" shape from renderer/vc/broadcast.js; the C# test uses the same formula.
const curated = (() => {
  const arc = (x) => 0.36 + 0.26 * Math.exp(-((x - 0.62) ** 2) / 0.06) - 0.08 * x;
  const songs = Array.from({ length: 16 }, (_, i) => ({
    id: 'c' + i, title: i % 5 === 2 ? 'Naththal Carol ' + i : i === 7 ? 'Seetha Yame (Live)' : 'Seethala ' + i,
    duration: 180 + (i * 37) % 90, artists: [{ name: 'V' + (i % 6) }], year: i < 8 ? 1978 + i : 2012 + i,
  }));
  const F = Object.fromEntries(songs.map((t, i) => [t.id, { bpm: 66 + (i * 11) % 30, bpmConf: 0.8, camelot: ((i * 5) % 12 + 1) + (i % 2 ? 'A' : 'B'), keyConf: 0.7, energy: ((i * 7) % 10) / 10 }]));
  const feat = (id) => F[id] || null;
  const opts = { lookahead: true, arc, themes: [{ match: (t) => /carol/i.test(t.title), at: 0.5, spread: 0.12 }], eraOf: (t) => t.year || 0, avoidLive: true };
  const planned = [songs[0], ...planFlow(songs[0], songs.slice(1, -1), feat, opts).map((p) => p.track), songs[songs.length - 1]];
  return { songs, feat: F, theme: { re: 'carol', at: 0.5, spread: 0.12 }, planned: planned.map((t) => t.id), refined: refineSet(planned, feat, opts).map((t) => t.id) };
})();

fs.writeFileSync(path.join(out, 'flow.json'), JSON.stringify({ keyCompat: keyTable, tempoCompat: tempoTable, planFlow: cases, transition: trans, wholePool, curated }, null, 1) + '\n');
console.log('wrote fixtures/flow');
