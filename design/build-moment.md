# The Build moment: final UI spec

Jony, 2026-12-01. For **Rauno** (UI) and **Uncle Bob** (logic), after **Eraser**'s cut pass (§12).
Built on `Reports/build-moment-behaviours.md` (Columbo: **B1–B18**, **W-A–W-K**, **Q-A–Q-H**) and
`Reports/build-moment-magic.md` (Merlin: the meadow and the roosts, **⚑ E1–E6**, checks §11). It extends
`design/firefly-progress.md` (called **FP** below), which is **not edited**. §10 lists every place this spec wins over FP.

**Goal (user model goals 1 and 2):** *"Take my pile and make it into one mind, and let me trust it while I'm not
looking."* Nothing is transcribed until the user presses **Build**. Then there's one calm build with **one** Stop/Resume,
and it survives closing the app.

---

## 0. The idea in one line, and the no-buttons test

**The open field is the meadow. Instructions, Knowledge and Skills in the menu are the roosts. A file's firefly lives
where the file belongs.** Dropped files wait in the meadow. When the Sketcher (or the user's hand) links a file, its fly
flies to its roost. Build lights the roosts up one file at a time, then each roost pulses as its files become one text,
then it glows steadily with `written`.

No-buttons test: with every control gone, the user drops files, talks, and watches the flies go home. The only actions
left that the screen must offer are **start the build** (one `Build`, in the card) and **pause or go on** (one button
in the run spot). Everything else is a look or a word.

**One of each, everywhere:**

| Action / fact | Its only place |
|---|---|
| Start a build | `Build` on the one live Build card in chat |
| Stop / Resume | The one button in the run spot (FP §2.1) |
| Build status (words) | The run spot's line |
| Which file goes where | Where the fly sits: meadow (not used) or a roost |
| Finished | Every roost glows with `written`, and chat and Create unlock in the same frame |

---

## 1. What I removed, and why

| Removed | Why |
|---|---|
| **Any processing on drop** (FP §4 "Drop read" starting a run, the Planned line on drop) | The goal: nothing is transcribed until Build. A drop only **links** files: it records paths, nothing is read |
| **`Done · 18 files`** (FP §2.3 Done (live), §5.5) | Replaced by the three finish signs in §7. `Done` is gone from `/new` |
| **The run card** | Already gone by FP §3. Listed so the Build card never grows into one: the card has **no Stop and no status** after it's pressed |
| **Homing flight during the build** (Merlin §4.2, ⚑ E2) | The flight happens once, at **link** time, using today's tap-to-section flight (`creation-screen.js:8`). By the time Build is pressed every used fly is already home. That deletes the "files disappearing" risk, the overlay canvas, and a 900 ms flight up to 3,000 times |
| **Card-row hover that brightens a category's flies** (⚑ E3) | The roosts already show what goes where, with 0 hovers. A brightening could read as "it started" |
| **A heartbeat dot in the locked chat box** (⚑ E5) | Reads as "typing…". Words only (Merlin's own call) |
| **A second Build card after a reopen** | Resume is the only way on (W-G) |
| **A confirm after Build, or on quit mid-build** | Build is reversible (Stop). Quitting loses nothing finished. Team rule: only real loss gets a confirm |
| **"Shall I start?" / "Building now" from the Sketcher** | The AI can never start a build, and its words must never sound like it did (W-D) |
| **Typing into chat during a build, kept for later** (Q-D) | A second input path. The box takes no typing, so no thought is thrown away |
| **A colour per category, roost icons, trails, chimes, notifications, a finish celebration in chat** | Decoration or a second status place (Merlin §10 cuts, kept cut) |
| **The word `System prompt` on `/new`** (W-H) | The Sketcher says *Instructions*. One word everywhere: the menu title becomes `Instructions` (`creation-screen.js:281, 481, 834`). The route id `system-prompt` stays |

---

## 2. Drop: files are linked, never processed

**Flow:** `+` → the empty field (`Select Folder`, FP §5.5) → drop or pick → flies are born in the meadow.

- Each dropped file becomes one fly, born with today's light-in (they're new), then it wanders at `waiting` (.30, no
  halo, **never breathes**). Nothing breathes before Build, so nothing looks worked on (W-A).
- The client only sends paths, sizes and kinds to the server (`file-intake.js` as today). **No transcribe, no read, no
  text extract, no engine call.** The server stores the file entries on the draft with `category: null`.
- Handfuls **add** to each other. The same path dropped twice is one fly (dedupe by path). A kind the app can never use
  (no audio, video, PDF or text) is not born; the Sketcher says it in one line (`2 files I can't use: setup.exe, a.zip`).
- **The run spot shows one quiet line, no button:** `36 files · waiting for Build`. It's the only status line, in the
  run spot's place (FP §2.1), so the eye learns one spot before the build ever starts. It's clearly different from
  Paused: no `Paused`, no `Resume`, no heartbeat dot.
- During a build, a drop is born the same way but waits for the next build (§8).

## 3. Sorting: which file belongs to which category

The link between a file and its category is **where its fly sits**. No hue, no labels on flies, no counts on the menu.

| Fly is in | It means |
|---|---|
| The meadow (the field) | Not used in this build. It stays put |
| The `Instructions` roost | Linked to Instructions |
| The `Knowledge` roost | Linked to Knowledge |
| The `Skills` roost | Linked to Skills |

- **The Sketcher links** files with one tool call per group (`link(paths, category)`, owned by the engine team). Each
  linked fly flies from the meadow to its roost with **today's tap flight** (same easing, same duration, same code
  path). Many at once: they leave together, staggered 20 ms, at most 60 drawn flights; the rest snap (share rule FP §1.4).
- **A hand move wins** (team rule). A tap on a fly in the meadow or a roost does what it does today (flies to the
  section the user picks). After a hand move the Sketcher may suggest, but it never moves that file again (W-E). The
  server marks it `byHand: true`.
- **What the Sketcher says** after linking: one plain line with counts, from the same data as the card:
  `Knowledge 31 · Instructions 3 · Skills 2 · 4 not used`. When it can't tell from the name, it says so instead of
  guessing: `4 I couldn't place from their names: Recording 14.m4a, …` (B17, Q-G). It only sees names and kinds before
  Build, and it says that if asked (W-K).
- **Names one step away (B3):** opening a section shows every file as a row, as it does today ("opened, every file
  shows"). Nothing new.

## 4. The Build card

### 4.1 When it shows

- **Only when the user asks** ("build it", "ok, go", "what will you build?") **or the Sketcher offers it** after sorting.
  The Sketcher's words before an offer never sound started: `Here's what I'd build. Press Build when you're ready.`
- **The AI can never start a build.** No tool, stream event, timer or chat message changes build state. The only thing
  that starts a build is a user click (or Enter/Space) on `Build`, which sends `POST …/build` from the client with a
  user-gesture flag. The server has no tool that calls it.
- **One live card (W-G).** A new card makes the older one lose its button and shrink to `Replaced below`. Once pressed,
  the card loses its button and becomes the record line `Started 17:40 · 36 files`. No card is shown while a build is
  running, paused or after a reopen mid-build.
- **The card is live.** If a file is linked or dropped while the card is open, its counts update in place (B4 stale card).

### 4.2 Layout

```
┌ Sketcher ─────────────────────────────────────────┐
│  Build Interview coach                             │   title: Build [Name], 15 px --text
│                                                    │
│   ⁖  Instructions        3 files                   │   rows: 13 px; label --text, count --quiet
│   ⁘  Knowledge          31 files                   │   glyph = that roost's cluster, ≤ 7 static dots
│   ∴  Skills              2 files                   │
│      Not used            4 files · they stay put   │   no glyph; --quiet
│                                                    │
│   About 25 min · on this Mac · you can stop it     │   13 px --quiet
│                                       [ Build ]    │   the one button, right-aligned
└────────────────────────────────────────────────────┘
```

- It's a normal `.card` in `#sketcher-log` (the existing card component, as Create uses). 16 px padding, 8 px row gap.
- Rows with 0 files are left out. `Not used` shows only if > 0.
- The glyph dots are static (no motion), drawn from the roost's real count, at most 7.
- Time: `About [n] min` from audio length + text size + a merge guess (Q-B). If the guess can be off by 2×, show a
  range: `20–40 min`. Under a minute: `About a minute`.
- `on this Mac`: true only while merging runs locally. **If merging calls Claude (Q-A), this part must read
  `on this Mac, then Claude`** instead. Uncle Bob confirms which before P2 ships.
- **`Build`** is the card's only button: a real `button`, 32 px tall, min 72 px wide, `--fly` text on the card's ground,
  focus ring as Create's. Enter/Space press it. No confirm.
- If no file is linked: no card. The Sketcher says `Link at least one file first.` instead.

## 5. The build visual, per state

The per-file looks are FP §1.4 unchanged (brightness order, halo = done only, ring = needs-you, only `transcribing`
breathes, hue never carries a state). This spec adds **the roost phase**, derived from its files (§11.3).

| Roost phase | Its flies | Under the section title |
|---|---|---|
| **waiting** (Build not pressed, or files queued) | `waiting` .30, wander inside the cluster. In Paused: `stopped` .22, still | — |
| **filling** (some files transcribing or queued, some have text) | Transcribing ones kindle steps 1–5 and breathe on the shared clock; ones with text are lit with a halo | — |
| **syncing** (every file in it has text or failed; its text is being written) | Lit flies stop drifting and **pulse together** on `breathAt` (full −.18 ↔ full, 2.4 s); the cluster tightens 10 % over 2 s | `writing…` (`--quiet`) |
| **written** | Every lit fly full and still; one soft shared glow behind the cluster (alpha .10, radius = cluster) | `written` (`--quiet`, real text) |

Failed files stay rings in their roost, never lit, never pulse (they're linked but gave no text).

**Order of light must hold in greyscale:** waiting < filling < syncing < written.

**Pressing Build (the call, ⚑ E1, kept for Eraser to judge):** in the click's frame (≤ 100 ms) the card becomes its record
line, the run spot shows `Building · 36 files · about 25 min · on this Mac` with `Stop`, and chat and Create lock with their
words (§9). Then every **linked** fly blinks once together, .30 → .55 → .30, 500 ms. Meadow flies don't blink. No fly
breathes until the server names the first file (FP note 16).

**Categories finish in their own time:** Instructions (3 files) is often `written` while Knowledge still fills. That is
the B6 glance with 0 clicks.

**Run spot lines during a build** (FP §2.2 layout, words below replace FP's Planned/Building rows for builds):

| Moment | Line | Button |
|---|---|---|
| Just pressed | `Building · 36 files · about 25 min · on this Mac` | `Stop` |
| Transcribing | `Transcribing interview.m4a on this Mac · 5 of 32 · about 6 min left` (+ `· 1 has no text`) | `Stop` |
| A roost writing | `Writing Knowledge · 31 files` (if two roosts write at once: `Writing Instructions and Knowledge`) | `Stop` |
| Stopping | `Stopping…` | blank, holds focus (FP §2.2) |
| Paused | `Paused · 12 of 32 have text · Instructions written` (+ `· interview.m4a starts over`) | `Resume` |
| Paused after an error | `Paused · 12 of 32 have text · [plain message]` | `Resume` |
| Stuck (a phase far past its time, W-J) | `Lost touch with the build · trying again` (FP Lost touch) | none; after 2 min → Paused with `Resume` |
| Built (live) | `Built · 36 files` (+ `· 1 had no text`) in `--quiet` | none |

`k of n` counts files that need text (n excludes ones that already had text and meadow files).

## 6. One Stop/Resume

- **One button, one place:** the run spot's button (FP §2.1: the field's top edge, level with the agent's name; under the
  name below 640 px). Never in the card, never in the chat, never on Home.
- Same element in every state, so the hand that pressed Stop finds Resume under it. Focus stays on it.
- **Stop → Settle:** `Stopping…`, button blank (keeps its `:focus-visible` ring for keyboard), the kindling fly finishes
  its fade and holds, roosts slow to still over 800 ms. A syncing roost lets go of its pulse and holds at full −.18.
  **Written roosts keep their glow. What is written stays written.**
- **Paused:** nothing moves. Unfinished flies `stopped` .22; the cut file fades in the same frame as `starts over` appears.
- **Resume → Wake:** the button reads `Stop` within 100 ms and the heartbeat dot comes back. No fly kindles and no roost
  pulses until the server says so (first `file` event / merge restart). Written roosts never flicker. Files with text are
  never redone.
- **Close = Stop (B7, W-I).** Quitting, sleep or a crash pauses the build. The server keeps every finished transcript
  and every written category; at most the current file starts over. No quit sheet.

## 7. Resume after the app is reopened

- On page open, `GET …/build` answers **before the first frame**. If it's paused: flies are drawn in their roosts in
  their states (lit with halo / ring / `stopped`), written roosts glow with `written`, the run spot says
  `Paused · 12 of 32 have text · Instructions written` with `Resume`, and the chat and Create locks show their words at once.
- One fade of ≤ 200 ms for the whole page. **No light-in, no call blink, no sync replay, no First light, no All lit.**
- **No Build card** in chat. Resume is the only way on. The build **never restarts by itself**.
- From Home, the agent's row says `Paused` (Findability F1.3); clicking it opens `/new?agent=…` in this state. 2 clicks to Resume.
- A reopened **built** draft: no run spot, every built roost shows `written`, chat and Create live.

## 8. The finish: what replaces `Done`

Three signs, **all in one frame**, when the server says the build finished:

1. **The roosts:** every roost in the build is `written` and glows steadily. This is the lasting sign; it survives a reopen.
2. **The run spot:** `Built · 36 files` (+ `· 1 had no text`), no button, `--quiet`, while the page stays open. Hidden on
   reopen. (⚑ E4: Eraser picks between `Built · 36 files` and verb-less `36 files`; my pick is `Built`, because
   it names what happened to the files while `Create` names what happens to the agent.)
3. **The unlock:** chat takes typing again and Create loses `aria-disabled`, and gets one soft brighten (.45 → full, 600 ms, once).

Live only: **All lit** across the roosts (halo .16 → .32 → .16, 1.2 s, once). Never on reopen.

**Mid-build drops (B10):** born in the meadow as `waiting`, never blink, never kindle, never join this build. The line adds
`· 2 wait for the next build`. After Built, they're ordinary gathering files: the Sketcher may link them and offer a new
card, and that build only does files that don't have text yet (Q-E, simplest choice).

## 9. Locked chat and Create during a build

Locked from the click on `Build` until the server's finish, **including Paused and after a reopen**.

**Chat:** the box keeps its full shape and border (not greyed), takes no typing, shows no caret, and the send button is
hidden (not greyed). The placeholder becomes the reason:
- Building: `Chat rests while [Name] is built · back when it's done`
- Paused: `Chat rests until the build is finished · Resume above the fireflies`

The history stays readable and scrollable. The box has `aria-readonly="true"` and `aria-describedby` → the lock line.
Lock lines pass 4.5:1.

**Create:** keeps its label and place, `aria-disabled="true"` (still focusable), label at .45, and next to it in `--quiet`:
`after the build`. A click sends nothing. It never unlocks before the server's real finish (W-B).

**Flies during a build:** taps on flies do nothing (no moves mid-build). Changing the sorting waits for the finish (assumption,
§13).

---

## 10. Where this spec overrides `design/firefly-progress.md`

FP is not edited. Where they differ, **this spec wins** for builds on `/new`:

| FP | Overridden by |
|---|---|
| §4 row "Drop read" (`[n] files · on this Mac`, `Stop`, run starts) | §2: a drop links only; line `[n] files · waiting for Build`, no button |
| §2.3 Planned / Building / Done (live) rows | §5 run spot lines (`Building ·`, `Writing [Category] ·`, `Built ·`) |
| §2.3 Done (live) `Done · 18 files`, §5.5 "All done, live" | §8: `Built · …` + roosts `written` + unlock. No `Done` on `/new` |
| §2.3 Hidden on `done` reopen, "every fly lit with its halo" | §7: same hidden spot, plus roosts show `written` |
| §1.2 `Run building → every file with text is done` | §5 roost phases: syncing then written, per category |
| §3.3 All lit (whole field) | §8 All lit across the roosts |
| §1.4 fly placement (all flies in the field) | §3: a fly lives in its roost once linked; only unused and newly dropped files stay in the field |
| §5.4 "announces each of these three once" | Adds `Built · …` and each roost's `written` (real text in its section) |
| FP's gate (`n need you`, `Continue`) | Not shown in a build. Failed files are rings plus `· n has no text`; the build goes on without them |

Everything else in FP stands: per-file looks (§1.4), percent → step (§1.3), the run spot's place and the one button (§2.1,
§2.2), Stopping… with the focus ring, Settle/Wake/Kept light, reduced motion and screen readers.

## 11. Contract (UI ⇄ server)

### 11.1 UI state names

`empty` · `gathering` · `card` · `building` · `stopping` · `paused` · `built`

- `empty`: no files. `gathering`: files, no build. `card`: gathering with a live Build card. `stopping`: client-only,
  between the Stop click and the server's paused. The rest come from the persisted build state below.

### 11.2 Persisted build state

One file per draft, written by the server on every change (atomic write), read by `GET /api/drafts/:id/build`
(`null` when no build has ever started).

```js
type BuildState = {
  buildId:  string,                         // new for every press of Build; Resume keeps it
  paused:   boolean,                        // true after Stop, an error, or app quit/crash (set on startup if not finished)
  startedAt: string,                        // ISO; for the card's record line
  finishedAt: string | null,                // set only when every file is 'done' or 'failed' and all categories are written
  files: Array<{
    fileId:   string,                       // = path = the field's dot id (FP §1.1)
    category: 'instructions' | 'knowledge' | 'skills',
    state:    'queued' | 'transcribing' | 'merging' | 'done' | 'failed',
    progress?: number,                      // 0..1, only while 'transcribing'
  }>,
  cut?:     string,                         // fileId that starts over (paused only)
  message?: string                          // plain words, never exception text (paused after an error)
}
```

Per-file meaning: `queued` = needs text, not started · `transcribing` = being turned into text · `merging` = has text, its
category's text is being written (or waits for its siblings) · `done` = its category is written with it · `failed` =
no text; left out.

Unused files (meadow) are **not** in `files`. Files dropped during a build are not in `files` either; they live on the draft
with `category: null` or their link, and the UI counts them for `· n wait for the next build`.

### 11.3 Derived on the client (pure functions, next to `run-model.js`)

```
uiState    = !build ? (files ? (liveCard ? 'card' : 'gathering') : 'empty')
           : build.finishedAt ? 'built' : stopClicked && !build.paused ? 'stopping'
           : build.paused ? 'paused' : 'building'
flyLook(f) = queued → paused ? 'stopped' : 'waiting' · transcribing → 'transcribing' (step from progress, FP §1.3)
             merging | done → 'done' (lit, halo) · failed → 'needs-you' (ring)
roostPhase(c) = no files → none · all done|failed → 'written' · all merging|done|failed and ≥1 merging → 'syncing'
              · any transcribing, or some have text → 'filling' · else 'waiting'
```

### 11.4 Server promises (Uncle Bob)

1. `POST /api/drafts/:id/build` is the **only** way to create a build; only the client calls it, after a user gesture.
   No engine tool reaches it. A second POST while one exists answers 409 (double click is harmless, B18).
2. `POST …/build/stop` and `POST …/build/resume` act on the one build. Resume re-queues only `queued` and the `cut` file.
3. Live events on the existing stream: `file {fileId, state, progress?}`, `category {category, phase: 'merging'|'written'}`,
   `paused {cut?, message?}`, `built {}`. After Resume, the first `file … transcribing` is sent as soon as a file is picked (FP note 16).
4. On app start, any build without `finishedAt` is set `paused: true` before the first GET answers.
5. Transcripts and written category texts are saved as they finish, so a quit never loses them.

## 12. State table

| State | Meadow | Roosts | Run spot (line · button) | Chat | Create |
|---|---|---|---|---|---|
| **Empty** | `Select Folder`, no flies | empty hint | hidden | normal | normal |
| **Gathering** | unused flies wander .30, nothing breathes | linked flies wander .30 | `36 files · waiting for Build` · none | normal | normal |
| **Card shown** | as Gathering | as Gathering | as Gathering | card with `Build` | normal |
| **The call** (≤ 100 ms) | still wanders, no blink | all linked flies blink once (500 ms) | `Building · 36 files · about 25 min · on this Mac` · `Stop` | lock line | `after the build` |
| **Transcribing** | as before | one fly kindles and breathes; done ones lit with halo | `Transcribing … · 5 of 32 · about 6 min left` · `Stop` | lock | lock |
| **A file failed** | — | ring in its roost | `· 1 has no text` added · `Stop` | lock | lock |
| **Syncing** (per roost) | — | roost pulses together, `writing…` | `Writing Knowledge · 31 files` · `Stop` | lock | lock |
| **Written** (per roost) | — | steady glow, `written` | line moves on | lock | lock |
| **Mid-build drop** | new fly .30, never blinks or kindles | — | `· 2 wait for the next build` added | lock | lock |
| **Stopping** | slows to still | kindling fly settles, sync lets go, written stays | `Stopping…` · blank, holds focus | lock | lock |
| **Paused** (Stop, error, quit) | still | `stopped` .22, lit stay lit, written glows, all still | `Paused · 12 of 32 have text · Instructions written` · `Resume` | `Chat rests until the build is finished · Resume above the fireflies` | `after the build` |
| **Reopened mid-build** | as Paused, first frame | as Paused, first frame, one ≤ 200 ms fade | as Paused | as Paused | as Paused |
| **Resumed** | wander back over 800 ms | nothing kindles until the server names a file | `Building · …` then `Transcribing …` · `Stop` | lock | lock |
| **Stuck** | still | hold still | `Lost touch with the build · trying again` · none | lock | lock |
| **Built (live)** | unused + new drops only | all `written`, All lit once | `Built · 36 files` · none | normal | live, brightens once |
| **Built (reopened)** | unused + new drops | all `written` | hidden | normal | live |

**Reduced motion:** no wander, no blink, link flights snap, syncing is a 2 s on/off switch on the shared clock, Settle,
Wake and All lit snap. **Screen readers:** field and roosts `aria-hidden`; the run line (`role=status`, polite) and the
lock lines are what's heard; `written` / `writing…` are real text in each section.

## 13. Assumptions (check in the roadmap)

- Merging runs on the Mac (Q-A). If not, the card and lines say `on this Mac, then Claude`.
- People accept no sorting changes during a build (locks hold through Paused). *Check:* person test B15; if it hurts, allow
  hand moves of `queued` files while Paused only.
- Kindling reads at roost size (≤ 48 drawn per roost, 380 px menu). *Check:* greyscale screenshot (P5).
- The Sketcher sees names and kinds only before Build (W-K).

## 14. Acceptance checks (summary; full list per phase in the roadmap)

Every check runs on the app opened with Start, in an offscreen headless browser (never the real screen), and checks
pixels or DOM the eye sees, not only state. Merlin's §11 checks 1–4, 6–22 apply, with these changes: check 5 is gone (E3
cut); check 8 becomes "a linked fly lands in its own roost at link time"; checks 7 and 18 as written.

---

## Eraser cuts

*(For Eraser to fill: each cut with its ID and reason, applied to the sections above.)*
