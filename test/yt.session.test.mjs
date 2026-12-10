// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
// When YouTube stops trusting the session: a fresh session once, then a pause instead of hammering.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as yt from '../src/yt.mjs';

const blocked = () => { const e = new Error('Could not load a playable stream.'); e.errors = ['YTMUSIC+pot: range probe failed (HTTP 403)', 'IOS: Sign in to confirm you’re not a bot', 'WEB+pot: No valid URL to decipher', 'WEB_EMBEDDED: This video is unavailable']; return e; };
const stream = { url: 'https://x', client: 'YTMUSIC', length: 1 };

test('looksBlocked: bot checks and 403s on every client, not an ordinary failure', () => {
  assert.equal(yt.looksBlocked(blocked().errors), true);
  assert.equal(yt.looksBlocked(['IOS: no audio formats', 'TV: Sign in to confirm you’re not a bot']), false);   // something else went wrong too
  assert.equal(yt.looksBlocked(['WEB_EMBEDDED: This video is unavailable']), false);   // a removed video isn't a block
  assert.equal(yt.looksBlocked([]), false);
});

test('a blocked session is replaced once and the song tried again', async () => {
  yt.__block.reset();
  let calls = 0, resets = 0;
  yt.setSessionResetHook(() => { resets++; });
  yt.__setResolveOnce(async () => { calls++; if (calls === 1) throw blocked(); return stream; });
  assert.deepEqual(await yt.__resolveInOrder('a', []), stream);
  assert.equal(calls, 2);
  assert.equal(resets, 1);
});

test('still blocked after a fresh session: lookups pause, and nothing reaches YouTube meanwhile', async () => {
  yt.__block.reset();
  let calls = 0, t = 1e12;
  const now = () => t;
  yt.setSessionResetHook(() => {});
  yt.__setResolveOnce(async () => { calls++; throw blocked(); });
  await assert.rejects(yt.__resolveInOrder('a', [], 'best', fetch, now), /refusing streams/);
  assert.equal(calls, 2);   // the first try and one after the fresh session
  await assert.rejects(yt.__resolveInOrder('b', [], 'best', fetch, now), /Trying again in 3 min/);
  assert.equal(calls, 2);   // paused: no request at all
  t += yt.BLOCK.cooldown + 1;
  await assert.rejects(yt.__resolveInOrder('c', [], 'best', fetch, now), /refusing/);
  assert.equal(calls, 3);   // tried again, but no second replacement within 10 minutes
});

test('songs failing together share one replacement; an ordinary error passes straight through', async () => {
  yt.__block.reset();
  let resets = 0, calls = 0;
  yt.setSessionResetHook(async () => { resets++; await new Promise((r) => setTimeout(r, 20)); });
  yt.__setResolveOnce(async () => { calls++; if (calls <= 3) throw blocked(); return stream; });
  const all = await Promise.all(['a', 'b', 'c'].map((id) => yt.__resolveInOrder(id, [])));
  assert.equal(resets, 1);
  assert.equal(all.length, 3);
  yt.__block.reset();
  yt.__setResolveOnce(async () => { const e = new Error('Could not load a playable stream. IOS: no audio formats'); e.errors = ['IOS: no audio formats']; throw e; });
  await assert.rejects(yt.__resolveInOrder('d', []), /no audio formats/);
  yt.__setResolveOnce(null);
  yt.__block.reset();
});
