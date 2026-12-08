// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import { planShow, parseChosicCsv, matchChosic } from '../renderer/vc/broadcast.js';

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
