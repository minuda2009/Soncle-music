# Upstream watch · 2026-12-07

New releases and relevant changes in projects Soncle learns from. Nothing here is applied automatically.

## pear-desktop (pear-devs/pear-desktop)
_YouTube Music desktop app (Electron; formerly th-ch/youtube-music). Same platform as Soncle: sign-in, playback, plugins such as crossfade, equalizer, lyrics, skip silences._

- Nothing relevant since last week.

## youtubei.js (LuanRT/YouTube.js)
_The library Soncle uses for every YouTube request. Most 'YouTube changed something' fixes land here first (Dependabot also opens the version bump)._

- Nothing relevant since last week.

## yt-dlp (yt-dlp/yt-dlp)
_Early warning: yt-dlp usually reacts within hours when YouTube changes stream clients, client versions or PO token rules._

- Release **2026.12.06**, 2026-12-06: https://github.com/yt-dlp/yt-dlp/releases/tag/2026.12.06

Relevant commits (4 of 57):
- [`2dac3f3`](https://github.com/yt-dlp/yt-dlp/commit/2dac3f3f757706cf711f5dd8cef4ef8a8d845575) [ie/youtube] Fix `tv_simply` client extraction (#18199) _(fix, client)_
- [`7d45d62`](https://github.com/yt-dlp/yt-dlp/commit/7d45d62874a90582613c17733d5f8321429f5c46) [ie/youtube] Fix webpage client extraction (#18196) _(fix, client)_
- [`7912b5f`](https://github.com/yt-dlp/yt-dlp/commit/7912b5ffb83f2ec6781f7945c295edd493522224) [ie/youtube] Adjust default player clients (#18187) _(client, player)_
- [`129be08`](https://github.com/yt-dlp/yt-dlp/commit/129be0853796361af82ee5ac3f8b4d8e4905a99f) [ie/youtube] Rework player JS handling (#18135) _(player)_

## metrolist (MetrolistGroup/Metrolist)
_Releases and fix commits of the upstream Android app (file-level porting is handled by tools/upstream-sync.mjs)._

- Release **v14.1.0**, 2026-12-03: https://github.com/MetrolistGroup/Metrolist/releases/tag/v14.1.0

Relevant commits (96 of 407):
- [`66d2bce`](https://github.com/MetrolistGroup/Metrolist/commit/66d2bce4a60208ef99d7c12ccae74f11c1a69f72) fix(i18n): restore Korean playlist import count _(fix)_
- [`9b2874f`](https://github.com/MetrolistGroup/Metrolist/commit/9b2874f245ecaf5fa68fe25ce5a1e7507c4d46fd) perf(desktop): speed up startup and reduce packaged size (#5895) _(desktop)_
- [`61d2f4c`](https://github.com/MetrolistGroup/Metrolist/commit/61d2f4cc53af13081795f19f0aff2d31da8a7096) fix(android): allow Workspace SSO redirects (#5881) _(fix)_
- [`8780ef8`](https://github.com/MetrolistGroup/Metrolist/commit/8780ef8f584ecfa8254ff94e47d0220273ab9a0c) fix(scripts): disable nounset while sourcing SDKMAN in deps.sh (#5877) _(fix)_
- [`e008aba`](https://github.com/MetrolistGroup/Metrolist/commit/e008abafbd5f8601ee1e08edce6c6ab611edf2df) fix(android): mint PO tokens under the WebView's own user agent (#5875) _(fix, po token)_
- [`6c15a82`](https://github.com/MetrolistGroup/Metrolist/commit/6c15a8239585200bf203e710f4073be7d3d7e183) fix(desktop): move expanded player more button to secondary controls (#5860) _(fix, desktop)_
- [`57fa35c`](https://github.com/MetrolistGroup/Metrolist/commit/57fa35ca586006835283b2e3bb6a0ec5432aaea0) fix(listen-together): allow LAN WebSocket servers (#5851) _(fix)_
- [`5b79a60`](https://github.com/MetrolistGroup/Metrolist/commit/5b79a60b2494799f014a670f2242fa6200a77354) fix(discord): distinguish loading and expire paused presence (#5850) _(fix)_
- [`f7b21ac`](https://github.com/MetrolistGroup/Metrolist/commit/f7b21acd987e616cbfed755cd7b013caf5597f7d) fix(library): include liked and playlist songs in Tracks (#5847) _(fix)_
- [`490b258`](https://github.com/MetrolistGroup/Metrolist/commit/490b258bcba38930cd81be4df67b3d2148f1252f) fix(android): continue stream recovery after failed config retry (#5843) _(fix, stream)_
- [`49ab468`](https://github.com/MetrolistGroup/Metrolist/commit/49ab4687c85e878e8ce0f1101b94568cce6d4cef) fix(desktop): renew rejected direct-audio URLs (#5823) _(fix, desktop)_
- [`ead4365`](https://github.com/MetrolistGroup/Metrolist/commit/ead436506c9a8d0dd536e6fa230fa2d970f1dbd1) fix(android): simplify the Updates screen (#5825) _(fix)_
- [`ddf2b73`](https://github.com/MetrolistGroup/Metrolist/commit/ddf2b73deaac576574503682562f02aa298026f5) fix(library): animate and space podcast content _(fix)_
- [`4d0cc50`](https://github.com/MetrolistGroup/Metrolist/commit/4d0cc506cf7bbc5961d09a37c0ca5cebfd731763) fix(ui): match native Android Settings title collapse (#5826) _(fix)_
- [`e6faac9`](https://github.com/MetrolistGroup/Metrolist/commit/e6faac999eccf4806c817a2ac99e9f1f02f95d68) fix(sync): validate playback state and recover room connections (#5824) _(fix, playback)_
- [`b7688f9`](https://github.com/MetrolistGroup/Metrolist/commit/b7688f9ccfd555602ea7a22d05f0e66d82fd3892) fix(desktop): fill PipeWire buffers with whole periods (#5796) _(fix, desktop)_
- [`3e14322`](https://github.com/MetrolistGroup/Metrolist/commit/3e1432285ec6a6aad55a4a2440a73853e1579953) feat(player): redesign fullscreen, landscape and desktop players _(desktop)_
- [`e0e1bb2`](https://github.com/MetrolistGroup/Metrolist/commit/e0e1bb2a57d6299ea1c5c5ca9f357ce650ce36fa) fix(playback): recover SABR video attestation (#5811) _(fix, playback)_
- [`77b33c2`](https://github.com/MetrolistGroup/Metrolist/commit/77b33c2f1f3ccbcc282a9b192b38227ce9fe38ec) fix(downloads): keep the queue running after request cancellation (#5809) _(fix)_
- [`22f4230`](https://github.com/MetrolistGroup/Metrolist/commit/22f42305b55c645f7496efb7c8d74a6bf8c06846) fix(sleep-timer): drop the trailing period from the fade-out message (#5677) _(fix)_
- [`a75c556`](https://github.com/MetrolistGroup/Metrolist/commit/a75c55657e760a2431c60b78438d66d0e1b01b20) fix(auth): backfill account identity for cookie-only sessions (#5778) _(fix)_
- [`cbb3bd7`](https://github.com/MetrolistGroup/Metrolist/commit/cbb3bd74aa09438c2e85a3a74bde6ca9714a51bb) fix(cast): include artist, album and artwork in DLNA metadata (#5777) _(fix)_
- [`608e983`](https://github.com/MetrolistGroup/Metrolist/commit/608e9838de94f0498208e5ff9566684b1b757c38) fix(recognition): stop foreground service on top-bar back navigation (#5764) _(fix)_
- [`c2d8e2e`](https://github.com/MetrolistGroup/Metrolist/commit/c2d8e2e6cf319642503da8fb09408ac4e3781aaa) fix(desktop): keep macOS window corners from showing the stock light layer (#5682) _(fix, desktop)_
- [`9bf9240`](https://github.com/MetrolistGroup/Metrolist/commit/9bf9240c3c25ad26e8e6530d828f9d35044ed1f6) fix(desktop): reserve caption bar inset for custom window controls on Linux (#5676) _(fix, desktop)_
- [`e4ba89b`](https://github.com/MetrolistGroup/Metrolist/commit/e4ba89b7d1a53c02991c9aa3dbab57064b864b49) fix(home): fill Speed Dial from the listener's own shelves first (#5550) _(fix)_
- [`161ac0d`](https://github.com/MetrolistGroup/Metrolist/commit/161ac0d14ca2928bb3828ad671fea24011471035) fix(statistics): show full listening history in lifetime activity chart (#5530) _(fix)_
- [`050c793`](https://github.com/MetrolistGroup/Metrolist/commit/050c79321f22c0dcd26bc90d363feabd2cd53858) fix(playback): reload rejected streams before excluding profiles (#5780) _(fix, playback, stream)_
- [`9d8b67d`](https://github.com/MetrolistGroup/Metrolist/commit/9d8b67d4c82f4b2ab0a2bc997b20787fd5337118) fix(playlist): enable auto-scroll when dragging to reorder (#5773) _(fix)_
- [`22cb00f`](https://github.com/MetrolistGroup/Metrolist/commit/22cb00fd3e353a44b3974e7ee1b7f16d4d350c38) fix(android): preserve status bar insets during top bar back transitions (#5754) _(fix)_
- [`4bfc53b`](https://github.com/MetrolistGroup/Metrolist/commit/4bfc53b4c00f2c9c0c4644b2bd7796a6d1165577) fix(downloads): recover from rejected streams and SABR attestation (#5759) _(fix, stream)_
- [`e62f86f`](https://github.com/MetrolistGroup/Metrolist/commit/e62f86ff4508a9b7da4547262d7c7b3ca27561a6) fix(ios): exclude unsupported WebM video formats (#5756) _(fix)_
- [`caf61c4`](https://github.com/MetrolistGroup/Metrolist/commit/caf61c456c87212b22d4ea4b21c1896f355a11c5) fix(android): prevent recycled media session artwork crashes (#5742) _(fix, crash)_
- [`3ebf7f2`](https://github.com/MetrolistGroup/Metrolist/commit/3ebf7f2a0d695033265d9aa617c019cf52743496) fix(player): bound fullscreen artwork memory use (#5723) _(fix)_
- [`9ef1191`](https://github.com/MetrolistGroup/Metrolist/commit/9ef1191eb29098e5a41141490f42f78b9db0bb35) fix(player): restore tablet panes after closing queue _(fix)_
- [`2211cf8`](https://github.com/MetrolistGroup/Metrolist/commit/2211cf8af2a1eb0b17e6860b48288ee211a9cf4d) fix(player): resolve queue sheet expansion issue on some devices _(fix)_
- [`967b068`](https://github.com/MetrolistGroup/Metrolist/commit/967b06853afc26a33e100eeadd5b61ca924a848e) fix(wrapped): rank top songs, artists and albums by listening time (#5718) _(fix)_
- [`220a740`](https://github.com/MetrolistGroup/Metrolist/commit/220a74066be244169d0c4dc30d7b892ccf9f7214) fix(wrapped): restore Home card once after v14.1.0 upgrade (#5711) _(fix)_
- [`c05294b`](https://github.com/MetrolistGroup/Metrolist/commit/c05294bd877ad502765586864137204589fa878f) fix(lyrics): skip desktop lyrics frame pacing on Windows _(fix, lyrics, desktop)_
- [`773eb1b`](https://github.com/MetrolistGroup/Metrolist/commit/773eb1bde16bad669b89e46b1eff84b67393f6f9) fix(player): sample fullscreen artwork contrast without copying bitmaps (#5705) _(fix)_
- …and 56 more: https://github.com/MetrolistGroup/Metrolist/compare/6078ded7eb86f135bd9bdef07704e3cee1795c9f...5308ab0ea1bcbad45d93e59d28219b04999e340f
