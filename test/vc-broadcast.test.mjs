// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import { planShow, parseChosicCsv, matchChosic, ARCS, curation } from '../renderer/vc/broadcast.js';

const song = (i, title = 'Song ' + i, artist = 'A' + (i % 5)) => ({ id: 's' + i, title, artists: [{ name: artist }] });
const songs = Array.from({ length: 33 }, (_, i) => song(i));
const intro = { id: 'j1', title: 'VC Jingle 01 Intro' }, santa = { id: 'j2', title: 'VC Jingle 02 Santa' };
const feats = new Map(songs.map((s, i) => [s.id, { bpm: 70 + (i * 7) % 30, bpmConf: 0.8, camelot: ((i * 5) % 12 + 1) + (i % 2 ? 'A' : 'B'), energy: 0.3 + ((i * 3) % 10) / 20 }]));
feats.set('j1', { energy: 0.35 }); feats.set('j2', { energy: 0.75 });
const feat = (id) => feats.get(id) || null;

test('every song plays once; first and last stay put; intro opens', () => {
  const plan = planShow(songs, feat, [intro, santa]);
  const s = plan.filter((p) => !p.jingle).map((p) => p.track.id);
  assert.equal(s.length, 33);
  assert.equal(new Set(s).size, 33);
  assert.equal(s[0], 's0');
  assert.equal(s[32], 's32');
  assert.equal(plan[0].track.id, 'j1');
});

test('jingles come every 3–7 songs and never back to back', () => {
  for (const [minGap, maxGap] of [[3, 7], [2, 4], [5, 5]]) {
    const plan = planShow(songs, feat, [intro, santa], { minGap, maxGap });
    let run = 0, prevJ = null;
    for (const [i, p] of plan.entries()) {
      if (p.jingle) {
        if (i > 0) { assert.ok(run >= minGap && run <= maxGap, `gap ${run} outside ${minGap}-${maxGap}`); assert.notEqual(p.track.id, prevJ); }
        run = 0; prevJ = p.track.id;
      } else run++;
    }
    assert.ok(run <= maxGap + minGap, 'tail too long');
  }
});

test('without jingles or analysis it falls back to a plain arrangement', () => {
  const plan = planShow(songs, () => null, []);
  assert.equal(plan.length, 33);
  assert.ok(plan.every((p) => !p.jingle));
  assert.deepEqual(planShow(songs.slice(0, 3), feat, [], { arrange: false }).map((p) => p.track.id), ['s0', 's1', 's2']);
});

test('replanning mid-show continues the jingle count', () => {
  const plan = planShow(songs.slice(10), feat, [intro, santa], { noOpener: true, since: 6, minGap: 3, maxGap: 7 });
  assert.equal(plan[0].jingle, false);
  assert.equal(plan[1].jingle, true, 'six songs since the last jingle: one is due right after the anchor');
});

test('Chosic CSV: columns by name, keys to Camelot, energy as 0..1', () => {
  const csv = '﻿"#","Song","Artist","BPM","Key","Energy"\n1,"Seetha Sisil Rae","Nalin Jayawardena",78,"A Minor",42\n2,"Hemanthaye","Kalpa Gayan","92","F#",0.61\n';
  const rows = parseChosicCsv(csv);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0], { title: 'Seetha Sisil Rae', artist: 'Nalin Jayawardena', bpm: 78, camelot: '8A', energy: 0.42 });
  assert.equal(rows[1].camelot, '2B');
  const m = matchChosic(rows, [song(1, 'Seetha Sisil Rae (Official Audio)', 'Nalin Jayawardena'), song(2, 'Something else')]);
  assert.equal(m.size, 1);
  assert.equal(m.get('s1').bpm, 78);
  assert.deepEqual(parseChosicCsv('not,a,chosic\nfile'), []);
});

test('curation: carols gather in the middle, energy follows the soft arc', () => {
  const titles = Array.from({ length: 30 }, (_, i) => (i % 6 === 3 ? 'Naththal Carol ' + i : 'Seethala ' + i));
  const list = titles.map((t, i) => song(100 + i, t, 'V' + (i % 9)));
  const f = (id) => { const i = Number(id.slice(1)) - 100; return { bpm: 80, bpmConf: 0.8, camelot: '8A', energy: ((i * 7) % 10) / 10 }; };
  const order = planShow(list, f, []).map((p) => p.track);
  const pos = order.map((t, i) => [t, i / (order.length - 1)]).filter(([t]) => /Carol/.test(t.title)).map(([, x]) => x);
  const mean = pos.reduce((a, b) => a + b, 0) / pos.length;
  assert.ok(mean > 0.35 && mean < 0.65, 'carols centred, got ' + mean.toFixed(2));
  const e = (a, b) => order.slice(1 + Math.floor(a * 28), 1 + Math.floor(b * 28)).reduce((s, t) => s + f(t.id).energy, 0) / Math.max(1, Math.floor(b * 28) - Math.floor(a * 28));
  assert.ok(e(0.5, 0.75) > e(0.85, 1), 'the peak is warmer than the settle');
  assert.ok(ARCS.soft(0.62) > ARCS.soft(0) && ARCS.soft(0.62) > ARCS.soft(1));
  const live = planShow([song(1), song(2, 'Seetha Yame (Live)'), song(3), song(4), song(5), song(6)], () => null, []).map((p) => p.track.id);
  assert.ok(live.indexOf('s2') >= 3, 'live take pushed late');
});

test('pinEnds: false lets the arrangement choose the opener and closer', () => {
  const list = Array.from({ length: 12 }, (_, i) => song(200 + i));
  const f = (id) => ({ bpm: 80, bpmConf: 0.8, camelot: '8A', energy: { s200: 0.95, s211: 0.9 }[id] ?? 0.3 + (Number(id.slice(1)) % 5) / 20 });
  const order = planShow(list, f, [], { pinEnds: false }).map((p) => p.track.id);
  assert.equal(order.length, 12);
  assert.equal(new Set(order).size, 12);
  assert.notEqual(order[0], 's200', 'a loud song no longer opens just because it was first');
});

test('trimSet drops repeats, live takes and lively songs first; keeps seasonal ones', async () => {
  const { trimSet } = await import('../renderer/vc/broadcast.js');
  const mk = (id, title, energy, artist = 'A' + id) => ({ id, title, duration: 240, artists: [{ name: artist }], _e: energy });
  const pool = [
    mk('a', 'Priye', 0.4), mk('b', 'Priye (Cover)', 0.4), mk('c', 'Surakeemata - live', 0.4),
    mk('d', 'Party Song', 0.9), mk('e', 'Seethala Pinne', 0.7), mk('f', 'Sandakada', 0.35), mk('g', 'Kohe Ho Ma', 0.45),
  ];
  const f = (id) => ({ energy: pool.find((t) => t.id === id)._e });
  const kept = trimSet(pool, f, { targetSec: 4 * 240 }).map((t) => t.id);
  assert.equal(kept.length, 4);
  for (const gone of ['b', 'c', 'd']) assert.ok(!kept.includes(gone), gone + ' should go');
  assert.ok(kept.includes('e'), 'seasonal song kept even though livelier');
});

test('sleepTail fills the time and never repeats a track back to back', async () => {
  const { sleepTail } = await import('../renderer/vc/broadcast.js');
  const sl = ['s1', 's2', 's3', 's4'].map((id) => ({ id, duration: 300 }));
  const tail = sleepTail(sl, 3600);
  assert.ok(tail.reduce((a, t) => a + t.duration, 0) >= 3600);
  for (let i = 1; i < tail.length; i++) assert.notEqual(tail[i].id, tail[i - 1].id);
  for (let i = 2; i < tail.length; i++) assert.notEqual(tail[i].id, tail[i - 2].id);
  assert.deepEqual(sleepTail([], 100), []);
});

test('chapters: intro first at 0:00, jingles fold in, sleep is one chapter, hours when long', async () => {
  const { formatChapters } = await import('../renderer/vc/show.js');
  const log = [
    { at: 0.4, kind: 'jingle', title: 'VC Jingle 01 Intro' },
    { at: 50, kind: 'song', title: 'Priye', artist: 'Shanudrie' },
    { at: 230, kind: 'song', title: 'Ru Ra', artist: 'Sanjula Himala' },
    { at: 470, kind: 'jingle', title: 'Santa' },
    { at: 515, kind: 'song', title: 'Seethala Naththale', artist: 'Thisara Weerasinghe' },
    { at: 3700, kind: 'sleep', title: 'Snow Walk' }, { at: 3900, kind: 'sleep', title: 'Epiphany Night' },
  ];
  const txt = formatChapters(log).split('\n');
  assert.deepEqual(txt, ['0:00:00 Intro', '0:00:50 Priye - Shanudrie', '0:03:50 Ru Ra - Sanjula Himala', '0:08:35 Seethala Naththale - Thisara Weerasinghe', '1:01:40 Winter Sleep']);
  assert.equal(formatChapters([{ at: 3, kind: 'song', title: 'A' }, { at: 8, kind: 'song', title: 'B' }]), '00:00 B');
});

test('hybrid mp4: reserves room after moov, drops mfra, finishes the header in place with duration and chapters', async () => {
  const { createHybridMp4, box, children } = await import('../renderer/vc/mp4.js');
  const full = (t, f, ...p) => box(t, new Uint8Array([0, f >> 16 & 255, f >> 8 & 255, f & 255]), ...p);
  const mvhd = full('mvhd', 0, new Uint8Array(8), new Uint8Array([0, 0, 3, 232]), new Uint8Array(84));
  const moov = box('moov', mvhd, box('trak', new Uint8Array(20)), box('mvex', full('trex', 0, new Uint8Array(20))));
  const frag = (n, flags = 0x020000) => [box('moof', full('mfhd', 0, new Uint8Array(4)), box('traf', full('tfhd', flags, new Uint8Array(4)))), box('mdat', new Uint8Array(n).fill(7))];
  const join = (bs) => { const a = new Uint8Array(bs.reduce((n, b) => n + b.length, 0)); let o = 0; for (const b of bs) { a.set(b, o); o += b.length; } return a; };
  const ftyp = box('ftyp', new TextEncoder().encode('isomiso6'));
  const src = join([ftyp, moov, ...frag(1000), ...frag(500), box('mfra', new Uint8Array(30))]);
  const w = createHybridMp4({ reserve: 4096 });
  const pieces = [];
  for (let i = 0; i < src.length; i += 37) pieces.push(...w.push(src.slice(i, i + 37)));   // boxes split across chunks
  const disk = join(pieces);
  assert.deepEqual(children(disk).map((c) => c.type), ['ftyp', 'moov', 'free', 'moof', 'mdat', 'moof', 'mdat']);
  const fix = w.finish({ durationSec: 90, chapters: [{ at: 0, title: 'Intro' }, { at: 50, title: 'සීතල' }] });
  assert.equal(fix.offset, ftyp.length);
  assert.equal(fix.bytes.length, moov.length + 4096);   // exactly the old header plus the reserved room
  disk.set(fix.bytes, fix.offset);
  const top = children(disk);
  assert.deepEqual(top.map((c) => c.type), ['ftyp', 'moov', 'free', 'moof', 'mdat', 'moof', 'mdat']);
  const m = top[1], kids = children(disk, m.body, m.end);
  const mv = kids.find((k) => k.type === 'mvhd');
  assert.equal(new DataView(disk.buffer, mv.start + 24, 4).getUint32(0), 90000);
  const udta = kids.find((k) => k.type === 'udta');
  const ch = children(disk, udta.body, udta.end)[0];
  assert.equal(ch.type, 'chpl');
  assert.equal(disk[ch.body + 8], 2);
  // an absolute base-data-offset can't be moved: nothing reserved, nothing patched
  const w2 = createHybridMp4({ reserve: 4096 });
  const out2 = join(w2.push(join([ftyp, moov, ...frag(10, 1)])));
  assert.equal(out2.length, ftyp.length + moov.length + frag(10, 1).reduce((n, b) => n + b.length, 0));
  assert.equal(w2.finish({ durationSec: 1 }), null);
});

test('chapterList gives the same chapters as the text, for the file', async () => {
  const { chapterList } = await import('../renderer/vc/show.js');
  const c = chapterList([{ at: 0, kind: 'jingle' }, { at: 40, kind: 'song', title: 'A', artist: 'B' }, { at: 300, kind: 'sleep' }, { at: 500, kind: 'sleep' }]);
  assert.deepEqual(c, [{ at: 0, text: 'Intro' }, { at: 40, text: 'A - B' }, { at: 300, text: 'Winter Sleep' }]);
});

test('hybrid mp4: a recording stopped before its first fragment still gets its header written', async () => {
  const { createHybridMp4, box } = await import('../renderer/vc/mp4.js');
  const w = createHybridMp4();
  const head = new Uint8Array([...box('ftyp', new Uint8Array(8)), ...box('moov', new Uint8Array(10))]);
  assert.equal(w.push(head).length, 0);   // held back, waiting for a fragment
  const rest = w.end();
  assert.equal(rest.reduce((n, b) => n + b.length, 0), head.length);
  assert.equal(w.finish({ durationSec: 1 }), null);   // nothing reserved, nothing to patch
});

test('a stopped ambience bed stays stopped', async () => {
  const { createBed } = await import('../renderer/vc/broadcast.js');
  const param = { value: 0, cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime() {} };
  const ctx = { currentTime: 0, createGain: () => ({ gain: param, connect: (n) => n, disconnect() {} }) };
  const bed = createBed(ctx, () => true);
  bed.play(); assert.equal(bed.playing, true);
  bed.stop(0.01); bed.play();
  assert.equal(bed.playing, false);
});

test('soothing curation: calm ends and no large energy jumps', () => {
  const list = Array.from({ length: 30 }, (_, i) => song(400 + i));
  const f = (id) => {
    const i = Number(id.slice(1)) - 400;
    const e = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9][(i * 3) % 8];
    return { bpm: 70 + (i % 10) * 5, bpmConf: 0.8, camelot: ((i * 5) % 12 + 1) + 'A', keyConf: 0.8, energy: e };
  };
  const order = planShow(list, f, [], { pinEnds: false }).map((p) => p.track);
  const e = order.map((t) => f(t.id).energy);
  assert.ok(e[0] <= 0.45, `calm opener: ${e[0]}`);
  assert.ok(e[e.length - 1] <= 0.45, `calm closer: ${e[e.length - 1]}`);
  const jumps = e.slice(1).map((x, i) => Math.abs(x - e[i]));
  assert.ok(Math.max(...jumps) <= 0.45, `largest jump ${Math.max(...jumps).toFixed(2)}`);
  assert.ok(jumps.reduce((a, b) => a + b, 0) <= 3.6, `total jump ${jumps.reduce((a, b) => a + b, 0).toFixed(2)}`);
});

test('curation carries the soothing weights', () => {
  const c = curation();
  assert.equal(c.soothe, true);
  assert.equal(c.relWeight, 0.05);
  assert.equal(c.band, 0.08);
});

