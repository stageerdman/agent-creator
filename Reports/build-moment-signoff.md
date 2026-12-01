# Build moment: Eraser's cut pass and sign-off

Eraser, 2026-12-01. Reviewed: `design/build-moment.md` (**BM**) and
`updates/2026-12-01 BUILD-MOMENT - OPEN/roadmap.md`, against `Reports/build-moment-behaviours.md`,
`Reports/build-moment-magic.md` (⚑ E1–E6) and `principles/magic-ux/`.

**Verdict: APPROVED, with the cuts below applied.** I wrote the cuts into BM ("Eraser cuts" section, plus the matching
lines in §4–§8 and §12) and into the roadmap. Rauno and Uncle Bob read one spec.

## 1. The goal

*Turn my pile of files into one agent with one press, then let me walk away and come back to it, even after closing the app.*

## 2. Step count: the common path

| # | Step | Mark | Why |
|---|---|---|---|
| 1 | Click `+` on Home | Keep | The way into `/new` |
| 2 | Drop (or pick) the folder | Keep | Only the user knows which pile |
| 3 | Read where the flies went (roosts) | Keep, 0 clicks | It's a look, not an action |
| 4 | Ask the Sketcher for the card | **Automate (X5)** | The Sketcher offers the card itself after the first sorting turn. Asking for it stays possible but isn't needed |
| 5 | Press `Build` | Keep | The one start. It has to be the user's own click (brief 3) |
| 6 | Watch, or walk away | Keep, 0 clicks | — |
| 7 | (Optional) `Stop`, then later `Resume` | Keep, 1 + 1 | Same button, same place |
| 8 | After a reopen: Home row `Paused` → `Resume` | Keep, 2 clicks | A Resume on Home would be a second Stop/Resume (FP sign-off) |
| 9 | Press `Create` when the roosts are written | Keep | Next goal, unlocked in the finish frame |

**Before: 5 actions** (+, drop, type "build it", Build, Create). **After: 4** (+, drop, Build, Create). That's the
floor: you can't build without files, start without the user's click, or keep without Create.

## 3. One of each: what I checked

| Thing | Only place | Result |
|---|---|---|
| Start a build | `Build` on the one live card | Pass. Older cards lose their button (`Replaced below`), and a pressed card becomes a record line. Nothing in the run spot, Home or the menu starts a build |
| Stop / Resume | The run spot's one button | Pass. It never shows up in the card, chat or Home. P4 test 7 counts it at every state and width |
| Build status (words) | The run spot's line | **Pass after X3 and X4.** Before the cuts, the roost titles (`writing…`) and the Paused line (`· Instructions written`) said the same things the run line and the roosts already said |
| Which file goes where | Where its fly sits | Pass. No hue, no labels, no counts on the menu |
| Finished | Roosts `written` + unlock (+ `Built ·` line while the page is open) | **Pass after X2.** All lit was a fourth finish sign, so it's cut |
| `Done` text | — | Pass. Gone from `/new` (BM §1, §8; P5 test 6 searches the DOM for it) |
| Run card | — | Pass. Gone since FP §3, and the Build card has no Stop and no status after it's pressed |

## 4. The cuts

| ID | Cut | Mark | Reason |
|---|---|---|---|
| **X1** | **⚑ E1, the call blink** (every linked fly blinks once when Build is pressed) | Cut | It's motion that only says "you clicked", and the run spot already says that in the same frame (`Building ·` + `Stop`) along with the locks. Merlin's own risk applies: a shared blink reads as "all of them are being processed at once", which is false (one at a time). It also breaks BM's own rule that no fly changes until the server names a file. Rule: no animation that only plays an animation. The fewest-guess option is that nothing on the field moves until real work starts |
| **X2** | **All lit on the finish** (halo pulse across every roost, once) | Cut | That's a fourth finish sign on top of roosts `written`, the `Built ·` line and Create's brighten. The roosts already lit up one at a time as they were written, so a group pulse after the last one is a celebration (Merlin §10 cut "a finish celebration"). Create's one brighten stays, because it points at the next step |
| **X3** | **`writing…` under a roost title** | Cut | That's a second status place. While a roost is writing, the run line already says `Writing Knowledge · 31 files` and the roost pulses. `written` under the title **stays**: it's the lasting fact, and the only one left after a reopen when the run spot is hidden |
| **X4** | **`· Instructions written` in the Paused line** | Cut | The roost already shows `written`, so the line repeated it. Paused now reads `Paused · 12 of 32 have text` (+ `· interview.m4a starts over` / `· [plain message]`) |
| **X5** | **Typing "build it" to get the card** | Automate | On the common path, the Sketcher offers the card at the end of its first sorting turn (once at least one file is linked). After that it offers again only when asked or when the links change after a `Replaced below`. This saves one typed step and one "what do I say?" moment. The AI still only **offers**; the click is the user's |
| **X6** | **The roost tightening 10 % while syncing** | Cut | That's extra motion that carries no fact. It also moves dots under the `written` glow, whose radius is "the cluster". The pulse alone says "becoming one" (⚑ E6 kept, see §5) |
| **X7** | **Contract path `/api/drafts/:id/build`** | Merge | Uncle Bob's backend (branch `…no-transcription-before-build…`, `routes/build.mjs`) serves `POST/GET /api/agents/:id/build` and `POST …/build/stop`. One name per thing, so BM §11 follows the shipped route. Resume is `POST …/build` again on a paused build (it skips files that already have text) unless Uncle Bob adds `…/build/resume`. The UI calls whatever exists, through one client function |
| **X8** | **"The engine tool list has no build tool"** (P2 test 6) | Merge | The backend added a Sketcher tool key `build` that only **proposes** the card. The test now checks the real rule: no engine tool, event, timer or message reaches `POST …/build`, and the `build` key's only effect is a `build-card` event. (Uncle Bob may rename it `offerBuild` so the name can't be read as "start". Not required) |

## 5. Flags decided

| Flag | Decision | Reason |
|---|---|---|
| ⚑ E1 call blink | **Cut** (X1) | See above |
| ⚑ E2 homing during the build | Already cut by Jony | Flights happen once, when a file is linked |
| ⚑ E3 card-row hover | Already cut by Jony | The roosts show it with 0 hovers |
| ⚑ E4 `Built ·` vs verb-less | **Keep `Built · 36 files`** | A verb-less `36 files` is the gathering line without "waiting for Build", so it reads as "nothing happened". `Built` names what happened to the files and `Create` names what happens to the agent, so they're two words for two acts. It's live only and hidden on reopen, so it never sits there as a stale banner |
| ⚑ E5 dot in the locked chat | Already cut | It reads as "typing…" |
| ⚑ E6 syncing pulse | **Keep, minus the tightening** (X6) | With `writing…` cut, the pulse is the only on-field sign that a roost's text is being written. It's slow (2.4 s), small (.18), never a ring, never red |

## 6. Safety checks (nothing cut here)

- **The AI can never start a build.** BM §4.1 and §11.4.1: a build starts only from the user's click on `Build`, which
  sends the POST from the client. No tool, stream event, timer or message changes build state, and the Sketcher's
  offers never sound started. Tests: P2 tests 6, 7, 8.
- **Chat and Create stay locked until the server's real finish**, including Paused, Stuck and after a reopen. Create
  stays focusable with `aria-disabled` and a reason, and chat shows its reason as the placeholder. Tests: P6 tests 1–5, 8.
- **No confirm** on Build or on quitting mid-build. That's right: Build can be stopped, and quitting keeps every
  finished transcript (team rule: only real loss gets a confirm).
- **Failed files** stay visible as rings in their roost and are counted in the line (`· 1 has no text`). Nothing is
  hidden to make the count look smaller.

## 7. Test gaps fixed in the roadmap

| Phase | Added / changed | Covers |
|---|---|---|
| P2 | Test 6 reworded (X8). New test 9: with 0 linked files, no card, and the Sketcher says `Link at least one file first.` New test 10: after the first sorting turn the card shows with no extra user message (X5) | BM §4.4 had no test; X5 |
| P3 | New test 8: before Build, the engine's prompt holds file names and kinds only, never file text (spy on the prompt) | W-K, BM §13 had no test |
| P4 | New test 8: Home row for a paused draft reads `Paused`, and clicking it opens `/new` already Paused with `Resume` (2 clicks) | BM §7 Home path had no test |
| P5 | Test 1 rewritten (X1): on the click, no fly changes light until the first `file … transcribing` event. Test 2: no `writing…` text; cluster size unchanged while syncing (X3, X6). Test 5: no All lit (X2). New test 9: the Paused line never names a written category (X4) | Cuts |
| P6 | — | Already complete |

## 8. Final checklist: brief points 1–8

| # | Brief point | Result | Where |
|---|---|---|---|
| 1 | Nothing is transcribed, read or sent to the engine until Build (a drop only links) | **Pass** | BM §2; P1 tests 1–3, P3 test 6, P3 test 8 (new) |
| 2 | You can see which file goes to which category (Instructions / Knowledge / Skills) | **Pass** | BM §3 roosts; P2 tests 1–2 |
| 3 | One Build card with one `Build` button; only the user's click starts it; the AI can never start a build | **Pass** | BM §4; P2 tests 3–10 |
| 4 | A creative build visual per state, with no confusing magic | **Pass after X1, X2, X6** | BM §5; P5 tests 1–4, 7–8 |
| 5 | Exactly one Stop/Resume, in one place | **Pass** | BM §6; P4 tests 1, 7 |
| 6 | The build survives closing the app and resumes from where it was | **Pass after X7** | BM §6–§7, §11; P4 tests 2–4, 6, 8 (new) |
| 7 | The `Done` text is replaced, and no run card is left over | **Pass after X2** | BM §8; P5 tests 5–6 |
| 8 | Chat and Create stay locked until the build is finished | **Pass** | BM §9; P6 tests 1–9 |

Also checked: one place for build status (**pass after X3, X4**); every roadmap phase has tests (**pass after §7**).

## 9. Watch later

- **Person test for X5:** if people are surprised by a card they didn't ask for, fall back to "on ask only". Expect the opposite.
- **B15:** if people need to re-sort while Paused, allow hand moves of `queued` files only while Paused (BM §13). Don't add a second sort mode.
- **Q-A** (does merging call Claude?) must be answered before P2 ships, or the card's `on this Mac` is a lie.

## 10. Hand-off to Rauno

Rauno, start with **roadmap P1: linking only**. A drop or pick records the files on the draft and does nothing else.
Flies are born in the meadow at `waiting` (.30, no halo, never breathing), the same path twice makes one fly, and
unusable kinds aren't born (one Sketcher line names them). The run spot shows `[n] files · waiting for Build` with no
button. Also rename the menu title `System prompt` → `Instructions`. Uncle Bob's server side of this (assign records
only, no copy or embed) is already on his branch, so P1 is UI plus the six P1 tests. Rewrite the old "Drop read → Stop"
check to expect the opposite; don't delete it. Then go on to P2–P6 in order, reading `design/build-moment.md`
with its **Eraser cuts** section: no call blink, no All lit, no `writing…`, no cluster tightening, and routes at
`/api/agents/:id/build`.
