# Three to Thrive: how a workflow starts, shows progress and shows problems (Jony)

Jony, 30 Nov 2026. For the builders of Phases 6–8 in `update v1.md`, then Eraser (`cuts-eraser.md`).
Built on `Reports/three-to-thrive-behaviours.md` (Columbo, behaviours 1–17, D1–D5) and
`Reports/three-to-thrive-transformers.md` (Elon). It uses the look and pieces already on main:
`design/profile-dna-switch.md` (row verbs, Undo line, inline field, `lightOnce`) and the tokens in
`agent-page.html` (`--text #E6EEE8`, `--quiet #8C9A90`, `--line`, `--fly #D8F26A`, error `#F2A08C`).

---

## 0. The user goal, and what I removed

**Goal (Columbo):** *"Take everything I have and make the agent know it. Tell me only what needs me."*
User model goal 1 (give it my stuff, one gesture) and goal 2 (see what it took without logs).

**The no-buttons test.** With every control gone, the user wants three things: to see it really started,
to know when it will be done, and to hear only about the files that need them. So the fastest path is:
**drop → it runs → it stops only if a file needs a choice → one click per problem → Continue.**
Everything below is that path and nothing else.

| Removed | Why |
|---|---|
| **A Start button after the drop** | Dropping *is* the intent (D1). A second step for the same wish. The plan line shows at once, and `Stop` covers the wrong-folder case (behaviour 13, 5/3) without slowing everyone else. |
| **Picking only part of a big pile before starting** (roadmap open question) | The plan line gives the time before anything is spent. `Stop` keeps what's done, and `Leave out` exists at the gate. A picker would add a screen for a rare case. |
| **A separate run screen, upload screen or queue window** | The run shows where the files were given: the RAG files part on the agent page, or a card in the Sketcher log on `/new`. No new place to learn. |
| **Three different gates** | One component, `run-view.js`, in both homes. Same words, same order, same keys (roadmap: one way to do each thing). |
| **Per-file Stop / Retry** | One `Stop` for the run. A retry can't fix a broken file, so it would be a dishonest button (Eraser's earlier "Try again only where it can work"). The one case a retry can fix, a timeout, retries by itself (§3.4). |
| **A percent bar for the whole run** | Overall is a count and a time (`5 of 19 · about 6 min left`). Only the file being transcribed gets a thin line, because that's where "is it stuck?" happens (D2). |
| **Two words for "not finished"** ("stopped" by the user vs. app quit vs. error) | One state, **Paused**, with its reason on the line. One action out: Continue. |
| **"Keep" as the fix word** | `Keep` is a finish word in this app (design rule: never reused for something smaller). The fix is **`Use it`**. |
| **A confirm sheet for Read with Claude** | The cost and the cloud are said on the row, next to the button, before the click. The click is the yes (team rule: no "are you sure?" for something that only changes one file). |
| **Showing the start of the text for failed files** | A failed file has no copy (`start: null`). An empty box would only repeat "no text". |
| **A legend for the marks** | Every mark carries its word (`Needs a look`, `No text`). Colour is never the only signal. |
| **A new notification (sound, dock badge)** | Nothing like it exists today and the Mac app shell would need new code. Logged as an open item (§9), not designed in. |
| **Magic** | World rule: no magic on sources, errors or private material. The only light is the existing `lightOnce` when a file is learned (as `Add…` does today). |

---

## 1. Where each workflow starts (a)

No new entry point. Each workflow starts from the gesture that already gives files to that part.

| Workflow | Where | Gesture (exists today) | What starts | Where the run shows |
|---|---|---|---|---|
| **Knowledge** | Agent page → DNA tab → **RAG files** | `Add…` (Finder pick, several files) | `POST …/workflows/knowledge` over the picked files | At the top of the RAG files part, on the RAG rows themselves (§2.1) |
| **Knowledge** | `/new`, when the Sketcher puts dropped files into Knowledge | the drop on `/new` | same route | The run card in the Sketcher log (§2.2) |
| **Instructions** | `/new` | the drop (or a Finder pick) that makes the agent | `POST …/workflows/instructions` over the dropped files | The run card in the Sketcher log |
| **Skills** | `/new` | the Sketcher puts files into a skill | `POST …/workflows/skills` | The run card in the Sketcher log |

**One drop, one run, one gate.** On `/new` a single drop of 19 files makes one run card, whatever
workflow each file feeds. A file becomes text once per agent. If the Sketcher then sends some of those files
on to Knowledge, they are already text and don't stop the user again (see the contract note in §8: one
decision per file, per agent).

**What happens in the first second** (behaviour 3, "watch the first minute"):
1. The rows appear at once with `Waiting`. Files of a kind it can't read (`.docx`, images, `.epub`) appear
   **already marked** `No text · Not a kind of file it can read`. They're never dropped silently and never found
   out about only at the end.
2. The `plan` event fills the **status line** (§3.1): `19 files · 12 to transcribe, about 8 min · on this Mac`.
3. The first file goes to `Reading…` or `Transcribing`.

**More files during a run** (behaviour 10): a new pick or drop joins the same run. The new rows are added at
the end with `Waiting`, and the status line counts again. There is never a second run for the same agent.

**Run again with nothing changed** (behaviour 17): if no file in the workflow's feed changed since its last
build (same set, same size or hash, same decisions, same target workflow and agent), **the builder is
skipped**. The status line goes from the plan straight to the done state. Nothing is read or built again, and
there's no new string (Eraser E5, contract note 7 in §8). If something did change, only the changed files are
read, and the build runs once.

---

## 2. The two homes of the run

One component, `src/server/public/run-view.js`, draws the **status line** and the **file rows' run states**.
It takes `{ host, rowFor(path), stream, get }`, so it doesn't care which home it sits in.

### 2.1 On the agent page (Knowledge)

- The status line is a `<p class="run-line">` at the top of the **RAG files** part, under its `h2`.
- The per-file state goes in the RAG row's note slot, where `Learning…` sits today (`file-row.js`
  `.row-note`). **No second list**: a file name still shows once on the DNA tab (Eraser D1).
- `Add…` stays the last line of the list and works during a run (it adds to the run).
- This replaces today's `Add…` loop in `dna-view.js` (one build per file, with `gave no text`). The run makes
  the copies, the gate replaces `gave no text`, and the build happens once, after Continue.

### 2.2 On `/new` (Instructions, Skills, Knowledge at intake)

- One **run card** in `#sketcher-log`, the same kind of `.card` as the Create card. It holds the status line
  at the top, then the rows (name + state, one line each). It's 320 px wide like the other cards, and the
  rows scroll inside it after 6 rows (`max-height` 6 × 32 px).
- The card stays in the log where it was posted. It's never posted twice: new files join it.
- **The card is the only place run states show on `/new`** (Eraser E6). The belt rows in the sections never
  show `Waiting`, marks or fixes.
- **Card rows have no `Remove`.** The belt's `Remove` stays the one way to take a file off the agent.
- **If the Sketcher panel is closed** when the run reaches the gate, the panel handle shows the status line's
  short form, `2 need you`, in `--text`. It counts only files that need a choice, never files still running.
  One click on the handle opens the panel with the card scrolled so its first problem row is at the top, and
  focus on that row's first fix. While the run is still going, the handle shows nothing new (the ring on `/new`
  already moves). This is the only place the count shows outside the card: no toast and no tab dot (Eraser).

### 2.3 Coming back (D5, behaviour 8)

When either home opens, it calls `GET …/workflows/:name` for the workflows that live there (RAG files:
`knowledge`; `/new`: all three) and draws what it gets **before** listening:

| GET says | What shows |
|---|---|
| `idle` or `done` | Nothing new. RAG rows are at rest. No card. |
| `running` | The status line and every row's state as they are now, then it keeps listening. |
| `stopped` (at the gate) | The gate (§4), with every decision already made shown as made. |
| unfinished (the app quit, or `Stop`) | **Paused** (§3.1), with `Continue`. **It never restarts by itself** (the Mac may be on battery). |

The file that was being transcribed when the app quit shows `Waiting` again. Everything finished keeps its
mark.

---

## 3. Progress (b)

### 3.1 The status line (overall)

One line. 13 px, `--quiet`, `role=status`, `aria-live=polite`. One action at its end at most, as a row verb
(13 px, underline on hover, always visible here because it's the line's purpose).

| State | Text | Action |
|---|---|---|
| **Planned** (from `plan`, before the first file is done) | `19 files · 12 to transcribe, about 8 min · on this Mac` | `Stop` |
| Planned, no audio or video | `4 files · on this Mac` | `Stop` |
| Planned, with files it can't read | `…· 2 it can't read` added to the end | `Stop` |
| **Running** | `5 of 19 · about 6 min left` | `Stop` |
| Running, only reading (no media left) | `17 of 19` | `Stop` |
| **Waiting its turn** (another agent is transcribing; one queue for the app) | `Waiting for [Other name]'s files · then about 8 min` | `Stop` |
| **Paused** (Stop, the app quit, or a stream `error`) | `Paused · 5 of 19 have text` · plus, after an error only: ` · [message]`, where `[message]` is a plain line the server writes (same rule as `whyOf`), **never exception text or a code** (Eraser E7) | `Continue` |
| **At the gate** | `2 need you · 17 have text` (counts down as the user decides) | `Continue` (§4.4) |
| All decided | `All set · 18 have text, 1 taken out` | `Continue` |
| **Building**, Knowledge | `Merging…`, then `Learning… 12 of 18` (from `step` embedding `done/total`) | none |
| Building, Instructions | `Writing the instructions…` | none |
| **Done**, Knowledge | The line goes away. Each newly learned row lights once (`lightOnce`, as `Add…` does today). | — |
| Done, Instructions | The card ends with one line: `Done · 18 files`. The Sketcher's turn goes on as it does today. | — |
| Done, Skills | `Text ready · 4 files` (skills from text come later; this is the honest end) | — |

`no-transcriber` is said once, on its grouped problem row (§4.1), never also on the status line (Eraser E3).

- `on this Mac` shows **only in the plan** (said once: Columbo's privacy watch-out).
- `Stop` → at once, **Paused**. The file being transcribed is stopped, and it starts again on Continue.
  Nothing else is lost, so there's no confirm. Focus moves to `Continue`.
- `Continue` (Paused) = the same `POST …/workflows/:name` again (roadmap: one route).

### 3.2 Time left (long audio)

- Per file: `etaSec` from the stream. Overall: the sum of `etaSec` over files not done, plus 2 s per
  non-media file.
- **Format:** `about 8 min` · `about 1 h 10 min` · under 60 s: `less than a minute` · past the estimate and still
  going: `almost done`. Never a number at or below zero. Never seconds.
- **It never jumps up.** The shown value is `min(last shown, new estimate)`. It only goes up when files are
  added. The text updates at most every 10 s, rounded to the minute.
- Screen readers hear time left at most every 60 s (the live region updates the time less often than the eye
  sees it), and always hear the state changes (gate, paused, done).

### 3.3 Each file's run state

The state shows after the name, in the row's note slot, 13 px.

| Step (`file` event) | Text | Look |
|---|---|---|
| `waiting` | `Waiting` | `--quiet` |
| `reading` (PDF, text) | `Reading…` | `--quiet` |
| `transcribing` | `Transcribing · about 4 min left` (same format as §3.2, from this file's `etaSec`) | `--text`. Plus the **time line** (below). |
| `done`, ok | `Text ready` | `--quiet` |
| `done`, doubtful | `Needs a look · [why]` | 6 px dot before the name in `--doubt`, words in `--text` |
| `done`, failed | `No text · [why]` | 6 px dot in `#F2A08C`, words in `#F2A08C` |
| leaving out / using / reading with Claude | `Leaving out…` · `Using it…` · `Reading with Claude…` | `--quiet` |
| after Continue, Knowledge | `Learning…` (existing word), then the note clears and the name lights once | — |

- **New token:** `--doubt: #E8C872` (a warm, quiet amber; ≥ 7:1 on the page background). It's used only for
  the doubtful dot.
- **Time line** (the transcribing row only): 2 px high, the row's full width, at the bottom edge,
  `--fly` at 50 % opacity on `--line`. Width = `elapsed ÷ etaSec`, **capped at 95 %** until the file is done,
  then it's removed. It moves by width steps once a second, with no transition. It's the same under Reduce
  Motion (a state, not an animation). This line is what makes a 70-minute video look alive, not frozen
  (D2).
- **Order** stays the queue order while running. Nothing moves while the user watches. At the gate, problem
  rows move to the top once (§4.1).
- Problems found during the run show on their row at once (`Needs a look · …` / `No text · …`), but the gate
  opens only at the end: one stop, not many (D2).

### 3.4 What the marks say (`whyOf`, the most-read text in this feature)

These are the exact strings for `marks.mjs` `whyOf(reason)`. Each one says what was found, never a code. One
sentence, no full stop.

| Reason | Level | `whyOf` | Fixes offered |
|---|---|---|---|
| `no-transcriber` | failed | `The transcriber isn't on this Mac` | Leave out (one, for the grouped row, §4.1) |
| `unreadable-media` | failed | `This file can't be played · another copy of it may work` | Leave out · Fix text |
| `no-audio` | failed | `No sound in this video` | Leave out · Fix text |
| `transcribe-timeout` | failed | `Took too long twice and was stopped` | Leave out · Fix text |
| `empty` | failed | `No words in it` | Leave out · Fix text |
| `scanned-pdf` | failed | `Pictures of pages, no text in them` | Read with Claude · Leave out · Fix text |
| `unreadable-pdf` | failed | `This PDF is locked or broken · an unlocked copy may work` | Leave out · Fix text |
| `binary` | failed | `Not a kind of file it can read · save it as PDF or text` | Leave out · Fix text |
| `little-speech` | doubtful | `Very little speech: mostly music or silence` | Use it · Leave out · Fix text |
| `low-confidence` | doubtful | `Hard to make out: maybe another language or poor sound` | Use it · Leave out · Fix text |
| `partly-scanned` | doubtful | `Some pages are pictures, their text is missing` | Use it · Read with Claude · Leave out · Fix text |
| `garbled-pdf` | doubtful | `Some text came out as junk` | Use it · Leave out · Fix text |
| `bad-encoding` | doubtful | `Some letters came out wrong` | Use it · Leave out · Fix text |

For every row the next step sits right beside the line, in its fixes. The `· …` endings tell the user what they
can do outside the app, and only where a fix is out there.

`transcribe-timeout` is the one failure that a second try can fix, and a local try costs nothing. So the run
**retries it once by itself, at once** (it goes to the back of the queue, and the row says `Waiting` again).
Only a second timeout becomes a problem row (Eraser). A passing hiccup never reaches the user.

---

## 4. Problems and the gate (c, d)

### 4.1 What the gate looks like

When the stream sends `problems`, the run stops. In one step, with no motion:
- The **problem rows move to the top** of their list (RAG files, or the run card), **failed first, then
  doubtful**, each group in queue order.
- Each problem row opens to show its full content (below). Ok rows stay one line with `Text ready`.
- The status line says `2 need you · 17 have text` with `Continue` at its end.
- Focus moves to the first fix of the first problem row (only if focus was in this part or card, or on the
  body; never stolen from a text field the user is typing in).

**One problem row** (a `li.file-row.problem`, 12 px gap between its lines, 16 px left inset for lines 2–4):

```
● tax-workbook.pdf   No text · Pictures of pages, no text in them        ← line 1: dot, name, mark, why
  “Chapter 1  Wor  k  sheet …”                                            ← line 2: start of text (only if any)
  Read with Claude   Leave out   Fix text                                  ← line 3: the fixes
  Sends this PDF to Claude and uses tokens, for this file only            ← line 4: only with Read with Claude
```

- **Line 1:** the dot, the name (`--text`), then the mark and the why in the colours of §3.3. Shown name: the
  user's file name (`tax-workbook.pdf`). The export names (`_transcript.md`) don't show here.
- **Line 2, the start of the text:** `Problem.start`, at most 3 lines (`-webkit-line-clamp: 3`), 13 px,
  `--quiet`, in typographic quotes, with a 1 px `--line` rule on its left. Line breaks in the copy show as a
  space. The `[mm:ss]` stamp and the `# … — transcript` header are cut off the front, so it starts with the
  words. Not drawn when `start` is null.
- **Line 3, the fixes:** the row verbs from §3.4, in that order, 13 px, `--text`, at least 28 px high,
  always visible (not on hover, because here they're the point). `Fix text` is last and `--quiet`, because
  it's rare (behaviour 15, 4/2). Accessible names include the file: `Use it: song-intro.mp3`,
  `Leave out tax-workbook.pdf`, `Fix text of tax-workbook.pdf`, `Read tax-workbook.pdf with Claude`.
- **Line 4:** only on rows that offer Read with Claude. It's always shown, so the cost and the cloud are known
  before the click (D4).
- **While a row is a problem row, its own `Remove` is hidden** (Eraser E1). The fixes are its only verbs.

**The transcriber missing (`no-transcriber`) is one grouped row, not one per file** (Eraser E3):

```
● 12 audio and video files   No text · The transcriber isn't on this Mac
  Leave out
```

- One `Leave out` takes out all of them, and one `Undo` brings all of them back. There's no `Fix text` on the
  group (it's rare; after Undo the files are normal rows again, and each one can be fixed by hand there).
- It counts as **one** in `[n] need you`. 12 clicks become 1.

### 4.2 The fixes, and their states

| Fix | Press | While | Done (row collapses to one line) | Failed call |
|---|---|---|---|---|
| **Use it** (doubtful) | `POST …/sources/decide {path, fix:"keep"}` | `Using it…` | `● song-intro.mp3 · used · Undo` (dot stays `--doubt`; `kept: <reason>` is the server's note) | Row back as it was, plus `Couldn't change it. Try again.` (`#F2A08C`, `role=alert`) |
| **Leave out** (both) | `POST …/sources/decide {path, fix:"leave-out"}` | `Leaving out…` | The existing take-out line (Eraser E1): `song-intro.mp3 · taken out of [where] · still on this Mac · Undo`, the name at 40 %, as a state. `[where]` = `Knowledge` on the agent page; in the `/new` card, the card's workflow, or just `taken out · still on this Mac · Undo` when one drop feeds several. | as above |
| **Fix text** (both) | opens the inline field (below) | — | `● notes.txt · your text · Fix text` | `Couldn't save. Try again.` (the inline field's own line) |
| **Read with Claude** (`scanned-pdf`, `partly-scanned`) | `POST …/sources/decide {path, fix:"read-with-claude"}` | `Reading with Claude…` (one row, no time; it's one call) | Good: `tax-workbook.pdf · Text ready`, and the row collapses. **No light here** (Eraser E4): it lights once, like every file, when it's learned after Continue. Still a problem: the row stays open with its **new** reason, and Read with Claude isn't offered a second time | `Couldn't reach Claude. Try again.`; the row stays as it was and the button stays |

- **Undo** (Use it, Leave out) = `POST …/sources/decide {path, fix:"undo"}`. The row opens again as an
  undecided problem, in the same place. Undo stays until Continue (any number of rows can be undone, because
  nothing is final before Continue).
- **Fix text:** the existing `inline-field.js`, multi-line, opens under line 1 in place of lines 2–4.
  Doubtful: prefilled with the whole copy. Failed: empty, placeholder `Paste the text of [name]`. ⌘Enter or
  clicking away saves (`adjustSource {text}`), and Esc closes it unchanged. An empty save doesn't save. A
  saved fix can be fixed again with the same `Fix text`.
- **After each decision** focus moves to the first fix of the next undecided row. After the last one, it
  moves to `Continue`.
- Decided rows stay at the top, collapsed, until Continue. Then they take their normal places.

### 4.3 When the Sketcher decides

The Sketcher may answer `{"decide": {...}}` with `keep` or `leave-out` (roadmap). On the row:
- `● song-intro.mp3 · used by the Sketcher · Undo` / `… · taken out by the Sketcher · still on this Mac · Undo`.
- The Sketcher's own line in the chat says why, in its words (one line, e.g. *"I used song-intro.mp3: it's
  music for the first minute, then clear speech."*). Those words are the Sketcher's, not a fixed string.
- A row the user decided is never changed by the Sketcher (hand edits win). A row the user Undid after the
  Sketcher decided counts as the user's (undecided by hand), and the Sketcher leaves it alone.
- The Sketcher never presses Read with Claude or Fix text.
- On the agent page there's no Sketcher, so there are no AI decisions there unless the Sketcher made them on
  `/new` earlier (they show the same way).

### 4.4 Continue

- **One primary action:** `Continue`, at the end of the status line. It's the only `--fly`-coloured word in
  the part while the gate is open (13 px, weight 600).
- **Can't continue yet** (a failed file or an undecided doubtful file is left): the line says what's left
  (`2 need you`). `Continue` is still shown with `aria-disabled="true"` at `--quiet`. Pressing it doesn't fail
  silently: focus jumps to the first fix of the first undecided row. It's never greyed out without a reason.
- **Can continue:** `All set · 18 have text, 1 taken out` · `Continue` in `--fly`. Press → the same
  `POST …/workflows/:name` → building (§3.1).
- After Continue, a left-out file is a normal taken-out row (the same `taken out … · still on this Mac · Undo`
  line it had at the gate). There is no second state for it.

### 4.5 Keyboard and screen reader

- Tab order inside the part or card: the status line action → each problem row's fixes, top to bottom →
  the other rows' verbs.
- Every fix is a `<button>`. The problem row is a `role=group` named `[name], [mark], [why]`.
- When the gate opens, the live region says `[n] need you`. When all is decided: `All set`.
- Reduce Motion: nothing here moves anyway. The only light (`lightOnce` on learned rows) is skipped, as
  today.
- Contrast: `--quiet` on the page background is used only for secondary text ≥ 13 px. `#F2A08C`, `--doubt`
  and `--fly` are all ≥ 4.5:1.

---

## 5. The whole flow, step by step (the common case)

19 files dropped on `/new`, 2 problems (behaviours 2, 3, 1, 4, 5, 6):

1. Drop the folder. **(1 gesture)**
2. The card shows `19 files · 12 to transcribe, about 8 min · on this Mac`, and the first row moves. The user
   leaves.
3. They come back (even after quitting the app). The card is at the gate: `2 need you · 17 have text`, with the
   two problems on top.
4. `Use it` on the doubtful one. **(1 click)**
5. `Leave out` on the failed one. **(1 click)** Focus is now on `Continue`.
6. `Continue`. **(1 click)** → `Writing the instructions…` → `Done · 18 files`.

**4 actions for 19 files with 2 problems. 1 action for a clean pile (the drop).** A scanned PDF read with
Claude adds 1 click.

---

## 6. Checked against the user model and behaviours

| Design | Goal | Behaviour |
|---|---|---|
| Drop starts it, plan line at once, unreadable kinds marked at once | 1 | 2, 3, 9, 12 |
| Status line with count and time, time line on the long file, `Waiting for [Name]'s files` | 2 | 1, 3 |
| The run belongs to the app: GET on open, Paused never restarts by itself | 2 | 1, 8 |
| Problems on top, two distinct marks with words, `whyOf` lines, start of text | 2 | 4 |
| One-click fixes, Undo, Continue says what's left | 3 | 5, 6, 15 |
| Read with Claude with the cost line | 3 | 11 |
| Sketcher decisions shown on the row, hand wins | 3 | 7 |
| Stop → Paused, nothing lost | 1 | 13 |
| New files join the run | 1 | 10 |
| One decision per file per agent | 1 | 14 |
| Run again with nothing changed = the builder is skipped | 1 | 17 |

Nothing in this design is without a goal.

**New assumptions (guesses, check them):**
- `Use it` reads as "keep this doubtful copy". *Check:* show the gate to 3 first users and ask what Use it
  will do.
- The time line on one row is enough to stop "is it stuck?" on a 70-minute file. *Check:* watch whether
  anyone presses Stop on a long file that's working.
- People leave and come back without a notification. *Check:* ask first users how they knew it had finished.

---

## 7. Words (add to §6 of `updates/2026-11-25 FULL-UX - OPEN/magic-merlin.md`)

- **New labels (verbs):** `Use it` · `Leave out` · `Fix text` · `Read with Claude` · `Continue` · `Stop`.
- **New microcopy:** `[n] files · [m] to transcribe, about [t] · on this Mac` · `[n] it can't read` ·
  `[k] of [n] · about [t] left` · `Waiting for [Name]'s files · then about [t]` · `Paused · [k] of [n] have text` ·
  `[n] need you · [m] have text` · `All set · [m] have text, [l] taken out` · `Merging…` ·
  `Writing the instructions…` · `Done · [n] files` · `Text ready` · `Text ready · [n] files` · `Waiting` ·
  `Reading…` · `Transcribing · about [t] left` · `less than a minute` · `almost done` · `Needs a look` ·
  `No text` · the 13 `whyOf` lines in §3.4 · `Using it…` · `Leaving out…` ·
  `Reading with Claude…` · `used` · `used by the Sketcher` · `taken out by the Sketcher` ·
  `[n] audio and video files` (the grouped row) ·
  `your text` · `Paste the text of [name]` · `Sends this PDF to Claude and uses tokens, for this file only` ·
  `Couldn't reach Claude. Try again.` · `[n] need you` (handle).
- **Reused:** `Learning…` · `Undo` · `taken out of [where]` · `still on this Mac` · `Couldn't change it. Try again.` ·
  `Couldn't save. Try again.` · `Add…`.
- **Retired:** `gave no text` (the gate's marks replace it; `file-row.js` stops using it).

---

## 8. Contract notes for the builders (things this design needs from Phase 4)

1. **One decision per file, per agent** (not per workflow). A file the user left out on `/new` is left out
   of Knowledge too, so one pile never stops the user twice. The roadmap says "leaves this workflow's feed".
   The roadmap now says per agent too. A remembered choice is never hidden: in a later run its row
   shows the same line it showed when it was made (`used · Undo`, `used by the Sketcher · Undo`,
   `taken out … · Undo`, `taken out by the Sketcher … · Undo`; no "earlier" words, Eraser E2), and the row
   doesn't count toward `need you`. **If the file's content changes** (a new size or hash on upload), the decision is
   dropped and the file is judged again.
2. **`fix: "undo"`** on `POST …/sources/decide` puts a file back to undecided (needed for Undo in §4.2).
3. **`file.step` for Read with Claude:** the row needs `reading-with-claude` while the call runs, so that
   coming back mid-call shows `Reading with Claude…`.
4. **`plan.files[].level`** for kinds known to fail before reading (`binary`), so they're marked at once (§1).
5. **Queue wait:** a `file` event with `step: "waiting"` and `behind: "<other agent name>"` when the single
   queue is busy with another agent.
6. **`transcribe-timeout` retries once by itself** (§3.4): after the first timeout the file goes to the back
   of the queue (`step: "waiting"`). Only the second timeout gives the mark `transcribe-timeout`.
7. **Skip the builder when nothing changed** (Eraser E5): the run keeps, per workflow and agent, the feed it
   last built from (file set, size or hash, decisions, target). If a new run's feed is the same, the builder
   isn't called, and the stream goes from `plan` to `done`.
8. **`no-transcriber` is one problem for the run** (Eraser E3): the `problems` event carries one grouped entry
   with the list of paths, and `fix:"leave-out"` / `fix:"undo"` on it acts on all of them.
9. **Big media goes by path, not upload** (roadmap Phase 4): in the Mac app the transcriber is handed the file's
   real path (or a chunked upload), so the 50 MB `MAX_FILE_BYTES` cap never stops a long video. No "file too
   large" message for normal long videos.

## 9. Open (not designed, on purpose)

- **Big media files and the 50 MB upload cap:** answered. See contract note 9 and roadmap Phase 4.
- **Telling the user a long run finished while they're in another app** (sound, dock badge). Behaviour 1 is
  the top score, but it needs new code in the Mac shell. Propose it as its own feature if first users ask.
- Read with Claude metered as `sketcher` or `transform`: no change to this design either way.

## 10. Done when (for Phases 6–8)

- [ ] A drop of 19 mixed files shows all 19 rows and the plan line within 1 s, with `on this Mac`. A `.docx`
      in it is already marked `No text · Not a kind of file it can read`.
- [ ] Adding files during a run adds rows to the same run and updates the counts.
- [ ] A 70-minute file shows `Transcribing · about [t] left` with the time line growing. Time left never goes up
      (unless files are added), never shows ≤ 0, and turns into `almost done`. The line stops at 95 %.
- [ ] Another agent's run in the queue shows `Waiting for [Name]'s files`.
- [ ] `Stop` → `Paused · k of n have text` at once. `Continue` goes on without reading finished files again.
- [ ] Quitting the app mid-run and opening the agent again shows Paused with the same marks. Nothing starts
      by itself.
- [ ] At the gate: problems are on top, failed first. Each shows its mark word, its `whyOf` line and (if it has a
      copy) up to 3 lines of its start. Failed rows have no `Use it`. Only `scanned-pdf` and `partly-scanned`
      rows have `Read with Claude`, with the cost line.
- [ ] Each fix calls its route, collapses the row and moves focus to the next problem, then to `Continue`.
      Undo opens it again.
- [ ] `Continue` while something is undecided moves focus to it and the line says what's left. Once all is
      decided, `Continue` builds, and Knowledge rows light once when learned.
- [ ] A Sketcher decision shows `… by the Sketcher · Undo` and never changes a row the user decided.
- [ ] A file left out in an earlier run shows `taken out … · still on this Mac · Undo` (no "earlier" words) and
      doesn't stop the run. A changed copy of it is judged again.
- [ ] A problem row has no `Remove`. `Leave out` ends in the same `taken out of [where]` line as `Remove` does
      on the DNA tab.
- [ ] With no transcriber, 12 media files make **one** grouped row with one `Leave out`, counted as 1, and the
      status line doesn't repeat it.
- [ ] Read with Claude that works doesn't light the row. The row lights only when learned.
- [ ] Running again with nothing changed doesn't call the builder (no embeddings, no Claude tokens). The same
      files on another agent do build.
- [ ] On `/new` run states show only in the card. Card rows have no `Remove`.
- [ ] `Paused · …` after a stream error shows a plain line, never exception text (test with an `ENOENT`).
- [ ] A 70-minute video (over 50 MB) reaches the gate in the Mac app.
- [ ] A file that times out once goes again by itself. Only a second timeout makes a problem row.
- [ ] With the Sketcher panel closed at the gate, the handle says `[n] need you`. One click opens the card at
      the first problem, with focus on its first fix.
- [ ] The same gate (same DOM, same words) on the agent page and in the `/new` card.
- [ ] Keyboard alone gets through the whole gate, and a screen reader reads each row as name, mark, why.
- [ ] Checked by what the eye sees in an offscreen headless browser: the dots' colours, the 40 % name, the
      time line's width.
