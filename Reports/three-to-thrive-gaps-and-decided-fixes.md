# Three to Thrive: gaps and decided fixes

*Final, signed by Eraser on 1 Dec 2026. Built from Jony's draft (`Reports/three-to-thrive-gaps-decided-draft.md`, 8b46f05), with all of Eraser's cuts applied and 4 last cuts that Jony agreed to (marked **final cut**). Ids G1–G20 and W1–W5 come from Columbo's "Three to Thrive gaps: what users will hit". G21 and higher are new. The spec of record is `updates/2026-11-30 THREE-TO-THRIVE - OPEN/design-jony.md` (cited as §). Each id has one fix, and Rauno builds it as written.*

## Rules every fix follows

- There is one state for "not finished", **Paused**, and one way out of it, **Continue**. A run never restarts by itself.
- The run belongs to the app, not the page. Closing the page only stops watching it.
- Nothing goes silently. Every file that doesn't get in has a row that says why in plain words.
- The AI never decides on errors, sources or deletion. It may only suggest.
- Use Undo instead of a confirm dialog. Each act has one verb: leaving a file out is always **Leave out**.
- Lines never wrap at 320 px. If one would wrap, shorten the words.

## Step count (common path)

| Path | Steps |
|---|---|
| Clean pile of files | 1 (drop or Add) |
| Pile with 2 problem groups | 4 (drop, 1 click per group, Continue) |
| Leaving and coming back during a run | 0 (it rejoins by itself) |
| Changed original on disk | 0 (re-read on page open) |

## P0: blocks a user (build first, as one server change plus the `/new` card)

**G1 · Dropping files on `/new` shows no run.** Build the run card as §2.2 describes:
- One `.card` in `#sketcher-log` per drop, 320 px wide. Later files join the same card.
- One drop makes one run, whichever workflows it feeds (Knowledge and Instructions).
- The handle shows `[n] need you`. Clicking it scrolls to the first problem row.
- The card has 6 states:
  - **empty:** no card.
  - **running:** starts at `0 of 19 · about 8 min · on this Mac` and counts up to `5 of 19 · about 6 min left · on this Mac` · `Stop`.
  - **waiting:** `Waiting for [Name]'s files · then about 8 min` · `Stop`.
  - **gate:** `2 need you · 17 have text` · `Continue`. Problem rows sit at the top, and Continue stays `aria-disabled` until every row is decided.
  - **paused:** `Paused · 5 of 19 have text` · `Continue`. After an error, a plain server line follows.
  - **done:** `Done · 19 files`.
- When the page opens again, a GET redraws the card. That isn't a state of its own.
- The Sketcher doesn't talk about a file until the file has text.

**G2 · Media picked with Add has no path.**
- In the app, `Add` opens the Mac file picker (Tauri dialog), which gives real paths. From there, the file follows exactly the same path as a drop.
- `<input type=file>` is used only in a plain browser. There, a file over 50 MB shows: `Too big to send from a browser · Add it in the app` · `Leave out`. If the app can be opened from a link, "Add it in the app" is that link.
- The separate save-then-run path for media is removed.

**G25 · Leaving or reloading the page stops the run (new).** `http.mjs` streamEvents aborts on response close.
- Closing the stream only stops watching. Only Stop stops the run.
- Coming back does a GET and rejoins the run through the existing single-flight join, showing whatever the run is at then: running, gate or done.

**G10 · Paused is lost after a reload.** The server works out the status on GET from the files on disk, so it survives a restart:
- **idle:** the files match the last finished run.
- **paused** `{ done: k, total: n }`: the run is idle, and at least one file has no text or has **changed since the last finished run**. This is a **final cut**: the draft said "unchanged", which would have marked every finished agent Paused.
- After an error, the plain message is kept until the next Continue.
- `run-model.load` accepts `paused`.
- Continue sends the same `POST …/workflows/:name` again. Files that already have text are skipped.

**G16 · Stop only works on the screen.**
- Add `POST …/workflows/:name/stop`. It aborts the run's own controller, not the stream.
- While stopping, the line shows `Stopping…`, and then `Paused · k of n have text` · `Continue`.
- On Continue, the file that was being transcribed starts again from the beginning.
- If the stop call fails, the line says `Couldn't stop · Try again`, and the run keeps going.
- There is no confirm.
- Build G16 with G25 and G10 as one change.

**G7 · A 70-minute video against the 50 MB limit (check).**
- The 50 MB cap applies only to bytes sent from a browser. Files known by their path are never capped.
- Before ship, run one 1.5–2 GB Zoom video, one 90-minute m4a and one broken video through the app.
- No file may end up without a row that says why.

## P1: confuses

**G3 · A long run ends while the user is in another app (decides Q3).**
- Send one macOS notification, only when the app isn't in front:
  - at the gate: `[Agent name] needs you · 2 files`
  - when done: `[Agent name] is ready · 19 files`
- Clicking it opens the run. At the gate, it scrolls to the first problem row.
- It plays no sound and sends nothing for running or Paused.
- Permission is asked once, with the system prompt alone, at the first run estimated at 10 minutes or more. It is never asked again after a no, and there is no setting for it.
- In a plain browser only, the tab title shows the same words instead.

**G4 · Word, .pages and .epub are refused.**
- `.docx`, `.odt`, `.rtf` and `.epub` are read as text on this Mac, with no AI.
- `.pages` uses the preview PDF inside the file. If there isn't one, it gets a left-out line: `Couldn't read this Pages file · left out · Export it as PDF and drop it here`.
- Other types get a left-out line: `Can't read .key files yet · still on this Mac`. "Not now" is gone.
- A broken file gets the left-out line `Couldn't open it · left out`. It doesn't count toward "need you".
- Show `Reading…` only when reading takes more than about 1 second.

**G5 · Read with Claude: cost and privacy (decides Q1).**
- It is metered as the Sketcher. The scanned-PDF row keeps the single fix `Read with Claude`, with one quiet line under it: `Sends the pages to Claude. Uses your Claude plan.`
- States:
  - while reading: `Reading with Claude… page 3 of 12`
  - finished: `Text ready`
  - error: `Claude couldn't read it · Try again` · `Leave out`
- With no Claude account, the fix is hidden and the row offers `Fix text` · `Leave out`.
- No price estimate.

**G6 · Does the AI decide or suggest (decides Q2).** It only suggests. The suggested fix is the filled button, and the other fixes are text buttons. Rows with the same reason are grouped, so one click settles them all. There is no "Accept all".

**G12 · The Sketcher can't open a file.** Give it one read tool: the text copy of a file in this agent (`memory.readCopy`).
- If the file has text, it answers from it.
- If the file is still in the run: `I don't have session-3.mp4's text yet. It's 4 of 19 in the run.`
- If the file was left out: `You left session-3.mp4 out, so I haven't read it.`
- If reading fails: `I couldn't open that file's text.`
- It never makes up a file's content.

**G18 · Re-scan and changed originals (decides Re-scan, closes W1).**
- When the page opens, originals whose size or modified time changed go back into the Knowledge run on their own. The line reads `Reading 2 changed files…`, and when it's done the page goes back to rest with no line.
- If a new version gives no text, the old text stays. The row gets a quiet note: `No text in the new version · keeping the old one`, with the text buttons `Read with Claude` · `Leave out`. It doesn't block the gate and asks for no click.

**G22 · Rows are keyed by file name (new).** Key rows by full path. Only when two names are the same, each row shows its folder in quiet text: `notes.pdf · Module 2`.

**G23 · A failed Add removes its row silently (new).** The row stays: `notes.pdf · Couldn't add it` · `Try again` · `Leave out`. Try again shows `Adding…`. This is a **final cut**: the draft said `Remove`, a second verb for the same act.

**G24 · Left-out rows disappear when the run is done (new).** Keep `song-intro.mp3 · taken out of Knowledge · still on this Mac · Undo`, with the name at 40 %, until the user leaves the page.

**W2 · First use downloads the speech model.**
- While the model downloads, the running line reads `Getting the speech reader ready · about 1 min · only once` · `Stop`, and then it becomes the normal running line. This is a **final cut**: there is no separate plan line any more, and adding the text to the end of the running line would make it wrap.
- If that line wraps at 320 px, first drop `only once`, then shorten it to `Getting speech reader ready`.
- Offline, media rows become problems: `Needs the internet once to get the speech reader` · `Try again` · `Leave out`. Text and PDF files go on without them.

## P2: polish

**G8 · "About 8 min" with no percent bar.**
- No percent bar.
- The time left updates at most once a minute, and goes up only if the new estimate is 20 % or more higher.
- The thin line on the current file always moves.
- **Check:** watch one 1-hour run.

**G9 · After the run, it only says "N of M files learned."** **Final cut: no `Ask it` button.**
- The done line stays `Done · 19 files`.
- On the agent page, the Talk box is always visible under the tabs, so `Ask it` would be a second way to do the same thing.
- On `/new` the agent is still a draft and can't talk.

**G11 · Clicking a fix without reading it.** A doubtful row always shows its first two lines in quotes before its buttons, with no toggle. The gate's first focus goes on the row. **Check:** watch 3 people at the gate.

**G13 · Bad-audio limits were never tested (check).** No UI change. Before ship, run 5 noisy and 5 clean phone recordings, and move the limit if a good talk gets flagged.

**G14 · Czech comes out plainer.** No change now. If a real user complains, swap in Pensieve's czech-whisper. No new option.

**G15 · The model loads again for each file.** Use one transcriber process per run, with the model loaded once. No UI change.

**G17 · Undo of a removed row uses the old build path.** Remove and Undo both go through `POST …/workflows/knowledge`. Files that already have text are skipped, so Undo shows only `Learning…`.

**G19 · Instructions and Skills have no start (decides Skills).** Instructions are part of the G1 card. Skills stays at `Text ready` until Elon's research, with no Skills button.

**G20 · Several sound tracks.** Mix all tracks into one before transcribing. If mixing fails, use the first track and add a quiet note: `Has 2 sound tracks · only the first was read`, with the text button `Leave out`. It doesn't block the gate.

**G21 · Learning shows no count (new).** Show `Learning… 12 of 18` from the step's done and total.

**W3 · The fix-text path has no test.** Add a run-view test: fix the text, save, see `Text ready`, reload, and check it's still there.

**W4 · Parakeet shim.** Call the CLI directly, not through `python -m`. Add a smoke test that transcribes 2 seconds of audio.

**W5 · Untested in WebKit.** Before ship, run every Add, drop and gate path once in the real app.

## Open questions: decisions

| Q | Decision | Why |
|---|---|---|
| Q1 (G5) | Read with Claude is metered as the Sketcher, with one quiet line: `Sends the pages to Claude. Uses your Claude plan.` | One account and one meter, and it's honest about privacy. |
| Q2 (G6) | The AI only suggests. The suggested fix is the filled button, and groups make it 1 click. | The AI makes no decisions on sources. |
| Q3 (G3) | One macOS notification, at the gate or when done, only when the app isn't in front. | Only the system can reach someone who is in another app. |
| Re-scan (G18) | Changed files are re-read automatically when the page opens. If a new version has no text, the old text stays and the row gets a quiet note. | It's the user's own edit, so asking would be a step with no real choice. |
| Skills (G19) | Stays at `Text ready` until Elon's research. No button. | No dead UI. |
| `/new` first (Columbo's assumption) | Treated as true, so G1 is P0. Check the logs after a week. | — |

## Process

- **P-a:** f-three-to-thrive stays `now` until the P0s are built.
- **P-b:** this signed list replaces the open UX sign-off.
- **P-c:** closed by G1.

## Removed in this pass

- The second Add path for media (G2)
- "Not now" (G4)
- The cost number (G5)
- "Accept all" (G6)
- The dock badge, sound and notification setting (G3)
- The percent bar (G8)
- **`Ask it` (G9)**
- The Skills button (G19)
- Hidden first lines (G11)
- The separate Undo build route (G17)
- The blocking row for a changed file (G18)
- The problem row for several sound tracks (G20)
- The separate planned, error and resumed states (G1)
- **`Remove` as a second verb for Leave out (G23)**

## Sign-off

**APPROVED, signed by Eraser, 1 Dec 2026.**

- Every id from G1 to G25 and W1 to W5 has one decided fix, and Q1–Q3, Re-scan and Skills are decided.
- Every cut from my two passes is in Jony's draft at 8b46f05: G1, G2, G3, G4, G7, G16, G18 and G20.
- The 4 final cuts (G9, G10, G23 and W2) were agreed by Jony on 1 Dec and are written in above.
- The common path is 1 step for a clean pile and 4 steps with 2 problem groups. Leaving and coming back costs 0.
- No step that protects consent or money was cut: the G5 quiet line and the G3 permission prompt both stay.

**For Rauno to watch:**
- The W2 line at 320 px.
- Continue staying disabled until every row is decided.
- The 1-hour run check (G8) and the real-file checks (G7, G13), which must happen before ship.
