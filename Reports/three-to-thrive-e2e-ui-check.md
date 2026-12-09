# Three to Thrive: live screens vs. the agreed design

Checked by Jony on 2026-12-09, against `updates/2026-11-30 THREE-TO-THRIVE - OPEN/design-jony.md` (F-sections win where they replace older text) and `cuts-eraser.md`. Code at `032a2e8`.

## How I checked

- **Live app:** I started the real server on port 3506 (`npm install` first, because `unpdf` was missing from the checkout). `/`, `/new`, `/agents/:id` and their scripts all loaded (200). `GET /api/agents` returns `run` on every row, and `GET /api/app` returns `{"app":false}` in a browser.
- **No runs started.** The server reads the person's real agents, one of which has 392 files including videos over 450 MB. Starting a run would have changed their data. Columbo's report (`Reports/three-to-thrive-e2e-check.md`) covers the real runs.
- **No headless browser here.** Playwright isn't installed and I couldn't install it from this seat. So I checked each line of text against the code that builds it (`run-model.js`, `run-view.js`, `run-card.js`, `file-row.js`, `agent-list.js`, `new-agent.html`, `agent-page.html`). I also ran the UI test files that draw those screens in a test DOM: 101 tests, 101 pass, 0 fail.

Owner: **Rauno** = frontend, **Uncle Bob** = server.

## Summary

Most of the design is built as written: the run line, the gate, Stop, Paused with Resume, Lost touch, the Home words and the gate fixes. There are **11 differences**. Five of them are later decisions that contradict this design doc (the doc should be updated, not the app). Six are real fixes, all small: **5 for Rauno, 1 shared by Uncle Bob and Rauno**.

## Differences

| # | Where | Design says | App shows | Owner | Fix |
|---|---|---|---|---|---|
| D1 | Agent page, Knowledge run line while running (`run-model.js` line 217) | F2.1: `Transcribing interview.m4a on this Mac · 5 of 19 · about 6 min left`, and `Reading contract-scan.pdf · 2 of 3` | `5 of 19 · about 6 min left`, with no verb and no file. Only the `/new` Build line names the file. | Rauno | Use the Build's running line (verb + file + `k of n` + time + `· n have no text`) for every workflow, not only when `build` is true. |
| D2 | Run line with a long file name | Names longer than 28 characters are cut in the middle, with the full name in `title` | Shows the full name (`at.name`), so it wraps across lines on the 320 px `/new` menu | Rauno | Add a `middleCut(name, 28)` to the line, and put the full name in `title` on `.run-words` |
| D3 | Leave-out result row on `/new` (`run-view.js` line 15, `OUT`) | `x · taken out · still on this Mac · Undo` on `/new`; `taken out of [where]` only on the agent page | Always `taken out of Knowledge · still on this Mac · Undo`, even for files in Instructions or a skill | Rauno | Build OUT from the row's `where`. With no single place (the `/new` Build), say `taken out · still on this Mac · ` |
| D4 | File row after Undo or Add when the file has no text (`file-row.js` line 55) | `gave no text` is retired (E2/E4); the row says `No text · [why]` | `gave no text` | Rauno | Show `No text · ` + `whyOf(r.reason)`, with the `fail` dot |
| D5 | Agent page sticky run line (`agent-page.html` line 135) | F1.2: a 1 px `--line` rule under it once the page is scrolled | Sticky and solid, but no rule | Rauno | Toggle a `.scrolled` class on scroll, with `border-bottom: 1px solid var(--line)` |
| D6 | Left-out rows for unreadable documents (`WHY` in `run-model.js`, `marks.mjs`) | The `No text · [why]` pattern; E2: no `left out` wording | `Couldn't open it · left out` and `Couldn't read this Pages file · left out · Export it as PDF and drop it here`. The `.key` line already reads `Can't read .key files yet · still on this Mac`. | Uncle Bob (marks.mjs), Rauno (WHY copy; a test keeps the two the same) | Drop `· left out`, since the dimmed name already shows it. Use `Couldn't open it · still on this Mac` and `Couldn't read this Pages file · export it as PDF and drop it here` |

### Differences that are later decisions (update the design doc, not the app)

| # | Where | design-jony.md says | App shows (and the decision behind it) | Fix |
|---|---|---|---|---|
| L1 | `/new` run spot placement (`new-agent.html` lines 280–287, 455–459) | F1.1: inside `#menu > header` after `#name`, sticky | Wide window: fixed on the firefly field's top edge, level with the name. Below 640 px: under `#name`. This follows `design/firefly-progress.md` §2 (2026-12-01, newer). | Jony: amend F1.1 to point to firefly-progress §2 |
| L2 | Done line (`run-model.js` line 235) | F2.1: `Done · 18 files` for every workflow, kept until the page is left | No `Done` line. A line only if files had no text (`n had no text`); the chat says `Agent built`. This is one-card-build Q-4. | Jony: amend F2.1 and §3.1. Eraser: check the double path is really gone. |
| L3 | Building, Instructions | `Writing the instructions…`, with no button | `Writing Instructions · 4 files` with Stop. This comes from build-moment (the one Build writes Instructions, Knowledge and Skills). | Jony: amend the §3.1 and F2.1 rows |
| L4 | Skills done | `Text ready · 4 files` | Not shown. Skills now end inside the one Build. | Jony: strike the row |
| L5 | Read with Claude cost line and error (`run-view.js` lines 9 and 14) | `Sends this PDF to Claude and uses tokens, for this file only`; error `Couldn't reach Claude. Try again.` | `Sends the pages to Claude. Uses your Claude plan.`; error `Claude couldn’t read it`, with `Try again` and `Leave out` (G5) | Jony: update §4 strings to the G5 copy |

## Matches

**F2.1 run line**
- Planned: `19 files · 12 to transcribe, about 8 min · on this Mac` + Stop; `4 files · on this Mac`; `· 2 it can't read`. Matches.
- `/new` Build running: `Transcribing x on this Mac · 5 of 19 · about 6 min left · 1 has no text`. Matches (see D1 for the agent page).
- `Waiting for [Name]'s files · then about 8 min`. Matches.
- `Stopping…` with the same button blank and `aria-disabled`, keeping focus. Matches.
- `Paused · 5 of 19 have text` + Resume; `· x starts over` only when more than 60 s was cut; `· [plain message]` (server message, never an exception). Matches.
- Gate: `2 need you · 17 have text` + Continue (`aria-disabled`, not `disabled`; a click jumps to the first fix). The words `2 need you` are a click target only, with no role and no tabindex. Matches.
- `All set · 18 have text, 1 taken out`. Matches.
- `Merging…` and `Learning… 12 of 18`, with no button. Matches.
- Time words: `about 8 min`, `about 1 h 10 min`, `less than a minute`, `almost done`. Never seconds. Changes at most once a minute, and goes up only by 20 % or more. Matches.

**F1.1 and F1.2 structure**
- `section.run` (`aria-label="Run"`, `hidden` while idle) holds `p.run-line` (`role=status`, `aria-live=polite`), `div.run-time` (`aria-hidden`, 2 px, 4 px dot that breathes only while transcribing, still under reduced motion) and `ul.rows` (max 192 px = 6 × 32, scrolls). Matches.
- `#sketcher-log` gets no run card, and the handle always says `Sketcher`. Matches.
- Agent page: the section sits in the header after `#desc`, above the tabs, sticky with `top: 0` and a solid background. The gate rows stay in RAG files. Opening a page at the gate selects DNA. Matches (D5 aside).

**F1.3 Home rows**
- The word replaces the description, in `--text`: `Transcribing…`, `Reading…`, `Waiting…`, `Paused`, `n need you`, `Learning…`. No buttons. Matches.
- Asked every 5 s, only while visible. Matches.
- Live: `GET /api/agents` carries `run` (null when idle). Matches.

**F3 and F4.3**
- One button per state: Stop → Stopping… → Resume in the same element, and focus stays. Matches.
- When the stream drops, the line stays as it was and the page rejoins: a GET at once, then after 1, 2, 4 and 8 s, then every 10 s. After 30 s: `Lost touch with the run · trying again`, with no button. After 2 min: `Paused · k of n have text` + Resume. A run that ended while the stream was down shows as done. Matches.

**§3.3 row states**
- `Waiting`, `Reading…`, `Transcribing · about [t] left` (with a bar), `Text ready`. Matches.
- `Needs a look · [why]` (dot `#E8C872`) and `No text · [why]` (dot and text `#F2A08C`). Matches.
- `Using it…`, `Leaving out…`, `Reading with Claude…`, and `Learning…` (on put-back). Matches.

**§3.4 the 13 why-lines**
- All 13 are word for word as in the design, and a test keeps them equal to the server's `whyOf`. Matches.
- New since the design: `Needs the internet once to get the speech reader` (W2) fits the pattern.

**§4 gate**
- Problem rows move to the top, failed first. Each is `li.file-row.problem`, `role=group`, labelled `[name], [mark], [why]`. Remove is hidden (E1). Matches.
- The start of the text shows in `<q>`, clamped to 3 lines. Matches.
- Fixes come in the order Use it / Read with Claude / Leave out / Fix text (last and quiet). `Try again` (W2) comes first only for offline speech. Matches.
- Accessible names: `Use it: x`, `Leave out x`, `Fix text of x`, `Read x with Claude`. Matches.
- The no-transcriber files form one row, `12 audio and video files`, with one Leave out (E3). Matches.
- Use it → `· used · Undo`. Fix text → `· your text · Fix text`, with placeholder `Paste the text of [name]`. A decision that fails says `Couldn’t change it. Try again.`. Read with Claude that works → `Text ready`, with no light (E4). Matches.
- First focus at the gate goes to the first problem row (G11). Matches.

**cuts-eraser.md**
- No second list and no Show button. No run card in the log. No run state on the handle. The `need you` words aren't a tab stop. No `earlier` wording. No double paths came back, apart from L2 and D6 above.

## Couldn't check

| Item | Why |
|---|---|
| F5/B13: the Mac `/new` circle opens one Mac dialog for files and folders | It needs the Tauri app window. A browser gets `{"app":false}` and keeps its folder picker (checked live). The code is right: `POST /api/pick-files {folders:true}`, an empty pick acts like a cancel, and the picks go to `intake.takePaths`. Someone needs to click it once in the installed app. |
| How things look on screen (wrapping at 320 px, sticky behaviour while scrolling, the colours as drawn) | There's no browser to render pages here. These are checked against the CSS rules only. |
| E5: running again with nothing changed skips the builder | This is server behaviour, and it needs a real run. It belongs in Columbo's report. |
| Every real server message on a Paused line is plain words | Only the tested messages were checked, and the client shows the server's message word for word. |
