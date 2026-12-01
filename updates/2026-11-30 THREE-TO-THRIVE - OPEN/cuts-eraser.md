# Three to Thrive: cuts (Eraser)

Eraser, 30 Nov 2026. Read: `design-jony.md` (after commit 184d9f5, which already holds my first read:
auto-retry on timeout, the handle opens at the first problem, remembered choices are shown, whyOf next steps,
no "too big" dead end), against `update v1.md` and `Reports/three-to-thrive-behaviours.md`. I checked the
words against today's code (`file-row.js`, `dna-view.js`, `creation-screen.js`).

## Goal

*"Take everything I have and make the agent know it. Tell me only what needs me."*

## Step count (common case: 19 files dropped on `/new`, 1 doubtful, 1 failed)

| # | Step | Mark | Why |
|---|---|---|---|
| 1 | Drop the pile | Keep | The intent itself. No Start button after it (Jony cut it, right). |
| 2 | Read the plan line (`19 files · 12 to transcribe, about 8 min · on this Mac`) | Keep | One glance, the trust moment (D1). It needs no action. |
| 3 | Wait / leave / come back | Keep | No action. The run belongs to the app and GET redraws it. |
| 4 | Glance at the doubtful row's first lines, `Use it` | Keep | I tried to cut it: make doubtful files "used" by default. Rejected: low confidence is the only sign of wrong-language audio (watch-out list), and a silent default would let junk into the knowledge. The click is the glance. It's one click. |
| 5 | `Leave out` on the failed row | Keep | No copy exists. Only the user can say "I don't need it". |
| 6 | `Continue` | Keep | Undo stays open until here. For Instructions the next step spends tokens (money), so it needs a clear "go". |

**Current: 4 actions (1 for a clean pile). Target: 4 (1 for a clean pile).** The main path is already lean.
The cuts below are about double words, double states and two edge cases that multiply clicks.

## Cuts

| ID | What | Problem | Ruling |
|---|---|---|---|
| **E1** | **`Leave out` vs the RAG row's `Remove`** | On the agent page a RAG row already has `Remove` → `takeOut` → `taken out of Knowledge · still on this Mac · Undo`, name at 40 %. The gate's `Leave out` calls the same `takeOut` and lands in the same state, named `left out · still on this Mac · Undo`. That's two words for one state, and during the gate a problem row would carry both buttons. §4.4 also says "removing them for good is the existing Remove", but on the DNA tab `Remove` isn't for good. It is this same take-out. | **Cut the second state word.** (a) While a row is a problem row, its own `Remove` is hidden: the fixes are its only verbs. (b) The gate verb stays `Leave out` (on `/new`, `Remove` deletes from the agent, so that word can't be reused). (c) The result state, at the gate and after Continue, is the **existing line**: `taken out of [where] · still on this Mac · Undo` (where = `Knowledge`; in the `/new` card, where = the workflow of that card's run, or just `taken out · still on this Mac · Undo` when one drop feeds several). (d) Delete the "for good" sentence in §4.4. After Continue a left-out file is a normal taken-out row. Status line: `All set · 18 have text, 1 taken out`. |
| **E2** | **Six result words for two decisions** (`used` / `used by the Sketcher` / `used earlier`, plus the three `left out` forms) | "earlier" says when, which the user doesn't need. A remembered choice just shows as made. That's two extra strings and two extra states for builders to test. | **Cut the `earlier` forms.** A remembered choice shows the same line it showed when it was made: `used · Undo`, `used by the Sketcher · Undo`, `taken out … · Undo` (E1), `taken out by the Sketcher … · Undo`. Keep `by the Sketcher`: the AI must say what it did (hand edits win, watch-out list). |
| **E3** | **`no-transcriber` as one problem row per file** | The roadmap says "one problem for the whole run, not one per file". The design gives each media file its own row with `Leave out · Fix text`, so 12 videos means 12 clicks for one cause. And the status line repeats the same sentence a second time. | **Merge into one grouped problem row**: `● 12 audio and video files   No text · The transcriber isn't on this Mac`, with one `Leave out` (all of them; Undo brings all back). No `Fix text` on the group (rare; after Undo the files are normal rows again). **Cut** the `· The transcriber isn't on this Mac, so audio and video have no text` addition to the status line (said once, on the row). 12 clicks → 1. |
| **E4** | **Read with Claude lights the row at the gate** (§4.2 "Text ready, lit once") | §0 says the only light is `lightOnce` when a file is *learned*. Lighting at the gate and then again when learned makes two flashes for one file, and it's a light on a source (world rule: no magic on sources). | **Cut the gate light.** A good result just shows `Text ready` and collapses. It lights once, like every other file, when it's learned after Continue. |
| **E5** | **Run again with nothing changed goes "straight to the builder"** (§1, behaviour 17) | Behaviour 17 expects "fast and changes nothing". Rebuilding Knowledge redoes embeddings for nothing. Rebuilding Instructions spends Claude tokens for nothing. | **Automate:** if no file in the workflow's feed changed (same set, same size or hash, same decisions) since its last build, skip the builder. The status line goes from the plan straight to the done state. No new string. Add it to §8 as contract note 7. |
| **E6** | **Two lists of the same files on `/new`** (belt rows in the sections + run card rows) | On the agent page Jony kept one list (D1). On `/new` the belt rows already list the names with `Remove`. The card makes a second list. Moving run states onto the belt rows doesn't work: they're fixed-height swarm rows, mostly folded, and they fill only after the Sketcher sorts. | **Keep the card, with two guards:** the card is the **only** place run states show on `/new` (belt rows never show `Waiting`/marks), and card rows have **no `Remove`** (the belt's `Remove` stays the one way to take a file off the agent). Write both into §2.2. |
| **E7** | **Paused after an error shows ` · [message]`** | A raw stream message can be a code (`ENOENT …`), which is what D3 warns about. | **Keep, made plain:** the server sends a plain line (the same rule as `whyOf`), never an exception text. One sentence in §3.1. |

### Looked at and kept (so nobody reopens them)

- **No Start step, no part-of-the-pile picker, no per-file Stop/Retry, no run screen, no percent bar, no
  confirm for Read with Claude, no legend, no new notification:** all cut by Jony, and rightly.
- **`Use it`, not `Keep`:** right (Keep is a finish word). The API's `fix:"keep"` and the note `kept:` are
  internal and never shown.
- **One state `Paused`, one way out `Continue` = the same POST:** right. One route, one word.
- **`Fix text` last and quiet:** right (behaviour 15, 4/2).
- **The cost line under Read with Claude, always shown:** a consent step, kept as light as possible.
- **`Continue` shown but `aria-disabled`, and a press jumps to what's left:** this means nothing blocks
  without a reason.
- **The handle `[n] need you`, only at the gate:** the one signal outside the card. Right.

## For the roadmap (Columbo, it's not in my two files)

Builders read both files. These lines in `update v1.md` disagree with the design, and **the design wins**:

| ID | Roadmap line | Should say |
|---|---|---|
| **R1** | Phase 8 tests: "failed files offer no **Keep**" | "no **Use it**" |
| **R2** | The gate: leave out "leaves **this workflow's** feed" | one decision per file, **per agent** (design §8.1) |
| **R3** | `file.step` enum | add `reading-with-claude`, `behind` on `waiting`, `plan.files[].level` (design §8.3–8.5) and the timeout retry (§8.6) to Phase 4's contract |
| **R4** | Open questions: start step, part of a pile, gate for all three, stop one file, auto-resume | marked **answered** by the design (no; no; yes; no; no) |
| **R5** | Nothing about the 50 MB upload cap | a line in Phase 4 or 6: the Mac app hands the transcriber the file's **path** (or chunked upload). Without it a 70-minute video fails before the gate. This is the top behaviour (1, 2), so it can't stay "open". |
| **R6** | `no-transcriber` "one problem for the whole run" | as is. The design now matches it (E3). |

## Verdict

**RETURNED.** The main path is already 4 actions, but E1–E7 must be in `design-jony.md` before builders
start: the double word and state (E1, E2), the 12-click edge case (E3), the double light (E4), the wasted
rebuild (E5) and the two guards (E6, E7). Reworking the design is Jony's job. R1–R5 are Columbo's, in the
roadmap. When both are in, I check them and sign `Reports/three-to-thrive-ux-signoff.md`.

## Re-check

30 Nov: Jony accepted E1–E7 as written (his task c4210cc2, queued). He adds one detail to E5: the feed's target
(which workflow, which agent) counts as a "decision", so dropping the same files on another agent still builds.
That's right, and it costs no step. Columbo accepted R1–R5 (in task b96de32c) and commits after Jony, so the § numbers match.
Integration (Columbo, captain, commit `39328cb`): Jony's queued task hadn't landed, so all the cuts were
applied as written during integration. Eraser's final read of the files is the last tick.

| ID | In the design? | Where |
|---|---|---|
| E1 | in | design §4.1 (Remove hidden on problem rows), §4.2 Leave out → `taken out of [where]`, §3.1, §4.4, §7 |
| E2 | in | design §4.3, §7 (no `earlier` strings), §8.1, §10 |
| E3 | in | design §3.1 note, §3.4 table, §4.1 grouped row, §8.8; roadmap The gate |
| E4 | in | design §4.2 Read with Claude: no light |
| E5 | in (+ target counts) | design §1, §6, §8.7; roadmap Running a workflow, Phase 4 tests |
| E6 | in | design §2.2 two guards, §10 |
| E7 | in | design §3.1 Paused row; roadmap Running a workflow |
| R1 | in | roadmap Phase 8 tests: "no Use it" |
| R2 | in | roadmap The gate: per agent, `undo` fix |
| R3 | in | roadmap stream enum + Phase 4 contract |
| R4 | in | roadmap Open questions: five marked answered |
| R5 | in | roadmap Running a workflow (big media by path) + Phase 4 test; design §8.9 |

---

## Findability

Eraser, 1 Dec 2026. Read: `design-jony.md` → "Findability" F0–F10 (commit 04db4c2), `Reports/three-to-thrive-findability.md`
(B1–B14) and `update v1.md` → "Roadmap: findability" F1–F5. I had already counted F0–F10 from Jony's pastes
(calls on 1 Dec, verdict APPROVED with watch-fors W-a–W-e and A–E). This is the read of the files themselves.

**Note on my 30 Nov lines above:** E6 "keep the card" (in `#sketcher-log`), and "the handle `[n] need you`" and
"one way out `Continue`" under *Looked at and kept*, are **replaced by Findability**. The card moved under the
agent's name, the handle says only `Sketcher`, and after a Stop the word is `Resume`. Nobody should build them from this file.

### Goal

*"Is it working, how long, and how do I stop or go on?"* Answered with one glance and at most one click, on any page that shows the agent.

### Step count (as designed)

| # | Step | Actions | Mark |
|---|---|---|---|
| 1 | Drop the files (no Start, W-d) | 1 | Keep |
| 2 | See it run: the line under the name, sticky, on `/new` and the agent page | 0 | Keep |
| 3 | Stop (no confirm; Resume is the undo) | 1 | Keep |
| 4 | Resume (same spot, same element, already focused) | 1 | Keep |
| 5 | After a quit: Home row (`Paused`) → `Resume` | 2 | Keep |
| 6 | Gate: `Continue` or `2 need you` jumps to the first fix → n fixes → `Continue` (focus lands on it, check C) | 2 + n | Keep |
| 7 | Stream drop / Lost touch: nothing to do; falls back to `Paused` + `Resume` after 2 min | 0 | Keep |

**Before:** Stop/Resume/the card could not be found (B1, B5a–B8), so the count had no end. **Now:** 0 to see, 1 to act,
2 from Home. **Target met. The flow needs no cuts.**

### The four checks from the brief

| Check | Result |
|---|---|
| **One way to stop** | Yes. `Stop` exists only at the line's end (F3 table). There's no row Stop, no Sketcher Stop and no confirm. |
| **One way to resume** | Yes. `Resume` is in the Stop's spot, and it's the only button while Paused. `Continue` is only for the gate, and the two never show together. Home has no button: it's a pointer to the line. |
| **One place for the run card** | Yes, on screen. One `section.run` per page, under the name. The log card, the handle count, the RAG status line and the row time bar are all removed (F0 table). The Home word has no numbers except `[n] need you` (W-b) and no actions. |
| **No second path, no extra notice, no ⌘R** | The user path passes: G3 stays the only notice, F4 draws every state by itself, and F10 never presses ⌘R. **The documents fail**: the old text still describes the removed second card, the handle count and `Continue` after a Stop, and Phase 8 says to check "every item in §10". See the cuts. |

### Cuts (text only: the screens don't change)

"Where this section differs, this section wins" is one sentence at the top of a 400-line file. A builder who works
from §2, §3 or the §10 checklist builds the second card and the handle count again. That's a second path by
mistake. Each stale line must say it's replaced, where it is.

| ID | Where | Problem | Ruling | Owner |
|---|---|---|---|---|
| **J1** | design §10, the `Stop → Paused at once. Continue goes on…` item and the `handle says [n] need you` item | Two tests that require what Findability removed. Phase 8 makes builders check **every** §10 item. | Strike both, or rewrite them to point at F10 (F3 Stop/Resume test, F1 handle test). | Jony |
| **J2** | design §2.1 (status line at the top of RAG files), §2.2 (card in `#sketcher-log`, handle `2 need you`), §2.3 row "unfinished → `Continue`", §3.1 Paused row `Continue`, Done-Knowledge "the line goes away", the bullets "Stop → at once Paused … Focus moves to Continue" and "`Continue` (Paused)", §3.3 the row's time bar, §0 line "One action out: Continue", §7 `[n] need you` (handle) | Second instructions for the same thing. | One marker per spot: *"Replaced by Findability F1.1 / F2.1 / F3"* (or strike the line). No rewrite needed. | Jony |
| **J3** | design F1.2, the words `2 need you` do the same jump as `Continue` | It's right as a bigger click target (W-a). But if it becomes a second button, keyboard and screen-reader users meet two controls for one action. | Say it in one line: the words are a pointer target only (no `button` role, no tab stop). Keyboard and screen readers get `Continue`. | Jony |
| **R-F1** | roadmap, Open questions: "Resume by itself after the app quits? … waits for `Continue`" | Wrong word after a quit (B11). | "… waits for `Resume`." | Columbo |
| **R-F2** | roadmap F4: "wherever the run is shown (the `/new` handle too)" | The design took run state **off** the handle (F1.1, F4.4). Read as written, this adds back a second place. | Replace with "(the Home row word too)". | Columbo |
| **R-F3** | roadmap Phase 8 tests: "Continue is disabled with a visible reason" | A real `disabled` makes the jump to the first fix do nothing (W-a). | "Continue is `aria-disabled` with a visible reason, and pressing it jumps to what's left." | Columbo |

### Looked at and kept (so nobody reopens them)

- Rows at the gate under the line on `/new`, but in RAG files on the agent page. That's one list per page, never two.
- The Home state word: a pointer with no actions. Resume from Home takes 2 clicks, and a Home `Resume` would put back a second Resume.
- `Stopping…`, Building and Lost touch have no button. That's honest, and Lost touch falls back after 2 min (W-c). Building: look again if it runs past a minute (D).
- F4.1 "poll or one app-wide stream". That's a builder's choice, and the screen is the same either way.
- `on this Mac` wraps to a second row at 320 px rather than being cut (W4, W-e). The button stays pinned.

### Verdict

**RETURNED (text only).** The flow is lean: 0 to see, 1 to act, 2 from Home, with one Stop, one Resume, one place
and no new notice. I'm not cutting a single step from the screens. Before Roadmap F1 starts, J1–J3 go into
`design-jony.md` (Jony) and R-F1–R-F3 into `update v1.md` (Columbo). These are about ten one-line edits. When
they land, I tick the table below and sign.

### Re-check

| ID | Done? | Where |
|---|---|---|
| J1 | yes | design §10: both items struck, each points to its F10 test (F3 Stop/Resume, F1 handle) |
| J2 | yes | design §0, §2.1, §2.2 (card + handle), §2.3, §3.1 (header note + Stop/Continue bullets), §3.3 time line, §7 handle: each marked *Replaced by Findability …* |
| J3 | yes | design F1.2: `2 need you` is a pointer target only, no `button` role, no tab stop |
| R-F1 | yes | roadmap Open questions: "waits for `Resume`" |
| R-F2 | yes | roadmap F4: "(the Home row word too)" |
| R-F3 | yes | roadmap Phase 8 tests: `aria-disabled` with a visible reason, pressing it jumps to what's left |

Made at integration by Columbo (captain), 1 Dec 2026, word for word from the rulings above. The verdict
asked for text only, so with all six in, the Findability design and roadmap are **signed off** for Roadmap F1.
