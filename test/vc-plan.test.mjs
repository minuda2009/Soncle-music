// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import { flagOf, planFromQueue, queueFromPlan, resumeAt, planSummary, seamSeek, JINGLE, OUTRO, SLEEP } from '../renderer/vc/plan.js';

const slim = (t) => ({ id: t.id, title: t.title, duration: t.duration || 0 });
let n = 0;
const withQid = (t) => ({ ...t, qid: 'q' + n++ });
const q = [
  { id: 'j1', title: 'VC Jingle 01 Intro', vcJingle: true, duration: 54 },
  { id: 'a', title: 'Priye', duration: 200 },
  { id: 'b', title: 'Ru Ra', duration: 220 },
  { id: 'j9', title: 'VC Goodnight', vcJingle: true, vcOutro: true, duration: 30 },
  { id: 's1', title: 'Snow Walk', vcSleep: true, duration: 600 },
];

test('a queue saves as a plan and comes back with every role', () => {
  const plan = planFromQueue(q, slim);
  assert.deepEqual(plan.flags, [JINGLE, 0, 0, JINGLE | OUTRO, SLEEP]);
  const back = queueFromPlan({ tracks: plan.tracks, vc: { flags: plan.flags } }, withQid);
  assert.deepEqual(back.map((t) => [t.id, !!t.vcJingle, !!t.vcOutro, !!t.vcSleep]), [['j1', true, false, false], ['a', false, false, false], ['b', false, false, false], ['j9', true, true, false], ['s1', false, false, true]]);
  assert.ok(back.every((t) => t.qid));
});

test('something added by hand gets its role from the jingle and sleep playlists', () => {
  const lists = { jingleIds: new Set(['j2']), sleepIds: new Set(['s2']), outroRe: /good ?night/i };
  assert.equal(flagOf({ id: 'j2', title: 'VC Jingle 02 Santa' }, lists), JINGLE);
  assert.equal(flagOf({ id: 'j2', title: 'VC Goodnight' }, lists), JINGLE | OUTRO);
  assert.equal(flagOf({ id: 's2', title: 'Rain' }, lists), SLEEP);
  assert.equal(flagOf({ id: 'x', title: 'Goodnight Song' }, lists), 0);   // a song with "goodnight" in its name is still a song
  // edited as a plain playlist: the flags no longer line up, so they are worked out again
  const back = queueFromPlan({ tracks: [{ id: 'j2', title: 'VC Jingle 02' }, { id: 'a', title: 'Priye' }], vc: { flags: [1, 0, 0] } }, withQid, lists);
  assert.deepEqual(back.map((t) => !!t.vcJingle), [true, false]);
});

test('resume: the saved song even after it moved; its index if it was removed', () => {
  const tracks = q.map(slim);
  assert.deepEqual(resumeAt({ tracks, vc: { pos: { idx: 1, id: 'b', at: 95 } } }), { idx: 2, at: 95 });
  assert.deepEqual(resumeAt({ tracks, vc: { pos: { idx: 2, id: 'gone', at: 95 } } }), { idx: 2, at: 0 });
  assert.deepEqual(resumeAt({ tracks, vc: { pos: { idx: 99, id: 'gone' } } }), { idx: 4, at: 0 });
  assert.deepEqual(resumeAt({ tracks }), { idx: 0, at: 0 });
});

test('summary and where to hear a transition', () => {
  const plan = planFromQueue(q, slim);
  assert.deepEqual(planSummary({ tracks: plan.tracks, vc: { flags: plan.flags, pos: { id: 'b', at: 10 } } }), { songs: 2, jingles: 2, sleep: 1, minutes: 18, at: 3, of: 5 });
  assert.equal(seamSeek(200, 8), 180);
  assert.equal(seamSeek(200, 0), 182);   // smart crossfade: still a few seconds before the end
  assert.equal(seamSeek(10, 8), 0);
  assert.equal(seamSeek(0, 8), 0);
});

test('resume never lands at (or past) the end of a song', () => {
  const tracks = [{ id: 'j', duration: 54 }, { id: 'a', duration: 200 }];
  assert.deepEqual(resumeAt({ tracks, vc: { pos: { id: 'j', at: 53 } } }), { idx: 0, at: 0 });
  assert.deepEqual(resumeAt({ tracks, vc: { pos: { id: 'j', at: 300 } } }), { idx: 0, at: 0 });
  assert.deepEqual(resumeAt({ tracks, vc: { pos: { id: 'a', at: 120 } } }), { idx: 1, at: 120 });
});
