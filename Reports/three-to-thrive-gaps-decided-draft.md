# Three to Thrive: gaps and decided fixes (draft)

> **Superseded. Do not build from this file.** The signed version is `Reports/three-to-thrive-gaps-and-decided-fixes.md`. It has 4 final cuts that this draft lacks: G9 (no Ask it), G10 (Paused means "changed since", not "unchanged"), G23 (Leave out, not Remove) and W2 (no separate plan line).

*Jony (UI Design), 1 Dec 2026. Draft for Eraser. Ids G1–G20 and W1–W5 come from Columbo's "Three to Thrive gaps: what users will hit". New ids start at G21. The spec of record is `updates/2026-11-30 THREE-TO-THRIVE - OPEN/design-jony.md` (cited as §). Where a fix says "as §x", Rauno builds that section as written. Nothing new is added on top.*

## Summary

There are 5 P0s. People who start on `/new` see no run at all (G1). A media file picked with Add can't become text (G2). **Leaving or reloading the agent page stops the run on the server (G25, new).** Paused is lost after a reload, and Stop has no server side (G10, G16). A 70-minute video has never been tried (G7). Most fixes are about deleting things: one run, one way to pause it, one way to continue. The only new things the user sees are a Mac notification (G3) and an honest line for each kind of failure.

**How I checked:** I read the newest build's code (`run.mjs`, `workflows.mjs`, `http.mjs` streamEvents, `run-model.js`, `run-view.js`, `dna-view.js`, `file-intake.js`, `kinds.mjs`) and walked each path as a user. I didn't click through a live build with real audio, video or PDFs. Items that need a real file are marked **(check)**.

## Rules every fix follows (from the design and the team principles)

- One state for "not finished": **Paused**, with one way out: **Continue**. It never restarts by itself.
- The run belongs to the app, not the page.
- Nothing goes silently: every file that doesn't get in has a row that says why, in plain words.
- No AI decisions on errors, sources or deletion. The AI may only suggest.
- Undo instead of a confirm dialog. One word per action.

## Decided list

### P0: blocks a user

**G1 · Drop on `/new` shows no run** *(also closes P-c and the Instructions half of G19)*
- **Screen:** `/new`, Sketcher log.
- **Change:** build the run card as §2.2 says. It is one `.card` in `#sketcher-log`, 320 px, posted once per drop. Later files join the same card. It holds the status line, then one line per file. The handle in the Sketcher bar shows `[n] need you` (§2.2): one click scrolls the card's first problem row to the top. One drop makes one run, whatever workflows the Sketcher picks (Knowledge and Instructions). The card shows them as one list.
- **Wording and states (6):**
  - empty: no card
  - running: `0 of 19 · about 8 min · on this Mac`, which counts up to `5 of 19 · about 6 min left · on this Mac` · `Stop`. This replaces the separate "planned" state (Eraser).
  - waiting: `Waiting for [Name]'s files · then about 8 min` · `Stop`
  - gate: `2 need you · 17 have text` · `Continue`, with the problem rows at the top. Continue stays `aria-disabled` until every row is decided (§4.5). It never leaves a row out quietly.
  - paused: `Paused · 5 of 19 have text` · `Continue`. After an error, a plain server line follows. This is the same state G10 builds; the separate "error" state is merged into it (Eraser).
  - done: `Done · 19 files`, then the Sketcher's turn goes on
- Opening `/new` again redraws the card from a GET (see G25 and G10). This isn't a state of its own.
- **Sketcher:** it doesn't talk about a file's contents until that file has text. See G12.

**G2 · Media picked with Add has no path**
- **Screen:** agent page, RAG files part, `Add`. The run card on `/new` uses the same picker.
- **Change:** in the app, `Add` opens the Mac's own file picker (Tauri dialog), which returns real paths. A picked file then goes the same way as a dropped one: same row, same run, same line. `<input type=file>` is only used in a plain browser. There, bytes go up through `PUT …/sources` as today.
- **States:**
  - picked: the row appears as `Waiting`, and the run line starts
  - running, problem, done: as for a drop
  - error, in a plain browser only, over 50 MB: the row says `Too big to send from a browser · Add it in the app` · `Leave out` (one verb for one act, Eraser). If the app can be opened from a link, "Add it in the app" is that link
- **Removed:** the separate "Add saves, then one run" path for media. There is one path now.

**G25 · Leaving or reloading the agent page stops the run (new)**
- **Found in:** `http.mjs` streamEvents aborts the work when the response closes. `run.mjs` then sets the state to `idle`. So switching from the agent page to Talk in the middle of a 70-minute video kills the transcription, and the page comes back idle. This breaks "the run belongs to the app" (§2.3) and makes G3 and G10 worse.
- **Change:** closing the stream only stops *watching*. The run keeps going on the server. Only Stop (G16) stops it. Coming back to the page does a GET on the status and rejoins (the existing single-flight join).
- **States:** leave the page and come back while it runs: the running line, at the right count. Come back after it's done: the done state. Come back at the gate: the problem rows.

**G10 · Paused is lost after a reload**
- **Change (server):** the status isn't kept as its own flag. It is worked out on GET:
  - idle, and the files still match the last finished run → `idle`
  - idle, and at least one file has no text or is unchanged since the last stop → `paused`, with `{ done: k, total: n }`
  - a run that ended in an error keeps its plain message until the next Continue
  - this survives an app restart, because it is worked out from the files on disk
- **Change (screen):** `run-model.load` accepts `paused`.
- **Wording:** `Paused · 5 of 19 have text` · `Continue`. After an error: `Paused · 5 of 19 have text · [plain line]`.
- **States:** resumed means Continue sends the same `POST …/workflows/:name`. Files that already have text are skipped.

**G16 · Stop is only on the screen**
- **Change:** add `POST …/workflows/:name/stop`. It aborts the run's own controller, not the stream. `Stop` calls it.
- **States:**
  - pressed: the line says `Stopping…` and the button goes
  - then: `Paused · k of n have text` · `Continue`
  - the file being transcribed starts again on Continue (§3.3)
  - error, if the stop call fails: the line says `Couldn't stop · Try again`, and the run keeps going (Eraser: nothing goes silently)
  - no confirm: Continue already undoes a Stop
- Build this together with G25 and G10, as one server change: the run owns its controller, and the status is worked out from the files.

**G7 · A 70-minute video against the 50 MB limit (check)**
- **Change:** the 50 MB cap applies only to bytes sent from a browser (G2). Files known by their path are never capped.
- **Check:** before ship, run one real 1.5–2 GB Zoom video, one 90-minute m4a and one 0-byte or broken video through the app, and time them.
- **States:** the same as for any file. Wording if it goes past the estimate: as §3.2.
- **Must be true:** no file ever ends up without a row that says why.

### P1: confuses

**G3 · A long run ends while the user is in another app** *(decides Q3)*
- **Screen:** macOS.
- **Change:** one system notification, sent only when the app isn't in front, at two moments:
  - at the gate: `[Agent name] needs you · 2 files`
  - done: `[Agent name] is ready · 19 files`
- Clicking it opens the run (the agent page's RAG files part, or the `/new` card). At the gate it scrolls to the first problem row. It plays no sound. Nothing is sent for running or for Paused (the user caused it).
- **Permission:** asked once, with the system prompt alone, at the first run whose estimate is 10 minutes or more. Never asked at app start, never again after a no, and no setting (Eraser).
- **Plain browser only:** where there is no notification, the tab title shows `Done · [Agent name]` or `2 need you · [Agent name]`. It isn't built twice.
- **Removed:** dock badge, sound, setting. The in-app handle `[n] need you` stays as the only in-app count.

**G4 · Word, .pages, .epub are refused**
- **Change:**
  - `.docx`, `.odt`, `.rtf` and `.epub` are read as text on this Mac (unzip and read the text, no AI). Same row, same run, no new wording.
  - `.pages`: use the preview PDF inside the package. If there is none, show a left-out line (not a problem row): `Couldn't read this Pages file · left out · Export it as PDF and drop it here`.
  - Every other file type that can't be read yet (ppt, key, xls…) no longer shows "Not now". The row says `Can't read .key files yet · still on this Mac`, as a left-out line.
- **States:**
  - running: `Reading…`, only if reading takes more than about 1 s
  - done: `Text ready`
  - error (broken file): left-out line `Couldn't open it · left out`. It doesn't count toward `need you`, because a button that is the only option isn't a choice (Eraser).

**G5 · Read with Claude: cost and privacy** *(decides Q1)*
- **Change:** it is metered as the Sketcher. It uses the same Claude account and is not a new source. On the scanned PDF problem row, the fix keeps its one word, `Read with Claude`. Under the row's reason, in `--quiet`, there is one line: `Sends the pages to Claude. Uses your Claude plan.`
- **States:**
  - pressed: `Reading with Claude… page 3 of 12`
  - done: `Text ready`
  - error: `Claude couldn't read it · Try again` · `Leave out`
  - no Claude account connected: the fix is hidden, and the row offers `Fix text` · `Leave out`
- **Removed:** a cost estimate or price number. It can't be accurate, and the plan line is the honest answer.

**G6 · AI decides alone or suggests** *(decides Q2)*
- **Decision:** it only suggests. On each problem row, the suggested fix is the filled button and the others are text buttons.
- Rows with the same reason are already grouped into one row with one choice (§4.3). That is what turns 12 clicks into 1.
- **Removed:** an "Accept all" button. It would be a second way to do the same thing, and it would be magic on sources.

**G12 · Sketcher can't open a file**
- **Change:** the Sketcher gets one read tool: the text copy of a file in this agent (`memory.readCopy`).
- **States:**
  - file has text: it answers from it
  - still running: `I don't have session-3.mp4's text yet. It's 4 of 19 in the run.`
  - left out: `You left session-3.mp4 out, so I haven't read it.`
  - error reading: `I couldn't open that file's text.`
- It never makes up what a file says.

**G18 · Re-scan and changed originals** *(decides Re-scan; also closes W1)*
- **Decision:** yes. When the agent page opens, originals whose size or modified time changed (`seenOnDisk` already exists) go back into the Knowledge run on their own. This is the user's own edit, so asking would be one step too many.
- **Wording:**
  - running: `Reading 2 changed files…`
  - done: back to rest, with no other line
- **W1 rule:** if a changed or swapped file now gives no text (for example a scanned PDF), the old text stays in Knowledge. The row gets a quiet note, not a problem: `No text in the new version · keeping the old one`, with text buttons `Read with Claude` · `Leave out`. It doesn't block the gate and asks for no click; doing nothing keeps the old text (Eraser).

**G22 · Rows keyed by file name (new)**
- **Found in:** `dna-view.js` Add uses `file.name` as the path. Two `notes.pdf` files from different folders end up in one row.
- **Change:** rows are keyed by the full path. If two names are the same, each row shows its folder after the name, in `--quiet`: `notes.pdf · Module 2`.

**G23 · A failed Add removes its row silently (new)**
- **Found in:** in `dna-view.js` Add, a failed save goes to `catch` and then `drop(r.path)`. The file just disappears.
- **Change:** the row stays: `notes.pdf · Couldn't add it` · `Try again` · `Remove`. Try again sends the same save, and the row shows `Adding…`.

**G24 · Left-out rows disappear when the run is done (new)**
- **Found in:** `run-view` onDone drops every left-out row. The design (§4.4, Eraser E1) says a left-out file becomes the take-out line with Undo.
- **Change:** keep `song-intro.mp3 · taken out of Knowledge · still on this Mac · Undo`, with the name at 40 %, until the user leaves the page. It's gone on the next open, the same as Remove on the DNA tab.

**W2 · First use downloads the speech model**
- **Change:** the plan line gains one part on first use: `Getting the speech reader ready, about 1 min (only once)`.
- **Offline:** the media rows become problems: `Needs the internet once to get the speech reader` · `Try again` · `Leave out`. Text and PDF files go on without them.

### P2: polish

**G8 · "About 8 min" without a percent bar**
- **Decision:** no percent bar (§1). The time left changes at most once a minute. It goes up only if the new estimate is 20 % or more higher. The thin line on the file being transcribed always moves, and that is what answers "is it stuck?".
- **Check:** watch one 1-hour run.

**G9 · Only "N of M files learned" after the run**
- **Change:** the done line adds one action: `Done · 19 files` · `Ask it`. Ask it opens Talk with `What did you learn from my files?` already typed (not sent). The agent shows what it learned in its own words, and no extra AI step runs. If a Talk button already sits next to the done line, there is no `Ask it` (Eraser).

**G11 · Clicking a fix without reading**
- **Decision:** the doubtful row always shows its first two lines in quotes before the buttons, never hidden behind a toggle (§4.2). The gate's first focus is on the row, not on a button.
- **Check:** watch 3 people at the gate.

**G13 · Bad-audio limits never tested (check)**
- **Decision:** no UI change. Before ship, run 5 real noisy phone recordings and 5 clean ones. If a good talk gets flagged, move the limit.

**G14 · Czech comes out plainer**
- **Decision:** no change now. If one real user says "that's not how I say it", swap in Pensieve's czech-whisper engine. The user sees no new option.

**G15 · Model loads again for each file**
- **Change:** one transcriber process per run, with the model loaded once. No UI change. Estimates count the load once.

**G17 · Undo of a removed row uses the old build path**
- **Change:** Remove and Undo both go through `POST …/workflows/knowledge`. Files that already have text are skipped, so Undo shows only the short `Learning…` line, and nothing is read again.

**G19 · Instructions and Skills have no start** *(decides Skills)*
- **Instructions:** part of G1, the same card.
- **Skills:** stays at `Text ready` until Elon's research. The row promises nothing more. There is no Skills button.

**G20 · Several sound tracks**
- **Change:** all sound tracks are mixed into one before transcribing. No UI change.
- **Error:** if mixing fails, the first track is used and the row gets a quiet note, not a problem: `Has 2 sound tracks · only the first was read`, with one text button `Leave out`. The gate stays clear (Eraser).

**G21 · Learning shows no count (new)**
- **Found in:** in `run-model`, the building step shows only `Learning…`. The design says `Learning… 12 of 18`.
- **Change:** use the step's done and total: `Learning… 12 of 18`.

**W3 · No test for the fix-text path**
- Add a run-view test: type a fix, save, and check that the row shows `Text ready`, then reload and check it's still there.

**W4 · Parakeet shim**
- Call the CLI directly, not through `python -m`. Add one smoke test that transcribes 2 seconds of audio.

**W5 · Untested in WebKit**
- Before ship, run every Add, drop and gate path once in the real app.

## Open questions: decisions

| Q | Decision | Why, in one line |
|---|---|---|
| Q1 (G5) | Metered as the Sketcher. One line: `Sends the pages to Claude. Uses your Claude plan.` | One account and one meter. Being honest about privacy keeps careful users. |
| Q2 (G6) | It only suggests. The suggested fix is the filled button, and groups make it 1 click. | No AI decisions on sources. Groups already remove the homework. |
| Q3 (G3) | One macOS notification, at the gate or when done, only when the app isn't in front. | Only the system can reach someone who is in another app. |
| Re-scan (G18) | Yes, automatically when the page opens. If the new file has no text, the old text stays and the row gets a quiet note (it doesn't block). | It's the user's own edit. Asking would be a step with no choice in it. |
| Skills (G19) | Stays at `Text ready` until the research. No button. | No dead UI. |
| Columbo's assumption (`/new` first) | Treated as true: G1 is P0. Check: count the first runs on `/new` against the agent page in the logs after a week. | — |

## Process gaps

- **P-a:** f-three-to-thrive goes back to `now`, about 70 %, until the P0s are done.
- **P-b:** Eraser's sign-off of this list replaces the open UX sign-off.
- **P-c:** closed by G1.

## Removed in this pass

- The second Add path for media (G2).
- "Not now" (G4).
- A cost number (G5).
- "Accept all" (G6).
- Dock badge and sound (G3).
- A percent bar (G8).
- A Skills button (G19).
- Hidden first lines (G11).
- The separate Undo build route (G17).
- The blocking problem row for a changed file with no text (G18).
- The problem row for several sound tracks (G20).

## Eraser's ruling

Every id has been ruled on. G18 and G20 were simplified (applied above), and every other id is KEEP. G9 keeps the rule: drop `Ask it` when a Talk button already sits next to the done line.
