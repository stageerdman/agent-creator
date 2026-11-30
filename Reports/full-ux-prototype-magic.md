# Full UX prototype: magic moments and names for Know, Identity, Share and Past talks (Merlin)

*Merlin, 2026-11-30. For Jony (build), Eraser (cut review), Columbo (fit).
Built on `Reports/full-ux-prototype-behaviours.md` (B#, D#) and
`Reports/full-ux-prototype-roadmap.md` (FULL-UX steps). Reuses the
existing magic: the Fireflies DNA soul (`createDna`, `notice()`, `flash()`
in `fireflies-dna.js`), the left-side "coming to sit" landing and the
look-back flash (`Reports/left-side-magic.md`), and the lit/dim firefly
language of Settings (`Reports/settings-magic.md`). No new screen, no new
way in. Nothing in `src` was changed.*

## Summary

The world stays the **portrait studio** and its light is the **firefly**.
One rule carries every moment below: **a lit firefly means "here, and
real"; a dim one means "not here" or "not real yet".** That one rule gives
the preview mark, Share's "stays here" list and the soul redraws a meaning
without a single new word.

Seven names, four screens, **one moment per name**, all short:

| Name | Step | The moment | When | Length |
|---|---|---|---|---|
| Preview mark (all mocks) | FULL-UX 0 | **The unlit firefly**: `○ Preview` | always, static | none |
| **Know** | 1.1 | **Moved lines blink once** in their new row | the first time Profile paints after the map changed | 1020 ms each, 90 ms apart |
| **Identity** | 2.1 | **The look-back flash** on the face when the panel closes, only if the look changed | closing Identity | 1020 ms |
| **P7** Draw three more | 2.2 | **New sittings**: the three new drawings fill in dot by dot | each "Draw three more" | ≤ 840 ms |
| **P11** Traits | 2.3 | **The face follows the trait** (the drawing eases to the new tint while you move it) | while a trait moves | about 200 ms of ease |
| **Share / P6 export** | 3.2–3.3 | **Lit travels, dim stays**: on Export, the Travels dots flash together, the Stays-here dots stay dim | clicking Export | 1020 ms |
| **P6 import** | 3.5 | **Who is in it**: the sample's face fills in as it opens | opening a valid or clashing sample | ≤ 600 ms |
| **P9 Past talks** | 4.3 | **Back where you were**: the last line of this talk glows faint as you return | `Back to this talk` | 600 ms fade |

Know in demo (1.2) and Identity for demo/drafts (2.4) get **no moment of
their own**: they show the same moments as the real screens, and the
preview mark. 3.1, 3.4, 4.1 and 4.2 are plain on purpose (see §4).

## 1. The person, the true job, and the source

From Columbo's dives: Know and Past talks are weekly and practical
(D1–D4), Identity is rare and playful (D5), Share is rare and protective
(D6, D7). So the magic is quietest where people come back often, and
lives in **recognition** (Identity, import) and **reassurance** (Share,
Know) where it matters once.

The true job behind all four: *"show me what is really here."* What it
knows now (Know), who it really is (Identity), what really leaves
(Share), where I really was (Past talks).

Things in the world that do that job:

| # | Source | How it maps | Verdict |
|---|---|---|---|
| 1 | **Fireflies: lit means present.** A firefly's light is its "I'm here". A dark one is simply not showing. | lit = real / travels / changed; dim = preview / stays / unchanged | **Kept. The spine.** It's already the app's light; it needs no explaining. |
| 2 | **A portrait sitting redone.** The painter does three quick studies from the same sitting; you pick one. | Draw three more = three studies from the same references | **Kept** for P7. Same DNA, new studies, the original stays first. |
| 3 | **A customs declaration**: "goods to declare / nothing to declare" | Travels / Stays here | Kept only as the *shape* of the Share list (two columns). The customs look is cold and suspicious. |
| 4 | **A bookmark ribbon** left in a book | Back to this talk | Kept as the *feeling* for 4.3 (you land on your page); no ribbon is drawn. |
| 5 | **Tide marks on a beach** ("the water was here") | `· was Not trained for` | Kept as the *feeling*: the mark shows where the line used to be, once, then the sand is smooth again. Words only. |
| 6 | Seed packets and a garden | growing knowledge | Dropped: every app uses it, and it says nothing about a person. |
| 7 | A suitcase being packed | export | Dropped: a packing animation implies a real file is made, which the mock must never imply. |
| 8 | A passport photo booth | Identity | Dropped: it leads straight to a photo, against "AI souls, not human faces". |

## 2. The moments

Each moment: step, behaviour, what happens, what it means, what the user
feels, when it plays, how long, Reduce Motion, weight, who builds it.
"Reduce Motion" means `prefers-reduced-motion: reduce` (macOS Reduce
motion), read the way the page already does for `createDna`.

### FULL-UX 0 · The preview mark: the unlit firefly

- **Behaviour:** watch-out "mocks mistaken for real"; insight 7.
- **What:** at the top of every mock panel, the same small mark:
  `○ Preview` — a hollow lime ring (the firefly *unlit*), then the word in
  `--quiet`. Next to it, one plain line per panel (the roadmap's own
  words): Identity `not kept`, Share `no file is made yet`, Import
  `sample files`, Past talks `sample talks`, Know in demo `sample map`.
  So it reads `○ Preview · sample talks`.
- **Means:** "this light isn't lit yet": it's real in look, not yet in fact.
- **Feels:** calm and honest, never "broken".
- **When / length:** always shown, static. **No motion ever** — a mark that
  moved would draw the eye from the work, and "no moment may hide or
  style away whatever tells the team a value is mock".
- **Reduce Motion:** nothing to change.
- **Weight:** tiny (one shared element). **Builds:** Jony (once, in
  `mock-data.js` or a shared helper, so all panels use the same words).

### Know · FULL-UX 1.1 · Moved lines blink once

- **Behaviour:** B4 "check what changed after adding material", D4 ("did
  it get the book?").
- **What:** the line that changed row shows its mark `· was Not trained
  for` (or `· new`). The first time Profile paints with that mark, the
  line's text does one firefly flash: from `--quiet` up to full lime and
  back to normal text colour, using `flash()` (rise 120 ms, fall 900 ms).
  Several moved lines flash one after another, **90 ms apart** (the DNA's
  own `STEP`), at most **6** flashes; more moved lines still get the mark,
  just no flash.
- **Means:** a firefly that just showed up where it wasn't before. The
  mark (words) says where it came from; the light says "look here".
- **Feels:** "Money moved to Good at. Yes, it got the book."
- **When:** once, when Profile first paints with marks. It plays with the
  mark, so it also happens only once (the next visit shows both plain, as
  the roadmap says). Never on an agent's first visit (no marks then).
  Typing or clicking anywhere doesn't wait for it; it's only colour.
- **Length:** 1020 ms per line; with 6 lines, done in about 1.5 s.
- **Reduce Motion:** no flash. The line is shown in full lime at once and
  stays so for this visit; the `· was …` words carry the meaning.
- **Weight:** light (a CSS class with a keyframe matching `flash()`;
  stagger by `animation-delay`). **Builds:** Jony (`know-view.js`).
- **Never:** on the `· from` file names, on Quality or any score.

### Identity · FULL-UX 2.1 · The look-back flash

- **Behaviour:** B12 "click the face to see what happens", D5 ("their pick
  shows wherever the face shows").
- **What:** opening Identity has no show: the panel appears in place under
  the header (160 ms fade), the current face is the first, selected
  option. When the panel closes (close or Esc) and focus returns to the
  face, **if the look changed while it was open**, the big face calls
  `logo.notice()` once — all its dots flash together. If nothing changed,
  nothing happens.
- **Means:** the same "here's what changed" flash the Sketcher's glass
  already gives when it closes (`left-side-magic.md` ★3). One language:
  *you stepped aside, and the likeness answers when you come back.*
- **Feels:** "That's her now."
- **When:** closing the panel, only after a change. So the 100th close
  with no change is silent.
- **Length:** 1020 ms (the `flash` curve). The 700 ms guard inside
  `notice()` stops doubles.
- **Reduce Motion:** the panel appears and goes in place (0 ms); no flash
  (`notice(true)` already does nothing). The changed face is the
  statement.
- **Weight:** tiny (one flag + an existing call). **Builds:** Jony
  (`identity-view.js`).

### P7 · FULL-UX 2.2 · New sittings (Draw three more)

- **Behaviour:** B7 "redraw the soul until it feels like them", D5
  ("options from the same DNA, so it still is her").
- **Name:** the button reads **`Draw three more`** (already on the word
  list, §6). It says exactly what happens; "Draw again" could read as
  "redraw the original". Jony: use this word in place of the roadmap's
  "Draw again".
- **What:** each of the three new drawings is a fresh `createDna` that
  starts empty and gets the agent's files through `setFiles(all)`, so its
  dots **land one by one** like fireflies coming to sit — the same
  landing the left side uses. They start **120 ms apart** (left to right).
  The original, first in the row, stays lit at rest and never redraws.
- **Means:** three new studies from the same references. Because they
  fill from the *same* files, people see it's still this agent.
- **Feels:** a small "ooh, let's see"; then the pick.
- **When:** every click on `Draw three more`, and the first time the panel
  opens (the first three).
- **Length:** cap each drawing's landing at **600 ms** (hurry the queue:
  step = min(`STEP`, 600 / dots)); with the stagger, all three are full
  within **840 ms**. A drawing can be picked while it's still landing; the
  pick shows the full face at once. Picking a drawing: the big face
  crossfades to it in **200 ms**, no flash (the flash is kept for closing,
  above).
- **Reduce Motion:** the three drawings are created with their files
  (lit at rest, no landing) and the big face swaps at once.
- **Weight:** light (existing `createDna`, three small canvases).
  **Builds:** Jony (`icon-mock.js`, seeds from `mock-data.js`).

### P11 · FULL-UX 2.3 · The face follows the trait

- **Behaviour:** B11 "adjust a trait to fit the person", D5 ("warmer, no,
  too soft").
- **Names:** section label **Traits**. Trait names stay plain words:
  **Warmth · Edge · Calm · Curiosity**. The plain line, as the roadmap
  says: `Changes the look only. To change how [Name] talks, use the
  Sketcher.`
- **What:** moving a trait changes the selected drawing and the big face
  *while you move it*: Warmth shifts the colours warmer, Edge tightens the
  spread, Calm slows the blink, Curiosity widens the drift. The drawing
  eases to each new value through `draw()`'s own ease (about 200 ms), so
  it feels like the soul leaning, not jumping.
- **Means:** a palette being mixed. The words "look only" keep it from
  seeming to change the voice (watch-out).
- **Feels:** playful, a bit of "there, that's her".
- **When:** while a trait control moves. Nothing plays on its own.
- **Length:** follows the hand; settles about 200 ms after the hand stops.
- **Reduce Motion:** the drawing jumps to the new value with no drift and
  no blink (`draw(t, dt, true)`), so a still frame before and after is
  visibly different in colour and spread (the roadmap's check). Calm and
  Curiosity, which only change motion, show as a change in spacing and
  brightness under Reduce Motion, so every trait still visibly does
  something.
- **Weight:** light, if the traits feed `makeLook`-style options to the
  existing drawing; if `createDna` has no hook for it, Jony may redraw a
  new `createDna` with the tinted look, lit at rest, on each change.
  **Builds:** Jony (`characters-mock.js`).

### Share · P6 export · FULL-UX 3.2–3.3 · Lit travels, dim stays

- **Behaviour:** B8, B9 "check what's inside the export", D6 ("relief
  when the map stayed home").
- **Names:** link **Share** (top bar, the roadmap's word). Panel lists:
  **Travels** and **Stays here** (the word list's own "Stays here"). Under
  Stays here, one microcopy line: `Only you see these. They stay on this
  Mac.` Button **Export**. After it: `Would be made: [Name].agent · [total
  size]`.
- **What:** each Travels row starts with a small **lit** lime dot; each
  Stays-here row (the map, the quality report, talks) with a **dim**
  hollow one — the same pair as the preview mark and Settings' save dot.
  On **Export**, all Travels dots flash once together (`flash()` curve);
  the Stays-here dots stay dim and still. The "Would be made" line appears
  at the same time.
- **Means:** these lights go with [Name]; those stay home. The moment of
  exporting shows, once more, exactly what leaves.
- **Feels:** careful → relieved. "The map stayed home."
- **When:** once per click on Export. The dots themselves are static.
- **Length:** 1020 ms.
- **Reduce Motion:** no flash; the line appears at once. The dots and the
  words already say it.
- **Never:** no download, no progress bar, no "Packed ✓" — a fake success
  could be trusted. The preview mark stays visible beside the line.
- **Weight:** tiny (CSS). **Builds:** Jony (`share-view.js`).

### P6 import · FULL-UX 3.5 · Who is in it

- **Behaviour:** B14, B15 "import an agent file", D7 ("before anything is
  added: who it is").
- **Names:** the home line **`Import an agent file`** (roadmap). Outcomes:
  **`Add to agents`**, and for a clash **`Keep both`** · **`Cancel`**
  (both already plain words). Preview line: `Would be added as [Name] ·
  new here` (for Keep both: `[Name] (2)`). "new here" is the word list's
  mark for an imported agent.
- **What:** opening the valid or the clashing sample, its face is a fresh
  `createDna` from its mock files whose dots **land one by one**, the same
  landing as P7. The name and file list are there at once; only the face
  fills in.
- **Means:** someone arriving and sitting down. You see who before you
  let them in.
- **Feels:** "Oh, it's the editor." For the clash: the familiar face
  arriving makes "Keep both or Cancel" obvious.
- **When:** each time a valid or clashing sample is opened. **Never for
  the broken file** (no magic on errors): it shows only the plain reason
  and a way back.
- **Length:** ≤ 600 ms (same hurried landing as P7).
- **Reduce Motion:** the face is shown lit at rest at once.
- **Weight:** tiny (existing `createDna`). **Builds:** Jony
  (`export-import-mock.js`).

### P9 Past talks · FULL-UX 4.3 · Back where you were

- **Behaviour:** B1 "pick up an earlier talk", D1 friction "the current
  talk disappearing" and "not knowing which talk the box will send to".
- **Names:** the line above the log: **`This talk · [title]`** and the
  link **`Past talks`** (word list). In the list: `This talk` first, then
  topic titles with a day (`The job offer · Thu`). Search placeholder:
  **`Search past talks`**. Nothing found: `No talk mentions '[word]'.`
  A past talk's box line: `Picking up a past talk comes with chat
  history.` · **`Back to this talk`**.
- **What:** on `Back to this talk`, the real log comes back scrolled to
  where it was, and its **last line glows faint lime behind the text**
  for a moment, then fades, while focus is already in the box.
- **Means:** a bookmark ribbon: you land on your own page, the one the box
  writes to.
- **Feels:** "Right, I'm back. This is where it goes."
- **When:** only on `Back to this talk` (and clicking `This talk` in the
  list, which does the same). Never on page load, never while an answer
  streams (Talk is never slowed).
- **Length:** a 600 ms fade from .14 lime background to none. Focus moves
  at once; nothing waits for the fade.
- **Reduce Motion:** no glow. Focus in the box and the `This talk ·
  [title]` line carry it.
- **Weight:** tiny (one CSS class). **Builds:** Jony
  (`chat-history-mock.js`).

## 3. Names on screen (new for this stage)

Plain labels, the world only in marks and microcopy. Words already on the
list (§6 of `updates/2026-11-25 FULL-UX - OPEN/magic-merlin.md`) are
reused, not renamed.

| Where | On screen | Microcopy / marks | Already on the list? |
|---|---|---|---|
| Every mock panel | **Preview** (`○` unlit ring) | `· not kept` / `· no file is made yet` / `· sample files` / `· sample talks` / `· sample map` | new |
| Know, moved line | (no label) | `· was [old row]` · `· new` | roadmap |
| The face (button) | aria/tooltip `Change [Name]'s look` | — | roadmap (not the cut `Change face…`) |
| Identity panel title | **[Name]'s look** | — | new |
| P7 | **Draw three more** | — | yes |
| P11 | **Traits**: Warmth · Edge · Calm · Curiosity | `Changes the look only. To change how [Name] talks, use the Sketcher.` | new |
| Share link / panel | **Share** | — | new (replaces `Export [Name]…` as the way in) |
| Share lists | **Travels** · **Stays here** | `Only you see these. They stay on this Mac.` | Stays here: yes |
| Export | **Export** | `Would be made: [Name].agent · [size]` | Export: yes |
| Import (home line) | **Import an agent file** | — | roadmap (in place of `Import…`) |
| Import outcomes | **Add to agents** · **Keep both** · **Cancel** | `Would be added as [Name] · new here`; broken: `This file is from an older version and can't be read.` | Keep both, new here: yes |
| Past talks | **This talk** · **Past talks** · **Search past talks** · **Back to this talk** | `No talk mentions '[word]'.` · `Picking up a past talk comes with chat history.` | Past talks, Search past talks: yes |

**For Columbo:** the new words above belong in §6 of the FULL-UX
`magic-merlin.md`. I own only this file, so I didn't edit it. `Share`
and `Import an agent file` replace `Export [Name]…` and `Import…` as the
ways in, so the old two should be struck there to keep one word per
action.

## 4. Every idea I considered, and the cuts

| # | Idea | Verdict | Why |
|---|---|---|---|
| 1 | Unlit ring as the preview mark | **Kept** | the world's own "not yet real", static |
| 2 | Preview mark that pulses | Cut | motion on the honesty mark distracts and could read as "loading" |
| 3 | Moved lines blink once | **Kept** | answers "did it get the book?" in the one second they look |
| 4 | Moved lines slide from their old row to the new one | Cut | pretty once, but it delays reading Profile, and the `· was` words already say where from |
| 5 | Not-trained-for lines glow to invite adding | Cut | nags, and a second call toward adding beside the Sketcher link |
| 6 | Look-back flash on closing Identity | **Kept** | same language as the Sketcher's glass |
| 7 | The face lifts or zooms into the panel when opened | Cut | travel with no meaning; the panel opens under it anyway |
| 8 | New sittings land dot by dot | **Kept** | shows the same references at work, ≤ 840 ms |
| 9 | Big face flashes on every pick | Cut | repeats with every try; the close flash says it once |
| 10 | Shuffle/card-flip animation for Draw three more | Cut | a slot-machine feel; it's a sitting, not a lottery |
| 11 | Traits ease the drawing live | **Kept** | the change is the feedback |
| 12 | Trait names like "Spark" or "Ember" | Cut | needs explaining; Warmth and Edge are plain |
| 13 | Lit travels, dim stays | **Kept** | the heart of Share, in one look |
| 14 | Files fly from Travels into a parcel on Export | Cut | implies a real file was made; heavy |
| 15 | "Packed" with a tick after Export | Cut | a fake success someone might trust (D6) |
| 16 | The imported face fills in | **Kept** | "who is in it" before you let them in |
| 17 | Imported agent flashes on the home list | Cut | the mock adds nothing to the list; it would lie |
| 18 | Any motion on the broken import | Cut | no magic on errors |
| 19 | Last-line glow on Back to this talk | **Kept** | answers "where will this go?" (D1) |
| 20 | Past talks list slides in like a drawer | Cut | P9 is weekly; motion there wears thin. Shown in place. |
| 21 | Search matches light up one by one | Cut | the list must filter at once (D3); the marked word is enough, static lime underline |
| 22 | Past talks fade older with age | Cut | colour as meaning; the day already says it |
| 23 | A soft sound on export or pick | Cut | the app has no sound |

## 5. Shared rules for Jony

- **Durations:** everything here is ≤ 1020 ms (the firefly flash), and
  nothing blocks a click, a key or focus. Landings can be interrupted by a
  pick.
- **Reduce Motion:** every moment above has its still version; marks and
  words always stay, because they carry the meaning.
- **Never colour only:** lit/dim dots always sit beside words (Travels,
  Stays here, Preview, `· was`). Dots are `aria-hidden`; the words are
  read.
- **Focus:** magic never moves focus. Closing a panel returns focus to
  what opened it (the face, Share); Back to this talk puts it in the box.
- **No `/api/` call** is ever made by any moment here; they only use the
  page's agent object, `createDna` and `mock-data.js`.

## 6. Hand-offs

- **Jony:** build the eight moments in §2 in the files named there; use
  the §3 words (notably **Draw three more** in place of "Draw again").
  Add tests that the moved-line flash plays once and only on marked lines
  (max 6), the Identity flash fires only after a change, P7's three
  landings finish within 840 ms, the broken import has no face, and that
  every moment has its reduced path.
- **Eraser:** check by pixels, not state: the preview ring is the same in
  all five mock panels; under Reduce Motion two frames 300 ms apart are
  equal in each panel; the Export flash never sits without the "Would be
  made" line and the preview mark beside it.
- **Columbo:** add the §3 words to the names table; strike
  `Export [Name]…` and `Import…` there.

## Assumptions

- Teammates' files aren't in my checkout. I assumed the agent page draws
  the big face with `createDna` and already has a `logo.notice()` on it,
  as the home and left side do.
- If `createDna` can't take a trait tint, Jony redraws a tinted
  `createDna` lit at rest per change (noted in P11); no change to
  `fireflies-dna.js` is required.
- `[Name].agent` is a placeholder file name in the mock only; the real
  format is P6's later decision.

## Sources

- `Reports/full-ux-prototype-behaviours.md`, `Reports/full-ux-prototype-roadmap.md`
- `Reports/left-side-magic.md` (landing, look-back flash), `Reports/settings-magic.md` (lit/dim dot)
- `updates/2026-11-25 FULL-UX - OPEN/magic-merlin.md` §6 (names), §8 (motion rules)
- `src/server/public/fireflies-dna.js` (`createDna`, `setFiles`, `notice`, `flash`, `STEP`, `STEP_REDUCED`)
- `principles/magic-ux/design-rules.md`, `principles/magic-ux/world-and-words.md`
