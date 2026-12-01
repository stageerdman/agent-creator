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
| **A separate run screen, upload screen or queue window** | The run shows where the files were given: ~~the RAG files part on the agent page, or a card in the Sketcher log on `/new`.~~ *Replaced by Findability F1.1 / F1.2: under the agent's name.* No new place to learn. |
| **Three different gates** | One component, `run-view.js`, in both homes. Same words, same order, same keys (roadmap: one way to do each thing). |
| **Per-file Stop / Retry** | One `Stop` for the run. A retry can't fix a broken file, so it would be a dishonest button (Eraser's earlier "Try again only where it can work"). The one case a retry can fix, a timeout, retries by itself (§3.4). |
| **A percent bar for the whole run** | Overall is a count and a time (`5 of 19 · about 6 min left`). Only the file being transcribed gets a thin line, because that's where "is it stuck?" happens (D2). |
| **Two words for "not finished"** ("stopped" by the user vs. app quit vs. error) | One state, **Paused**, with its reason on the line. ~~One action out: Continue.~~ *Replaced by Findability F3: the way out of Paused is `Resume`.* |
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
| **Knowledge** | Agent page → DNA tab → **RAG files** | `Add…` (Finder pick, several files) | `POST …/workflows/knowledge` over the picked files | ~~At the top of the RAG files part~~, on the RAG rows themselves (§2.1). *Line: replaced by Findability F1.2.* |
| **Knowledge** | `/new`, when the Sketcher puts dropped files into Knowledge | the drop on `/new` | same route | ~~The run card in the Sketcher log (§2.2)~~ *Replaced by Findability F1.1* |
| **Instructions** | `/new` | the drop (or a Finder pick) that makes the agent | `POST …/workflows/instructions` over the dropped files | ~~The run card in the Sketcher log~~ *Replaced by Findability F1.1* |
| **Skills** | `/new` | the Sketcher puts files into a skill | `POST …/workflows/skills` | ~~The run card in the Sketcher log~~ *Replaced by Findability F1.1* |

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

- ~~The status line is a `<p class="run-line">` at the top of the **RAG files** part, under its `h2`.~~
  *Replaced by Findability F1.2: the line is in the header, under the name, above the tabs.*
- The per-file state goes in the RAG row's note slot, where `Learning…` sits today (`file-row.js`
  `.row-note`). **No second list**: a file name still shows once on the DNA tab (Eraser D1).
- `Add…` stays the last line of the list and works during a run (it adds to the run).
- This replaces today's `Add…` loop in `dna-view.js` (one build per file, with `gave no text`). The run makes
  the copies, the gate replaces `gave no text`, and the build happens once, after Continue.

### 2.2 On `/new` (Instructions, Skills, Knowledge at intake)

- ~~One **run card** in `#sketcher-log`, the same kind of `.card` as the Create card. It holds the status line
  at the top, then the rows (name + state, one line each). It's 320 px wide like the other cards, and the
  rows scroll inside it after 6 rows (`max-height` 6 × 32 px).~~
- ~~The card stays in the log where it was posted. It's never posted twice: new files join it.~~
  *Both replaced by Findability F1.1: the run card is `section.run` under `#name`; `#sketcher-log` gets none.*
- **The card is the only place run states show on `/new`** (Eraser E6). The belt rows in the sections never
  show `Waiting`, marks or fixes.
- **Card rows have no `Remove`.** The belt's `Remove` stays the one way to take a file off the agent.
- ~~**If the Sketcher panel is closed** when the run reaches the gate, the panel handle shows the status line's
  short form, `2 need you`, in `--text`. It counts only files that need a choice, never files still running.
  One click on the handle opens the panel with the card scrolled so its first problem row is at the top, and
  focus on that row's first fix. While the run is still going, the handle shows nothing new (the ring on `/new`
  already moves). This is the only place the count shows outside the card: no toast and no tab dot (Eraser).~~
  *Replaced by Findability F1.1 / F4.4: the handle always says `Sketcher` and carries no run state.*

### 2.3 Coming back (D5, behaviour 8)

When either home opens, it calls `GET …/workflows/:name` for the workflows that live there (RAG files:
`knowledge`; `/new`: all three) and draws what it gets **before** listening:

| GET says | What shows |
|---|---|
| `idle` or `done` | Nothing new. RAG rows are at rest. No card. |
| `running` | The status line and every row's state as they are now, then it keeps listening. |
| `stopped` (at the gate) | The gate (§4), with every decision already made shown as made. |
| unfinished (the app quit, or `Stop`) | **Paused** (§3.1), with ~~`Continue`~~ `Resume` (*replaced by Findability F3*). **It never restarts by itself** (the Mac may be on battery). |

The file that was being transcribed when the app quit shows `Waiting` again. Everything finished keeps its
mark.

---

## 3. Progress (b)

### 3.1 The status line (overall)

*Replaced by Findability F2.1 (words) and F3 (one button per state): after a Stop the action is `Resume`,
Done-Knowledge keeps the line until `Done · [n] files`. Where this table and F2.1 differ, F2.1 wins.*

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
| **Paused** (Stop, the app quit, or a stream `error`) | `Paused · 5 of 19 have text` · plus, after an error only: ` · [message]`, where `[message]` is a plain line the server writes (same rule as `whyOf`), **never exception text or a code** (Eraser E7) | ~~`Continue`~~ `Resume` (*replaced by Findability F2.1 / F3*) |
| **At the gate** | `2 need you · 17 have text` (counts down as the user decides) | `Continue` (§4.4) |
| All decided | `All set · 18 have text, 1 taken out` | `Continue` |
| **Building**, Knowledge | `Merging…`, then `Learning… 12 of 18` (from `step` embedding `done/total`) | none |
| Building, Instructions | `Writing the instructions…` | none |
| **Done**, Knowledge | ~~The line goes away.~~ `Done · 18 files` (*replaced by Findability F2.1*). Each newly learned row lights once (`lightOnce`, as `Add…` does today). | — |
| Done, Instructions | The card ends with one line: `Done · 18 files`. The Sketcher's turn goes on as it does today. | — |
| Done, Skills | `Text ready · 4 files` (skills from text come later; this is the honest end) | — |

`no-transcriber` is said once, on its grouped problem row (§4.1), never also on the status line (Eraser E3).

- `on this Mac` shows **only in the plan** (said once: Columbo's privacy watch-out).
- ~~`Stop` → at once, **Paused**. The file being transcribed is stopped, and it starts again on Continue.
  Nothing else is lost, so there's no confirm. Focus moves to `Continue`.~~
- ~~`Continue` (Paused) = the same `POST …/workflows/:name` again (roadmap: one route).~~
  *Both replaced by Findability F3: Stop → `Stopping…` → Paused with `Resume` in the same spot, with focus;
  `Resume` is the same POST.*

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
| `transcribing` | `Transcribing · about 4 min left` (same format as §3.2, from this file's `etaSec`) | `--text`. ~~Plus the **time line** (below).~~ *Replaced by Findability F2.3: one time line under the run line, none on the row.* |
| `done`, ok | `Text ready` | `--quiet` |
| `done`, doubtful | `Needs a look · [why]` | 6 px dot before the name in `--doubt`, words in `--text` |
| `done`, failed | `No text · [why]` | 6 px dot in `#F2A08C`, words in `#F2A08C` |
| leaving out / using / reading with Claude | `Leaving out…` · `Using it…` · `Reading with Claude…` | `--quiet` |
| after Continue, Knowledge | `Learning…` (existing word), then the note clears and the name lights once | — |

- **New token:** `--doubt: #E8C872` (a warm, quiet amber; ≥ 7:1 on the page background). It's used only for
  the doubtful dot.
- ~~**Time line** (the transcribing row only): 2 px high, the row's full width, at the bottom edge,
  `--fly` at 50 % opacity on `--line`. Width = `elapsed ÷ etaSec`, **capped at 95 %** until the file is done,
  then it's removed. It moves by width steps once a second, with no transition. It's the same under Reduce
  Motion (a state, not an animation). This line is what makes a 70-minute video look alive, not frozen
  (D2).~~ *Replaced by Findability F2.3: one time line per run, under the run line; no bar on any row.*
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
  `Couldn't reach Claude. Try again.` · ~~`[n] need you` (handle)~~ *(replaced by Findability F1.1 / F7: retired)*.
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
- ~~`Stop` → `Paused · k of n have text` at once. `Continue` goes on without reading finished files again.~~
      *Replaced by F10 → F3 (Stop → `Stopping…` → Paused with `Resume`; Resume skips finished files).*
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
- ~~With the Sketcher panel closed at the gate, the handle says `[n] need you`. One click opens the card at
      the first problem, with focus on its first fix.~~ *Replaced by F10 → F1 (the handle says `Sketcher` in
      every run state; `Continue` or `2 need you` jumps to the first fix).*
- [ ] The same gate (same DOM, same words) on the agent page and in the `/new` card.
- [ ] Keyboard alone gets through the whole gate, and a screen reader reads each row as name, mark, why.
- [ ] Checked by what the eye sees in an offscreen headless browser: the dots' colours, the 40 % name, the
      time line's width.

---

## Findability (Jony, 1 Dec 2026)

For the builders of Roadmap F1–F4 (`update v1.md` → "Roadmap: findability"), then Eraser (`cuts-eraser.md` →
Findability). Built on `Reports/three-to-thrive-findability.md` (Columbo, B1–B14, W1–W6, Q1–Q7). **Where this
section differs from §1–§10 above, this section wins.**

### F0. The goal, and the one idea

**Goal:** *"Is it working, how long, and how do I stop or go on?"*, answered in one glance, with no click,
on whatever page shows the agent. User model goals 1 and 2. Columbo's key insight 1: the states are right, the
**place** is wrong.

**No-buttons test.** Take every control away. The user wants to look at *their agent* and see what it is doing.
The agent's name is the one thing they always look at: on `/new` it's what fills in after the drop, and on the
agent page it's the title. So:

> **The run line lives directly under the agent's name. Always the same spot, on `/new` and on the agent page.
> Stop, Resume and Continue are at its end. It is the run card.**

There is one run line per agent. It is the one place the run shows. It is never posted into a log, never behind a
panel, never on a tab, and never below the fold.

| Removed | Why |
|---|---|
| **The run card in the Sketcher log** (§2.2) | Hidden behind the closed panel (B1), pushed out of view by chat (B5a) and gone after you leave (B8). The block under the name replaces it. Keeping both would mean two places for one run (W6). |
| **`n need you` on the Sketcher handle** (§2.2, G1) | The line under the name already says it, and it's on screen. The handle goes back to always saying `Sketcher`, with one meaning (B2). One less way to the gate. |
| **The status line at the top of RAG files** (§2.1) | It moves up to the header. The rows keep their per-file state in RAG files, so a file name still shows once. |
| **The word `Continue` after a Stop** (§3.1) | It means two things (B11). After a Stop it's **`Resume`**. `Continue` stays only for the gate. |
| **Saying `Paused` when the stream drops** (B10) | Paused is now only what the server says. A dropped stream rejoins on its own (F4.3). |
| **A "run will show here" placeholder when idle** (B12) | That's dead UI. The line appears the moment a run starts, where the eye already is. B12 is closed as *not a problem*. |
| **A new toast, badge, banner, strip or run screen** | None. The G3 notice stays the **only** notice, unchanged (W5). |
| **Opening the DNA tab by default** | Not needed: the line is in the header, above the tabs. Exception: the page opens at the gate (F1.2). |

---

### F1. The run is never hidden (B1, B5a, B6, B7, B8)

#### F1.1 On `/new`

```
┌ #menu ──────────────────────────────┐
│ Interview coach                      │  ← #name (unchanged)
│ Transcribing interview.m4a on this   │  ← .run-line   13 px, --quiet, the verb and file in --text
│ Mac · about 17 min left       Stop   │
│ ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬•─────────────────    │  ← .run-time   2 px time line + leading dot (F2.3)
│                                      │
│ Instructions …  (sections as today)  │
└──────────────────────────────────────┘
```

- Markup: `<section class="run" aria-label="Run" hidden>` inside `#menu > header`, right after `#name`. It holds
  `p.run-line` (role=status, aria-live=polite), `div.run-time` and `ul.rows` (problem rows, gate only). It is
  `hidden` while idle. That is the only spot reserved in markup, so there's no visible placeholder.
- It shows the moment the first byte of the drop is in (the `plan` event, or the client's own
  `[n] files · on this Mac` line before `plan` arrives), so it never waits on the server.
- **At the gate** the problem rows are drawn in `ul.rows` right under the line, in the same `#menu` header.
  They use the §4.1 rows, the same DOM, at the menu's width. After 6 rows they scroll inside the block
  (`max-height: 6 × 32 px`). The block is the run card: line + time line + rows. Belt rows in the sections still
  never show run states (E6).
- `#sketcher-log` gets no run card. The Sketcher may still talk about the files in its own words.
- The handle always says `Sketcher` (it drops `onNeed`). `run-card.js` keeps its API but mounts into the
  header block instead of the log (`log` → `host`).

#### F1.2 On the agent page

```
← Agents                                         Sketcher
  ◉ Interview coach                                     ← h1#name
    Helps you rehearse hard interviews.                 ← #desc
    Transcribing interview.m4a on this Mac · about 17 min left   Stop   ← .run-line
    ▬▬▬▬▬▬▬•──────────────────────────────                          ← .run-time
  Profile   DNA                                         ← tabs (unchanged)
```

- The same `<section class="run">` in `header`, after `#desc` and **above the tabs**, so it shows on Profile and
  on DNA. It's drawn by the same `mountRun` (one component, same words as `/new`).
- The per-file states stay on the RAG rows (§3.3). No second list.
- **It never scrolls away.** While it isn't hidden, `section.run` is `position: sticky; top: 0` on the page
  background (solid, not glass), with a 1 px `--line` rule under it once the page is scrolled. On a long DNA
  tab it stays at the top. The same rule applies inside `#menu` on `/new`.
- **At the gate**, on the agent page the problem rows stay in RAG files (one list per page). The header line says
  `2 need you · 17 have text · Continue`. There's no extra `Show` button. Pressing `Continue` (it's
  `aria-disabled`, never `disabled`, so it still takes clicks and focus) or the words `2 need you` (the obvious
  target; the same action, not a second control) selects DNA (if needed), scrolls the first problem row to the top and puts
  focus on its first fix. That is the existing §4.4 "focus jumps to the first fix" rule, now also across the tab.
- **The words `2 need you` are a pointer target only:** no `button` role, no `tabindex`, no tab stop (Eraser J3).
  Keyboard and screen-reader users get `Continue`, so there's one control per action.
- **If the page opens and the run is already at the gate**, DNA is selected at once. That's a smart default,
  because the only thing to do is on DNA. In every other state Profile opens first, as today.

#### F1.3 After Create, after Home, after a quit (B8)

The run belongs to the agent, not to the page visit, so the "card" is wherever the agent's name is:
- **Create** on `/new` → the agent page opens with the same line in the same place under the same name, with the
  same numbers. The run never stops for a page change (it already runs in the app).
- **Home** (`agent-home.html`): while an agent has a run that isn't idle or done, its row's description slot
  shows **one state word** in `--text`, in place of the description: `Transcribing…` · `Reading…` ·
  `Waiting…` · `Paused` · `[n] need you` · `Learning…`. There are no buttons, and the only number is the
  `need you` count, because it tells the user why to click. No counts or times. This is a
  pointer, not a second run (W6): the numbers and the actions live only under the name. When it ends, the
  description comes back.
- An idle agent's row shows its description, as today. Nothing else.
- A row click opens the agent where its name and line are, so the line is in view on arrival (top of the page) (agent page; a draft opens `/new?agent=…` as today).
  **Resume from Home is 2 clicks:** the row, then `Resume`.

---

### F2. It says what it is doing (B3, B4, Q4)

#### F2.1 The line's words (these replace the §3.1 table; everything not named stays)

| State | Line | End |
|---|---|---|
| Planned (until the first file starts) | `19 files · 12 to transcribe, about 8 min · on this Mac` (unchanged) | `Stop` |
| **Transcribing**, one file | `Transcribing interview.m4a on this Mac · about 17 min left` | `Stop` |
| **Transcribing**, several | `Transcribing board-meeting.m4a on this Mac · 5 of 19 · about 6 min left` | `Stop` |
| **Reading** (PDF, text) | `Reading contract-scan.pdf · 2 of 3` | `Stop` |
| Waiting its turn | `Waiting for [Name]'s files · then about 8 min` (unchanged) | `Stop` |
| Any running state, with files already found to have no text | `…· 1 has no text` added at the end (`[n] have no text` for more) | `Stop` |
| Stopping | `Stopping…` (G16, no button, so a double click is safe) | — |
| **Paused** | `Paused · 5 of 19 have text` | **`Resume`** |
| Paused, and a file over 1 min was cut off by the Stop | `Paused · 5 of 19 have text · interview.m4a starts over` | `Resume` |
| Paused after a server error | `Paused · 5 of 19 have text · [message]` (plain line, E7) | `Resume` |
| At the gate | `2 need you · 17 have text` | `Continue` |
| All decided | `All set · 18 have text, 1 taken out` | `Continue` |
| Building | `Merging…` · `Learning… 12 of 18` · `Writing the instructions…` (unchanged) | — |
| **Done** (every workflow) | `Done · 18 files`. It stays until the page is left, and it isn't drawn again on reopen (GET `done` = no line). Knowledge rows still light once. | — |
| Skills done | `Text ready · 4 files` (unchanged) | — |

- The verb comes first, then the file's name, so a glance reads "Transcribing interview…". The verb and the
  name are in `--text`; the rest is in `--quiet`. Long names are cut in the middle (`board-mee…ing.m4a`, max 28
  characters) and the full name is in `title`.
- **`on this Mac` stays on the transcribing line** (W4: a private file is being worked on, so say where). That
  changes §3.1's "said once". It doesn't show on Reading or Waiting.
- **The scanned PDF says it early (Q4, F2 test 3):** as soon as it's read, the running line gets
  `· 1 has no text`. There are no rows and no stop: the gate still opens once, at the end (D2). In the
  scanned-PDF-only flow the run hits the gate within seconds anyway.
- The file named is the one with `step: "transcribing" | "reading" | "reading-with-claude"`. Between two files
  the line keeps the last name until the next one starts, so it never flickers.

#### F2.2 Time left

As §3.2 and G8: it never goes up (except for added files), it's never ≤ 0, it turns into `almost done`, and it
changes at most once a minute. The time on the line is the **current file's** while one file is being
transcribed, and the **whole run's** when several are left (as in the table).

#### F2.3 Movement inside one long file (B4: "has it frozen?" within 10 s)

The time line moves from the transcribing row (agent page only) to **under the run line, on both pages**:
- `div.run-time`: 2 px high, the line's full width, `--line` track, fill in `--fly` at 50 %. The width is
  `elapsed ÷ etaSec` of the current file, capped at 95 %. It steps once a second, with no transition.
- **A leading dot:** a 4 px `--fly` dot at the fill's end that **breathes** (opacity .45 ↔ 1, 2.4 s,
  ease-in-out). It's what shows life on a 20-minute file, where the width moves under 1 px every few seconds.
  It's the firefly's light, the only motion in the run.
- **Reduce Motion:** no breathing. The dot switches between 1 and .45 every 2 s with no tween (a state change,
  not motion), so "it's alive" still reads within 10 s.
- The dot stops (steady .45) and the fill freezes when the line isn't in a running state. Paused shows the
  frozen fill, so the user sees where it was cut. Nothing moves in Paused, gate, done or error.
- The bar on the RAG row (§3.3) is removed. One time line per run, under the name.
- Screen readers: the time line is `aria-hidden`. The line's text is what they hear (§3.2 rules).

---

### F3. One Stop, one Resume, in the same spot (B11, W1, W2, W3)

**One button per state, on the line's end, nowhere else** (problem rows carry only their fixes; no row has Stop):

| State | The one button |
|---|---|
| Planned · Transcribing · Reading · Waiting | `Stop` |
| Stopping · Building · Done · Lost touch | none |
| Paused | `Resume` |
| Gate · All set | `Continue` |

- **No Start.** The run starts by itself when the drop's bytes are in (or on `Add…`), as in §0. Planned already
  shows Stop. There's no hidden step.
- **No confirm on Stop.** G16 "Stop asks the app" means the client asks the server to stop. The user is never
  asked. `Resume` is the undo.
- **The button's spot never moves.** The end button is pinned to the top-right of `section.run`, level with
  the line's first row. The words take the width left of it and may wrap to a second row (at 320 px in `#menu`
  the transcribing line does: `Transcribing interview.m4a on this Mac ·` / `about 17 min left`). I keep the
  wrap rather than cut `on this Mac` (W4), because a pinned button is what makes Stop and Resume the same
  spot. Never more than 2 rows; the time line sits under them.
- **Stop** is the line's end word while anything runs (planned, transcribing, reading, waiting). It's the only
  button on the line: 13 px, `--text`, a 28 px tall hit area, right-aligned at the line's end. On `/new` it's on
  screen from the plan line on, so the wrong-folder Stop (behaviour 5) is one click within the first seconds.
- Stop → `Stopping…` (no button) → Paused with **`Resume`** in the same spot (the same x, the same button
  element, so a hand that just pressed Stop finds Resume under it). Focus stays on that button.
- **`Resume`** = the same `POST …/workflows/:name` (one route, as before). It skips finished files. Its line
  says what it keeps (`5 of 19 have text`) and, honestly, what it will redo (`interview.m4a starts over`, W1,
  only when more than a minute of work was cut off). So "will it start over?" is answered before the click.
- **Stop by mistake** = one click on `Resume`. No finished file is lost (marks and copies are saved per file).
- **`Continue`** is now only the gate's word (§4.4). The two never show at the same time.
- **After quit and reopen**: Home shows `Paused` on the agent's row (F1.3) → the row → `Resume`. That's 2 clicks.
- **W2/Q5, a second POST while a run is going** (contract note 10 below): the server joins the caller to the
  running run's stream and never starts a second one. So a `Resume` pressed on a stale page can't double the
  work on the Mac.
- **W3, quitting to stop**: no design change beyond Stop being visible. A quit still comes back as `Paused`.

---

### F4. Every state arrives by itself (B9, B10, the handle)

1. **A run started somewhere else (B9).** While a page that shows an agent is visible, and its run is `idle` or
   `done`, it asks `GET …/workflows/:name` **every 3 s**, and once at once on `focus` / `visibilitychange` to
   visible. When the answer isn't idle, it draws the line and listens to the stream. It stops asking while
   hidden. (Contract note 11 allows one app-wide event stream instead; the screen doesn't care which.)
   Home asks `GET /api/agents` runs the same way, every 5 s while visible, for its state words.
2. **Both pages, every state**: running, need-you, paused, building and done are all drawn by the same
   `mountRun` from the stream or the GET. There's no page-specific state, so nothing needs a reload.
3. **The stream drops (B10).** The line **keeps its last state** and doesn't say Paused. `run-view` rejoins:
   GET at once, then after 1, 2, 4 and 8 s, then every 10 s. If the GET says running → it listens again, and the
   line goes on. Stopped or unfinished → it draws Paused or the gate, because the server said so. If the app
   can't be reached for 30 s, the line says `Lost touch with the run · trying again` (`--quiet`, no button).
   It never shows `Resume` while the truth is unknown, so it can't start a second run (W2). **If it still
  can't reach the app after 2 min**, it falls back to `Paused · k of n have text` with `Resume`, so the user is
  never stuck. That's safe because a Resume on a run that is in fact going only joins it (contract note 10).
4. **The `/new` handle** no longer carries run state (F1.1). The G3 notice is unchanged: one quiet notice, only
   at the gate, only when the user is in another app.

---

### F5. The rest of the breaks

- **B13, the folder picker.** In the Mac app the circle opens the native dialog with **files and folders both
  allowed** (Tauri dialog, `directory: false, multiple: true` plus folders; if the dialog can't do both at once,
  pick files, because a folder can still be dropped). In a plain browser it stays as it is (out of scope: the Mac
  app is the target).
- **B14, Add on DNA.** It's G2, already designed: the Mac dialog with the path. No change here. Listed so F5's
  "closed or a known gap" is complete: **known gap until G2 ships.**
- **B12** is closed as not a problem (see the removed table).

---

### F6. Every break, and where it's fixed

| Break | Fix | Phase |
|---|---|---|
| B1 card in closed panel | Run line under the name on `/new` (F1.1) | F1 |
| B2 handle says Sketcher | The handle only ever means Sketcher; the run speaks under the name (F1.1) | F1 |
| B3 no verb, no file | `Transcribing interview.m4a on this Mac · …` (F2.1) | F2 |
| B4 looks frozen | Time line + breathing dot under the line, both pages (F2.3) | F2 |
| B5a pushed out of view | Not in the log any more (F1.1) | F1 |
| B6 Profile opens first | The line is in the header, above the tabs; the gate opens DNA (F1.2) | F1 |
| B7 below the fold | Same as B6 | F1 |
| B8 no way back | The line is wherever the name is; Home state word (F1.3) | F1 |
| B9 run from elsewhere unseen | 3 s GET while visible and idle (F4.1) | F4 |
| B10 false Paused | Rejoin, never Paused without the server (F4.3) | F4 |
| B11 Continue twice | `Resume` after Stop, `Continue` at the gate (F3) | F3 |
| B12 nothing when idle | Not a problem, no placeholder | — |
| B13 folder only | Mac dialog takes files too (F5) | F1 |
| B14 browser picker on DNA | G2 (known gap until shipped) | — |
| W1 Stop loses current file | `… starts over` on the Paused line (F3) | F3 |
| W2 double run | Server joins, client never shows Resume while unsure (F3, F4.3) | F4 |
| W5 / W6 two notices, two places | No new notice; one line per agent; the Home word has no numbers | all |

---

### F7. Words (add to §6 of `magic-merlin.md`)

- **New:** `Resume` · `Transcribing [file] on this Mac · …` · `Reading [file] · [k] of [n]` · `[n] has no text` /
  `[n] have no text` · `[file] starts over` · `Lost touch with the run · trying again` · Home state words
  `Transcribing…` · `Reading…` · `Waiting…` · `Paused` · `[n] need you` · `Learning…`.
- **Changed:** `Done · [n] files` is now used by every workflow (Knowledge too). `Continue` is used only at the gate.
- **Retired:** `[n] need you` on the Sketcher handle.

### F8. Contract notes for the builders (add to §8)

10. **A second `POST …/workflows/:name` while that run is going** joins the caller to the running stream (it
    replays the current state first). It never starts a second run and never errors.
11. **Seeing runs from elsewhere:** `GET …/workflows/:name` must be cheap (it's asked every 3 s per visible
    page). Optionally, one `GET /api/runs/stream` SSE with `{ agentId, workflow, phase }` on every phase change
    may replace the polling. Either way the screen reacts within 3 s.
12. **Home needs each agent's run phase** in `GET /api/agents` (`run: "transcribing" | "reading" | "waiting"
    | "paused" | "gate" | "building" | null`, plus `need` at the gate).
13. **Paused vs. cut off:** GET/`file` events for an unfinished run carry the file that was cut off and its
    `elapsedSec`, so the Paused line can say `[file] starts over` only when more than 60 s were lost.
14. **`file` events carry `name`**, so the line can name the file without a lookup.

### F9. Assumptions (guesses; check in Roadmap F5)

- People look at the name right after the drop (Q7: Columbo guessed the field). *Check:* in F5, note where each
  person's eyes and pointer go first. If it's the field, the line still sits next to it, in the menu.
- `Resume` reads as "go on and keep what's done". *Check:* ask "what will this do?" before the click.
- The breathing dot reads as "alive", not as "loading forever". *Check:* ask "is it stuck?" at 30 s on a 20-minute file.
- A state word on Home is enough to find a paused run the next morning. *Check:* the F3 quit-and-reopen task.

### F10. Tests each design must pass (Done when, Findability)

Every test runs in the Mac app opened with Start, with the three samples in `test/fixtures/three-to-thrive/`,
and **never presses ⌘R**. Each also gets a DOM test (fake stream) and an offscreen headless check of what the
eye sees (design rule).

**F1, never hidden**
- [ ] `/new`, drop the audio file: within 1 s of the bytes being in, `section.run` is visible inside the
      viewport, under `#name`, with the Sketcher panel closed (headless: bounding box in the viewport, not `hidden`,
      opacity 1, not covered by another element at its centre).
- [ ] `/new`: `#sketcher-log` never contains `.card.run`. Chatting 20 messages doesn't move the run line.
- [ ] `/new`: the handle's label is `Sketcher` in every run state (plan, running, gate, paused, building, done).
- [ ] Agent page with a run going: the line is visible on Profile and on DNA, above the tabs, at 1024×768
      without scrolling.
- [ ] Agent page opened at the gate: DNA is selected and the first problem row is in view.
- [ ] Press `Create` mid-run: the agent page shows the same state and the same `k of n` within 1 s, without a click.
- [ ] Home mid-run: that agent's row shows the state word instead of its description, with no button and no
      number except `[n] need you`. The word goes away when the run is done.
- [ ] Agent page at the gate, on Profile: clicking `Continue` (aria-disabled), pressing Enter on it, or clicking
      `2 need you` each select DNA and put focus on the first fix.
- [ ] At 320 px in `#menu`: the line has at most 2 rows, and Stop/Resume stay pinned top-right in the same
      position in every state.
- [ ] Server unreachable for 2 min: the line falls back to `Paused · …` with `Resume`. Resume then joins the
      running run if there is one.
- [ ] There's exactly one `section.run` per page, and no new toast, banner or badge anywhere.
- [ ] Person test: points at the run within 3 s on `/new` and on the agent page.

**F2, says what it is doing**
- [ ] Audio: the line reads `Transcribing interview.m4a on this Mac · about [t] left` within 2 s of the first
      `file` event with `step: "transcribing"`.
- [ ] Video: the same, with `talk.mp4`.
- [ ] Scanned PDF, mixed folder: `· 1 has no text` shows on the running line within 2 s of the PDF being read,
      long before the gate.
- [ ] 20-minute fake file: across any 10 s window, the dot's computed opacity changes at least twice (also under
      Reduce Motion, where it changes with no transition), and the fill's width is non-decreasing and ≤ 95 %.
- [ ] Paused, gate and done: the dot's opacity doesn't change for 10 s.
- [ ] A 60-character file name is cut in the middle, the line stays on at most 2 lines, and `Stop` stays on screen.
- [ ] Person test: says "it's transcribing" within 3 s, and "it hasn't frozen" within 10 s.

**F3, one Stop, one Resume**
- [ ] Every running state has exactly one button on the line, `Stop`. Paused has exactly one, `Resume`. The gate
      has exactly one, `Continue`. `Resume` and `Continue` never show on the same screen.
- [ ] Stop → `Stopping…` with no button → `Paused · k of n have text` with `Resume` in the same position (±2 px)
      and with focus.
- [ ] Stop 2 min into the 20-minute file: `· interview.m4a starts over` shows. Stop 20 s in: it doesn't.
- [ ] Resume skips finished files (fake transcriber call count) and draws the running line again.
- [ ] Quit mid-run, reopen: Home row says `Paused`; row → `Resume` = 2 clicks, and the run goes on.
- [ ] Two windows press `Resume` at once: one run on the server (fake transcriber never runs two files at once,
      and each file once).
- [ ] Person test: 5 of 5 find Stop and Resume, and can say "it goes on and keeps what's done".

**F4, every state by itself**
- [ ] Agent page open and idle; start a run from `/new` in another window: the agent page draws the line
      within 3 s.
- [ ] Hidden page: no GET while `visibilityState` is `hidden`; one GET on becoming visible.
- [ ] Kill the stream mid-run (the server keeps going): the line keeps its running text and never shows `Paused`
      or `Resume`; it rejoins and goes on within 2 s of the next GET.
- [ ] Server down 30 s: `Lost touch with the run · trying again`, no button. Server back: the true state.
- [ ] Walk audio, video and scanned PDF from drop to `Done · n files` on `/new`, then Create, with no reload.
      Every state from F2.1 appears on its own.
- [ ] G3: still exactly one notice per gate, only when the app is in the background.
- [ ] Home, with no reload: the row's word changes within 5 s after Stop (`Paused`), after Resume
      (`Transcribing…`), at the gate (`[n] need you`) and at done (the description comes back). After an app
      restart, it shows `Paused`. An idle agent shows its description only.
- [ ] Agent page scrolled to the bottom of a long DNA tab: the run line is still in view (sticky).

**From Eraser's sign-off (A, C)**
- [ ] Screen reader: the run line's text changes on every state change in F2.1, so the words alone carry the
      state (the time line is `aria-hidden`), including at 320 px.
- [ ] At the gate, after the last fix, focus is on `Continue` (§4.2), and one Enter builds.

**Not in this section (other parts of the same goal):** the per-file "firefly that changes colour until it's
final" belongs to the magic part of this goal. This design leaves room for it: the run line names the file
that's moving, and on the agent page each RAG row keeps its own state words (§3.3). Building has no Stop on
purpose: it's short and shows a count (`Learning… 12 of 18`). If a real Knowledge build runs past a minute,
look again (Eraser D).

**F5, people** (Roadmap F5 as written): 5 first-time users, the four questions, each answered in 10 s or less, no
reload. Note where each person looks first after the drop (F9).
