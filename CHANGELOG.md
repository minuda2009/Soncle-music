# Changelog

## Unreleased: VC Broadcast — warmer sound, smoother blends, a calmer on-air card

- **The recording is the show, not just the audio.** Record now captures the on-air card as 1080p
  video with the final mix into one Hybrid MP4 (H.264/AAC where the browser supports it; otherwise
  the browser's MP4 codec, with WebM as the last resort). Right-click Record for an audio-only file;
  no separate audio file is made unless you ask for it.
- **Every song is measured before the show is arranged.** A VC broadcast now waits for the full
  pool, its jingles and the sleep section it will use; a saved plan waits for all of its items.
  Analysis runs back-to-back while preparing (not in idle time), so the order is based on complete
  tempo/key/energy data. A new broadcast can still be started early with **Start anyway**, and its
  order improves as the rest are measured.
- **Record is now one click for the whole show.** Clicking Record restarts the show at the top,
  resets the show clock and chapter log, and starts recording; it finalizes by itself when the last
  item ends. No Stop click is needed.
- **Jingles leave the current-playing slot empty.** During a station ident the on-air card shows only
  `VIBES OF CEYLON` and the next item, not the jingle title.
- **Smoother, calmer ordering.** The VC arranger now opens and closes on the calmest fit for the
  energy arc, tries both a Flow order and an energy-sorted order and keeps the smoother result,
  penalises late rises and energy spikes, tightens the tempo band, and gives YouTube relevance much
  less pull. The result is a gentle climb to the peak and a calm settle, with smaller steps.
- **The broadcast bar says what is on.** A `VC Warm` tag opens the equalizer, a chevron opens the
  recording options, and the start/save messages say whether you recorded video or audio and which
  format. The on-air card says `REHEARSAL` while planning and `LIVE` for a real show.
- **VC Warm is the show's default EQ, and the curve is refined.** Less 125–250 Hz mud, a gentle
  2 kHz presence lift and a soft top, with the preamp lowered to leave headroom. The show applies it
  automatically; your own EQ is put back when the show ends (or kept if you changed it during the
  show).
- **Songs flow into each other.** A VC broadcast now uses an 8–12 s warm blend: the smooth volume
  curve, a slower bass swap and a gentle top-end shelf on the outgoing song, so basslines and
  cymbals don't pile up. Short jingles get the same treatment, clamped to their length.
- **The on-air lower third is smaller and no longer shows the playlist name.** It keeps the station
  lockup, the role (song/jingle/winter sleep/outro), the title, artist and next item, and the thin
  progress line.

## Unreleased: VC Broadcast — a calmer on-air screen

- **The captured screen now names what is playing.** A gold-accented lower third shows
  "Vibes of Ceylon", says whether a song, jingle or the winter sleep section is playing,
  and keeps the next item quiet underneath. Jingle titles lose the technical "VC Jingle 01" prefix.
- **Live badge, progress line and a stronger lower-left scrim.** The screen is easier to read on any
  cover or picture, and a thin gold line shows how far through the current item the show is.
- **The on-air hint stays out of recordings.** It now appears only while the mouse is moving.

## Unreleased: VC Broadcast — a show ends where its plan ends

- **A broadcast or a saved plan now stops at its last item.** With only a couple of songs left, the
  player was adding YouTube's "up next" songs to the queue, so a show set for two or three hours
  could keep playing (and recording) all day. A VC queue is never extended now, and it ends once
  even when Repeat is on.
- **Repeat no longer leaks into a show.** A Repeat setting left over from normal listening could
  loop the whole broadcast; starting a broadcast or a plan resets Repeat to off.
- **Recordings keep the right file type.** When the Windows app has to record WebM instead of MP4,
  the file is now saved as `.webm` instead of a `.mp4` that would not play.

## Unreleased: VC Broadcast — loudness measured and "feels like"

- **Two loudness figures, like temperature and "feels like".** Every song Soncle measures for a show
  gets its measured loudness (LUFS) and a feels-like loudness: the same figure moved by at most
  ±3 dB for what makes music feel louder or softer: big loud sections over a quieter average, a
  squashed, dense master, and a brighter, sharper sound than your other songs. The song's info line
  shows both ("−14.2 LUFS, feels −12.9").
- **Levels use both.** Volume is evened out at the point halfway between the two, so neither the
  plain figure nor the feeling decides alone.
- **Arranging uses both.** Re-arrange also looks at how loud the end of one song and the start of the
  next feel once levelled, and avoids a soft ending running into a loud start (or the other way).
- Local files are measured before the show; streamed songs as they're loaded ahead while you listen,
  so every rehearsal fills in more.

## Unreleased: Windows app — updates install by themselves

- **Silent updates.** Soncle looks for updates shortly after it starts and every 2 hours, downloads
  them in the background and installs them without asking: as Soncle closes (the next start is the
  new version), or, if it sits hidden in the tray with nothing played for 30 minutes, right away,
  going straight back to the tray. A short "Soncle updated to …" note says when it happened.
- **Never at a bad moment.** Not while music plays, not while the window is open (except when you
  close it), not during a broadcast or a rehearsal.
- Settings > About > Updates still checks on demand and can restart into a downloaded update now.

## Unreleased: VC plans you can actually arrange; on-air background you can change

- **Plan editor.** "Edit order" in the rehearsal bar (or "Edit the plan" in a plan's menu in
  Playlists) shows the whole show as a list: the clock time each item starts at, its role (song,
  jingle, outro, sleep), title, artist and length. Move items with the ⠿ handle, the ↑ ↓ buttons or
  Alt+↑/↓; remove them; between any two: "Hear transition" (jumps to just before the blend) and
  "+ Jingle". While rehearsing, "Play from here" on any row. Changes save as you go and, when the
  plan is playing, apply to the queue without interrupting the song on air. Read-only during a live
  show.
- **On-air background.** A Background button in the broadcast bar, or right-click the on-air
  screen, changes the picture at any time (it fades over). Soncle remembers the picture after a
  restart; "Use cover art" goes back to the song's cover.
- **Duplicate plan.** A plan's menu can copy it into a new plan (dated today, starting from the
  top), so the next show starts from the last one while the aired plan stays as it was.

## Unreleased: "Playing" but silent — playback recovers on its own

- **Frozen-song guard.** If a song says it's playing but its time hasn't moved for 8 seconds, Soncle
  reloads it from the same spot (twice at most, then treats it as a failed song). A paused audio
  output is woken up first.
- **Songs in memory are safer (Windows).** The song cache now drops the least recently used song
  instead of the oldest-added one, holds 10, and a dropped song keeps its source for 10 minutes, so
  loading songs ahead can never pull the song that's playing out from under it.
- **Plans resume sensibly.** A plan saved right at the end of a song starts that song again rather
  than a second before its end.
- **Better diagnosis (Windows).** The page's errors and warnings now go into soncle.log (a few a
  minute, web addresses without their query, so no stream signatures or tokens).

## Unreleased: Windows app — installer and automatic updates

- **Setup.exe.** Soncle Preview now installs like a normal app: per user, no admin rights, Start
  menu and desktop shortcuts, listed in Windows Settings > Apps to uninstall. Your library and
  settings stay where they were (%LOCALAPPDATA%\Soncle Preview), so nothing is lost.
- **Updates on their own.** The installed app looks for a new version shortly after it starts and
  every 6 hours, downloads it in the background (usually only the changes) and offers "Restart".
  Not now? It is applied the next time Soncle starts. Settings > About > Updates checks on demand.
- **Never during a broadcast.** No checks, downloads or restarts while a show is live; a ready update
  is offered when the show ends.
- Every Windows build has a version (0.9.N). The run-from-folder zip still exists for testing but
  does not update itself.

## Unreleased: VC on-air screen — channel logo

- The Vibes of Ceylon logo sits small and slightly faded in the top-right corner of the on-air
  screen, like a TV channel's mark. White lines only (the black is transparent), so it suits any
  background.
- **4K.** The on-air screen scales with the window: at 3840×2160 the logo, the song text and the
  snow look the same as at 1080p, only sharper (they used to stop growing at 1080p sizes). The logo
  is now 768 px.

## Unreleased: VC Broadcast — smoother live shows

- **Songs ready before they're needed.** During a show the next three songs are looked up,
  downloaded whole and measured while the current one plays, one at a time so the song playing now
  never competes for the connection. Skips and re-orders restart the run from the new position.
- **Top priority while live (Windows app).** Soncle and every WebView2 process it runs (the sound
  plays there) get High priority and are taken out of Windows' power throttling ("efficiency
  mode"); Windows is asked again every 30 seconds and whenever those processes change. The PC and
  display stay awake, and a minimised Soncle keeps its memory and is never suspended. All back to
  normal when the show ends. (High, not Realtime: Realtime can starve the audio stack and OBS.)

## Unreleased: VC Broadcast — plan a show over a few days, then go live

- **Plan first.** "Play as VC broadcast" can now start a plan (on by default). Soncle arranges the
  show and saves it as a local playlist ("… · VC plan …"). Listen over a few days and drag songs and
  jingles around in the queue, remove or add: every change and the song you stopped at are saved.
- **Continue planning** from the plan's menu in Playlists picks up at the song you left.
- **Hear transition** jumps to just before the blend into the next song, to check how two songs
  meet without listening to both in full.
- **Go live** plays the saved plan exactly from the first song, with jingles, ambience, the on-air
  screen and recording. Plans never re-arrange themselves.
- **Live shows lock playback.** Pause, skip, previous, seek, shuffle, repeat and starting something
  else are off during a live broadcast: buttons, keyboard shortcuts, media keys, tray and the
  Windows media popup. "End show" (with a confirmation) unlocks them. Rehearsals keep every control.
- **Minimal on-air screen.** Only the song (title · artist) and, smaller and quieter, the next one,
  in the lower-left corner. No show title, no labels; a jingle shows nothing.

## Unreleased: dependency updates (from Dependabot)

- youtubei.js 18.2.0 → 18.3.0 (desktop and phone), music-metadata 12 → 13 (local files),
  Electron 45.0 → 45.7.
- GitHub Actions: checkout v7, setup-node v7, setup-dotnet v6, upload-artifact v7,
  download-artifact v8 in every workflow.
- Not yet: Capacitor 9 (the Android app). It needs a real migration (AGP 9, Gradle 9, Node 24 for
  the CLI, every plugin at once) and a test on the phone, so it gets its own change.
## Unreleased: Songs play again when YouTube distrusts Soncle's session

- **What happened.** Soncle kept the same YouTube visitor id forever. Once YouTube flagged it, every
  start reused it: "Sign in to confirm you're not a bot" and HTTP 403 on every song, while YouTube
  Music played fine in a browser on the same connection.
- **The fix.** When every way of getting a song fails like that, Soncle gets a fresh session (new
  visitor id, new tokens) and tries the song again, at most once every 10 minutes.
- **No more hammering.** If YouTube still refuses, Soncle stops asking for 3 minutes and says so,
  instead of trying every song in the queue eight ways (around 80 requests a minute). Local files keep
  playing.
- **Tokens the right way round.** The player request now gets the token bound to the song and the
  stream the token bound to the visitor id first (it was the reverse, with the right order only as
  the retry), which halves the requests per song.
- **Player check.** A scheduled CI job checks every 6 hours that youtubei.js still solves YouTube's
  current player, so a YouTube player change shows up before songs stop playing.

## Unreleased: VC Broadcast — fixes from a bug check

- The ambience now really fades out at the end of a show. Before, it faded and then came back
  up for a moment and cut off.
- Ending a show and starting a new one straight away no longer loses the new show's bar and clock.
- The show wraps up when the last song has actually finished, even if you pause near the end.
- After "End show" the ambience doesn't start again if you keep playing the same queue.
- An outro jingle is kept for the end of the show only; it could also be placed mid-show and
  leave a gap there.
- A recording started in the middle of a song now has that song as its first chapter
  (it was missing, and a mid-show jingle could be named "Intro").
- A very short recording (under two seconds) is no longer empty.
- If the recordings folder can't be written, the recording is kept in memory and saved as a
  download instead of failing at the end; a write error mid-show is shown at once and what was
  recorded stays playable.
- CI: a stuck C# test now fails after 5 minutes with its name instead of hanging the job.

## Unreleased: VC Broadcast — the full show

- **Broadcast bar.** While a VC broadcast plays, a small bar shows the show clock with
  On-air screen, Record, Chapters and End show.
- **On-air screen for OBS.** A full-window view with your background image (or the cover art),
  slowly drifting, falling snow, the Vibes of Ceylon mark, the show title, now playing and up
  next, fading between songs. Esc leaves it.
- **Record the show, as a hybrid MP4** (like OBS's Hybrid MP4). Soncle records its own final mix
  (after the limiter) as AAC 256 kbps in MP4. In the Windows app it goes straight to
  `Videos\Soncle Broadcasts` as it records, saved every two seconds, so a crash or power cut keeps
  everything up to that moment and the file still plays. When you stop, the file gets its full
  length and the chapters built in (VLC, mpv and MPC-HC show them), plus a chapters `.txt` for the
  YouTube description next to it. The recording pauses with the music, and leaving the show
  saves it instead of throwing it away. Where MP4 recording isn't available it falls back to WebM.
- **Chapters.** YouTube description timestamps as the show plays: "Intro" at 0:00, one line per
  song (jingles fold into the next song), the sleep section as one chapter.
- **Show structure.** A jingle with "outro", "sign off", "goodnight" or "closing" in its name
  closes the songs, before the sleep section. At the very end the ambience fades and the
  recording stops by itself.
## Unreleased: Soncle Preview for Windows — tray and media keys work

- **Play, Pause, Next and Previous in the tray menu work**, and the menu shows Play or Pause to
  match. Windows' media controls (media keys, the volume flyout) get the song too. The Windows
  app never connected the page to these: that part only ran on Android.

## Unreleased: Import finds more songs

- **Romanised Sinhala (and Tamil/Hindi) spellings match each other**: Priyawee · Priyawi,
  Hedakari · Hadakarai, Aadariye · Adariye, w/v, th/t, doubled letters.
- **"Title - Artist" lines work** as well as "Artist - Title".
- **Songs whose title on YouTube Music is in Sinhala script** are offered (marked "check this")
  when the artist matches, instead of being missed.
- **Video uploads are searched when no song fits**, and a title with extra words in brackets is
  searched once more without them. Ported to `Soncle.Services` (Import.cs).

## Unreleased: VC Broadcast — cut to length, sleep section

- **Cut a big playlist to the length you want.** The broadcast dialog asks how many minutes of songs;
  after measuring, Soncle drops the songs that fit a calm show worst until it fits: the same song
  twice (cover and original), live takes, the liveliest songs, a fourth song or more by one artist,
  songs it couldn't measure. Seasonal songs (cold, mist, winter, Christmas) are kept longer.
- **Sleep section.** Tracks in a local playlist with "Sleep" in its name play on after the songs for
  the minutes you choose, shuffled, each coming back here and there but never twice in a row.

## Unreleased: VC Broadcast — measured first, nothing pinned; Windows songs play from memory

- **Every song is measured before a broadcast starts.** A "Getting the broadcast ready" step measures
  tempo, key and energy for each song and the loudness of local files (EBU R128, the whole file), so
  the order and the levels are right from the first song. Streams use YouTube's own loudness
  measurement. "Start now" skips the wait.
- **No pinned first and last song.** The arrangement now picks the opener (the song that best fits
  a gentle start) and the closer itself. Ported to `Soncle.Flow` (`PinFirst` / `PinLast`).
- **Fewer delays and pauses on Windows.** Songs (streams and local files) load fully into memory
  before they play, and the next song loads while the current one plays, so a song can't stall
  halfway and the next one is ready for the crossfade. If loading fails, Soncle streams as before.

## Unreleased: Soncle Preview for Windows — crossfades are smooth again

- **No more hard cut 10 seconds before the end of a song.** When the player refuses the app's
  stream proxy outright ("no supported source"), Soncle stops using the proxy for the session again,
  as before. Retrying it for every song made each crossfade fail when the next song started, so
  playback jumped to it with a loud cut.

## Unreleased: Soncle Preview for Windows — local files play from memory

- **Local files and jingles play on Windows.** The Windows app's player wouldn't load local files
  from the app's own file server (it can read them, but the audio element refuses that answer), so
  local songs, VC Broadcast jingles and the ambience bed now play from an in-memory copy instead.
  The log also records each local file served and the player's reason whenever it refuses a song.

## Unreleased: Soncle Preview for Windows — local files load in the player

- **Local files play in the Windows app.** The player said "no supported source" for local files:
  the app's file server sent pieces without their length, and answered a plain request for a file
  over 8 MB with a piece instead of the whole file. It now sends the length (as the stream proxy
  does) and the whole file for plain requests up to 64 MB.

## Unreleased: Soncle Preview for Windows — local files play

- **Local files play.** The Windows app looked every song up on YouTube before playing it, local
  files included, so they failed with "This video is unavailable". Local files now skip YouTube
  (song lookup, radio, related, likes, song info), as in the desktop app.
- **Faster starts, fewer pauses.** When one song couldn't play through the app's native stream proxy,
  Soncle switched the proxy off for the rest of the session and played every later song through the
  slower in-page path, which starts slower and can stall. Now only that song falls back; the proxy
  is switched off only after 3 failures within 10 minutes. The log also records the player's own
  error, so the first-song failure can be tracked down.
- **Play as VC broadcast asks first:** re-arrange the songs for the best flow, or keep your own
  order (jingles and the ambience bed come either way).

## Unreleased: Soncle Preview for Windows — local files show up, drag and drop works

- **Local files show up after adding a folder.** The scan found the files, but the Windows app
  answered with a count where the page expected the list, so Local files stayed empty.
- **Dropping audio files (or a folder of them) on the window plays them.** WebView2 doesn't tell
  the page where a dropped file lives, so drops did nothing; the files now go to the C# host
  (WebView2's `postMessageWithAdditionalObjects`), which reads their paths and opens them.

## Unreleased: VC Broadcast — play a playlist as a radio-style show

- **Play as VC broadcast** (right-click a local playlist). Songs are arranged with Flow's tempo, key
  and energy analysis so each crossfade lands well; the first and last song stay where you put them.
  The rest is re-arranged as more songs are measured, just like Flow radio.
- **Jingles** from a local playlist named "…Jingles…" play every 3–7 songs, at the handover that
  needs a bridge most, picking the jingle whose energy fits the songs around it and never the same
  one twice in a row. A jingle with "Intro" in its title opens the show.
- **Ambience bed**: files in a local playlist named "…Ambience…", "…Fireplace…" or "…Bed…" loop quietly
  under everything (mixed before the limiter, so it still follows volume and never clips) and dip
  while a jingle plays.
- **Smarter arranging for curated playlists** (the playlist-curation playbook, built into Flow):
  one energy shape for the whole set (gentle start, warm peak about two-thirds in, calm finish),
  the theme's core songs (carols, "Naththal"…) gathered around the middle, recordings decades apart
  kept from blending into each other, and live takes kept away from crossfades. After Flow's
  song-by-song pass, the whole order is polished at once, so the leftovers no longer pile up at the
  end. Ported to C# too (`Soncle.Flow`), matching the JS exactly.
- **Import Chosic CSV…** (same menu): use the CSV from Chosic's playlist analyzer for BPM, key and
  energy instead of waiting for Soncle's own analysis. Soncle reads the file you export; it doesn't
  scrape Chosic.

## Unreleased: Soncle Preview for Windows runs the full Soncle UI (C# shell + WebView2)
- Soncle Preview for Windows: the mini player works (a small always-on-top window, as in 1.0.0),
  and "Keep running in the tray" works: closing the window keeps music playing, and the tray icon
  has Play/Pause, Next, Previous, Show Soncle and Quit.
- Soncle Preview for Windows: changing any setting no longer turns Mica and the tray option off.
- Soncle Preview for Windows: songs should start faster. BotGuard (YouTube's anti-bot tokens)
  starts with the app instead of on the first song, the next song starts downloading early as on
  the phone, and a fallback no longer looks a song up twice. Each song's lookup time goes to the log.
- Soncle Preview for Windows: Task Manager lists the app as "Soncle" instead of "Soncle.Windows".
- Soncle Preview for Windows: the hidden page that makes YouTube's anti-bot tokens now runs inside
  Soncle's own browser (a private profile of its own) instead of starting a second browser with its
  own GPU and network processes.
- Soncle Preview for Windows: if a song won't start through the new native stream proxy, Soncle
  now plays it through the in-page streaming path instead of failing ("no supported source"), and
  writes the reason to its log. "Playing from" in Now Playing no longer sits under the window buttons.
- Soncle Preview for Windows: minimise, maximise and close now respond to one click. They sat on top
  of the page's drag area, so a click was taken as a title-bar click and two as a double-click
  (restore). The app now draws its own buttons. Clicking into the window from another app also
  reaches the page first time.
- Soncle Preview for Windows: no more black window after a long minimise. The memory saver now waits
  20 s before suspending, wakes on every restore or activation, and reloads the page if it won't resume.
- Soncle Preview for Windows: Mica + acrylic. Mica stays behind the whole window; menus, the queue
  panel and dialogs now use acrylic (a tinted blur of what's behind them). Turning off Mica turns off
  both. The 1.0.0 desktop app and Android are unchanged.

- **The Windows preview is now the whole Soncle app.** A small native C# window (Uno / WinUI 3)
  shows the same web UI the Android app runs, in WebView2: Home, Explore, search, albums, artists,
  playlists, Now Playing with lyrics, the queue, Sound, Settings — everything you know.
- **No Electron, no bundled Chromium, no Node.** WebView2 comes with Windows. The C# shell serves
  the app's files, makes its web requests natively (like the Android app does, so YouTube, LRCLIB
  and AutoEq work without browser limits), and handles the window: the page's own title bar drags
  the window, double-click maximises, full screen, links open in your browser.
- This is the first step of the hybrid plan: the UI stays as it is, and native parts (audio
  engine, devices, notifications, sign-in) move into C# one at a time, measured as they go.
- PO tokens come from BotGuard in a hidden WebView2 run by the C# host (the Android app does the
  same natively), so songs play with the same stream clients as the desktop app.
- Requests connect directly and IPv4-first, like the desktop app (Node), so a leftover system
  proxy or half-set-up IPv6 can't make them hang.
- **Your library comes along.** On its first start the preview copies the desktop app's library
  (liked songs, playlists, history, settings, Flow data) from `%APPDATA%\Soncle`. Copy only; the
  desktop app is untouched and you sign in again.
- **Media keys and Windows' media controls** work, through the native C# media session.
- **Local files** are back, on the C# port of the desktop app's local library (TagLib tags, cover
  art, folders, rescans, "open files", Explorer's "Open with"); your folders come over from the
  desktop app on the first start.
- **Lighter and steadier:** the WebView2 engine runs trimmed (no translate, autofill, sync,
  component updates or background networking; one page process), trims its memory when the window
  is minimised and is suspended outright when minimised with nothing playing.
- **Snappier:** the app's own files load through WebView2's fast local-folder path, and only real
  requests (YouTube, lyrics, local music) go through the C# host, on their own internal address,
  without CORS preflights. Mica is back behind the sidebar and player bar, as on the desktop app.
- **Songs stream natively:** a C# port of the Android app's stream proxy downloads each song in the
  background in 1 MB pieces and hands the player a normal seekable file, refreshing an expired
  link on its own: quicker starts and seeks, no work for the page while a song loads.
- The window opens where and as big as you left it (maximised too), and the taskbar shows the
  song that's playing, like the desktop app.
- For now the preview keeps its library inside its own WebView profile, and has no sign-in or downloads yet. A log is kept at
  `%LOCALAPPDATA%\Soncle Preview\soncle.log`. The Electron and Android apps are unchanged.

## Unreleased: C# app — local files and Discord ported, all of `uno/`'s planned libraries done

- **The C# port of Soncle's services is finished.** `Soncle.Services` now also has the **local
  music library** (`src/local.mjs`) and **Discord Rich Presence** (`src/discord.mjs`), the last two
  files in the migration's transfer map. That closes out the portable libraries the plan calls for
  (`Soncle.Core`, `YouTube`, `Streams`, `Flow`, `Audio`, `Audio.Opus`, `Services`, `App`).
- **Local files** keep the JS behaviour exactly: the same `lc_` + SHA-1 ids (so an existing
  `local-library.json` keeps working), the same file shape, "loose" files that survive a rescan, the
  same six-way parallel scan, and the same album-artist → album → disc → track sort. Tag reading is
  behind a seam; the app uses **TagLib#** (LGPL-2.1, added to `THIRD_PARTY_NOTICES.md`) for title,
  artists, album, track/disc, year, genre, duration, a codec line, ReplayGain as `loudnessDb`,
  embedded artwork and embedded lyrics — the same fields the JS gets from `music-metadata`.
- **Discord** keeps the JS protocol: the opcode framing, the handshake, `READY`, the close and the
  20-second retry, and the same rule that cover art is only forwarded from known YouTube image
  hosts. It stays off until a client id is configured, as today.
- Tests: 21 → 55 in `Soncle.Services.Tests` — the id scheme against the JS formula, the library
  bookkeeping with a fake reader, the Discord wire format and presence rules with a fake socket, and
  the tag reader against real WAV files written by the test. Two bugs the tests caught were fixed
  before they could ship: a missing `}` in the LRC-timestamp regex, and a rescan that could be
  blocked by a finished scan.
- The Electron and Android apps are unchanged; this is the C# app only.

## Unreleased: CHANGELOG history restored, Flow radio's whole-pool logic in C#

- **The changelog is complete again.** Merging the open pull requests (#66) dropped six "Unreleased"
  sections and the whole earlier history (the 1.0.0 release, the Android 0.1.0–0.1.6 entries and the
  development history) from `CHANGELOG.md` on `main`. They are back, in order, with nothing
  duplicated. No app behaviour changed.
- **The C# Flow port caught up with the Flow radio fix** (`docs/WINUI_PLAN.md` §12.5). `Soncle.Flow`
  gains `flowCoverage`, `analysisOrder`, `afterFailure`, `pickNext` and `planFlow`'s
  `holdUnmeasured` option, ported line for line from `renderer/flow/flow.js` and checked against the
  same JS output in `fixtures/flow/flow.json` (the fixture now carries the whole-pool cases). This is
  groundwork for the C# app; the Electron and Android apps are unchanged.

## Unreleased: Lyric videos for Reels (app + Companion extension 0.5.1)

- **Reels safe area** for 9:16 cards (on by default): the words, the song name and the cues stay clear of
  Instagram's top bar, the like/comment/share column and the caption and music strip at the bottom. Turn it
  off under Lyric card → Reels safe area to get the old layout. The 9:16 image keeps the top and bottom
  clearance but stays centred, since a picture or Story has no button column on the right.
- **Text size**: Normal, Large or Huge. Large and Huge put fewer words on each screen so the type really
  gets bigger.
- **Animation**: Pop (as before), Fade, Slide up, Typewriter or Karaoke (the whole line shows dim and lights
  up word by word).
- **Start cue** (optional): "Start the song at m:ss" is burned into the first seconds of the video, so you
  still know where to start the song when you pick it in the music picker later. For chosen lines the video
  now starts on a whole second of the song (never before 0:00), so that time is exact.
- **Sync cues** (optional): a 3-2-1 countdown before the first word, a short pulse on each line and the song
  time in the corner, for lining the song up by hand in CapCut, VN or another editor, or for recording a
  voiceover over it. A clip that opens on or inside a line has no room for the countdown; the status line
  says so and the pulses and timecode still show.
- The video is still silent on purpose: Soncle never reads or records the song. Add the song in the
  platform's music picker or your editor so the artist is paid. The status line under the preview now says
  where to start the song for chosen lines too.
- In the app on desktop and Android, and in the Companion extension (0.5.1).

## Unreleased: Soncle Preview for Windows starts songs while they download (C# app)

- Songs now **start playing as soon as the first piece has downloaded** (about a second on a normal
  connection) instead of after the whole song, and the rest downloads while it plays.
- **No more 20-minute limit**: long songs, mixes and videos play, using the same small amount of
  memory as a short song.
- If the connection drops mid-song, the sound fades out once the downloaded part runs out, the player
  bar shows its spinner while it waits, and the song fades back in where it stopped when the network
  returns. Seeking far ahead of the download works too (that part is fetched straight away).
  On a slow connection it waits for a little more audio (a tenth of a second) before fading back in, so a
  download that only just keeps up no longer drops out every moment. If the download gives up mid-song, the
  song fades out instead of stopping with a click.
- A song whose download fails before it starts shows "Couldn't play this song." instead of skipping, and
  going back to an earlier song can no longer cut off the one playing.
- What to check on Windows: time from picking a song to the first sound, a song over 20 minutes,
  seeking far ahead right after a song starts, and turning the network off and on mid-song.
  `uno/heads/Soncle.Windows/README.md` has the steps.
- Under the hood (no change you can see yet): the C# app's proof-of-origin token code now runs Google's
  BotGuard check the same way the desktop app does, so the clients that need a token can be turned on
  once the Windows app can also read YouTube's player script. Until then the Windows preview keeps using
  only the clients that need neither. The Windows preview has the hidden page for it (WebView2, already on
  every Windows 11 PC); it only opens for a self-test (`SONCLE_POTOKEN_SELFTEST=1`), closes after 10
  minutes without use, and keeps nothing afterwards (its browser profile is a temporary folder that is
  deleted when it closes).

## Unreleased: Soncle Preview for Windows plays songs (C# app)

- The C# / WinUI 3 test build on the **windows-preview** release (`Soncle-preview-win-x64.zip`,
  run `Soncle.Windows.exe` from the folder) now plays music. It is still **Soncle Preview**, a
  separate app with its own data folder; it never reads or writes the shipping app's data.
- What works: type in the **search box in the title bar** (or press Ctrl+K) and press Enter; pick a
  song from the list to play it, with the rest of the results as the queue. The player bar shows the
  artwork, title and artists, play/pause, previous/next and a seek bar with the time, a spinner while
  the song loads and a short message when it can't be played. The Windows media flyout and the media
  keys show and control the song too. Sound goes through the new C# engine (loudness levelled,
  limiter last) to the default output device over WASAPI, and pausing or skipping fades instead of
  clicking.
- What to check on Windows: that search finds what you expect, how long a song takes to start, that
  play/pause/next/seek and the media keys work, and that nothing clicks or stutters (also with a
  44.1 kHz device and after unplugging headphones: the bar should say the sound device stopped, and
  Play should start it again). `uno/heads/Soncle.Windows/README.md` has the steps.
- Not there yet: only songs YouTube offers as WebM/Opus play (AAC-only ones
  say they can't be played), it is signed out only (no account, library, likes or playlists), the
  stream lookup uses only the two YouTube clients that need no PO token and no deciphering (more
  come with the PO-token and player-script work), and there is no queue view, lyrics, Sound page,
  device picker or exclusive mode yet. The player bar's icons are placeholders until the
  Material Symbols font arrives. Playback CPU and memory are still to be measured on a real PC.

## Unreleased: Soncle Uno preview for Android (C# app)

- A first test build of the new C# / Uno Platform Android app is on the **uno-android-preview**
  release (`Soncle-uno-preview-arm64.apk`, 64-bit phones). It installs as a separate app,
  **Soncle Uno**, next to Soncle and Soncle Preview, and shares no data with them; every new build
  installs over the last one.
- What works: the app's shell with Home · Library · Sound · Settings in a bottom bar on a phone and
  in a side rail on a wide screen, the player bar's "Nothing playing" state, and a **Test sound**
  button that plays a built-in 8 s clip on repeat through the new C# audio engine (limiter last).
  It pauses when another app takes the audio, and pausing or resuming fades instead of clicking.
  Settings shows how long the app took to open.
- What to check on your phone: how fast it opens (compare with Soncle), memory while idle and while
  the test sound plays, and whether the sound ever stutters. `uno/heads/Soncle.Android/README.md`
  has the steps.
- Not there yet: songs, search and the library, the pages themselves (each shows a placeholder),
  lock-screen and notification controls (the sound may stop when the app is in the background),
  and icons in the bottom bar.
- Each build is checked before it is published: size against the 30 MB budget, and an emulator run
  that must open the app and start the test sound.

## Unreleased: Better lyrics engine (desktop and phone)

Bug fix for lyrics that were the wrong version or out of time.

- **One shared engine** (`src/lyrics-engine.mjs`) now finds every LRCLIB version of a song (exact lookup plus two
  searches), scores each against what is playing (title, artist, album, length, live/remix/acoustic tags, and
  whether the timing runs past the end of the song) and picks the best. Before, the first synced result of about
  the right length won, which often meant a live cut or another edit. Failed requests are retried.
- **Versions** button in the lyrics view: lists the other versions (length, synced or text only) and remembers
  your choice per song (included in backups). It reads **Check version** when Soncle is not sure or the timing
  looks wrong (runs past the end of the song, or stops far too early).
- **Groundwork for fixing lyrics by listening** (`src/lyrics-align.mjs`): given the words a speech model hears in
  the song you are playing, it can tell which version matches, measure how far off the timing is (an offset, and
  a small speed difference between edits) and correct it, find lyrics for a song that has none by searching for
  a few heard words, and, as a last resort, write out what was heard, labelled as automatic. All of it is tested
  with made-up songs. **The speech model itself is not in this change** (it needs a model download and a
  decision on size; see the PR), so nothing is listened to yet.

## Unreleased: Companion extension 0.5 — Soncle Now Playing

- **Soncle Now Playing** (Alt+N, or Full screen in the panel, or Settings → Appearance): a full-screen player in
  the app's design: big artwork over a soft wash of its colours, the synced lyrics beside it, Soncle's controls
  (play/pause, previous/next, seek, volume), a rail with Home / Search / Library / Sound (coming soon) /
  Settings, and a Lyric card button. On a phone the rail becomes a bottom bar.
- It only drives YouTube Music's own player and tabs and hides nothing: ads the site plays still play, artists
  are paid as usual, Esc brings the site back. It never reads or records the audio.
- Not yet on the live site: the page's own button/tab names are guessed from how it is built (tested on a mock).
  If previous/next or the rail tabs do nothing, tell me.
- Still to come toward the app's full look: Home, Library, search and album pages redrawn (colours and shapes
  are already done), a queue view, the Sound page.

## Unreleased: Companion extension 0.4.1 — whole-song lyric videos

- The extension's lyric card gets what the app already had: **Video from → Part of the song**, with a start
  point, a length (15 s, 30 s, 60 s or the whole song, up to 6 min) and a share button on phones. The video is
  silent and says where to start the song in Instagram's, TikTok's or YouTube Shorts' music picker so the words
  match and the artist is paid through the platform. Song name can be hidden.
- Still no audio in the video: the extension does not copy the song.

## Unreleased: Companion extension 0.4 — settings page, lyrics cache, shortcuts

- **Settings page** in the panel listing every Soncle function. What works has its control; the rest says
  **Coming soon**, **In the Soncle app** (with the reason) or **On YouTube Music**. A test keeps it in step
  with the app's settings groups.
- New working options: lyrics text size, alignment, auto-scroll, glow, a delay for all songs, a sleep timer
  (pauses the page's player), keyboard shortcuts (Alt+L, Alt+[ / Alt+], Esc) and small confirmation toasts.
- Lyrics are cached in the browser (30 days; "not found" 1 day), failed requests are retried, and there is a
  **Clear cache** button. Being offline is never remembered as "no lyrics".
- The page now reacts to song changes (MutationObserver) instead of checking every 0.7 s.
- Still strictly not an ad blocker, and the lyric video stays silent: the extension does not read, record or
  save the song's audio. (Ideas that would have: audio in lyric videos, full-song recording, uploads, usage
  reporting — left out on purpose.)
- The extension's build is also published as a single `soncle-companion-<version>.zip` from the Build extension workflow.
- Version **0.4.0**.

## Unreleased: Companion extension 0.3 — deeper look + feature panel

- **Deeper Soncle theming** of music.youtube.com (more YTM / yt-spec variables, nav, player bar, cards, chips).
- **Feature panel** lists every Soncle capability; unfinished items show **Coming soon**.
- Stated clearly: the extension is **strictly not an ad blocker** — ads stay.
- Version **0.3.0**.

## Unreleased: Soncle's look for YouTube Music (extension 0.2)

- The extension recolours music.youtube.com with Soncle's palette: dark, black, light or system theme, nine
  accents, or colours taken from the cover of the current song, with rounded cards and covers. It points the
  site's own colour variables at Soncle's (so it survives markup changes) and only recolours and rounds: it
  hides and blocks nothing, ads included. Settings under **Style** in the panel. Checked on a mock page, not
  the live site.
- The palette code moved out of `renderer/app.js` into `renderer/palette.js` (shared with the extension). A
  golden test (`fixtures/palette/golden.json`, made from the old code) proves the colours are unchanged.

## Unreleased: Soncle Companion, a browser extension (first slice)

- **`extension/`**: an unofficial extension for music.youtube.com that adds synced lyrics (LRCLIB), a per-song
  timing nudge and the lyric cards, while leaving the real YouTube Music as it is. It does not block
  ads, so artists are paid as usual. Build with `node extension/build.mjs`, load `extension/dist` unpacked
  (see `extension/README.md`). Tested here against a copy of the page structure, not the live site.
- `parseLrc` moved from `renderer/app.js` to `renderer/lrc.js` so the apps and the extension share one parser.

## Unreleased: lyric cards for Reels and Stories

- **Lyric card** (new button under the lyrics, desktop and phone). Pick a few lines and Soncle sets
  them as big type in mixed sizes: the key words large, small words quiet. Save it as a picture, or as
  a short video where the words appear on the song's timing (9:16, 4:5 or 1:1; cover, colour or black
  background; centred or left). The video is silent on purpose: add the song in Instagram's own music
  picker so the artist is still paid. Synced lyrics give the video; plain lyrics give the picture only.
  On the phone the file goes through the share sheet when the system offers one for files, otherwise to
  the Documents folder. (Checked in headless Chromium at desktop and phone size; the phone's share
  path still needs a test on a real device.)

## Unreleased: a clear place to download Soncle

- **The README now leads with a Download table** that points at the latest release: the Windows
  installer, the portable exe and the Android APK. The rolling test builds are listed separately
  and marked as such, and the README says where the project is going (the C# rewrite).
- **The README is redesigned** around what a visitor needs: what Soncle is, a one-line install table, what makes it different, and a short FAQ. Developer material moved to `docs/DEVELOPING.md`, and bug and idea issue forms were added.
- **A `Release` workflow** builds the Windows installer, the portable exe and the Android APK and
  publishes them as a normal GitHub release with checksums (`docs/RELEASING.md`).
  The desktop step runs with `--publish never`: electron-builder otherwise tries to publish by itself in CI and fails without a token.

## Unreleased: Flow radio now measures the whole radio

- **A Flow radio is analysed in full, not just its first 10 songs.** A radio pool is usually 40–60
  songs; only 10 (in YouTube's order) were ever measured, so Flow arranged the radio knowing a small
  slice of it. Now the whole pool is measured: the songs lined up for the next slots first, then the
  rest.
- **Fast while the radio is new.** For the first songs the measuring runs back to back instead of
  waiting for idle moments, then drops back to low priority for songs added later. It still never
  runs during a blend and still pauses on battery.
- **Late decision.** About 35 s before a song ends, the next one is chosen from everything measured
  by then. Until the pool is done, an unmeasured song can't win just because YouTube listed it early:
  every measured song ranks ahead of it.
- **Honest progress.** The queue's Flow note reads "Learning the radio • 23 of 48 songs" while it
  works, and says when the next song was chosen from partial data.
- **A song that fails to measure gets one retry** at the back of the line before it is given up on
  (it used to be skipped for the whole session).
- Tests: coverage, measuring order, the retry rule, and a 50-song scenario in which every pick comes
  from measured songs and the last pick sees the whole pool.

## Unreleased: the Windows head starts (Soncle Preview)

- **A first Windows build of the C# app** now comes from `uno/heads/Soncle.Windows` and is
  published to the `windows-preview` release on every push that touches `uno/**` (the same way the
  phone gets `android-preview`). It runs from a folder, installs nothing, is named **Soncle
  Preview**, and leaves the shipping Electron app and its library untouched. It is unsigned, so
  SmartScreen warns.
- This first slice is the **shell**: a Mica window with the 48 px custom title bar, the four
  destinations (Home · Library · Sound · Settings) in a rail, and the player bar. The pages,
  tray, and the design system come next (`docs/WINUI_PLAN.md` stage 4).
- The build is **checked, not just compiled**: the workflow launches the packed build and needs a
  window, so a preview that no longer starts never replaces the last good one. First numbers from
  those runs (shell only, `windows-latest`, self-contained and untrimmed): window after 0.8–3.3 s,
  102–116 MB working set at idle against Electron 1.8.0's ~500 MB across five processes.
- The Linux build and test of the C# libraries is unchanged; the head is Windows-only and not in
  `uno/Soncle.sln`.

## Unreleased: Android sound profiles that follow the output

- **The phone now knows what the sound is going to** — its speaker, wired headphones, USB, a
  Bluetooth device by name, HDMI or the car. Soncle registers Android's audio device callback and
  listens for the "audio becoming noisy" broadcast, so it follows the output as you plug in, connect
  or unplug. On Android 13+ it asks Android directly which device the music is routed to, so with
  both Bluetooth and wired connected it picks the right one instead of guessing.
- **Per-device sound profiles work on the phone, like on the desktop.** Each output remembers its
  own EQ, sound settings and volume, and switching outputs brings that profile back (within about a
  second). "Per-device sound profiles", "Auto-tune new devices" and "Saved device profiles" are now
  in Android's settings; "Output device" stays hidden because Android chooses the output itself.
- **LE Audio earbuds** (newer Galaxy and Pixel phones) are recognised as Bluetooth, so they get
  their own profile instead of the phone speaker's, and unplugging them pauses.
- **Cars are recognised by their Bluetooth class**, not just a brand name, so a car that reports
  itself as "Uconnect" or a model number still gets the car profile.
- **Each USB DAC keeps its own profile** (they are told apart by product name), and a car's profile
  is kept apart from a phone speaker's.
- **Pause when headphones disconnect** now works on the phone too, using Android's becoming-noisy
  broadcast; it no longer pauses twice when the broadcast and the device change both arrive.
- Bluetooth names ("Galaxy Buds2") need Android 12+'s Bluetooth permission. Soncle asks for it when
  you touch "Per-device sound profiles" (whether you switch it on or off), and works from the output
  type alone if you decline.

## Unreleased: crossfades that sound right

Measured against the curves in `engine.js`. The plain fade was already the same as Metrolist's;
the problems were in what Soncle adds on top. Desktop and Android both get this.
- **"Smart mix" no longer piles two songs up.** It held both songs near full volume for a third of
  the blend (+3 dB louder, +6 dB on coinciding kicks), with beats that weren't aligned, so kicks
  flammed and the limiter squashed it. It now uses your crossfade curve, plus the bass swap in the
  middle. Beat-aligned mixes come with the roadmap's beat-phase work.
- **A mix lasts as long as your crossfade setting.** It used to stretch to 16 beats: 9.6 s when you
  chose 5 s, up to 14 s.
- **Songs that would clash get a shorter fade, not a cut.** 60 % of your setting (at least 3 s),
  instead of 2.5 s whatever you chose.
- **Smart crossfade no longer cuts off a last chorus.** It started the blend on any quiet moment in
  the last 12 s plus the crossfade; now only a real tail counts (the last few seconds, quiet for
  over a second).
- New tests: no crossfade curve may make the overlap louder than either song.

## Android 0.1.6: built for listening on the move

- **Each song downloads in full to the phone's cache**, as fast as the connection allows. The
  player reads from that copy, so a tunnel or a weak spot only pauses the download, while what has
  already arrived keeps playing. A lost connection is retried with back-off for about 10 minutes.
  A seek far past what has arrived is fetched from the network directly.
- **The next song is fetched ahead of time**, once the current one has finished downloading, so
  it never competes with the song that's playing. The switch to it needs no network.
- **Auto quality** (the new default on phones): the lighter stream on 2G/3G or with Data Saver
  on, the best stream otherwise. It's checked for each song.
- **Riding out dead zones:** a reload keeps the song's download rather than starting over, and the
  phone waits longer (up to 8 stall checks) before giving up on a song.

## Android 0.1.5

- **Songs start much sooner.** The stream proxy now passes audio on as it downloads. Before, it
  waited for each whole 1 MB piece. The first piece is also small (256 KB), and connections are
  reused between pieces.
- **A slow start is no longer treated as a stall** (desktop too). Before, the app restarted the
  song after 12 s with nothing playable, throwing away what had already arrived. Now, while data
  is still arriving, it keeps waiting (up to a minute).

## Android 0.1.4

- **Playback rebuilt the way desktop does it.**
  - Songs now play from `https://localhost/_soncle/stream/…`. Native code answers those requests
    (`SoncleStreams.java`), the phone's version of desktop's `mstream:` proxy.
  - The audio element sees an ordinary seekable file. The bytes come from googlevideo in 1 MB
    pieces, sent with the headers each stream client needs.
  - When a URL expires mid-song, the proxy gets a fresh URL for the same file and carries on.
  - This replaces the MediaSource player, which is kept only for the browser test harness.

## Android 0.1.3

- **Google Maps support.** Soncle's own media service (`SoncleMediaService.java`, a
  MediaBrowserService) replaces the third-party media-session plugin. Google Maps can now show
  Soncle's song and its play/pause/skip controls during navigation. Lock screen, notification,
  headset and car controls go through the same service, with album art in the notification.
- **Updates install over the previous version.** Test builds are now signed with one fixed key, so
  each new APK installs over the last and keeps your library. Before this, every build had a new
  random key. This one time, uninstall 0.1.2 first.
- **Fixes from a full code review:**
  - **Pause works while a song is still loading** (lookup can take a few seconds on a phone).
    Before, the song started anyway. Desktop too.
  - **A song can't get mixed into another file.** Each song keeps downloading from the same
    file, even if the quality setting changes or the stream URL has to be refreshed mid-song.
  - **PO tokens:**
    - a failed token no longer breaks a second request running at the same time;
    - a failed start gives up after 25 s instead of 45 s;
    - desktop no longer leaves an orphaned hidden window behind.
  - **Closing the file picker** without choosing a file no longer leaves restore or import
    hanging.
  - **Carousel arrows** are hidden on the phone (swipe instead), as intended.
  - **Lint passes again, so CI is green.** The weekly upstream pull request was being skipped
    because of it.
  - **GitHub builds:**
    - only one build runs at a time, so an older build can't replace a newer APK;
    - the upstream watch copes with upstream history being rewritten.

## Android 0.1.2

- **Fixed "The play() request was interrupted by a call to pause()".** The system's media-session
  "play" signal arrives when the playback notification starts. It was being treated as a
  play/pause toggle, so it paused the song that was just starting. The notification and headset
  Play and Pause buttons now only play or only pause (desktop too).
- **A pause the app didn't ask for** while a song is starting is retried once, instead of being
  reported as an error.
- **New: Settings → Copy diagnostic log** (Android). It copies recent app messages for a bug
  report. Web addresses are cut to their host name, and cookie values are removed.

## Android 0.1.1

- **Playback fixed.** The phone now gets PO tokens the same way desktop does: BotGuard runs in a
  hidden youtube.com WebView (`SonclePlugin.java`). It uses the same stream clients as desktop,
  in the same order. Audio requests are sent natively, so googlevideo receives the headers it
  expects.
- **Sign-in.** Google's sign-in page opens full screen inside the app. Once you're signed in, the
  app keeps the YouTube session in its private storage, and it never reaches the UI's settings
  store. Library, likes sync and Premium detection work as on desktop.
- **Shared code.** BotGuard request handling is now `src/botguard.mjs`, used by both apps.

## Android 0.1.0 — first build (in `mobile/`)

- **What it is.** Soncle on Android, sharing the desktop app's UI, audio engine and YouTube layer.
  See `mobile/README.md`.
- **What works.**
  - Home, Explore, Search, Library, albums, artists and playlists.
  - Lyrics, the queue, Flow radio.
  - The Sound page: EQ, AutoEq headphone correction, limiter and loudness.
  - Crossfades and gapless playback.
  - Background playback, with notification, lock-screen and headset controls.
  - Spotify/CSV import, backup and restore.
- **Not in this build yet.** Sign-in, downloads, local files.
- **Shared-code changes (desktop behaviour unchanged).**
  - `src/yt.mjs` runs in a browser.
  - `src/autoeq.mjs` takes a storage adapter.
  - Settings defaults moved to `src/defaults.mjs`.
  - The renderer accepts an app-supplied audio source (`api.srcFor`, `api.range`).
  - The renderer hides settings rows the phone can't use.

## 1.0.0 — first public release

Soncle's first public release: a YouTube Music player for Windows, focused on sound.

- **Sound**
  - True-peak limiter (−1 dBTP).
  - LUFS loudness normalisation (Quiet, Normal or Loud).
  - Gapless albums, and Smart mix: beat-timed crossfades with a bass swap.
  - A 10-band EQ, plus headphone correction for about 9,000 measured models (AutoEq).
  - A Sound page with live meters and an A/B "hold for original" button.
- **Flow radio**: radio queues ordered by tempo, key and energy, learned on your PC. Also "Made for
  you" mixes (time of day, On repeat, Rediscover, Discover).
- **Ctrl+K command bar**, local files, Spotify playlist import, Focus mode, smart ducking and a mini
  player.
- **Sign-in** happens in your own browser, which Google accepts.
- **Light**: about 0.1 % CPU when idle, and nothing at all after 12 s paused.
- **Installer**: choose where to install, no admin rights needed, Start menu and desktop shortcuts,
  and a proper uninstaller. Your settings are kept when you uninstall. A portable exe is also
  available.

Fixed since the last dev build:
- **Gapless handover** is now reliable. The next song is warmed up silently and started as far
  ahead as this PC needs, and it takes over before the old song's end is reported. Before, it
  could miss the moment and fall back to a normal load (a short gap), and in rare cases skip a
  song.

## Development history

Private builds made before the first release, while the app was still a port under another name.
Kept for reference; their version numbers are not related to Soncle's.

### Dev build 1.8.1

#### Fixed: "Couldn't sign you in — this browser or app may not be secure"
- Google blocks sign-in inside app windows, whatever they call themselves. Sign-in now happens in
  your own Chrome, Edge or Brave:
  - Soncle opens a separate window with a temporary profile on Google's sign-in page, and you sign
    in there as on any website.
  - Soncle notices when you're signed in, keeps the YouTube session and closes that window.
  - The temporary profile is deleted afterwards. Your normal browser profile is never touched.
- The browser is controlled over a private pipe, not a network port, and nothing is injected into
  the page. The page sees an ordinary browser (no automation flag); a test checks this.
- The in-app sign-in window remains only for PCs with none of those browsers.

#### Look and feel back to 1.7
- Icons are Material Symbols at weight 600, which matches 1.7's visual weight. 1.8.0's lighter
  icons made the whole app feel thinner.
- Outlined play, pause and skip controls, as in 1.7.
- Solid folder for Local files, a trend line for Stats, and centred lines for Lyrics, as in 1.7.
- The Now Playing title is one line again. The full title shows on hover.

### Dev build 1.8.0 — Soncle: a new name, a new audio engine, a Sound page, Ctrl+K

#### New name: Soncle
- **Why.** The app is now called Soncle. The maintainers of the Android app it was first ported
  from asked community clients not to use their name, so this project now uses its own, and it is
  independent and unofficial.
- **What changed.**
  - New name everywhere: window, tray, installer, backups (`soncle-backup-….json`) and the log
    (`soncle.log`).
  - New app id `com.minuda2009.soncle`.
  - New app icon: a play mark inside a circle of sound.
- **Your data comes with you.** On first start, the library, settings, downloads, caches, learned
  tempo/key data and headphone profiles are copied from the old settings folder once. The old
  folder is left as it was. If the saved sign-in can't be carried over, sign in again.
- **Old backups still restore.**
- **Icons.** Every UI icon now comes directly from Google's Material Symbols (Apache-2.0). The few
  custom drawings from the original app were replaced.
- **Discord Rich Presence** is off until Soncle has its own Discord application. The previous
  builds used the original app's.
- **Licence** is now declared as GPL-3.0-or-later.

#### Audio engine
- **True-peak limiter.** An AudioWorklet (−1 dBTP ceiling, 2 ms look-ahead, 4× oversampled peak
  detection) replaces Chrome's compressor. It is bit-transparent below the ceiling and costs about
  0.2 % of one core. Tests check that no inter-sample peak gets through.
- **Real loudness normalisation.** Songs are levelled in LUFS (EBU R128), with targets Quiet (−19),
  Normal (−14) or Loud (−11).
  - Quiet songs are now lifted too, since the limiter makes that safe.
  - YouTube's loudness data and ReplayGain are read correctly (they use different reference levels).
  - Songs with no loudness data are measured while they play; the value is remembered and eased in.
- **Gapless.** Album tracks, and every song when crossfade is off, hand over at the exact end of the
  previous song with a 12 ms overlap: no gap, no click.
- **Smart mix.** When two songs match on tempo and key (learned by Flow), the crossfade is timed to
  16 beats and the bass lines swap halfway, like a DJ blend. Songs that would clash get a short fade.
- **Headphone correction.** Search about 9,000 headphones and earphones measured by the AutoEq
  project and apply that model's correction under your own EQ.
  - When known headphones connect, the app offers their profile, e.g. "Headphones (WH-1000XM5
    Stereo)" → Sony WH-1000XM5.
  - Profiles are remembered per output device.
- **Neutral stages are skipped.** The EQ, correction, loudness compensation, width and crossfeed
  leave the signal path entirely when neutral.
- **No CPU while paused.** The audio thread goes to sleep 12 s after you pause or the queue ends.

#### Sound page (was Equalizer)
- Live meters: loudness (LUFS), true peak and limiter activity.
- "Hold for original" A/B button: hear the music without any of your sound settings.
- Headphone correction, loudness target, transitions (crossfade length, Smart mix / Classic,
  gapless albums) and the EQ, all in one place. The EQ graph also shows the headphone correction.

#### Ctrl+K command bar
- One box to play and skip, like, start radio or Focus, jump to any page, change loudness, EQ,
  crossfade or headphone correction, and find music. Your library shows up instantly and YouTube
  Music as you type. Enter plays; Shift+Enter adds to the queue.
- There's also a "Ctrl K" button in the search box.

#### Home and queue
- **Made for you** on Home, built on this PC:
  - a mix for the time of day ("Evening mix", in flow order);
  - On repeat;
  - Rediscover (favourites you haven't heard in a while);
  - Discover (a Flow radio of new songs).
- The queue shows how the next song will come in (gapless, Smart mix at 124 BPM, crossfade 6 s,
  short fade because of a clash). Clicking it opens the Sound page.
- Queue rows glide to their new place after a reorder.
- Long titles in Now Playing wrap to two lines instead of being cut off.
- Fixed: when the same song was in the queue twice, every copy showed as playing.

#### Lighter (same scripted session, same machine)
| | 1.7.0 | 1.8.0 |
| --- | --- | --- |
| Processes | 6 | 5: audio runs inside the main process, no spare renderer |
| Memory, all processes | ~555 MB | ~500 MB |
| CPU while playing | ~12.6 % | ~8 %, with the renderer's main thread 98 % idle |
| CPU while paused | audio thread kept running | 0 after 12 s |
- While playing, the player bar ticks 4× a second on a timer instead of every display frame, so
  Chromium's compositor can idle. The "playing" bars animate on the compositor, not with layout.
- The hidden BotGuard window (a whole browser process) closes after 10 minutes without a request
  and is rebuilt on demand in about a second.

#### Staying in step with upstream (UPSTREAM.md)
- **Weekly GitHub Action** that checks the upstream Android app and opens a pull request:
  - `po_token.html` is copied automatically;
  - changes to the Kotlin files this app was ported from are listed for porting.
- **Dependabot** brings youtubei.js updates. The baseline is upstream v13.7.0.
- **Ready for Kotlin Multiplatform.** Moved files are followed (`shared/src/commonMain/…`,
  `composeResources/`) and only real changes are reported. New desktop code upstream
  (desktopMain/jvmMain) is listed. This was tested on a simulated migration of v13.7.0's sources,
  and `--repo` follows a separate KMP repository.

#### Housekeeping
- **Credits.** The author credit (minuda2009) is in the code: a header on every source file, plus
  AUTHORS, README and package.json. The README says the code was written with AI coding agents to
  the author's design.
- **Notices.** THIRD_PARTY_NOTICES.md lists what comes from the upstream Android app (GPL-3.0), Material
  Symbols/Icons (Apache-2.0), AutoEq data (MIT) and the dependencies. It ships inside the app along
  with LICENSE.
- **Logging and lint.** No stray console.log: warnings and errors go to the log file only. Lint
  is clean (0 errors, 0 warnings).
- **Key comment.** The public BotGuard keys in potoken.mjs now have a comment saying where they
  come from.

### Dev build 1.7.0 — ducking, focus mode, no more getting stuck

#### Fixed: getting stuck
- A hung connection to YouTube no longer freezes playback: each chunk has a 20 s timeout, then it
  retries / switches client and continues from the same byte (tested: a request that never answers).
- Stall watchdog: if the song is buffering for 12 s it reloads at the same position with a fresh
  stream (up to twice), instead of spinning forever.
- Internet drops: instead of failing and skipping through the queue, it waits and resumes where it
  was when you're back online.
- Search and some pages failing with "reading 'url'": youtubei.js's own parser error handler crashed
  in the packaged app (it reads a package.json field the build strips) — replaced with a silent one.
  This also revives the TV stream client as a fallback.

#### Smart ducking (Windows)
- When another app makes sound — a YouTube video in the browser, a WhatsApp voice note, a call — the
  music is lowered (to 25 % by default) or paused, and comes back smoothly when it goes quiet.
  System sounds (notification dings) are ignored. Settings → Smart ducking: Lower / Pause / Off.
- Watches the other apps' audio sessions only while music is playing (a tiny helper process).

#### Focus mode (Ctrl+Shift+F or the Focus button)
- A zen full-screen view with just the song name and artist on a dark, slowly drifting glow. No
  artwork, no countdown, no lyrics, menus, pop-ups or keyboard shortcuts (only play/pause and skip).
  Moving the mouse briefly shows the controls, "Focus · until 5:00 PM" and End focus, which is the
  only way out; they fade again after a few seconds.
- Focus EQ preset (warm, softened presence), long 8 s smart crossfades, skip silence, normalisation,
  autoplay and skip-on-error on, crossfade on skip, no Discord status, non-essential toasts muted.
- Keeps the music going: short queues grow into a calm Flow radio (steady energy, ≤130 BPM, tighter
  tempo band).
- 25 / 50 / 90 min or no timer; optional pause at the end. Everything it changed is snapshotted first
  and restored when the session ends or is turned off — even after a crash or restart.

### Dev build 1.6.0 — lighter, smarter radio

#### Lighter (measured with the new metrics probe, same scripted session)
- Idle CPU ~1.5 % → ~0.1 %: no animation frames at all when nothing moves (they only run while
  playing, seeking or with Now Playing open), the 100 ms engine loop idles at 1 tick/s, and the
  renderer is throttled in the background whenever nothing is playing.
- Background playback ~6.6 % → ~5 %: the player-bar progress repaints 4×/s instead of every frame.
- Now Playing background is pre-blurred once on a 40 px canvas and upscaled by the GPU instead of a
  live 90 px blur over the whole window (the most expensive paint in the app).
- Long lists (history, big playlists, queue) skip layout/paint for off-screen rows.
- Occlusion detection is back on (Windows stops painting a covered window).
- music-metadata loads on first use of local files; the artwork cache is smaller; only the en-US
  Chromium locale is shipped (smaller download).
- Flow radio learning is nearly free: the song you're listening to is measured from bytes the player
  already downloaded (a tiny head+middle cache), 15 s excerpts instead of 30 s, only ~10 songs ahead
  are measured, and measuring pauses during crossfades and on battery power.

#### Smarter Flow radio
- Time of day, like Spotify: late night winds down (lower energy, mellower tempos), mornings ramp up,
  afternoons carry the most energy, weekends a touch more upbeat.
- Your taste, from this computer only: artists you play and like are favoured, songs you keep skipping
  (skipped in the first 30 s) sink, songs you just heard are held back, and familiar songs are mixed
  with discoveries (never 3 familiar in a row); a few liked songs from the same artists act as anchors.
- Energy is compared by rank among songs the app knows, so "calm" vs "upbeat" is meaningful.
- Much better key detection (high-resolution chroma from spectral peaks): on a 48-song synthetic
  sweep every key is now exact or its relative major/minor (was 25 % with a strong "D minor" bias).
  Keys learned by 1.5 are re-learned automatically.

#### Fixed
- "Cannot read properties of undefined (reading 'url')" on some pages: one malformed item or shelf no
  longer breaks a whole page; errors are logged with their stack.

### Dev build 1.5.1

- Full-screen animated welcome on a brand-new installation (Welcome → A quick note → Make it yours:
  sign in / add a music folder / import). Skip or Esc at any time; the app is ready behind it.
- Existing installations instead get the small one-time notice below.
- First-run notice (shown once per installation, after the UI has painted, never blocking):
  recommends the official music.youtube.com with YouTube Premium and says this client is an
  unofficial hobby project. This client plays through a third-party audio pipeline, so YouTube's
  ads can't be served in it and creators aren't paid through it — saying so up front is more honest
  than implying otherwise. The recommendation is a good-faith signal, not a legal shield. Signed-in
  Premium users (best-effort detection) only see the hobby-project line. Dismiss with a click, any
  key, Esc or the buttons; it also fades after ~9 s unless hovered or focused.

### Dev build 1.5.0 — Flow radio

#### Fixed
- Playback broke in 1.4.0 on some PCs ("ERR_FAILED loading" the BotGuard helper page): the BotGuard
  helper page now falls back to a data: URL with a youtube.com base (as Android's WebView does).

#### Flow radio (new)
- "Start radio" on a song, album, playlist, local playlist or artist builds a queue arranged for the
  crossfade: YouTube finds similar songs, the app orders them so the tempo stays in a comfortable
  band and keys stay harmonically compatible (Camelot wheel), with energy smoothing, a one-step
  look-ahead, no same-artist runs, and YouTube's relevance as the tie-breaker.
- Tempo, key and energy are measured on this computer from ~30 s of each song (WebM excerpts cut from
  the middle of the song via its Cues index, so only ~0.5 MB is fetched; local files are decoded
  directly). No external service. Results are remembered, so radios get better over time; songs
  that aren't analysed yet still take part using YouTube's order, loudness and title hints.
- The queue re-arranges itself as songs get analysed (never the song playing, nor the next one close
  to the transition); manual queue edits are respected. Autoplay grows the pool instead of appending.
- Crossfade length follows how well two songs mix (a clashing pair gets a short blend).
- Queue rows show "124 BPM · 8A"; Now Playing shows tempo and key; Settings → Flow radio, learning,
  and "Forget learned songs".

#### Motion
- New Settings → Motion style: **Classic** (default — the 1.3 feel: fade-up pages, round play
  button, glowing lyric line, artwork morph) or **Android** (the 1.4 Android-style motion).

### Dev build 1.4.0 — smoothness & consistency

#### Icons
- Every icon is now the actual drawable from the upstream Android app (Material Symbols + its custom
  icons, rendered with their own viewBox, strokes and fill rules) — previously only "close" matched.
- One icon per action everywhere (e.g. Add to queue = queue_music, Remove download = offline,
  Go to artist = artist, Follow = subscribe, Sleep = bedtime, Lyrics offset = fast_forward,
  Clear cache/search history = clear_all, Clear listening history = delete_history…), settings rows
  use the same icons as the Android settings screens, and the selected sidebar destination switches
  to the filled icon like Android's navigation bar.

#### Lyrics (matches Android's "experimental lyrics")
- Lines glide individually to their new place (750 ms fast-out-slow-in, staggered 20 ms per line);
  the active line sits at 35% height; other lines fade by distance; no blur/scale.
- Word-by-word karaoke fill on the active line (real word timings from enhanced LRC, or Android's
  quick synthetic sweep), with the subtle word-start "wobble"; instrumental gaps show a progress ring.
- Scroll/drag the lyrics freely: auto-scroll pauses and an "Auto scroll" pill brings it back
  (tapping a line also seeks and resyncs), instead of snapping back after 3 s.

#### Motion
- Now Playing opens/closes like Android's bottom sheet (spring) with the artwork morphing from the
  player bar; the artwork slides left/right on next/previous; background crossfades over 800 ms.
- Play / previous / next are Android's three pills with the springy re-flow on press.
- Pages slide ±1/8 with a 200 ms fade (direction follows back/forward); the queue slides in and out.

#### "What's playing" everywhere
- The playlist/album/artist/liked/local page you're playing from shows Pause instead of Play, and its
  cover (cards, library, sidebar, page header) shows animated playing bars.
- Now Playing shows "Playing from …" (click to open it); the queue's "Next from" links there too.
- Album/playlist download button shows "offline" when everything is already downloaded.
- Undo after removing a song from a playlist or the queue; F5 refreshes the current page.
- "1 song" instead of "1 songs"; About text notes this is a community port.

### Dev build 1.3.0 — sound

#### Crossfade
- **Smooth curve from the upstream Android app** (now the default): the next song rises fast
  (1 − (1 − x)²) while the old one clears out early ((1 − x)²), so the overlap never gets muddy.
  Equal-power and linear are still available (Settings → Crossfade style).
- **Smart crossfade**: follows the song's loudness and starts the blend when the outro really
  fades out or goes silent (instead of blindly at "length − crossfade"), and jumps over silence at
  the start of the incoming song.
- Crossfade length follows the tempo setting (like Android); gapless-album detection works for
  local files too.

#### Sound quality
- Clip protection: the EQ preamp automatically drops by the curve's biggest boost, so boosting
  never distorts; the equalizer shows the headroom in use.
- The always-on compressor was replaced by a transparent peak limiter (hard knee at −0.5 dBFS,
  make-up gain cancelled): quieter than 0 dBFS passes bit-for-bit level-accurate, overs no longer
  clip (the old one let +3 dB inputs out at +1.3 dBFS).
- Loudness compensation (optional): adds back bass and treble as you turn the volume down.
- Stereo width (0–160%) and headphone crossfeed (off / light / strong, bs2b-style).
- Sound settings are remembered per output device along with the EQ.
- Now Playing shows what is playing: codec, bitrate, source and output sample rate.

### Dev build 1.2.0

#### New
- **Local files.** New "Local files" page: add music folders (MP3, FLAC, M4A/AAC, OGG, Opus,
  WAV, WMA, AIFF…), browse by song / album / artist, filter, play, shuffle, add to playlists and
  the queue, like. Tags, embedded cover art (or cover.jpg / folder.jpg), ReplayGain for
  normalisation, and lyrics from a matching `.lrc` file or embedded tags. Folders are rescanned
  on start (unchanged files are cached). "Start radio" on a local song continues from YouTube Music.
- **Drag & drop** audio files or folders onto the window to play them (Shift = add to queue);
  "Open files…"; files passed on the command line / "Open with" play too.
- **Import from Spotify.** Paste a public Spotify playlist, album or song link (in the search box
  or the new Import button) — no login needed, playlists over 100 songs are paged in full. Or
  import a CSV export (Exportify etc., for Liked Songs / private playlists) or a plain
  "Artist - Title" list. Every song is matched on YouTube Music (title, artist and duration
  scoring); review the matches, untick wrong ones, then create a playlist or just play.
- Search also shows matching songs "On this computer" (and still works offline for them).

#### Fixed
- Songs skipping after ~15 s / ~1 min (stream proxy now serves one continuous response). Downloads
  use the same self-healing chunked fetch.
- Tempo reset to 1.0× on every new song.
- Turning the sleep timer off during its fade-out (or touching volume/mute) left the app silent.
- Crossfade races: rapid Next presses, a click on another song being overridden, pausing while the
  next song was buffering, and the old track ending before the crossfade started (song restart).
- A failing song was reported three times and auto-skip gave up after two bad songs; retries could
  load the wrong song if you had moved on.
- A resume position could be applied to a different song.
- Autoplay no longer appends radio songs into a queue you just replaced.
- Space toggles play/pause even after clicking a button (it used to re-press that button).
- Shift+[ / Shift+] lyric offset shortcuts.
- Dragging between the queue and a playlist moved the wrong item.
- Discord Rich Presence works out of the box (used the upstream app's Discord app id; removed in 1.8.0).
- Stream cache respects the audio quality setting; search continuation memory is capped.
- Restoring a backup applies language/region and other settings immediately; last session is saved on quit.
- Lyrics load for a restored session; stale resume positions are cleared.
- Pasted `browse/VL…` playlist links open the playlist; "Press Enter to open this link" hint works.
- Song-filter search no longer shows albums/artists as playable song rows.
- Errors from menu actions and buttons are shown instead of silently doing nothing.
- Deleted download files can be downloaded again; cancelled downloads no longer reappear.

### Dev build 1.1.4

- Playback: fixed songs stopping after ~10 seconds and skipping to the next one. The stream
  size is now always known (format length → `clen` → asked from googlevideo), so the player
  no longer mistakes the first chunk for the whole song and crossfades early.
- Chunks are 1 MB (fewer requests); if the size is unknown the stream is not chunked.
- A 403 mid-song re-resolves and switches client instead of failing.
- Early song endings, upstream errors and renderer errors are written to the log file.

### Dev build 1.1.3

- Playback: fixed "Could not load a playable stream. IOS: range probe failed". Streams now
  come first from the YouTube Music web client with BotGuard PO tokens (the same approach as
  the upstream Android app), falling back to IOS, ANDROID_VR, WEB+PO token, TV and WEB_EMBEDDED.
- Uses real visitor data (not locally generated) so PO tokens bind to the session; old
  session cache is ignored.
- Error toast shows every client that was tried, not just the first.
- Playback diagnostics are written to a log file in the app's settings folder.

### Dev build 1.1.2

- Home: reaching the end of the feed no longer logs `Continuation did not have any
  content`; infinite scroll now stops quietly.
- Audio devices: Windows labels with several bracket groups are parsed correctly.
  `Headphones (LP-V53) (Bluetooth)` is now model `LP-V53` (was `LP-V53) (Bluetooth`),
  which also fixes per-device EQ/volume profiles being saved under a broken name.
  Nested brackets (`Realtek(R) Audio`) and USB ids (`(0d8c:0014)`) are handled too.
- Tests for both.

### Dev build 1.1.1

Fixes across playback, search, security and packaging. Source is now tracked
directly (previously shipped only as a committed zip).

#### Playback (songs cutting off / jumping mid-song)

The root cause: the stream client chosen first (`ANDROID_VR`) serves a
`googlevideo.com` URL that rejects any byte range whose end crosses roughly
1 MB (about 60 seconds). Playback stalled there, and the retry re-resolved the
same capped client, so tracks died part-way through or resumed at the wrong
offset.

- Prefer clients whose URLs allow arbitrary offsets (`IOS` first). Verified:
  `ANDROID_VR` 403s at a 60 s window and at every offset past ~60 s, while `IOS`
  serves the full file and mid-file ranges.
- Probe a **mid-file** range before selecting a client (was only `range=0-1`).
- On 403/410, rotate to a *different* client instead of re-resolving the same one.
- Cap proxied range width to 256 KB and return `416` for ranges past the end.
- Strip the ignored `?r=` cache-buster in the `mstream:` handler.
- De-duplicate concurrent resolves; bound the stream cache.
- Mirror audio into the analyser without routing the audible output through it.

#### Search and content parsing

- Search returned zero results for All/Songs/Albums: YouTube Music returns
  `ItemSection -> MusicResponsiveListItem`, which the parser dropped. Sections
  are now unwrapped and merged into one list. (All: 0 -> 20 items.)
- `type:'song'` and `type:'album'` are rejected by the API for some responses;
  the app now falls back to a client-side filtered `all` search.
- Read artist/album navigation from `.endpoint` or `.navigationEndpoint`.
- Parse durations on two-row song cards (were always 0).
- Artist pages: detect top-songs/albums sections.
- `album()` is resilient (raw `/browse` fallback) and throws only when genuinely
  empty, so albums open instead of showing an error box.
- `txt()` now handles `{ runs: [...] }` shapes.

#### Renderer

- Manual Next at the end of the queue no longer wraps to track 0 when repeat is off.
- Listening stats no longer credit a flat 180 s for tracks with unknown duration.
- Bounded LRU for the lyrics and colour caches; removed dead state.
- Keyboard shortcuts no longer hijack Space/letters while a button has focus and
  leave OS/browser shortcuts alone.
- Debounced library writes and the queue session are flushed on unload.
- Pasting a link no longer auto-plays; Enter opens it.
- Disabled setting rows no longer toggle; auto-download on like moved client-side.

#### Main process and security

- macOS now has an application menu, so ⌘C/⌘V/⌘A/⌘Q work again.
- Downloads honour the quality setting and handle unknown content length.
- Sign-in cookies are encrypted at rest with Electron `safeStorage`.
- DevTools is disabled in packaged builds.
- Media permission handlers deny everything except output-device selection.
- Discord Rich Presence requires an explicit client id and only forwards artwork
  from known YouTube image hosts (previously used the upstream app's id).
- CORS is relaxed only for YouTube artwork hosts.

#### Packaging

- Replaced a committed source zip with the source tree.
- Added `README.md`, `LICENSE` (GPL-3.0), `eslint.config.mjs`, unit tests
  (`node --test`), a CI workflow, and `dist:*` build scripts for win/linux/mac.

#### Testing

- 15 unit tests covering device classification and the yt.mjs parse helpers.
- Lint: 0 errors.
- Headless Electron run of every view and the audio protocol: no renderer errors.
