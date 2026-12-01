# The Build moment: the meadow, the roosts, and fireflies flying home

Merlin (Magic Director), 2026-12-01. For **Jony** (`design/build-moment.md` and the roadmap), then **Eraser**
(`Reports/build-moment-signoff.md`).

This builds on `Reports/build-moment-behaviours.md` (Columbo: **B1–B18**, **W-A–W-K**, **Q-A–Q-H**),
`design/firefly-progress.md` (the run spot, the five fly states, one button, Kept light), and
`Reports/firefly-progress-magic.md` (kindling, the lit firefly, First light, All lit, Settle, Wake, Kept light).
I don't repeat them. I point to them as *(spec §2.3)* or *(FPM §5)*. **Where a word here and F2.1 differ, F2.1 wins**,
except for the build lines in §5, which are new and are written for this goal.

Every idea that could confuse people is marked **⚑ E1…E6** so Eraser can judge it. The full list is in §8.

---

## Summary

**The open field is a meadow. The three categories are roosts. Building means the fireflies fly home.**

In nature, fireflies spend the evening scattered across a meadow. Then many of them gather in one tree and slowly
**start flashing in time with each other**, until the whole tree pulses as one light. (Congregating fireflies really
do this, along rivers in Southeast Asia and in the Smoky Mountains.) That is exactly what a build does: many separate
files go to one place and become **one text**: one set of Instructions, one Knowledge, one set of Skills.

So the build reads like this:

1. **Gathering (before Build).** The flies wander the meadow, dim. Nothing breathes, so nothing is being worked on.
   One quiet line says so (B1, W-A).
2. **The call (press Build).** All the flies in the build blink once, together. Files that aren't used don't blink
   (B5, W-F).
3. **Kindling (transcribing).** One file at a time brightens where it is, as the firefly spec already says. When it
   gets its text (First light), it **flies home** to its roost in the menu. So the meadow empties as the build goes,
   and the roosts fill up (B6).
4. **Syncing (merging).** Once all of a roost's flies are home, they stop drifting and **pulse together**, slowly, on
   the shared heartbeat. Many files are becoming one text (B6, FP Q-A "alive every 10 s").
5. **Steady glow (written).** The roost's pulse settles into one steady light. A plain `written` sits under its title.
   It lasts. Anyone who missed the moment still sees it (B11, W-B).

Whatever is left in the meadow at the end is honest: files that weren't used (dim) and files that had no text
(rings). They never flew home, because they aren't in the agent (W-F, B12).

Nobody needs any of this explained. People see: "they're leaving the field and going into Knowledge. Knowledge is
pulsing. Now it's steady and says written." The meaning only keeps the team's choices consistent.

---

## 1. Who arrives, and what this moment is really for

- **Mood at the card:** careful. A small leap of faith, often late in the day (B4). Afterwards they want to hand it off,
  walk away and glance back (B6). The next morning: low hopes (B8).
- **The true job of the Build moment:** *"Take my pile and make it into one mind, and let me trust it while I'm not
  looking."* Underneath that: **"show me where each thing went, and that nothing got lost on the way."**

## 2. Where else this job is done (searched wide, tested hard)

| Source | How it maps | Verdict |
|---|---|---|
| **Fireflies congregating in one tree and syncing their flashes** | Scattered files → one category; many flashes → one rhythm = many files → one text; a steady tree = written | **Kept: the world.** It's already the app's world, every phase has a natural look, and merging (the hardest phase to show, B6) gets its own honest motion |
| Bees bringing nectar home and capping the comb when the honey is ready | Forage = files, comb = category, capped cell = written | Backup look for "written" only. It's a strong, true picture, but it brings in a second creature. A cap-like ring would fight the needs-you ring |
| A kiln: load it, close the door, fire it, and don't open it mid-firing | Gathering → Build → locked while firing | **Kept as evidence** for the locks (B9): a kiln's closed door is a *kind* lock with an obvious reason. It's not a look |
| Bookbinding: *gathering* signatures, then sewing them into one book | The two halves, gather → bind | Cut as a look (it isn't fireflies). It confirms the word *gathering* for the first half, internally |
| A post office sorting room: letters into pigeonholes | Files → categories | Cut. It's office-cold and implies a person reads every letter, which is the privacy fear (W-K) |
| Bread proofing and baking | Waiting, rising, done | Cut. There's no "where each thing went", and that is the main question (B3) |
| A lantern festival: one lantern lit after another | Order and progress | Cut, as in FPM §2: it implies a path and positions |

**Recommended world:** the meadow and the roosts (below). **Backup 1:** the same phases with no flight. A done fly
fades out in the meadow while one fades in at its roost (lighter to build, ⚑ E2 goes away). **Backup 2:** no syncing.
A merging roost's flies simply all breathe on the shared clock as one group, which is the same look with a plainer
explanation. Both backups keep every state and word in §5.

---

## 3. (a) The Build card and its one button

**On screen it stays plain** (world-and-words: labels plain, the world lives in marks and motion).

```
┌ Sketcher ─────────────────────────────────────────┐
│  Build Interview coach                             │
│                                                    │
│   ⁖  Instructions        3 files                   │
│   ⁘  Knowledge          31 files                   │
│   ∴  Skills              2 files                   │
│      Not used            4 files · they stay put   │
│                                                    │
│   About 25 min · on this Mac · you can stop it     │
│                                       [ Build ]    │
└────────────────────────────────────────────────────┘
```

- **The button says `Build`.** One word, one action (design rules). There's no second word on the card and no
  confirm after it (B4, team rule "Undo/Stop over confirm"). The card's title is `Build [Name]`.
- **Firefly touch 1, the little roosts:** each row starts with a tiny cluster of dots (at most 7) drawn from that
  category's real file count. It's the same cluster the menu's roost shows. So the card, the meadow and the menu
  speak one language: *"these little clusters are where they'll go."* It's static, with no motion (B3).
- **Firefly touch 2, the glance:** hovering or focusing a row makes **that category's flies in the meadow** brighten a
  little (.30 → .50) while the pointer stays. Nothing else changes. That's "show me what goes where" (B3) without
  reading 31 names. **⚑ E3**: the brightening could read as "it started". Keep it under step 1's light (.42 → it's
  .50 here, so Jony may lower it to .40), never let it breathe, and never let it change the line.
- `Not used · they stay put` answers W-F in four words: unsorted files are not quietly built and not quietly put in
  Knowledge. (`they stay put` is new microcopy, see §6.)
- `About 25 min · on this Mac · you can stop it` answers B4's three doubts. "On this Mac" is already F2.1's phrase.
  If merging calls Claude (Q-A), it must say so here instead. The honesty of the card depends on that answer.
- **One live card (W-G).** When a newer card appears, the older one loses its button and shrinks to one quiet line:
  `Replaced below`. When Build is pressed, the card loses its button and becomes a record:
  `Started 17:40 · 36 files`. **Stop never appears in the card** (Q-H, W-G). Stop lives only at the run spot.
- **The AI's offer (W-D, B13):** the Sketcher's words before an offered card never sound like it already began.
  Good: `Here's what I'd build. Press Build when you're ready.` Never: "Starting now", "Shall I start?", "Building…".

**Internal names (not on screen):** *the meadow* (the open field), *a roost* (a category's cluster in the menu),
*the call* (the press on Build), *homing* (a done fly's flight to its roost), *syncing* (merging),
*steady glow* (written).

---

## 4. (b) The build visual, per phase

The firefly spec's per-file looks stay exactly as they are (spec §1.4: brightness order, halo = done only,
ring = needs-you, only `transcribing` breathes, hue never carries a state). What's new is **where a fly is**
(meadow or roost) and **how a roost looks** (four roost phases).

### 4.1 Light and colour

- One hue family, as today: `--fly` lime with the sage kindling steps. **No colour per category.** The roost's
  place in the menu (Instructions top, Knowledge middle, Skills bottom) says which one it is. Hue would be unreadable on
  1.8 px dots (FP W-A).
- Brightness tells the roost phase, and it reads in greyscale:
  waiting roost (empty or a few dim seeds) < filling roost (lit flies arriving) < syncing roost (all pulse together) <
  written roost (all steady at full, and the cluster's halo merges into one soft glow behind it).

### 4.2 The flow, phase by phase

| Phase (data) | Meadow (the field) | The roost (menu section) | What it means |
|---|---|---|---|
| **waiting** (`queued`, before and after Build) | The fly wanders at .30, no halo, doesn't breathe (spec `waiting`) | Empty, or holding only flies that already had text before | Not started. It waits for you |
| **transcribing** | Kindles in place: steps 1–5, breathing on the shared clock (spec §1.4). Only 1 or 2 at a time | Unchanged | This one is being turned into words right now |
| **done → homing** (per file) | First light (600 ms, FPM §5), then the fly **lifts and drifts to its roost**: a soft arc, 900 ms, ease-in-out, over the menu's edge. Its halo goes with it | The fly lands in the roost's loose cluster and wanders there, lit with a halo | It has its text, and it went where it belongs |
| **merging** (a category: all its files home, its text is being written) | — | The roost's flies stop drifting and **pulse together** on the shared heartbeat clock (light −.18 → full, 2.4 s). The cluster tightens a little (−10 % spread over 2 s) | Many files becoming one text. Alive, without per-file progress |
| **written** (a category's text is saved) | — | The pulse settles into **steady glow**: every fly full and still, one soft shared glow behind the cluster (radius = cluster, alpha .10). Under the title: `written` | This part of the agent is ready. It lasts |

Categories finish in their own time. Instructions (3 files) is often written while Knowledge is still filling. That's
the B6 glance: *"Instructions is steady, Knowledge is half full, about 10 min left"*, with 0 clicks.

**Many files (past `FIELD_CAP`)**: the drawn flies stand for the whole build by share (spec §1.4). A roost holds at
most `BELT_CAP` drawn flies. When it's full, a homing fly merges into the cluster's middle. It's the same rule as today.

**Homing in the code:** the tap that flies a firefly to its section already exists (`creation-screen.js:8`). Homing is
that same flight, played by the build instead of a tap. **⚑ E2**: a meadow that empties could read as "my files are
disappearing". So the roost visibly gains the fly in the **same frame** it lands, and the run line's `k of n` rises at
the same moment. If person tests still show worry, use Backup 1 (fade out / fade in, no flight) or keep a 1 px
"footprint" dot at .12 where the fly was. I'd test before adding the footprint.

**Weight:** the flight is medium. It crosses from the field canvas into the menu, so it needs one overlay canvas, or the
lighter hand-off (fade out at the field's right edge, fade in at the roost). Syncing and steady glow are light: one
shared alpha curve per roost.

### 4.3 The call (pressing Build), B5

In the frame of the click (≤ 100 ms):
- The card's button turns into its record line. The run spot appears on the field's top edge with `Stop` and the
  line `Building · 36 files · about 25 min · on this Mac`. Chat and Create lock **in that same frame**, with their words
  (§7, W-C).
- **The call:** every fly that's part of this build blinks once, together: .30 → .55 → .30, 500 ms. Files that aren't
  used don't blink. That's the first visible answer within 1 s, and it shows W-F one last time ("those 4 aren't
  coming"). **⚑ E1**: one shared blink might read as "all of them are being processed at once". It's 500 ms, once,
  and only the line's words name one file. Eraser judges.
- No fly breathes until the server names the first file (spec §4, note 16, the same rule as Wake). Then that fly
  kindles, in the same frame as the line names it.

---

## 5. (c) Stop, Paused and Resume, including after closing the app

All of this reuses the spec's one button and FPM's moments. Only the roost parts are new.

- **Stop → Settle** (FPM §5, spec §2.2): `Stopping…`, the button goes blank and holds focus, the kindling fly finishes
  its fade and holds, and the meadow slows to still over 800 ms. **New:** a homing fly mid-flight finishes its flight
  (≤ 900 ms). A syncing roost lets go of its pulse and holds at its dim value (full −.18), still. Written roosts keep
  their steady glow. **What is written stays written. That is the whole reassurance.**
- **Paused:** nothing moves (spec §2.3). In the meadow the unfinished flies are `stopped` (.22), and the cut file fades
  in the same frame as `starts over` appears (FP W-C). In the menu, homed flies stay lit and still, and written roosts
  glow steadily. Line: `Paused · 12 of 19 have text · Instructions written`. Button: `Resume`.
- **Resume → Wake** (FPM §5): the button reads `Stop` within 100 ms, the meadow starts wandering again over 800 ms, and
  the first fly kindles only when the server names it. **New:** a roost that was syncing starts its pulse again only
  when the server says merging restarted. Written roosts never flicker.
- **Closing the app = Stop (B7, W-I).** No "quit anyway?" sheet, because nothing finished is lost (team rule: only real
  loss gets a confirm).
- **Coming back (B8) → Kept light, now with roosts:** the GET is drawn before the first frame. The meadow holds only
  what's left (`stopped`, still) plus rings. The roosts hold what got home, lit and still, and written roosts glow
  with their `written`. The run spot says `Paused · 12 of 19 have text · Instructions written` with `Resume` in its
  place, and the locks show their words at once (W-C: they've forgotten overnight). One fade of ≤ 200 ms for the whole
  page. **No homing replay, no call blink, no sync replay** (FP "replay reads as started over"). **No Build card** in
  the chat: Resume is the only way on (W-G).

---

## 6. (d) Replacing the old 'done' text

The old `Done · 18 files` at the top of the screen did one real job: it was the lasting sign (B11, W-B). It gets
replaced by **three quiet signs that all change in one frame**, so "finished" means finished everywhere:

1. **The roosts.** Every category in the build is in steady glow, with `written` under its title. This is the lasting
   sign, and it survives a reopen.
2. **The run spot goes home too.** When the last roost is written, the run spot's time line fills to its end, the
   heartbeat dot settles, and the line becomes `Built · 36 files` (plus `· 1 had no text` if so), in `--quiet`, with no
   button. It stays while the page is open. On a reopen the spot is hidden (spec §2.3 "Hidden"), and the roosts carry it.
3. **The unlock is the finish (B11 insight 7).** In the same frame, chat and Create come back (§7). Create gets one
   soft brighten (its border/label goes from .45 to full over 600 ms, once) as the pointer to "what's next".

The finish moment itself is **All lit** (FPM §5), now done per roost: the last roost's steady glow lands and then all
three roosts flash once together (halo .16 → .32 → .16, 1.2 s). Many lights, one agent. Live only, never on reopen.

**⚑ E4**: `Built` next to a `Create` that's still to be pressed may read as "wait, is it made or not?". If Eraser
finds that confusing, the line can drop the verb: `36 files · 1 had no text`, and let the roosts plus Create carry it.
Words here are proposals for the §6 word list (Columbo adds them): `Build`, `Build [Name]`, `Building`, `Built`,
`written`, `waiting for Build`, `they stay put`, `Started [time] · [n] files`, `Replaced below`, plus the lock lines in §7.

---

## 7. (e) The locked chat and the locked Create: kind, not broken

**The kiln door, not a broken lock.** A kiln you can't open mid-firing doesn't feel broken, because you know why and
you know when. Each lock says **why**, **until when**, and **the way out** (W-C), from the first frame of the build
and on every reopen.

**Chat (B9).** The box doesn't accept typing (the simplest answer to Q-D: a thought that would be thrown away is never
let in). It keeps its full shape and border, so it doesn't look greyed out or dead. The caret is gone. In place of the
placeholder:

- Building: `Chat rests while [Name] is built · back when it's done`
- Paused: `Chat rests until the build is finished · Resume above the fireflies`

The send button is hidden, not greyed (no dead UI). The history above stays readable and scrollable.
**⚑ E5**: I considered a small breathing dot at the start of the box, on the shared heartbeat, to tie the lock to the
build. **I recommend against it**: three dots or a pulse in a chat box means "someone is typing". Words only.

**Create (B16).** It keeps its label and place, gets `aria-disabled="true"` (still focusable, so its reason can be
read), and shows its label at .45. Next to it, in `--quiet`: `after the build`. Hover, focus or a click gives the same
words. It never looks pressable during a build, and it never unlocks before the server's real finish (W-B, W-J).

**Mid-build drops (B10):** a file dropped while building lands in the meadow as a `waiting` fly. It doesn't blink,
doesn't kindle and never flies home in this build. The line adds `· 2 wait for the next build`. Nothing is lost, and
nothing restarts.

**Stuck builds (W-J):** if a phase runs far past its time, the line takes the spec's Lost touch wording, and the locks
keep their words. The syncing pulse keeps going only while the server says it's alive. If it stops, the roost holds
still.

---

## 8. Marked for Eraser: magic that might confuse

| # | Idea | The risk | My call |
|---|---|---|---|
| **⚑ E1** | The call: every fly in the build blinks once on Build | Might read as "all are processed at once" | Keep, 500 ms, once. Cut if a person test answers "it's doing all of them" |
| **⚑ E2** | Homing: done flies leave the meadow for their roost | An emptying meadow could read as "files disappearing" | Keep, with the same-frame roost landing and `k of n`. Backup 1 is ready |
| **⚑ E3** | Card row hover brightens that category's flies | Could look like the build started | Keep only below step 1's light and never breathing. Cut if it confuses |
| **⚑ E4** | `Built · 36 files` while Create is still to press | "Is it made or not?" | Eraser picks: `Built · …` or verb-less `36 files · …` |
| **⚑ E5** | A heartbeat dot in the locked chat box | Reads as "typing…" | **Cut (my recommendation).** Words only |
| **⚑ E6** | Syncing pulse on a merging roost | A blinking cluster could read as "needs attention" | Keep. It's slow (2.4 s), its range is small (.18), it's never a ring and never red, and only the line names problems |

---

## 9. The state table

"Light" means what the eye sees, checked in pixels (design rules). Values are starting points for Jony and Rauno. The
**order must hold in greyscale**.

| State | What the user sees | Motion | Colour / light | Words (run spot · roost · chat · Create) |
|---|---|---|---|---|
| **Empty** | Field, no flies, `Select Folder` (spec §5.5) | none | — | — · empty hint · normal · normal |
| **Gathering** (files dropped, no Build yet) | Flies in the meadow. Sorted ones may show in roost previews (Jony) | wander, nothing breathes | `--fly` .30 | `36 files · waiting for Build` (no button) · as today · normal · normal |
| **Card shown** | The Build card in chat (§3) | none on the card. Row hover brightens its flies (⚑ E3) | flies .30 (.40–.50 on hover) | card as §3 · — · normal · normal |
| **The call** | All build flies blink once. Spot appears with `Stop`. Locks appear | 500 ms blink | .30 → .55 → .30 | `Building · 36 files · about 25 min · on this Mac` + `Stop` · — · lock line · `after the build` |
| **Transcribing** | One fly kindles in the meadow | breath 2.4 s on the shared clock, wander slows | sage steps .42 → .90 (spec §1.4) | `Transcribing interview.m4a on this Mac · 5 of 19 · about 6 min left` + `Stop` · — · lock · lock |
| **A file done → homing** | First light, then the fly drifts to its roost | 600 ms + 900 ms arc | 1.0 + halo | `k of n` +1 · roost gains a fly · lock · lock |
| **A file failed** | Ring stays in the meadow, never flies | wanders, never shines | ring .90 stroke, never red | `· 1 has no text` · — · lock · lock |
| **Merging (per roost)** | Roost's flies pulse together, cluster tightens a little | shared 2.4 s pulse | full −.18 ↔ full | `Writing Knowledge · 31 files` + `Stop` · `writing…` · lock · lock |
| **Written (per roost)** | Roost in steady glow | still | full + shared glow .10 | (line moves on) · `written` · lock · lock |
| **Stopping** | Kindling fly settles. Homing flights finish | ≤ 1.2 s, then still | as before | `Stopping…`, button blank (holds focus) · — · lock · lock |
| **Paused** (by Stop, error, or the app closing) | Meadow still, the rest at .22. Roosts still. Written stays | nothing moves | `stopped` .22. Homed flies stay lit | `Paused · 12 of 19 have text · Instructions written` + `Resume` · `written` where written · `Chat rests until the build is finished · Resume above the fireflies` · `after the build` |
| **Reopened mid-build** | Same as Paused, drawn in the first frame | one ≤ 200 ms fade, no replays | as Paused | as Paused. No Build card |
| **Resumed** | Meadow wakes. The first fly kindles when the server names it | wander back over 800 ms | as running | the Planned line, then `Transcribing …` + `Stop` · — · lock · lock |
| **Mid-build drop** | New dim fly in the meadow, not part of the build | wanders, never blinks, never kindles | .30 | `· 2 wait for the next build` · — · lock · lock |
| **Built (live)** | All roosts steady, then All lit flashes once across the roosts. Meadow keeps only unused + rings | 1.2 s once, then calm | roosts full + glow | `Built · 36 files` (no button) · `written` · normal placeholder back · `Create` brightens once |
| **Built (reopened)** | Roosts steady with `written`. No spot | none | as Built | spot hidden · `written` · normal · `Create` live |

**Reduced motion:** no wander, the call blink is skipped, homing snaps (gone from the meadow, there in the roost, same
frame), syncing becomes the 2 s on/off switch on the shared clock, and steady glow, Settle, Wake and All lit snap
(spec §5.3). **Screen readers:** the field and roosts stay `aria-hidden`. The run line (`role=status`) and the lock
words are what's heard. Each roost's `written` is real text in its section.

---

## 10. Ideas from inside the world, and the filter

**Kept (above):** the meadow and roosts · the call blink (⚑ E1) · homing on done (⚑ E2) · syncing for merging · steady
glow + `written` as the lasting sign · roost glyphs on the Build card · card-row glance (⚑ E3) · `Not used · they stay
put` · unused and failed flies stay in the meadow (honest leftovers) · the card turns into a record, no Stop in it ·
lock words: why, until when, way out · Create brightens once at the finish · All lit across the roosts · no replays on
reopen · mid-build drops wait in the meadow.

**Cut, and why:**
- *A heartbeat dot in the locked chat box* (⚑ E5): it reads as "typing…".
- *A colour per category* (amber Instructions, lime Knowledge, cyan Skills): hue as a signal, unreadable at 1.8 px,
  and it breaks the one-hue world (FP W-A).
- *Each roost drawn as a tree or lantern icon:* decoration. The section title already names it.
- *A trail of light behind each homing fly:* busy motion at the corner of the eye, up to 3,000 times.
- *The Sketcher announcing "All done!" in chat:* a second place for build status (W-G). The roosts and the unlock say it.
- *A Mac notification on finish* (Q-C): people who walk away would love it, but it's outside this brief. It's a
  feature idea for the orchestrator, not a look.
- *A soft chime on All lit:* repeats every build. If ever, it's muted by default. Not for the MVP.
- *The meadow darkening to dusk as the build runs* ("evening falls, fireflies go home"): lighting the background is
  heavy, and the field must stay solid (FPM §2, design rules).
- *Fireflies flying home in category order* (all Instructions first, then Knowledge): it implies an order the pipeline
  may not keep. The flies follow the real order.
- *A countdown ring around Stop:* a second progress display. One place for status.
- *A "Building…" shimmer over the Create button:* it would look like Create is doing something.
- *Letting the chat accept typing and hold it for later* (Q-D): a good idea, but it's a product choice and a second
  input path. Words-only lock is simpler. Jony may reopen it.
- *Replaying the homing flights on reopen "so they see where things went":* reads as "started over" (FPM, B8).
- *A big celebration on finish* (fireflies spelling the agent's name): heavy, it hides the counts, and it fades with no
  lasting sign (W-B).
- *A confirm sheet on quit mid-build:* nothing is lost, so the team rule says no (B7).
- *A footprint dot where each homed fly was:* a fix for ⚑ E2 to keep in reserve. Test first.

---

## 11. Checks someone could test

Every check runs on the app opened with Start, in an offscreen headless browser, never the real screen (design rules).
Each one checks pixels or DOM the eye sees, not only internal state.

**Gathering and the card**
1. After a drop, no fly breathes and no fly gets a halo for 30 s. The line reads `[n] files · waiting for Build`, with no button. Person test: asked "is it working on your files?", the person says no, it's waiting (W-A).
2. The card shows one count per category, a `Not used` count, the time, `on this Mac`, and exactly one button, `Build` (B3, B4, W-F).
3. Asking for the card twice leaves exactly one card with a button. The older one reads `Replaced below` (W-G).
4. No Sketcher message, timer or stream event changes the build state. Only a click on `Build` does (W-D).
5. Hovering a card row brightens only that category's flies, to less than step 1's measured light. Nothing breathes, and the line doesn't change (⚑ E3).

**The call and the build**
6. Within 100 ms of the click: the card's button is gone (record line shown), the run spot shows `Stop`, and chat and Create show their lock words, all in the same frame (B5, W-C).
7. Within 600 ms of the click, every build fly's measured light rises and falls once. Unused flies don't change (⚑ E1, W-F).
8. A file's fly lands in its own roost (Instructions / Knowledge / Skills), never another, and the roost's drawn count and the line's `k of n` rise in the same frame (⚑ E2).
9. A failed file's ring never leaves the meadow. Unused flies never leave it.
10. While a category merges, its roost's flies change light at least twice in any 10 s, together (peaks within 100 ms of each other and of the heartbeat dot) (B6).
11. A written roost shows `written` as real text and doesn't change for 10 s.
12. Greyscale screenshot mid-build: a filling roost, a syncing roost and a written roost are three distinct looks.

**Stop, Paused, Resume, reopen**
13. Stop: written roosts keep their glow, homed flies stay lit, and nothing moves for 10 s once Paused.
14. Quitting the app mid-build shows no confirm. Reopening draws the Paused state in the first frame: homed flies in roosts, `written` where written, `Resume` in the button's place, lock words visible. There's no homing replay, no call blink and no Build card (B7, B8, W-G, W-I).
15. Resume: `Stop` within 100 ms. No fly kindles and no roost pulses before the server says so. Written roosts don't flicker.

**The finish**
16. Chat accepts typing again and Create loses `aria-disabled` in the **same frame** as the server's finish, never before. The line reads `Built · [n] files` with no button (B11, W-B).
17. All lit plays once on a live finish, and never on reopen.
18. After a reopen of a built agent: no run spot, every built roost shows `written`, Create is live. There's no `Done ·` text anywhere on `/new`.

**Locks and access**
19. During a build and while Paused, the chat box takes no typing, keeps its border at full contrast, has no send button, and shows its lock line. No dot or pulse is in the box (⚑ E5).
20. Create during a build is focusable, `aria-disabled`, and shows `after the build`. A click sends nothing.
21. Reduce Motion: no tweens. Homing snaps in one frame. The syncing roost still changes light at least twice in 10 s.
22. Lock lines and `written` pass 4.5:1 contrast on their ground.

**People** (roadmap checks, not build gates)
23. Mid-build, asked "where did your files go?", the person points at the roosts, not "they disappeared" (⚑ E2).
24. Asked "is it finished?" while Paused, the person says no. After Built, they say yes without reading a banner (W-B, B11).
25. At the card, the person can say how long, where it runs, and that it can be stopped, within 5 s (B4).

---

## 12. Hand-offs

- **Jony:** put §4's roost phases into the per-category state (`waiting | transcribing | merging | written` per
  category, derived from the per-file states in your contract). Place `written` in each section. Spec the card from §3,
  with one live card and the record line. Pick ⚑ E4's wording. Turn §11 into acceptance checks. Choose Backup 1 if the
  flight across the menu edge is too heavy. Settle *Instructions* vs *System prompt* (W-H): I wrote *Instructions*.
- **Eraser:** judge ⚑ E1–E6 (§8). My own call is already to cut E5.
- **Rauno (via Jony):** homing reuses today's tap-to-section flight. Syncing uses the shared `breathAt` clock
  (`breath.js`). There's no replay on restore.
- **Uncle Bob (via Jony):** the GET must give each file's category and state, and each category's phase, before the
  first frame (Kept light with roosts). `written` comes only from the server.
- **Columbo:** add the on-screen words in §6 and §7, and the internal names in §3, to the word list (§6 of
  `updates/2026-11-25 FULL-UX - OPEN/magic-merlin.md`). I touched only this file.
