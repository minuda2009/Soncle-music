# Upstream watch · 2026-12-14

New releases and relevant changes in projects Soncle learns from. Nothing here is applied automatically.

## pear-desktop (pear-devs/pear-desktop)
_YouTube Music desktop app (Electron; formerly th-ch/youtube-music). Same platform as Soncle: sign-in, playback, plugins such as crossfade, equalizer, lyrics, skip silences._

- Nothing relevant since last week.

## youtubei.js (LuanRT/YouTube.js)
_The library Soncle uses for every YouTube request. Most 'YouTube changed something' fixes land here first (Dependabot also opens the version bump)._

- Nothing relevant since last week.

## yt-dlp (yt-dlp/yt-dlp)
_Early warning: yt-dlp usually reacts within hours when YouTube changes stream clients, client versions or PO token rules._

- Release **2026.12.12**, 2026-12-13: https://github.com/yt-dlp/yt-dlp/releases/tag/2026.12.12

Relevant commits (2 of 27):
- [`4a30f99`](https://github.com/yt-dlp/yt-dlp/commit/4a30f99a1bb1c9d1409e9ee0ce725fc94bee3be5) [ie/youtube] Fix `player_js_variant` extractor-arg (#18247) _(fix, player)_
- [`78bf752`](https://github.com/yt-dlp/yt-dlp/commit/78bf75243d089eaa8b827de6f56e8f8816917c4d) [ie/youtube] Improve player JS debug output (#18223) _(player)_

## metrolist (MetrolistGroup/Metrolist)
_Releases and fix commits of the upstream Android app (file-level porting is handled by tools/upstream-sync.mjs)._


Relevant commits (117 of 208):
- [`585c28b`](https://github.com/MetrolistGroup/Metrolist/commit/585c28bf6beb9a6933e3f53ebd94a63e1ff69dd7) fix: restore Mo to the GitHub Sponsors list (#6216) _(fix)_
- [`cd348ce`](https://github.com/MetrolistGroup/Metrolist/commit/cd348ce89b1ad333aeaa3f9e383764163f6f2000) ci(windows): test SignPath signing for desktop packages and MSIX (#6199) _(desktop)_
- [`e090e8a`](https://github.com/MetrolistGroup/Metrolist/commit/e090e8a8e343a17ee0e5a4a8bd33418fe7a80230) perf(android): reduce playback battery draw and low-end UI jank (#5964) _(playback)_
- [`c0342de`](https://github.com/MetrolistGroup/Metrolist/commit/c0342de92457e3a397b43eba789b378e4eed7d8f) fix(player): show the explicit badge in the portrait player (#6196) _(fix)_
- [`a3019c0`](https://github.com/MetrolistGroup/Metrolist/commit/a3019c0f98eea41c56c78900b96fb545c7205277) fix(lyrics): animate Limusic romanized lyrics word by word (#6195) _(fix, lyrics)_
- [`58e4871`](https://github.com/MetrolistGroup/Metrolist/commit/58e4871c4277eeb0c0ffb37cf3cb93ee264d19b5) fix(lyrics): follow the lyrics view in the desktop miniplayer (#6103) _(fix, lyrics, desktop)_
- [`16a2f90`](https://github.com/MetrolistGroup/Metrolist/commit/16a2f90b312fe08e5b51e3858cdb4b4cbb5a7454) fix(playback): match the active track in Liked Songs by song ID (#6185) _(fix, playback)_
- [`e7cb357`](https://github.com/MetrolistGroup/Metrolist/commit/e7cb3572532eab69389a1d4f6c83921eadb472b1) fix(desktop): restore playback shortcuts after clicking a song in search (#6184) _(fix, playback, desktop)_
- [`4676f77`](https://github.com/MetrolistGroup/Metrolist/commit/4676f77652032ea92cef8e6d6cbe4e481d2da47b) fix(search): show progress while clearing YouTube Music search history (#6186) _(fix)_
- [`86fe5bd`](https://github.com/MetrolistGroup/Metrolist/commit/86fe5bd761ad5b61d05ac41848b4b3e0f3815999) fix(desktop): follow Device Connect playback in Discord Rich Presence (#6183) _(fix, playback, desktop)_
- [`17839c0`](https://github.com/MetrolistGroup/Metrolist/commit/17839c0b0ca3edaa7bb34269d80e1e36087d8d06) fix(auth): explain how to sign in with a login token (#6182) _(fix, login)_
- [`e725f69`](https://github.com/MetrolistGroup/Metrolist/commit/e725f6943ce3271a601b2e8ab1d9bfaaecdc3379) fix(desktop): open the song menu on right-click in search recommendations (#6187) _(fix, desktop)_
- [`aa73e5d`](https://github.com/MetrolistGroup/Metrolist/commit/aa73e5db222b63b230d2da88864120a5de0eeadb) feat(desktop): pin the miniplayer on Hyprland (#6134) _(desktop)_
- [`b71ce3a`](https://github.com/MetrolistGroup/Metrolist/commit/b71ce3a337c5f42365a19e616b97465c60637b39) fix(android-auto): show the queue title above the Android Auto queue (#6171) _(fix)_
- [`552137b`](https://github.com/MetrolistGroup/Metrolist/commit/552137b92fbcdce9852f02e7d388b96d5115f610) fix(browse): continue album grids past the first page (#6149) _(fix)_
- [`82435a1`](https://github.com/MetrolistGroup/Metrolist/commit/82435a1465f98512e6e170cea47df812a5cb12f9) fix(android-auto): show built-in playlists in Playlists under their app name (#6167) _(fix)_
- [`1c77b58`](https://github.com/MetrolistGroup/Metrolist/commit/1c77b5849156d393e82ea8f7ee5cabd91e9b35fb) fix(android-auto): show pinned automatic playlists in the current app language (#6161) _(fix)_
- [`89acfab`](https://github.com/MetrolistGroup/Metrolist/commit/89acfabb95f7b7e5683d72e2a047c8c5b7a8b96d) fix(android-auto): report focus suppression to the media session (#6151) _(fix)_
- [`91d88e1`](https://github.com/MetrolistGroup/Metrolist/commit/91d88e150a1b610c80df2ff33e1e9218f2b94c50) fix(android): keep the current song when a media controller stops playback (#6150) _(fix, playback)_
- [`e2d578a`](https://github.com/MetrolistGroup/Metrolist/commit/e2d578a4141b2bcf5ccab745c9f6fe52778bd211) fix(ios): keep reused song cache captures playable (#6129) _(fix)_
- [`940e121`](https://github.com/MetrolistGroup/Metrolist/commit/940e12129dd4ca900c910a7f4ea16182a7874bc5) fix(android-auto): crop grid artwork to a square in car screens (#6169) _(fix)_
- [`83234c0`](https://github.com/MetrolistGroup/Metrolist/commit/83234c00d244bb570200b9b110798e480d30df86) fix(settings): index all Android Auto settings in settings search (#6170) _(fix)_
- [`1206383`](https://github.com/MetrolistGroup/Metrolist/commit/1206383aabd3aa85821f129055bd53357512efb3) fix(playback): promote cold foreground starts before player setup (#6180) _(fix, playback)_
- [`37986e4`](https://github.com/MetrolistGroup/Metrolist/commit/37986e4c50c89ececd76e49f07760afe777931c2) fix(ui): place both subtitle suffixes during lookahead (#6179) _(fix)_
- [`a517253`](https://github.com/MetrolistGroup/Metrolist/commit/a51725351c7ee71c2a89b00e5bd9d2d17b882784) fix(android): give each MusicService media session a unique ID (#6178) _(fix)_
- [`24f70a4`](https://github.com/MetrolistGroup/Metrolist/commit/24f70a4d0e8df123bcd81863f3aa2a05876c779b) fix(sentry): restore the metrolist-kmp project slug (#6177) _(fix, kmp)_
- [`71c8669`](https://github.com/MetrolistGroup/Metrolist/commit/71c86690268a30583a6c885c40244cc57b76286d) fix(player): skip wavy tracks narrower than their stroke (#6176) _(fix)_
- [`f43f37b`](https://github.com/MetrolistGroup/Metrolist/commit/f43f37b16638cc07e0f9e0389c9429f898267d8d) perf(desktop): remove UI-thread audio stalls and playback recomposition churn (#6172) _(playback, desktop)_
- [`af486a5`](https://github.com/MetrolistGroup/Metrolist/commit/af486a5fec1ef4dc7db3ade09aa3c08e6da7f03c) feat(player): overlay controls on landscape canvas and fullscreen lyrics (#6158) _(lyrics)_
- [`79a63cd`](https://github.com/MetrolistGroup/Metrolist/commit/79a63cd6b889676261f36130379ab52cf255a1a5) Fix: Remove obsolete project branding _(fix)_
- [`35a9c83`](https://github.com/MetrolistGroup/Metrolist/commit/35a9c839aa2c85b9d28be3c6ab3e97d87b08e1d8) feat(desktop): add volume control to the miniplayer (#6148) _(desktop)_
- [`3a40376`](https://github.com/MetrolistGroup/Metrolist/commit/3a403769be47f2b7b97021d681e23a24f8ff9e67) fix(ios): keep regular lyrics layout in phone windows (#6145) _(fix, lyrics)_
- [`78cdc24`](https://github.com/MetrolistGroup/Metrolist/commit/78cdc24da0c0020ea339daab6afffa8955dee901) fix(player): update control contrast as the backdrop color animates (#6144) _(fix)_
- [`a240897`](https://github.com/MetrolistGroup/Metrolist/commit/a240897f27123bcc853632daff1e79d89fa66ba4) fix(player): extend queue sheet scrim behind the status bar (#6121) _(fix)_
- [`ef0ad7c`](https://github.com/MetrolistGroup/Metrolist/commit/ef0ad7cc28d3b5b5e6115d8117ce59bf7739315c) feat(lyrics): add Limusic as a lyrics provider (#6114) _(lyrics)_
- [`46e2ba7`](https://github.com/MetrolistGroup/Metrolist/commit/46e2ba716f7f902ad7b7465531ef3f3244a18ac6) fix(cast): discover Sonos rooms over mDNS and SSDP (#6116) _(fix)_
- [`8ad542b`](https://github.com/MetrolistGroup/Metrolist/commit/8ad542b4c1d39a4bd32950297705bafc576f457c) fix(android): play publisher-hosted podcast episodes (#6117) _(fix)_
- [`d06f706`](https://github.com/MetrolistGroup/Metrolist/commit/d06f7064ddcb6f828951254ae83e621596875e9d) fix(desktop): match the Wayland app ID to Metrolist.desktop (#6115) _(fix, desktop)_
- [`de84363`](https://github.com/MetrolistGroup/Metrolist/commit/de84363ea2e1825589d0a9228122964253bf190e) fix(artist): separate About heading string from Settings (#6118) _(fix)_
- [`ef1395f`](https://github.com/MetrolistGroup/Metrolist/commit/ef1395f183480f634c23c8e96f95f6a3aabd1f77) fix(android): avoid off-thread ExoPlayer reads during Discord updates (#6106) _(fix)_
- …and 77 more: https://github.com/MetrolistGroup/Metrolist/compare/5308ab0ea1bcbad45d93e59d28219b04999e340f...585c28bf6beb9a6933e3f53ebd94a63e1ff69dd7
