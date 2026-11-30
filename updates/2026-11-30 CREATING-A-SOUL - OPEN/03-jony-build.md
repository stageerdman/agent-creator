# CREATING-A-SOUL: the build (Jony)

Built from `01-columbo-research.md` and `02-merlin-magic.md`, M1–M5, using only what is already on
main: the flash curve, `notice()`, `closePanel()`, `box-breath` and the `#pick` glow. Nothing new is
drawn.

## The user goal

"I pressed Create. Let me meet it." The person sees proof right where they are looking, gets taken
to the agent with no hunting, and types at once. The first answer is marked once, like a date in a
diary.

## The flow, as built

```
/new         Sketcher's first real name → #name lights once (word-lit, 1020 ms)
             [Create] ok → t 0 "Created. You can keep changing it."   (unsent words kept)
                           t 400 the panel steps aside (220 ms; 0 ms under Reduce Motion)
                           t 620 the face flashes once (notice; none under Reduce Motion)
                           t 1700 → /agents/:id   (1200 under Reduce Motion)
/agents/:id  the same face (learned files only, the /new rule) · Talk box focused
             "Say hello to Clara…" + two breaths, until the first answer
             first words of the first answer → "First words · 30 Nov" lights once, stays in place
```

## What I removed or didn't add, and why

- **No Open, Say hello or Talk now button.** The hand-over happens on its own, so there is one way.
- **No arrival flash on the agent page.** The face flashed 1 s earlier; a second flash is noise.
- **No "Opening Clara…" line.** The Created line is enough and it's honest.
- **No cancel during the 1700 ms.** If the person types in the box meanwhile, the words are kept
  for Edit (W4), so nothing is lost and there is still one path.
- **No greeting, welcome card or tooltip** on the agent page. The placeholder invites by name.
- **No first-sketch wash and no Talk-tab beckon.** Columbo dropped them; I didn't bring them back.

## Files

| File | What changed |
|---|---|
| `src/server/public/new-agent.js` (new) | The rules: `afterCreate` timings (400 / 620 / 1700, or 1200 under Reduce Motion), `handOver`, `nameArrives` (`left.named.<id>`), `lightOnce`, `keepUnsent` / `takeUnsent` (`left.unsent.<id>`). |
| `src/server/public/left-side.js` | `onDna`: lights `#name` when `nameArrives` says so (only during a turn, never while `#name` has focus). `start()`: an agent that loads with a name only sets the flag, and unsent words go back in the box. `keep()`: after the ok line, it clears `changedWhileOpen` / `heldWhole` and calls `handOver` (a failed save returns first). New option `go` (the page passes it). |
| `src/server/public/new-agent.html` | The `word-lit` keyframe plus `.lit`, with none under Reduce Motion; `go: href => location.assign(href)`. |
| `src/server/public/agent-page.js` | `hasAnswered`, `talkPlaceholder`, `isoDay`, `firstWordsText`, `firstWordsState`, `keepFirstWords` (`talk.first.<id>` = ISO day). Mount: placeholder; breath on the first focus while it has never answered; the mark goes in as the reply's first child at the first delta and is kept only on done; a reload draws it still above the first agent turn. |
| `src/server/public/agent-page.html` | The face comes from `gatheredFiles(a.dna).prefix` (a demo row keeps all its files). Focus on load. Halo, focus light and breath on `#talk-box`, copied from `#sketcher-box`. `.first-words` and `word-lit`. |
| `src/server/app.mjs` | Serves `/new-agent.js` (added to `PAGE_MODULES`). |
| `new-agent.test.mjs` (new), `agent-page.test.mjs` | Unit tests; see below. |
| `checks/creating-a-soul-check.cjs` (new) | Browser check of the whole arc. |

The `localStorage` keys, one per agent: `left.named.<id>`, `left.unsent.<id>` (deleted after use)
and `talk.first.<id>`.

## States

- **Create fails (W7):** "Couldn't create it. Try again." comes back with the button. No hand-over.
- **Refresh during the 1700 ms (W2):** the timers die with the page. `/new?agent=id` loads calm:
  the card is quiet and nothing jumps.
- **Edit later (W1):** the same chat, no Create card, no light, no hand-over, and the unsent words are
  back in the box.
- **First answer fails (W3):** the mark leaves with the removed reply and nothing is stored.
  "Say hello…" stays, and the next success gets the mark.
- **Older agents with answers (W6):** they never get a mark.
- **Reduce Motion (W5):** the name, mark and breath don't glow, and the face doesn't flash. The
  panel closes at 400 ms with no slide, and the hand-over comes at 1200 ms. Focus and the words
  stay the same.
- **Screen readers:** the Created line is read by the log's `aria-live`. The new page title is
  "Clara · Agent Creator". The mark is `<p role="note">` and holds the real words.

## How I checked it

1. **`npm test`: 483 tests, 481 pass, 2 skipped, 0 fail.** The new tests check:
   - the hand-over runs at 400 / 620 / 1700 (400 / 1200 under Reduce Motion), with exactly one
     `notice()`;
   - it is called only after the ok line in `keep()`, never from `start()`, and the failed save
     returns first;
   - the name lights once, only through a turn and only from Untitled, never on a hand rename, a
     focused name or a reload;
   - unsent words are kept and given back once;
   - the placeholder follows the history;
   - the mark is the reply's first child, is kept once and never shows on the second answer;
   - after a delta followed by an error, there is no mark and nothing is stored, and the next
     success gets it;
   - a reload shows one mark, still, above the first answer;
   - Reduce Motion gives no glow and no breath;
   - older agents get no mark.
2. **Clicked through with the server running** (`checks/mock-engine-server.mjs`, the real server
   with only the CLI faked, on a scratch home), using `node checks/creating-a-soul-check.cjs
   http://localhost:3505` in **Chrome and WebKit, with motion on and with Reduce Motion: ALL PASS**.
   Measured from the click, including Playwright's own delay:
   - panel ~440–670 ms;
   - hand-over ~1970–1980 ms (1250–1270 ms under Reduce Motion);
   - Talk focused, with "Say hello to Clara…";
   - one mark, "First words · 30 Nov";
   - after a reload, still one mark, with no glow;
   - Edit has no card and no jump, and the unsent words are back;
   - a refresh mid-moment stays on `/new`.
3. **The older checks, run again:**
   - `left-side-check`: every Create and Sketcher step passes. Only the two Chrome glass-contrast
     readings fail (4.42 and 4.35 against the 4.5 target). They come from the panel CSS, which I
     didn't touch.
   - `agent-page-check`: two failures that come from code on main, not from this build. Its draft
     step expects the page, but a draft now redirects to `/new`. Its F14 selector picks up the
     "own view" line. That check needs updating, which is outside this item.

## Notes for Columbo and Eraser

- One choice I made: `home-button.test.mjs` forbids any `location.*` in `left-side.js` (one way
  home). The hand-over isn't a way home, so the page passes `go` in, and that test still holds.
- The Home rows still draw the face from all of `a.dna`. Merlin scoped the "same face" fix to the
  agent page only, so Home is unchanged. (E3 below fixes this.)

## E1-E3 from Eraser's review (04), fixed in 59381fd

- E1 · A name you type yourself never lights. After a saved rename, `creation-screen.js` calls
  `onRename`, and `left.renamed(a)` marks the name as seen with no light. The browser check has a
  new E1 step: rename to Clara by hand, then a turn that brings "Clara" gives no `.lit`.
- E2 · One flash per Create moment. A `oneMoment()` gate in `new-agent.js` begins in `keep()`
  before the hand-over and ends in `start()`. Every notice on /new goes through `flashSide()`, so
  a file that finishes during the 1.7 s settle still sets "whole" but doesn't flash.
- E3 · One agent, one face. `faceFiles(a, demo)` in `left-side.js` is the single rule. Home rows
  and the agent page both use it, and demo rows keep all their files.
- Checked: `npm test` gives 486 tests, 484 pass, 2 skipped, 0 fail.
  `checks/creating-a-soul-check.cjs` passes everything (E1 included) in Chrome and WebKit, with
  motion on and with Reduce Motion. One earlier run lost its Chrome browser mid-W1, before the E1
  step. It passed on a clean rerun.
