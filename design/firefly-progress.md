# Firefly progress and the run spot: build spec

Jony, 2026-12-01. For **Uncle Bob** (logic) and **Rauno** (UI), after **Eraser**'s cut review.
Built on `Reports/firefly-progress-behaviours.md` (Columbo: behaviours 1–14, W-A to W-G, Q-A to Q-H) and
`Reports/firefly-progress-magic.md` (Merlin: state table §3, moments §5, checks §7). It extends the **Findability**
section (F0–F10) of [`updates/2026-11-30 THREE-TO-THRIVE - OPEN/design-jony.md`](../updates/2026-11-30%20THREE-TO-THRIVE%20-%20OPEN/design-jony.md#findability-jony-1-dec-2026).
That file is not edited. **Where this spec and Findability differ, this spec wins**, but only on these points:
- **§2.1** where the run spot sits on `/new`: the field's top edge, over F1.1's place in `#menu > header` and its sketch
  (design-jony.md:513). F1.1's place is kept only below 640 px.
- **§2.2** one shared clock for the heartbeat dot and the fly's breath, and the blank button during `Stopping…`.
- **§3** the run card is gone, including design-jony.md:146 (*"Done, Instructions: The card ends with one line"*).
- **§4** the live-update table and contract notes 15–17.

Everything else stays as Findability says, including the line's words (F2.1), time left (F2.2) and the one-button table (F3).

---

## 0. Goal, and what I took away

**User goal** (user model goals 1 and 2): *"Is my stuff being taken care of, how far along is it, and how do I stop
or go on?"* Answered with **0 clicks to see** and **1 click to act**, from where the eyes already are.

**The one idea:** on `/new` the fireflies are the progress, so the run's words and its one button sit **right on top
of the field**, as its header. One heartbeat ties the two together: the active fly breathes in step with the run spot's dot.

**No-buttons test.** With every control gone, the user watches the cloud. It must show "alive, how far, does anything
need me" by itself. The only control still needed is the one that changes what the run does: `Stop`, or `Resume`
after a Stop. It goes where the eye already is.

| Removed | Why |
|---|---|
| **The run card** (`.card.run` in `#sketcher-log`) | It shows the run a second time (W6), hidden behind a closed panel (B1). Every job it did has a home now (§3.2) |
| **The run spot in `#menu > header` on `/new`** (Findability F1.1's place) | The eyes are on the field, 380 px to the left (Q-B). It moves to the field's top edge. The agent page keeps F1.2's place: no field there |
| **`n need you` on the Sketcher handle** | Already dropped by F1.1. Listed again so nothing brings it back with the card |
| **`Continue` after a Stop** | Already dropped by F3. The run model still returns `action: 'continue'` for Paused, so it goes away in code too (§3.2) |
| **The light-in replay on restore** (`born` per fly) | It reads as "started over" (behaviour 2, 5). Restored flies show their state in the first frame |
| **Hue as a state signal** | Unreadable for about 1 in 12 men and on 1.8 px dots (W-A). Brightness, size, halo and ring carry each state. Hue only adds warmth |
| **Progress in the DNA logo** (Q-E) | The logo is the agent's face. One place for the run |
| **Hover on a firefly** (W-D) | Flies aren't controls. The file's name is in the line |
| **New words** | None. Every on-screen word is already in F2.1 or F7 |

---

## 1. Per-file firefly states (data)

### 1.1 The shape

One pure function, owned by Uncle Bob, in `run-model.js` next to `line()`:

```js
// flies(): one entry per file in the run, in plan order. fileId is the file's path: the field's dot id already.
flies() → FlyState[]

type FlyState = {
  fileId:   string,                                   // = path = field dot id (creation-screen.js `asFile`)
  state:    'waiting' | 'transcribing' | 'done' | 'needs-you' | 'stopped',
  progress: number | null,                            // 0..1, only while 'transcribing'; else null
  step:     0 | 1 | 2 | 3 | 4 | 5,                    // 0 unless 'transcribing'; see 1.3
  cut?:     true,                                      // 'stopped' only: this file was cut off by the Stop (W-C)
  live?:    true                                       // 'done' only: it turned done while this page watched (First light may play)
}
```

Rauno's canvas reads `flies()` and nothing else for run looks. It never reads `phase` or events directly, so the
flies and the line can never disagree (behaviour 2): both come from one model.

The run spot (the line and its button) keeps the existing `line()` → `{ text, action, … }`, with one change:
`action` for Paused is `'resume'` (not `'continue'`). `'continue'` is for the gate only.

### 1.2 Which state a file is in

| Model fact (run-model `files` + `phase`) | `state` |
|---|---|
| File not started (`step: 'todo' \| 'waiting'`), run going (`plan`, `running`) | `waiting` |
| `step: 'transcribing'` or `'reading'` / `'reading-with-claude'` | `transcribing` (reading uses the same look; its line says `Reading`) |
| `step: 'done'` with `level: 'ok' \| 'doubtful'`, or there with text before the run (`before`) | `done` |
| `level: 'failed'` at any time, **or** listed in the undecided `problems` at the gate | `needs-you` |
| A gate problem that was decided: fixed to text → `done`; `Leave out` → the field's existing `removed` look (unchanged) | — |
| Run `paused` (and while `Stopping…`), file not `done` and not `needs-you` | `stopped` (`cut: true` for the file named in the Paused line's `starts over`, F8 note 13) |
| Run `building` | every file with text is `done` |
| Run `done` | every file is `done` (or `removed`) |

**Step 5 is never done.** A fly sits at step 5 from 80 % until the server says it has text. It is bright, but it has no
halo and it still breathes. Only `done` has a halo, and that is how the eye tells them apart (W-B).

**`done` comes only from the server** (a `file` event with `step: 'done'` and a text level, or the GET). It never comes from
`progress` reaching 1.

### 1.3 Percent → step

```
progress = server's file.progress (0..1) if the event has it,
           else min(0.95, elapsedSec / etaSec)                       // the same estimate as the time line, F2.3
progress = max(progress, the last progress shown for this file)      // it never goes back within a file
step     = min(5, 1 + floor(progress × 5))                           // 0–19 % → 1, 20–39 → 2, 40–59 → 3, 60–79 → 4, 80–99 → 5
```

Contract note (new, F8 note 15): a `file` event **may** carry `progress` (0..1). Parakeet can send it per chunk. Without it
the estimate is used. The client re-reads `flies()` once a second while any file is `transcribing` (it already
ticks for the time line), so the step moves with no event.

### 1.4 How each state looks

Merlin's §3 table, as tokens. **The order must hold in greyscale.** Values are starting points, tuned only by pixel checks (§6).

| `state` / step | Colour | Light (alpha as seen) | Core radius | Halo | Motion | Read without colour by |
|---|---|---|---|---|---|---|
| `waiting` | `--fly` (216,242,106) | .30 | 1.8 px | — | wanders | dimmest, no halo |
| `transcribing` 1 | `#A3B48C` | .42 | 2.0 px | — | **breathes**, wanders at half speed | brighter, bigger, breathing |
| `transcribing` 2 | `#B6CB8A` | .54 | 2.1 px | — | breathes | one step brighter |
| `transcribing` 3 | `#C7DE86` | .66 | 2.2 px | — | breathes | one step brighter |
| `transcribing` 4 | `#D3EC7A` | .78 | 2.3 px | — | breathes | one step brighter |
| `transcribing` 5 | `--fly` | .90 | 2.4 px | — | breathes | brightest **without** a halo |
| `done` (the lit firefly) | `--fly` | 1.0 | 1.8 px | **steady 5 px at .16** | wanders, may shine as today (`processed`) | **the halo**: the only state with one |
| `needs-you` | `--fly`, **never red or salmon** | .90 stroke | hollow ring 2.5 px, 1 px stroke (today's `mark`) | — | wanders, never shines | **the ring**: the only hollow shape |
| `stopped` | `--fly` | **.22** | 1.8 px | — | **still** (nothing moves in Paused, F2.3) | dimmer than waiting; the line says `Paused` |

- A step change is a 400 ms cross-fade of light and radius. Reduce Motion: a snap.
- **The breath:** light moves between the step's value and value − .18, 2.4 s, ease-in-out. Only `transcribing` flies breathe.
- `done` and `needs-you` keep their look in Paused (halo and ring stay; only motion stops).
- **Many files, past `FIELD_CAP` (3,000):** drawn flies stand for the whole run by share. Of the `c` drawn flies, the
  first `ceil(c × needYou / n)` (at least 1 if any) take `needs-you`, then `round(c × done / n)` take `done`, then
  the active file(s) take `transcribing`, the rest `waiting` / `stopped`. So the lit share on screen always equals the
  line's `k of n` (W-E). Uncle Bob does this in `flies({ cap })`; the canvas stays dumb.
- Hover, focus or a click on a fly: no change, ever.

---

## 2. The run spot

### 2.1 Where

**One rule everywhere: the run spot sits at the top, level with the agent's name, beside what shows the run.** On `/new`
that's the field (the fireflies), so the spot sits on the field's top edge, level with the name. On the agent page there's
no field, so the spot sits under the name (F1.2). Below 640 px the field is covered, so it sits under the name there too.
The user learns one thing: "the run is at the top, by the name".

**On `/new`: the field's top edge, centred on the field, level with the agent's name.**

```
┌ field (left of the menu) ─────────────────────────────┐┌ #menu 380 px ─────────┐
│ ⌂                                                      ││                       │
│      Transcribing interview.m4a on this Mac ·   Stop   ││ Interview coach       │ ← same top (40 px)
│      5 of 19 · about 6 min left                        ││                       │
│      ▬▬▬▬▬▬▬▬▬▬▬•──────────────────────────────         ││ System prompt …       │
│                                                        ││                       │
│        ·    ◦   •      ·    ✺       ·     •            ││                       │ ← flies start below the spot
│     •     ·       ✺  ·    ·    •      ○     ·          ││                       │
└────────────────────────────────────────────────────────┘└───────────────────────┘
```

- Markup: the one `<section class="run" aria-label="Run" hidden>` (Findability F1.1: `p.run-line` role=status
  aria-live=polite, the one button, `div.run-time`, `ul.rows`) moves from `#menu > header` to be **the first child of
  `main`**. So the tab order is Home → the run button → the menu.
- CSS: `position: fixed; top: 40px; left: calc((100% - 380px) / 2); transform: translateX(-50%);
  width: min(480px, calc(100% - 380px - 96px))`. Solid page background (the ground, not glass, design rule), no border,
  no shadow, radius 12 px, padding 8px 12px.
- **The field makes room:** from the split on, the field's wander area starts at `top pad = 128 px` (not 32), whether
  the spot is showing or not, so flies never pass under the words and nothing jumps when the spot appears.
- **Below 640 px wide** (the field is covered by the menu), the same section sits back in `#menu > header` under
  `#name` (Findability F1.1). It's one element moved by one media query, never two copies.
- **On the agent page:** unchanged from F1.2 (under `#desc`, above the tabs, sticky). There's no field there, so the
  heartbeat dot breathes alone, and per-file states stay on the RAG rows.

### 2.2 What it holds

| Part | Spec |
|---|---|
| **The line** | F2.1's words exactly. The verb and file name in `--text`, the rest in `--quiet`, 13 px. At most 2 rows; the file name is cut in the middle at 28 characters, with the full name in `title` |
| **The one button** | Pinned top-right of the spot, level with the line's first row. 13 px, `--text`, 28 px tall hit area, min 44 px wide. Its word follows F3: `Stop` (plan, transcribing, reading, waiting) · `Resume` (paused) · `Continue` (gate, all set) · nothing (stopping, building, done, lost touch). **It's the same element in every state**, so a hand that pressed Stop finds Resume under it, and focus stays on it |
| **`Stopping…`** | Click `Stop` → at once the line says `Stopping…` and the button goes blank: it keeps its place and focus, gets `aria-disabled="true"` and its word goes to opacity 0. **Its `:focus-visible` ring stays on the button's box** (keyboard focus only, never for a mouse click), so focus never lands on something invisible (WCAG 2.4.7). A second click or Enter does nothing. When the server says it stopped, the button shows `Resume` in the same place. If it refuses: `Couldn't stop` with `Stop` (the model's existing `again`) |
| **The time line + heartbeat dot** | F2.3 unchanged (2 px track, 4 px `--fly` dot at the fill's end). New: the dot's breath and every `transcribing` fly's breath use **one clock** (`breathAt(t)`, one shared module), so they peak together. The CSS dot gets `animation-delay: -(t mod 2400) ms` from that clock when it starts |
| **The problem rows** (gate only) | `ul.rows` under the time line, inside the spot, as F1.1 says (max 6 × 32 px, then they scroll). The field is still at the gate, so the rows may cover it; the spot's solid ground keeps them readable |

### 2.3 States of the run spot

| Run | Line (F2.1) | Button | Heartbeat dot | Flies |
|---|---|---|---|---|
| Hidden (no run, or `done` on reopen) | — (`section.run` is `hidden`) | — | — | as the field is today; all with text are `done` |
| Planned | `19 files · 12 to transcribe, about 8 min · on this Mac` | `Stop` | steady .45 | all `waiting` (or `done` if they had text) |
| Transcribing / Reading | `Transcribing interview.m4a on this Mac · 5 of 19 · about 6 min left` (+ `· 1 has no text`) | `Stop` | breathes | one `transcribing`, the rest as they are |
| Waiting its turn | `Waiting for [Name]'s files · then about 8 min` | `Stop` | steady .45 | all `waiting` |
| Stopping | `Stopping…` | blank, holds focus (focus ring stays for keyboard) | finishes its fade, holds .45 | Settle (§3.3) |
| Paused | `Paused · 5 of 19 have text` (+ `· interview.m4a starts over`) | `Resume` | steady .45 | `done` lit, `needs-you` rings, the rest `stopped` (.22), all still |
| Paused after an error | `Paused · 5 of 19 have text · [message]` | `Resume` | steady .45 | as Paused |
| Lost touch (30 s – 2 min) | `Lost touch with the run · trying again` | none | steady .45 | keep their last look, still |
| Gate | `2 need you · 17 have text` + rows | `Continue` (aria-disabled until all decided) | steady .45 | `needs-you` rings, the rest `done`, still |
| All set | `All set · 18 have text, 1 taken out` | `Continue` | steady .45 | `done`; left out = `removed` |
| Building | `Merging…` · `Learning… 12 of 18` · `Writing the instructions…` | none | steady .45 | all `done`, wander as today |
| Done (live) | `Done · 18 files` | none | none | All lit once (§3.3), then calm |

---

## 3. One way only: the run card goes

### 3.1 Decision

**The run card is removed, not merged and not moved.** The run spot (§2) *is* the run's only place on `/new`.
There's one `section.run` per page and no other element anywhere that shows run state, except Home's one state word
(F1.3), which is a pointer and has no numbers or buttons.

### 3.2 What goes away (code and words)

| Goes | Where today |
|---|---|
| `.card.run` mounted into the Sketcher log: `mountRunCard({ log: $('#sketcher-log'), … })` | `new-agent.html:438–446` (`mountCard`) |
| `run-card.js` mounting into `log`. It keeps its API but takes `host` = `section.run` (F1.1). `show()` stops appending a card | `run-card.js:9, 17` |
| All `#sketcher-log > .card.run …` CSS. The row styles it needs move to `section.run .rows …` | `new-agent.html:264–286` |
| `onNeed` and `left.need(n, go)`, and `#handle.need` with its `n need you` label | `new-agent.html:440`, `run-card.js:7, 41`, CSS `:146` |
| `backTo` opening the Sketcher panel to reach the problem rows. At the gate, coming back puts focus on the first fix in `section.run .rows` | `new-agent.html:444` |
| `action: 'continue'` for Paused → `'resume'` (label `Resume`) | `run-model.js:139` |
| The `born` light-in for files restored from the GET (Kept light) | `creation-screen.js:575–580` |
| The bar on the RAG row | already gone by F2.3; must not come back |
| The Instructions row's *"The card ends with one line: `Done · 18 files`"*. On `/new` that line shows in `section.run` (§2.3 Done (live)), never in a card | `design-jony.md:146` (read only here; Columbo marks it when merging) |
| Words retired: `Continue` after a Stop; `n need you` on the handle | — |
| Old checks that ask for any of the above (the card in the log, the handle's count, `Continue` on Paused, the light-in on restore). They are rewritten to check the opposite, not deleted | `run-card.test.mjs`, `new-agent.test.mjs`, `run-model.test.mjs`, `creation-field.test.mjs`, and the Phase 8 list in `design-jony.md` (read only here; Columbo marks them when merging) |

What stays: the G3 notice (unchanged, the only notice), the Sketcher talking about files in its own words, the RAG
rows' per-file words on the agent page.

---

## 4. Live updates, no reload

Everything is drawn from the run model. The model changes only from the stream, the GET, or the user's own click.
Nothing ever needs ⌘R.

| Event (source) | Model change | Run spot | Flies | Moment |
|---|---|---|---|---|
| Drop read (client, before the server) | entries known | shows `[n] files · on this Mac`, `Stop` | new flies born `waiting` (today's light-in is fine: they're new) | — |
| `plan` (stream) | `reset(plan)`, phase `plan` | Planned line, `Stop` | files with text → `done` (no First light), others `waiting` | — |
| `file { path, step: 'transcribing' \| 'reading', progress? }` | merge | names the file, `k of n`, time left | that fly → `transcribing` step from progress, starts breathing in phase | — |
| `file { progress }` or the 1 s tick | progress goes up | time line steps (F2.3) | step may go up (400 ms cross-fade) | — |
| `file { step: 'done', level: ok \| doubtful }` | merge | `k of n` +1 | → `done`, `live: true` | **First light** (600 ms) |
| `file { level: 'failed' }` | merge | adds `· 1 has no text` | → `needs-you` ring | none (no magic on errors) |
| Click `Stop` (user) | `askStop()` | `Stopping…`, button blank | breath finishes its fade; wander slows to still over 800 ms | **Settle** starts |
| `error { kind: 'cancelled' }` (stream) | `stop()`, phase `paused` | `Paused · k of n have text` (+ `· x starts over`), `Resume` | unfinished → `stopped` .22; the `cut` fly fades over 600 ms **at the same moment** the line adds `starts over` | **Settle** ends |
| Stop refused (POST answer) | `stopRefused()` | `Couldn't stop`, `Stop` | back to running looks | — |
| Click `Resume` (user) | POST `…/workflows/:name`; the button turns `Stop` at once | Planned line, `Stop`, heartbeat dot back (the click visibly worked within 100 ms) | wander resumes over 800 ms; no fly breathes yet (the client never guesses which file is next); done flies don't change | — |
| `file { step: 'transcribing', progress: 0 }` right after Resume (note 16) | merge | names the file | that fly goes to step 1 and starts breathing, **in the same frame** as the line names it | **Wake** |
| `problems` (stream) | phase `gate` | `n need you · k have text`, rows, `Continue` | problem files → `needs-you`, the rest `done`, all still | none |
| A fix decided (user) | `decide()` | count changes; `All set` when none left | that ring → `done` (no First light) or `removed` | none |
| `step { name, done, total }` | phase `building` | `Merging…` / `Learning… k of n` | all `done` | — |
| `done` (stream) | phase `done` | `Done · n files` | all `done` | **All lit** once, only if the page watched it live |
| `error { message }` (stream) | phase `paused` + message | `Paused · … · [message]`, `Resume` | as Paused | none |
| Stream drops | keeps last state | keeps last line (F4.3), never says Paused by itself | keep last looks, still | — |
| GET (page open, focus, visible again, the 3 s poll when idle, F4.1) | `load(s)` | drawn in the server's state | **restored before the first frame**, no light-in | **Kept light** |

**New contract notes** (add to F8 when Columbo merges):
- **15.** A `file` event may carry `progress` 0..1 for the file being transcribed.
- **16.** On Resume, the server sends `plan` and then `file { path, step: 'transcribing', progress: 0 }` for the first file **as soon as it picks it**, before the model has warmed up (Wake within 1 s, Q-H).
- **17.** The GET for a paused run carries each file's `step` and `level` (already in `files`), so Kept light can draw done flies in the first frame.

---

## 5. First open, access, and the edge states

### 5.1 First open with a queue waiting (Kept light)

- The queue **never starts by itself** (Findability §2.3). From Home: the row says `Paused` → click → the agent's
  page (or `/new?agent=…` for a draft) → `Resume`. That's 2 clicks.
- On `/new`, the GET answers before the first frame is drawn: done flies are lit at their home spots, the rest are
  `stopped` (.22), and needs-you are rings. The whole field shows in **one fade of at most 200 ms**, never fly by fly.
  The heartbeat dot is steady. The line says `Paused · 12 of 19 have text`, and `Resume` is in its place.
- No First light, no All lit and no welcome effect on restore (W-G). The magic is that nothing was lost.
- If the run is still going when the page opens (another window, a quick reload), it's the same restore, then live
  updates go on from the next event.

### 5.2 Colour-blind (W-A, WCAG 1.4.1)

Every state is told by something that isn't hue: brightness order (waiting < steps 1–5), size (steps grow), the halo
(done only), the ring (needs-you only), motion (only transcribing breathes), and the line's words. needs-you is never
red or salmon. **Check:** two greyscale headless screenshots, one per moment the states can actually share (§6):
**mid-run** shows waiting, transcribing, done and needs-you as 4 distinct looks; **Paused** shows done, needs-you and
stopped as 3 distinct looks. (`stopped` exists only while Paused, and `waiting` / `transcribing` only while running, so
they are never on screen together.)

### 5.3 Reduced motion

- No wander (as today), no cross-fades, no swell: every change snaps.
- The breath becomes a switch between the two values every 2 s with no tween, on the active fly **and** the heartbeat
  dot, from the same clock. So "alive" still shows within 10 s (W-F).
- First light: halo on at once. All lit: no flash (the line's `Done` is the moment). Settle and Wake: snaps (Wake on the
  server's first `file` event after Resume, as §4). Kept light: no fade.

### 5.4 Screen readers and keyboard

- The field stays `aria-hidden`. The line (`role=status`, polite) is what's heard, with F2.1's words. **The
  announcement rule** (stated here; F2.1 gives only the words): the line's text is rewritten, and so announced, only
  when the F2.1 row changes, a new file is named, or `· n has no text` is added. `k of n` only moves when a new file
  is named, so it's heard with it. Time left sits in its own `span` with `aria-live="off"`: it still updates on screen
  (at most once a minute, F2.2) but isn't spoken on its own, only as part of the line when one of the above rewrites it.
- The button is a real `button`, in tab order right after Home. Enter or Space acts. Focus stays on it through Stop →
  Stopping → Paused → Resume. The line announces each of these three once: `Stopping…`, then
  `Paused · k of n have text`, then after Resume the line that comes back (the Planned line, then
  `Transcribing [file] …` when the server names the file).
  The button's accessible name follows its word (`Stop` / `Resume`). While blank it is `aria-disabled` and a click or
  Enter sends nothing; its `:focus-visible` ring stays on its box, so a keyboard user still sees where focus is.
- Contrast: the line's `--quiet` and `--text` both pass AA (4.5:1) on the spot's solid ground. The button's focus ring is
  1 px `--fly` at .45 (as `#home`), shown for keyboard focus only (`:focus-visible`), in every state including blank.

### 5.5 Empty, error, all done

| State | What shows |
|---|---|
| **Empty** (no files yet) | No run spot, no flies. `Select Folder` as today. No placeholder (F0, B12) |
| **A file fails** | Its fly becomes a ring. The line adds `· 1 has no text` while running. The gate comes once, at the end |
| **Server error mid-run** | `Paused · k of n have text · [message]` with `Resume`. Flies as Paused |
| **Can't reach the app** | Keeps its last looks. After 30 s: `Lost touch with the run · trying again`, no button. After 2 min: Paused with `Resume` (F4.3) |
| **All done, live** | The last First light, then All lit once (1.2 s), the line `Done · 18 files` until the page is left |
| **All done, on reopen** | No run spot (GET `done` = no line). Every fly lit with its halo, no flash |

---

## 6. Acceptance checks

Every check runs on the app opened with Start, with the samples in `test/fixtures/three-to-thrive/` plus a fake
19-file and a fake 140-file stream. Never ⌘R. Each check gets a DOM/unit test **and** an offscreen headless check of
pixels (design rule: what the eye sees). Never capture the real screen.

**Data**
- [ ] `flies()` returns one entry per file with `fileId` = path, and `state` is one of the five values.
- [ ] Step mapping: progress .00/.19/.20/.59/.80/.99 → steps 1/1/2/3/5/5. Progress 1.0 without a server `done` stays step 5.
- [ ] A lower progress after a higher one doesn't lower the step.
- [ ] `done` appears only after a server `done` (event or GET).
- [ ] With 4,000 files and 1,000 done, the share of drawn flies that are `done` is 25 % ± 1 fly, and at least one ring shows if any file needs you.

**Looks (pixels)**
- [ ] A greyscale headless screenshot **mid-run** shows waiting, transcribing, done and needs-you as 4 distinct looks.
- [ ] A greyscale headless screenshot **Paused** shows done, needs-you and stopped as 3 distinct looks.
- [ ] Measured light rises strictly: waiting < step 1 < … < step 5.
- [ ] A fly at step 5 in Paused has no halo; every done fly has one; only needs-you is hollow.
- [ ] Hovering or clicking a fly changes nothing.

**Run spot**
- [ ] On `/new` at 1280×800, `section.run` is inside the field area (left of `#menu`), its top within ±4 px of `#name`'s top, and no fly is drawn inside its box.
- [ ] Below 640 px it is in `#menu > header` under `#name`. There's exactly one `section.run` on every page and width.
- [ ] `#sketcher-log` never contains `.card.run`; the handle always reads `Sketcher`; no `.card.run` CSS is left.
- [ ] Stop → `Stopping…` within 100 ms (button blank, focus kept, a second click sends nothing) → `Paused · k of n have text` with `Resume` at the same x/y (±2 px), focus on it.
- [ ] Stop pressed from the keyboard: during `Stopping…` the blank button still shows its `:focus-visible` ring (pixel check: ring drawn, word not). Stop clicked with a mouse: no ring.
- [ ] Paused never shows `Continue`; the gate never shows `Resume`.
- [ ] Resume → the button reads `Stop` and the heartbeat dot is back within 100 ms; no fly breathes before the server's first `file` event.
- [ ] From that `file { step: 'transcribing', progress: 0 }` event's arrival, the fly (step 1, breathing) and the line naming the file show within 1 s, in the same frame as each other.
- [ ] The active fly's breath and the heartbeat dot peak within 100 ms of each other.

**Live and restore**
- [ ] Every row of §4's table, played from a fake stream, changes the spot and the flies with no reload.
- [ ] Reopening a Paused run draws done flies lit in the first frame, with no fly-by-fly light-in.
- [ ] First light plays on a live `done` only, never on restore. All lit plays once on a live finish and never on reopen.
- [ ] A cut file's fly fades to `stopped` in the same frame window (±100 ms) as `starts over` appears.

**Access**
- [ ] Reduce Motion: no tweens anywhere; across any 10 s mid-run the active fly's light and the dot's opacity each change at least twice.
- [ ] Paused, gate, done: no fly and no dot changes for 10 s.
- [ ] The line text passes 4.5:1 on its ground; the button is reachable by Tab right after Home and works with Enter and Space.

**People** (Roadmap check, not a build gate)
- [ ] After a wrong drop, "stop it now": the click lands within 3 s, and the pointer goes to the run spot first.
- [ ] With 140 flies, the active fly is found within 2 s (Q-F).
- [ ] After a Stop, asked "is it finished?", the person says no (W-B).

---

## 7. Assumptions (guesses; check in the Roadmap)

- The field's top edge is close enough to the flies to read as "theirs" (Q-B). *Check:* the wrong-drop person test above.
- Five brightness steps can be told apart on a 2 px dot (Q-D). *If not:* Merlin's backup 2 (brightness and size only, one hue). The states and shape here don't change.
- Parakeet can report progress per chunk. *If not:* the elapsed/eta estimate carries it and the step still rises.
- A 128 px top pad doesn't make the field feel cramped at 1024×768. *Check:* the headless screenshot.
