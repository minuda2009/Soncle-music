// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
// Loudness, measured and "feels like" — like the real temperature and the one that feels.
//
// Measured: integrated loudness (EBU R128 / BS.1770: K-weighted, 400 ms blocks, gated) in LUFS.
// Feels like: the same number moved (at most ±3 dB) by what makes music feel louder or softer
// than its integrated loudness says:
//   - loud sections: how far the loudest stretches (95th percentile of 3 s short-term loudness)
//     rise above the average; a quiet verse with a big chorus feels loud whenever the chorus hits;
//   - density: peak-to-loudness ratio (PLR); a squashed master (PLR well under ~9 dB) feels louder,
//     an open, dynamic one softer;
//   - brightness: high-frequency share compared with the other songs measured (relative, so no
//     absolute calibration is needed); bright, sharp mixes feel louder.
// Volume levelling uses both: halfway between measured and feels-like (`level`). The arranger also
// uses how loud the start and the end of each song feel (`head`, `tail`) to avoid a soft ending
// running into a loud start.

const L = (z) => -0.691 + 10 * Math.log10(z);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const pct = (arr, p) => { if (!arr.length) return null; const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };

/**
 * @param {Float32Array[]} kw  K-weighted channels (from the measuring render)
 * @param {Float32Array[]} raw the decoded channels, unfiltered (peak and brightness)
 * @param {number} sr sample rate
 * @returns {{lufs:number, p95:number, plr:number, hf:number, head:number, tail:number}|null}
 */
export function analyze(kw, raw, sr) {
  const n = kw[0]?.length || 0;
  if (!n) return null;
  const sq = new Float64Array(n + 1);   // running sum of squares over all channels
  for (let i = 0; i < n; i++) { let z = 0; for (const c of kw) z += c[i] * c[i]; sq[i + 1] = sq[i] + z; }
  const ms = (a, b) => (b > a ? (sq[b] - sq[a]) / (b - a) : 0);
  // integrated: 400 ms blocks every 100 ms, absolute gate −70, relative gate −10
  const blk = Math.round(0.4 * sr), hop = Math.round(0.1 * sr);
  const blocks = [];
  for (let i = 0; i + blk <= n; i += hop) blocks.push(ms(i, i + blk));
  const abs = blocks.filter((z) => z > 0 && L(z) > -70);
  if (!abs.length) return null;
  const m1 = abs.reduce((a, b) => a + b, 0) / abs.length;
  const rel = abs.filter((z) => L(z) > L(m1) - 10);
  const lufs = L(rel.reduce((a, b) => a + b, 0) / rel.length);
  // short-term: 3 s windows every second, gated like the integrated value
  const st = [], w = 3 * sr;
  for (let i = 0; i + w <= n; i += sr) { const z = ms(i, i + w); if (z > 0 && L(z) > lufs - 20) st.push(L(z)); }
  const p95 = pct(st, 0.95) ?? lufs;
  // how the start and the end feel: the louder half of the first / last 20 s (ignores silence and fades)
  const edge = (a, b) => { const v = []; for (let i = a; i + w <= b; i += sr) { const z = ms(i, i + w); if (z > 0 && L(z) > -70) v.push(L(z)); } return pct(v, 0.75) ?? lufs; };
  const span = Math.min(n, 20 * sr);
  const head = edge(0, span), tail = edge(Math.max(0, n - span - 3 * sr), Math.max(0, n - 3 * sr) || n);
  // peak (sample) and brightness (share of the signal's power in its changes: rises with treble)
  let peak = 0, pw = 0, dw = 0;
  for (const c of raw) {
    let prev = 0;
    for (let i = 0; i < c.length; i++) { const x = c[i], a = x < 0 ? -x : x; if (a > peak) peak = a; pw += x * x; const d = x - prev; dw += d * d; prev = x; }
  }
  const plr = peak > 0 ? 20 * Math.log10(peak) - lufs : 12;
  const hf = pw > 0 ? dw / pw : 0;
  return { lufs, p95, plr, hf, head, tail };
}

/**
 * Feels-like loudness from a measurement. `hfRef`: the median brightness of the songs measured so
 * far (brightness counts relative to your own library); null skips that part.
 */
export function feelsLike(m, hfRef = null) {
  if (!m) return null;
  const sections = clamp(0.35 * (m.p95 - m.lufs - 3), -0.5, 1.5);
  const density = clamp(0.15 * (9 - m.plr), -1, 1.5);
  const bright = hfRef && m.hf > 0 ? clamp(1.2 * Math.log2(m.hf / hfRef), -1, 1) : 0;
  const adj = clamp(sections + density + bright, -3, 3);
  return { measured: m.lufs, feels: m.lufs + adj, adj, parts: { sections, density, bright } };
}

/** What volume levelling uses: halfway between measured and feels-like. */
export const levelOf = (m, hfRef = null) => {
  const f = feelsLike(m, hfRef);
  return f ? f.measured + 0.5 * f.adj : null;
};

/**
 * How jarring the join a → b feels once both are levelled (target LUFS): the gap between how loud
 * a's end and b's start feel, beyond 3 LU, scaled to 0..1. null when either wasn't measured.
 */
export function seamJump(ma, mb, hfRef = null, target = -14) {
  if (!ma || !mb) return null;
  const ga = target - levelOf(ma, hfRef), gb = target - levelOf(mb, hfRef);
  const jump = Math.abs((mb.head + gb) - (ma.tail + ga));
  return clamp((jump - 3) / 6, 0, 1);
}

/** The median of a list (brightness reference). */
export const median = (xs) => pct(xs.filter((x) => x > 0), 0.5);
