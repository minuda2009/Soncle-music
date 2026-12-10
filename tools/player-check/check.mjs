// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
// Does youtubei.js still solve YouTube's current player? Downloads the live player (or uses
// PLAYER_ID), runs the same extraction and eval Soncle uses (src/yt.mjs), and reports whether the
// n challenge is solved. Run where YouTube is reachable: `node tools/player-check/check.mjs`.
import { Platform, Log } from 'youtubei.js';
import { Player } from 'youtubei.js';
import fs from 'node:fs';

Platform.shim.eval = async (data, env) => {
  const code = `${data.output}\nreturn process(__env.n, __env.sp, __env.sig);`;
  return new Function('__env', code)(env);
};
const warnings = [];
Log.setLevel(Log.Level.WARNING);
const orig = console.warn;
console.warn = (...a) => { warnings.push(a.join(' ')); orig(...a); };

const player = await Player.create(undefined, fetch, undefined, process.env.PLAYER_ID || undefined);
console.log('player', player.player_id, 'sts', player.signature_timestamp, 'exported', player.data?.exported);
const n = 'K5wJTkNRbIxhgmBg';
let out = null, err = null;
try { out = await player.decipher(`https://rr1---sn-x.googlevideo.com/videoplayback?expire=1&c=WEB_REMIX&n=${n}`); } catch (e) { err = e.message; }
const got = out ? new URL(out).searchParams.get('n') : null;
const solved = !!got && got !== n && !got.startsWith('enhanced_except_');
console.log(JSON.stringify({ player: player.player_id, sts: player.signature_timestamp, n_in: n, n_out: got, solved, err, warnings }, null, 1));
if (process.env.SAVE_PLAYER) {
  const js = await (await fetch(`https://www.youtube.com/s/player/${player.player_id}/player_es6.vflset/en_US/base.js`)).text();
  fs.writeFileSync(process.env.SAVE_PLAYER, js);
}
if (!solved) process.exitCode = 1;
