# CREATING-A-SOUL: sign-off (integration, Columbo as captain)

**APPROVED.** Eraser returned the build with E1–E3 (`04-eraser-review.md`). The captain
landed the three fixes during integration (`a19b464`) instead of a second build round,
because each was small and had a clear test.

## Fixes, each checked

- [x] **E1 · A hand rename never lights the name.** `creation-screen.js` calls `onRename`
  after the save; `/new` passes it to `left-side`'s `renamed()`, which sets
  `left.named.<id>` with no light and keeps its `name` in step (so the Sketcher
  placeholder follows too). Tests: `new-agent.test.mjs` "E1. …" (2 tests).
- [x] **E2 · One flash in the settle.** A `handing` flag in `left-side.js` stops the
  whole-flash timer and `closePanel`'s flash once the hand-over starts. The whole flag is
  still saved. Test: `new-agent.test.mjs` "E2. …".
- [x] **E3 · One agent, one face.** Home rows draw from `gatheredFiles(a.dna).prefix`, like
  `/new` and the agent page; a demo row keeps all its files. Test: `new-agent.test.mjs` "E3. …".

## How it was checked

- `npm test`: 487 tests, 485 pass, **0 fail**, 2 skipped.
- `node checks/creating-a-soul-check.cjs http://localhost:3505 both` against the real server
  (CLI faked, scratch home): **ALL PASS** in Chrome and WebKit, with and without Reduce
  Motion. Covers: the name arrives and lights once (never with Reduce Motion, never on
  Edit), "Created. You can keep changing it." shows, panel steps aside at ~400 ms, the
  hand-over at ~1700 ms (1200 ms reduced), Talk box focused with *Say hello to Clara…*,
  one *First words* mark that stays after reload, no replay on Edit or a refresh
  mid-moment, the unsent words come back, no page errors.

## Steps for the person

Create → first answer: **3 actions** (click Create, type a first line, press Enter). Was 7.

## Watch later (unchanged from 04)

- After a refresh mid-moment, the way to Talk is Home → row (accepted, Q2).
