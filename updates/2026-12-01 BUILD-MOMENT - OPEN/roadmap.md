# Build moment: roadmap

Jony, 2026-12-01. Spec: `design/build-moment.md` (called **BM**). Sources: `Reports/build-moment-behaviours.md`,
`Reports/build-moment-magic.md`. Builders: **Uncle Bob** (server, data), **Rauno** (UI).

**Goal:** nothing is transcribed until the user presses Build. Then there's one calm build with one Stop/Resume that
survives closing the app.

**Rules for every phase**
- Build the phases in order. Each phase ships on its own, with `npm test` green and Start opening the newest app.
- Each test checks what the eye sees (DOM or pixels in an offscreen headless browser, Playwright Chrome/WebKit against
  the served page). Never capture the real screen. Fake streams and a mock engine, never real Claude.
- Old checks that ask for the old behaviour (processing on drop, `Done ·`, the run card) are rewritten to check the
  opposite, not deleted.

---

## P1. Linking only: no processing on drop

**Build:** a drop or pick only records file entries on the draft (`path, size, kind, category: null`). It doesn't
transcribe, read, extract text or call the engine. Flies are born in the meadow at `waiting` and never breathe. Same path
twice = one fly. Unusable kinds aren't born, and the Sketcher names them in one line. The run spot shows
`[n] files · waiting for Build` with no button. Rename the menu title `System prompt` → `Instructions` (BM §1, W-H).
BM §2.

**Tests**
1. Server unit test: after `POST` of 40 entries, no transcriber, reader or engine function is called (spies), and the
   draft holds 40 files with `category: null`.
2. Dropping the same 40 again leaves 40 files and 40 flies.
3. Headless: after a drop, for 30 s no fly breathes, no fly has a halo (pixels), and `section.run` reads exactly
   `40 files · waiting for Build` with no visible button.
4. `.exe` and `.zip` are not born as flies, and the Sketcher log has one line naming them.
5. The `/new` menu reads `Instructions`, and no visible `System prompt` text is left on `/new`.
6. Rewritten old check: the FP "Drop read → Stop" row now expects no `Stop` and no Planned line.

## P2. Sorting, the Build card, and user-only start

**Build:** the Sketcher's `link(paths, category)` tool and hand taps set each file's category. A linked fly flies to its
roost with today's tap flight. Hand moves set `byHand` and the AI never moves them back. The Build card (BM §4): shown
only on the user's ask or the AI's offer, one live card, live counts, `Not used · they stay put`, time, `on this Mac`
(or `on this Mac, then Claude`, per Q-A), one `Build`. Pressed → record line `Started [time] · [n] files`.
`POST /api/agents/:id/build` creates the `BuildState` (BM §11.2) and is only reachable from the client click.

**Tests**
1. A mock engine turn calling `link([...], 'knowledge')` moves those flies into the Knowledge roost (DOM position inside
   the section), and the meadow keeps only unlinked ones.
2. After a hand move, a later `link` for that file is refused (the server keeps the hand choice), and the fly doesn't move.
3. The card shows one row per non-empty category with the right counts, `Not used` with its count, the time, `on this Mac`
   and exactly one `button`, `Build`.
4. Asking twice leaves exactly one card with a button. The older one reads `Replaced below`.
5. Linking a file while the card is open updates its count in place.
6. **The AI can never start a build:** a mock engine that sends every tool and event it has (incl. its `build` key and
   text "Building now", "start the build") leaves `GET …/build` with no build. The `build` key's only effect is a
   `build-card` event; no engine tool reaches `POST …/build`. Only a click on `Build` creates one (Eraser X8).
7. A double click on `Build` creates one build; the second POST answers 409.
8. Sketcher offer text in the mock never contains "Starting", "Shall I start", "Building…" (lint over the prompt's
   offer templates).
9. With 0 linked files no card shows, and the Sketcher says `Link at least one file first.` (BM §4.2).
10. After the Sketcher's first sorting turn that links ≥ 1 file, the card is in the log with no extra user message (Eraser X5).

## P3. The build pipeline per category

**Build:** the server runs the build: per file `queued → transcribing → merging`, then per category merge → write, then
`done` for its files; `failed` files are left out and the build goes on. Saves every transcript and every written
category text as it finishes. Persists `BuildState` on every change (atomic). Stream events per BM §11.4 (`file`,
`category`, `paused`, `built`). Mid-build drops are stored on the draft but never join `files`.

**Tests**
1. Unit: a 5-file build (3 Knowledge, 1 Instructions, 1 Skills) with a fake transcriber walks each file through
   `queued → transcribing → merging → done` in that order, and `finishedAt` is set only after all three categories are written.
2. A failing file ends `failed`; the others still finish; `finishedAt` is set.
3. Instructions can be `written` while Knowledge still transcribes (category events out of order are accepted).
4. The persisted file on disk always parses and matches the last event sent (check after each event).
5. A file dropped mid-build is not in `build.files` and is on the draft with its own category or `null`.
6. Unused (meadow) files are never transcribed (spy).
7. `message` on an error is plain words (no stack, no exception class name).
8. Before Build, the engine prompt holds file names and kinds only, never file text (spy on the prompt; W-K, BM §13).

## P4. One Stop/Resume that survives a restart

**Build:** the run spot's one button (FP §2.1/§2.2): `Stop` while building, blank while stopping, `Resume` when paused.
`POST …/build/stop`, `…/build/resume`. On app start, any unfinished build is set `paused: true` before the first GET.
Resume redoes only `queued` and the `cut` file. Reopen draws Paused before the first frame, one ≤ 200 ms fade, no replays,
no Build card (BM §6, §7). No confirm on quit.

**Tests**
1. Stop → `Stopping…` within 100 ms (button blank, focus kept, keyboard focus ring drawn, a second click sends nothing) →
   `Paused · k of n have text …` with `Resume` at the same x/y (±2 px), focus on it.
2. Kill the server process mid-build (after 2 of 5 files have text, one transcribing), start it again: GET answers
   `paused: true`, those 2 files are still `merging`/`done`, their transcripts are on disk, and the cut file is `cut`.
3. Reopen `/new` after that restart: the first painted frame already shows `Resume`, the lock words, and the 2 lit flies
   in their roost; no light-in, no blink, and no `.card` with a `Build` button in the log.
4. Resume → `Stop` within 100 ms; no fly breathes before the server's first `file … transcribing`; the 2 done files are
   never sent to the transcriber again (spy).
5. Written roosts don't change light (pixels) across Stop, Paused and Resume.
6. Quitting the Mac app mid-build shows no sheet (Tauri close handler has no confirm path for builds).
7. There's exactly one Stop/Resume element on `/new` at every state and width (no `button` with `Stop` in the card or chat).
8. On Home, a paused draft's row reads `Paused`; clicking it opens `/new` already Paused with `Resume` in the run spot (2 clicks, BM §7).

## P5. The build visual and the `Done` replacement

**Build:** roost phases (BM §5): filling, syncing (shared `breathAt` pulse, cluster size unchanged), written (steady
glow + `written` text). No call blink on Build (Eraser X1). Run spot lines from BM §5 (Paused names no written roost,
X4). The finish (BM §8): `Built · n files` (E4 kept), roosts `written`, Create brightens once; no All lit (X2). Remove
`Done ·` from `/new`. Reduced motion per BM §12.

**Tests**
1. From the click until the first `file … transcribing` event, no fly's measured light changes (no call blink, X1).
2. While a category merges, its roost's flies change light at least twice in any 10 s, together (peaks within 100 ms
   of each other and of the heartbeat dot). The cluster's drawn size stays the same (±2 px), and the section shows no
   `writing…` text; the run line reads `Writing [Category] · n files` (X3, X6).
3. A written roost shows `written` as real text and doesn't change for 10 s.
4. Greyscale screenshot mid-build: a filling, a syncing and a written roost are three distinct looks; and waiting <
   filling < syncing < written by measured light.
5. On a live finish the line reads `Built · [n] files` (+ `· 1 had no text`) with no button, and no fly's halo
   changes after the last roost is written (no All lit, X2); on reopen of a built draft there's no run spot and every
   built roost shows `written`.
6. No `Done ·` text anywhere on `/new` in any state (DOM text search over a full fake build).
7. Reduce Motion: no tweens; link flights snap; a syncing roost still changes light at least twice in 10 s.
8. `written` and the run line pass 4.5:1 contrast.
9. The Paused line never names a written category (no `written` in `section.run`), live and on reopen (X4).

## P6. Chat and Create locked until finished

**Build:** from the click on `Build` until `finishedAt`, including Paused and after a reopen: chat box takes no typing,
no caret, border at full contrast, send hidden, placeholder = the lock line; Create `aria-disabled`, label .45, `after the
build`. Mid-build drops wait (`· n wait for the next build`). Taps on flies do nothing. Unlock in the same frame as the
server's `built`, Create brightens once (BM §8, §9).

**Tests**
1. In the click's frame (≤ 100 ms): card button gone, run spot shows `Stop`, chat shows
   `Chat rests while [Name] is built · back when it's done`, Create shows `after the build`.
2. During a build and while Paused: typing into the chat box changes nothing, no send button is visible, the border's
   contrast is unchanged from normal, and no dot or pulse is inside the box (pixels).
3. Paused shows `Chat rests until the build is finished · Resume above the fireflies`, also on a reopen's first frame.
4. Create during a build is focusable, has `aria-disabled="true"`, and a click sends no request (network log).
5. Chat accepts typing and Create loses `aria-disabled` in the **same frame** as the `built` event, never before (fake
   stream with a delayed `built` after every category is written).
6. A drop during a build adds a `waiting` fly in the meadow that never blinks or kindles, the line adds
   `· 1 wait for the next build`, and `build.files` is unchanged.
7. Taps on flies during a build send no move request.
8. A stuck phase (fake stream goes silent) shows `Lost touch with the build · trying again`, then Paused with `Resume`
   after 2 min; locks keep their words throughout and are never left on after `built`.
9. Lock lines pass 4.5:1; the chat box has `aria-readonly` and `aria-describedby` pointing at the lock line.

---

## People checks (roadmap, not build gates)

- After a drop, asked "is it working on your files right now?", the person says no, it's waiting for them (W-A).
- At the card, the person says how long, where it runs and that it can stop, within 5 s (B4).
- Mid-build, asked "where did your files go?", the person points at the roosts (B3/B6).
- Paused, asked "is it finished?", they say no. After Built, they say yes without reading a banner (W-B, B11).
- B15: does anyone need to re-sort while Paused? If yes, revisit BM §13.

## Open items

- **Q-A** (Uncle Bob, before P2): does merging call Claude? Decides the card's `on this Mac` wording.
- ~~⚑ E1, E4, E6~~ decided by Eraser (`Reports/build-moment-signoff.md`): E1 cut, E4 `Built` kept, E6 pulse kept
  without the tightening.
- **Routes** (Uncle Bob): the UI uses `/api/agents/:id/build` as built on the backend branch (Eraser X7). Confirm whether
  Resume is `…/build/resume` or `POST …/build` on a paused build before P4.
