// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, feelsLike, levelOf, seamJump, median } from '../renderer/vc/feel.js';

const SR = 8000;
// a "song": tone bursts at given amplitudes per second; optional brightness (high tone mixed in)
function song(levels, { bright = 0, squash = false } = {}) {
  const n = levels.length * SR, x = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = levels[Math.floor(i / SR)];
    let s = Math.sin(2 * Math.PI * 220 * i / SR) * (1 - bright) + Math.sin(2 * Math.PI * 2600 * i / SR) * bright;
    if (squash) s = Math.max(-0.7, Math.min(0.7, s * 2.2)) / 0.7 * 0.9;   // clipped: dense, low peak-to-loudness
    x[i] = s * a;
  }
  return [x];
}
const m = (ch) => analyze(ch, ch, SR);

test('measured loudness: louder signal, higher LUFS (6 dB per doubling)', () => {
  const a = m(song(Array(40).fill(0.1))), b = m(song(Array(40).fill(0.2)));
  assert.ok(Math.abs(b.lufs - a.lufs - 6.02) < 0.1, `${b.lufs - a.lufs}`);
});

test('feels like: a squashed master feels louder than an open one at the same measured loudness', () => {
  const open = m(song(Array(40).fill(0.3))), dense = m(song(Array(40).fill(0.3), { squash: true }));
  const fo = feelsLike(open), fd = feelsLike(dense);
  assert.ok(dense.plr < open.plr, `plr ${dense.plr} < ${open.plr}`);
  assert.ok(fd.adj > fo.adj, `${fd.adj} > ${fo.adj}`);
});

test('feels like: big loud sections push it up; steady songs barely move', () => {
  const steady = m(song(Array(60).fill(0.2)));
  const chorus = m(song([...Array(40).fill(0.08), ...Array(20).fill(0.4)]));
  assert.ok(chorus.p95 - chorus.lufs > steady.p95 - steady.lufs + 2);
  assert.ok(feelsLike(chorus).parts.sections > feelsLike(steady).parts.sections);
  assert.ok(Math.abs(feelsLike(steady).parts.sections) <= 0.5);
});

test('feels like: brighter than the library feels louder; never more than ±3 dB in all', () => {
  const dull = m(song(Array(30).fill(0.2), { bright: 0.05 })), sharp = m(song(Array(30).fill(0.2), { bright: 0.6 }));
  const ref = median([dull.hf, sharp.hf, m(song(Array(30).fill(0.2), { bright: 0.2 })).hf]);
  assert.ok(feelsLike(sharp, ref).parts.bright > 0 && feelsLike(dull, ref).parts.bright < 0);
  for (const x of [dull, sharp]) assert.ok(Math.abs(feelsLike(x, ref).adj) <= 3);
  // levelling uses both: exactly halfway
  const f = feelsLike(sharp, ref);
  assert.ok(Math.abs(levelOf(sharp, ref) - (f.measured + f.feels) / 2) < 1e-9);
});

test('seams: a soft ending into a loud start is jarring; matching edges are not', () => {
  const softEnd = m(song([...Array(30).fill(0.3), ...Array(25).fill(0.05)]));
  const loudStart = m(song([...Array(25).fill(0.4), ...Array(30).fill(0.1)]));
  const softStart = m(song([...Array(25).fill(0.05), ...Array(30).fill(0.3)]));
  assert.ok(seamJump(softEnd, loudStart) > 0.5, `${seamJump(softEnd, loudStart)}`);
  assert.ok(seamJump(softEnd, softStart) < seamJump(softEnd, loudStart));
  assert.equal(seamJump(null, softStart), null);
});

test('the arranger keeps apart a join the seam check calls jarring', async () => {
  const { refineSet } = await import('../renderer/flow/flow.js');
  const t = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id, title: id.toUpperCase(), duration: 200 }));
  const ordered = [t[2], t[0], t[1], t[3], t[4], t[5]];   // c a b d e f: a → b is in there
  const out = refineSet(ordered, () => null, { seam: (x, y) => (x.id === 'a' && y.id === 'b' ? 1 : 0) }).map((x) => x.id);
  assert.equal(out.length, 6);
  assert.notEqual(out.indexOf('b'), out.indexOf('a') + 1, out.join(' '));
});
