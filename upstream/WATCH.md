# Upstream watch · 2026-11-30

New releases and relevant changes in projects Soncle learns from. Nothing here is applied automatically.

## pear-desktop (pear-devs/pear-desktop)
_YouTube Music desktop app (Electron; formerly th-ch/youtube-music). Same platform as Soncle: sign-in, playback, plugins such as crossfade, equalizer, lyrics, skip silences._

- Nothing relevant since last week.

## youtubei.js (LuanRT/YouTube.js)
_The library Soncle uses for every YouTube request. Most 'YouTube changed something' fixes land here first (Dependabot also opens the version bump)._

- Nothing relevant since last week.

## yt-dlp (yt-dlp/yt-dlp)
_Early warning: yt-dlp usually reacts within hours when YouTube changes stream clients, client versions or PO token rules._

- Release **2026.11.23**, 2026-11-23: https://github.com/yt-dlp/yt-dlp/releases/tag/2026.11.23

Relevant commits (3 of 8):
- [`6859de8`](https://github.com/yt-dlp/yt-dlp/commit/6859de80b726cef78a96457429479631f3f62cb9) [ie/youtube] Temporarily remove `web` from default clients (#18131) _(client)_
- [`f31e4c2`](https://github.com/yt-dlp/yt-dlp/commit/f31e4c27a1c98cf57ef8e41b080cc202422c049e) [ie/youtube] Make STS workaround effective for `web` client (#18129) _(client)_
- [`fa9a871`](https://github.com/yt-dlp/yt-dlp/commit/fa9a87158bc6c1b8ec3e720fcb1c41e1ba62055d) [ie/youtube] Use `tv` as default `player_js_variant` (#18124) _(player)_

## metrolist (MetrolistGroup/Metrolist)
_Releases and fix commits of the upstream Android app (file-level porting is handled by tools/upstream-sync.mjs)._


Relevant commits (81 of 234):
- [`6078ded`](https://github.com/MetrolistGroup/Metrolist/commit/6078ded7eb86f135bd9bdef07704e3cee1795c9f) fix(about): update contributor grouping _(fix)_
- [`8022eae`](https://github.com/MetrolistGroup/Metrolist/commit/8022eae007c0d073c8289ac65c95f35fa44e9848) perf(lyrics): pace desktop lyrics animations to the 16 ms position grid _(lyrics, desktop)_
- [`647341a`](https://github.com/MetrolistGroup/Metrolist/commit/647341ac5144952750b0e6e4810423da732112ba) feat(androidAuto): add search song playback mode setting (#4853) _(playback)_
- [`ed7c936`](https://github.com/MetrolistGroup/Metrolist/commit/ed7c9367b6cdb7e5259c247e4b2663a9f6c01461) feat(lyrics): option to show the active lyric above the artwork (#5464) _(lyrics)_
- [`005acc3`](https://github.com/MetrolistGroup/Metrolist/commit/005acc3c7141df73f08ef006ea2411b2f1ac9ccb) feat(desktop): show synced lyrics in the miniplayer (#5386) _(lyrics, desktop)_
- [`7b14e8b`](https://github.com/MetrolistGroup/Metrolist/commit/7b14e8b109a5753ef58a6b8c2dbc9b1fcde8b8fb) fix(ui): skip redundant swipe toast when removing playlist songs (#5478) _(fix)_
- [`4d95baf`](https://github.com/MetrolistGroup/Metrolist/commit/4d95bafd9848f127018790a4ca0c7bdd4fd71a90) fix(cast): hold CPU and Wi-Fi wake locks during cast playback (#5466) _(fix, playback)_
- [`54d848a`](https://github.com/MetrolistGroup/Metrolist/commit/54d848a327e8af4c372fa7147a0e7d61011b7ba6) fix(backup): isolate concurrent imports (#5372) _(fix)_
- [`30bbfe3`](https://github.com/MetrolistGroup/Metrolist/commit/30bbfe3c60a764d2519ca6bd8332e6d04d553119) fix(desktop): register XDG portal D-Bus reflection metadata for Linux (#5459) _(fix, desktop)_
- [`58095d5`](https://github.com/MetrolistGroup/Metrolist/commit/58095d51cf7efbccc242c816f677235eed5b91b9) fix(desktop): register Linux D-Bus and ShellFolder metadata for file picker (#5409) _(fix, desktop)_
- [`2d700da`](https://github.com/MetrolistGroup/Metrolist/commit/2d700daf0958210fdf10bfd2a9fc485c9a49237c) fix(ui): add Start radio to the remaining song menus (#5414) _(fix)_
- [`f05377f`](https://github.com/MetrolistGroup/Metrolist/commit/f05377f1d97ef76f70730b35352c8249f8a82acc) fix(desktop): sync playbackDuration before currentTrack changes (#5422) _(fix, playback, desktop)_
- [`4f326a4`](https://github.com/MetrolistGroup/Metrolist/commit/4f326a4baabe8777443dd3e811ccd13b5dec71b6) fix(desktop): skip shared WebView2 cleanup when cancelling Windows login (#5423) _(fix, login, desktop)_
- [`ed2078f`](https://github.com/MetrolistGroup/Metrolist/commit/ed2078f409dfba4db60523dc90be0f1b394fbbcb) fix(lyrics): skip AI translation without provider credentials (#5425) _(fix, lyrics)_
- [`7076831`](https://github.com/MetrolistGroup/Metrolist/commit/7076831c4a48fe3e565d56cc86a4f3daff1bd079) fix(desktop): rethrow cancellation in font manager (#5428) _(fix, desktop)_
- [`c2bef1b`](https://github.com/MetrolistGroup/Metrolist/commit/c2bef1b2e105d939cb1b295a84c1502f1559368f) fix(settings): match storage and devtools search terms to platforms (#5429) _(fix)_
- [`19d7469`](https://github.com/MetrolistGroup/Metrolist/commit/19d7469754a3f076d385d159d05e001f9d1432d7) fix(youtube): rethrow cancellation in page-bound PO token polling (#5430) _(fix, po token)_
- [`a401263`](https://github.com/MetrolistGroup/Metrolist/commit/a40126305b64e86e6b163e552c8f257328eb9588) fix(lyrics): accept LRCLIB candidates that only have a Lyricsfile (#5431) _(fix, lyrics)_
- [`981c80a`](https://github.com/MetrolistGroup/Metrolist/commit/981c80ac611ca17f31baf37e3e3d0d2b8eb5dc1c) feat(lyrics): add setting to always show background vocals (#5435) _(lyrics)_
- [`b1b7dba`](https://github.com/MetrolistGroup/Metrolist/commit/b1b7dba9b4be6a132aa71868575a616ff12956b7) fix(android): sync YouTube history when loading statistics (#5437) _(fix)_
- [`28e013e`](https://github.com/MetrolistGroup/Metrolist/commit/28e013e70954683af3b0f6f57b2a34f2b85c5357) fix(ios): keep the prepared track during crossfade (#5440) _(fix, crossfade)_
- [`d7b0eef`](https://github.com/MetrolistGroup/Metrolist/commit/d7b0eefa5533677f367743ea9f6e75d9fcad11f6) fix(playback): stop attributing unclassified errors to playback _(fix, playback)_
- [`2c0d94a`](https://github.com/MetrolistGroup/Metrolist/commit/2c0d94a381d57ccc3b6920d31ac3284d72cc918c) feat(lyrics): support LRCLIB word-synced Lyricsfile (#5412) _(lyrics)_
- [`bd41703`](https://github.com/MetrolistGroup/Metrolist/commit/bd417038ca1fe35e268b3decbf09ceb689197f4e) fix(desktop): index animated artwork cache in settings search (#5363) _(fix, desktop)_
- [`f5725e5`](https://github.com/MetrolistGroup/Metrolist/commit/f5725e5ff28126df8e820a3a0c96eef7de40d57a) fix(lyrics): hoist AI connection test state above settings LazyColumn (#5379) _(fix, lyrics)_
- [`4a3e98a`](https://github.com/MetrolistGroup/Metrolist/commit/4a3e98a78083b9f47ba9ded74c491582643571d2) fix(desktop): register org.freedesktop.dbus.interfaces.Properties proxy for Linux native image (#5368) _(fix, desktop)_
- [`6fa4e82`](https://github.com/MetrolistGroup/Metrolist/commit/6fa4e8211a6c3ab5339e7f020683f6988ae71f77) fix(artwork): restore retained covers in offline app (#5393) _(fix)_
- [`7a40f7e`](https://github.com/MetrolistGroup/Metrolist/commit/7a40f7e987f5e31d9b90ae495e0f457eccfc701a) fix(android): check raw TAKE_AUDIO_FOCUS app op mode (#5382) _(fix)_
- [`fc27b78`](https://github.com/MetrolistGroup/Metrolist/commit/fc27b782c283979d19e8f76877c0ed43e81c3ddf) fix(lyrics): wrap manual lyrics sources in a Column (#5357) _(fix, lyrics)_
- [`788fb64`](https://github.com/MetrolistGroup/Metrolist/commit/788fb64ba1aef8a20c421af3c23ac5cc963d25ca) fix(listen-together): keep guests in sync and suggestions reliable (#5380) _(fix)_
- [`299737f`](https://github.com/MetrolistGroup/Metrolist/commit/299737f2247c9fd96a5b3f995c7c7544a27351cf) fix(build): require Java 25.0.5.1 for CVE-2026-114938 (#5371) _(fix)_
- [`b5b3c4b`](https://github.com/MetrolistGroup/Metrolist/commit/b5b3c4ba24721aaeeab318b842422b7bea281aee) fix(desktop): stop WebView2 error dialog for hidden WebViews _(fix, desktop)_
- [`646a856`](https://github.com/MetrolistGroup/Metrolist/commit/646a856d320994c8477b32db72d9cffd51a8ae9b) fix(home): detect signed-out YouTube Music responses (#5362) _(fix)_
- [`cc20f4e`](https://github.com/MetrolistGroup/Metrolist/commit/cc20f4e085d39f00ea51628340f4b16b3424efb0) feat(ios): add recognition intents and shared Shazam client (#5325) _(client)_
- [`36378cc`](https://github.com/MetrolistGroup/Metrolist/commit/36378cc96dc1e83190e6bceeef0d148fc95ebe14) fix(desktop): refresh Linux Discord callback registration (#5352) _(fix, desktop)_
- [`482f796`](https://github.com/MetrolistGroup/Metrolist/commit/482f796480be8591962457f3cd450470d60fb1f4) fix(canvas): retry Spotify Canvas lookup without album match (#5353) _(fix)_
- [`4018eb7`](https://github.com/MetrolistGroup/Metrolist/commit/4018eb762e40212b87ebb663d99ce4bb5c17162a) fix(db): load single Room relations as lists to avoid iOS crash (#5346) _(fix, crash)_
- [`d9fecc2`](https://github.com/MetrolistGroup/Metrolist/commit/d9fecc2557554b45aa52e560f881a29357ce431c) fix(android): keep the queue and position when the paused notification is dismissed (#5347) _(fix)_
- [`eefee1c`](https://github.com/MetrolistGroup/Metrolist/commit/eefee1ca8325040b883e250dde10608a958bc750) fix(lyrics): allow disabling YouTube captions (#5343) _(fix, lyrics)_
- [`9b0d17f`](https://github.com/MetrolistGroup/Metrolist/commit/9b0d17fe51fdbea0cf8ef5ff7dc2d27ad94e95d8) fix(search): clear recent searches immediately (#5344) _(fix)_
- …and 41 more: https://github.com/MetrolistGroup/Metrolist/compare/3403049bd84a1865f323e073ee66d04d9f701537...6078ded7eb86f135bd9bdef07704e3cee1795c9f
