# FULL-UX: the whole app as a clickable .app with mock data

## Goal

Build the complete look and feel of Agent Creator, every pillar from P1 to
P12, as a real macOS **.app** that you can click through from start to end.
Parts that already work stay real: the P1 engine and the P2 creation chat
(the Sketcher). Everything else runs on **mock data**: intake, RAG, persona
generation, the agent file, icons, agent chat, history, learning insight,
characters/DNA and the capability map. The real functions get wired in
later, one feature at a time, behind the same screens.

**Done when:**
- someone can open the .app and walk every user journey in
  `journeys-columbo.md` (UJ1–UJ12) without hitting a dead end;
- the P2 chat still works for real inside it;
- `npm test` passes, the journey walkthroughs pass, and Start opens the
  newest build.

This serves the feature "Full UX prototype of the whole app (.app)". It
sits on top of `updates/2026-11-24 AGENT-CREATOR - OPEN/` (P2, shipped).

## Rules for this update

- **UX only. No new backend.** No new server routes for P3–P12 and no real
  indexing, embedding, transcription or image generation. Anything not built
  yet reads from mock data.
- **Mocks look like the real thing will.** Each mock has the shape the real
  feature will return later, so wiring it in means swapping the source, not
  the screen. Each mock's shape is written down next to it.
- **Mocks never leak into real agents.** A mock map, score or source never
  gets written into a real agent's `agent.json`, and the P12 map never goes
  into a draft (the P2 rule stays).
- **Magic UX order of work** (from `principles/magic-ux/design-rules.md`):
  research → magic → design → cut review. The captain folds the review into
  the design, so the build team reads one file per block.

## Roadmap

Each phase ends with tests or a written check that locks in what it built.

### Phase 0: Roadmap and journey map ✅ (Columbo, 2026-11-25)
- This file, plus `journeys-columbo.md`: who uses the whole app, what they
  hire it for, a scored behavior table across P1–P12, deep dives on the top
  behaviors, twelve end-to-end journeys (UJ1–UJ12) with the mock data each
  needs, a watch-out list and open questions.
- **Check:** Merlin and Jony can point every moment and every screen they
  make to a journey step (UJ# · step). A screen that serves no journey step
  is a cut candidate for Eraser.

### Phase 1: Magic across the journeys (Merlin)
- `magic-merlin.md` in this folder. Extend the P2 world (the portrait
  sitting: Sketch, Sketcher, Keep, References, Sharp/Rough/Blank) to the
  whole app, or argue for a change. Rank the moments by journey.
- **Check:** every top journey (UJ1–UJ6) has a ranked moment or an explicit
  "none needed". All names used on screen are listed in one table.

### Phase 2: Design, split into UX blocks (Jony)
- `design-jony.md` (or one file per block). Suggested blocks, each tied to
  journeys:
  - **A. Home and library**: first run, picking an agent, coming back
    (UJ1, UJ5, UJ12).
  - **B. Make with material**: bring a folder, rules, the wait, the
    generated persona, the first map, Keep (UJ2, UJ3).
  - **C. Know**: learning insight, quality score and capability map as one
    place (UJ4, UJ8).
  - **D. Talk**: chat with an agent, sources, history, the fix loop back to
    the Sketcher (UJ5, UJ6, UJ7).
  - **E. Identity**: icon, photo, DNA (UJ9).
  - **F. Share**: export and import the agent file (UJ10, UJ11).
- Every state, including errors, the long wait and an empty library.
- **Check:** a user-model table (as in the P2 design §3) that maps each
  journey step to where the design serves it.

### Phase 3: Cut review (Eraser) and fold-in (Columbo as captain)
- `review-eraser.md`. Required changes get applied into the design files.
- **Check:** Eraser's sign-off, and no screen without a journey.

### Phase 4: App shell and mock layer
- The shell: navigation between home, an agent, its creator, its chat and
  its insight. The P2 creator screen moves in unchanged.
- A mock data module in the front end with fixtures for the demo agent set
  in `journeys-columbo.md` §7. No server routes are added for mocks.
- **Tests:**
  - each fixture matches its written shape (one unit test per mock kind);
  - the server serves the shell and its scripts;
  - every existing P2 test still passes;
  - no mock value ends up in a real `agent.json` (a test that walks a
    creation with mocks on and reads the saved file).

### Phase 5: Build the blocks A–F
- One sub-phase per block, in the order A, B, D, C, E, F (making and
  talking first, because they carry the most behavior).
- **Tests per block:** unit tests for the non-DOM logic (state reducers,
  mock readers), and one headless walkthrough script per journey in the
  block (like `walkthrough-jony.mjs` in the P2 folder), checking each step
  is reachable and shows the right state.

### Phase 6: Package as a macOS .app
- Wrap the app as a real `.app`. The wrapper is an open choice for the
  build team (masters-wheel in `~/dev` uses Tauri; a lighter wrapper around
  the local Node server is also possible). The engine still runs through
  the user's own `claude` CLI.
- Keep `run:` in `.project` pointing at the newest build.
- **Tests:** the build makes a `.app`; a smoke test launches it and sees
  the home screen; the P2 chat answers through the real CLI once
  (`npm run test:live`).

### Phase 7: Journey acceptance (Columbo)
- Walk all twelve journeys in the packaged .app, as each user type from
  `journeys-columbo.md`. Write `acceptance-columbo.md`: what felt right,
  where people would stall, what to fix.
- **Check:** all walkthrough scripts green, the acceptance written, and
  any blocking finding fixed or logged in `issues.txt`.

## Status

- 2026-11-25: Phase 0 done. Roadmap and `journeys-columbo.md` written.
  Next: Merlin (Phase 1).
- 2026-11-25: Phases 1–7 done on the first build (blocks A–F, `.app`,
  Eraser signed `signoff-eraser.md`).
- 2026-11-28: cleanup `793c876` deleted that build (`app.js`,
  `block-a.js` … `block-f.js`, `components.js`, `magic.css`). The plan of
  record since 30 Nov is `Reports/full-ux-prototype-roadmap.md` (Know,
  Identity, Share, Past talks). It is built, and Eraser's round-1 fixes
  E1–E8 are in (`96034e9`, `0485887`).
- 2026-11-30: what is left, below.

---

## What is left (30 Nov) · Columbo

**Short answer: almost nothing.** Every step of the 30 Nov roadmap can be
clicked, and so can the Build an agent flow (pick a folder, drop files, chat).
What's left: two browser checks that expect the old page, one missing
action (deleting an agent), and leftovers from the deleted 25 Nov build.

### How I checked (30 Nov)
- `npm install`, then `npm test`: **598 tests, 596 pass, 0 fail, 2 skipped**.
- `npm start` on 3505, demo `/?demo=10`, clicked in WebKit with a scratch
  script (not committed): Import line → samples → valid / broken outcomes;
  Marcus → `Preview · sample map`; face → Identity → `Draw three more` →
  `Close`; `Share` → `Export` → `Would be made: …`; opening Identity closes
  Share; **no `/api/` request** on the demo agent page; no page errors.
  All 12 pass.
- A fake-CLI server (`checks/mock-engine-server.mjs`, scratch home) on 3506,
  with a created agent: `Past talks` line → list (button hidden) → `walk away`
  marked → `zebra` → `No talk mentions…` → `The job offer · …` with no box
  → `Back to this talk` focuses the box; `Share` shows. All 9 pass.
- `checks/build-screen-check.cjs` (Build an agent): pick and drop both make
  exactly one agent, files land in it, Esc goes home: **pass**. 4 asserts
  fail, all stale (see L2). Chrome then closed mid-run (known, issues.txt
  "FIREFLIES-DNA checks").
- `checks/agent-page-check.cjs`: Profile, DNA, Talk, real talk route, reload
  **pass**. 2 asserts fail (see L1).
- `checks/sketcher-chat-check.cjs` with the fake CLI: the chat answers on
  `/new`. Its "draft built" step needs the real `claude` CLI, so I didn't
  run it for real (that costs CLI use and writes to the real home).
- Not clicked: FULL-UX 1.1 (it needs a hand edit in Local Storage). It's
  covered by `know-view.test.mjs`.

### Already done (not repeated)
| Roadmap step | Where | Checked by |
|---|---|---|
| FULL-UX 0 preview mark | every mock panel | demo walk |
| 1.1 What moved | agent page · Profile | unit test |
| 1.2 Know in demo | `/agents/home-01?demo=10` | demo walk |
| 2.1–2.4 Identity (P7, P11) | the face | demo walk |
| 3.1–3.3 Share (P6) | agent page top bar | demo + created agent walk |
| 3.4–3.5 Import (P6) | home, last line | demo walk |
| 4.1–4.4 Past talks (P9) | Talk, created agent | created agent walk |
| Eraser E1–E8 | Identity, Share, Past talks, home search | `96034e9`, `0485887` + walks |
| Build an agent: pick, drop, chat | `/new` | build-screen-check + fake-CLI chat |

**Status 30 Nov: L1–L5 all done and signed off** (Jony's build notes,
Eraser's `signoff-eraser.md`; `npm test` 601 tests, 599 pass, 0 fail,
2 skipped). Only the open questions below remain, and none of them is a
build step. The folder stays OPEN until someone double-clicks the `.app` once.

### Phase L-A · Make the checks tell the truth (Jony)
- **L1 · Agent page · `checks/agent-page-check.cjs`**
  *Clickable:* the check is green in Chrome and WebKit against today's page.
  The draft step expects the redirect to `/new?agent=…` (a draft never
  opens on the agent page, by design). For the F14 step, first see whether
  `Used · knowledge.md` *should* show for a file the agent was never given.
  If the page is right, fix the check. If not, fix the page.
- **L2 · Build an agent (`/new`) · `checks/build-screen-check.cjs`**
  *Clickable:* the check is green. "Exactly one control" and "one Tab stop"
  allow the quiet Home button (`home-button.js`, `b7d76e0`, which came
  after the check). Count the canvases and images on `/new`. If each one
  belongs to a shipped feature, the check allows it. If one doesn't, it's
  clutter, so remove it. "New agent at the top of home" accepts the
  Sketcher link `/new?agent=…` (drafts open in agent design).

### Phase L-B · One missing action (Jony)
- **L3 · Agent page · Delete an agent** (UJ12, real: `DELETE /api/agents/:id`
  already exists; no screen calls it)
  *Clickable:* on a created agent, `Delete [Name]…` → the A3 sheet in the
  build notes' words (`Delete [Name]?` · `Your files on this Mac aren't
  touched.` · `This can't be undone.` · Cancel has focus · `Delete [Name]`)
  → Home, with the agent gone after a reload. Cancel and Esc change nothing.
  It isn't there in demo, because demo writes nothing. One quiet way in,
  in the place Jony picks, and no second way.
  *Files:* `agent-page.html`, `agent-page.js` (+ test, + a step in
  `agent-page-check.cjs`).
  *Why it's on the list:* anyone trying the app makes test agents, and
  today the only way to remove one is the Finder. That's a dead end in
  UJ12 (likelihood 8, frequency 7: test agents pile up within a day).

### Phase L-C · Clear the leftovers of the deleted 25 Nov build (Jony)
- **L4 · Server mock · `src/server/routes/mock.mjs`,
  `src/server/mock/demoAgents.mjs`, `src/server/mock.test.mjs`**
  *Clickable:* nothing changes on screen. `/?demo=0|1|10|50` and every demo
  agent still open. Remove the routes no screen reads (`GET /mock/demo`,
  `/mock/agents`, `/mock/agents/:id`) and the Rex/Ines/Juno fixtures,
  scripts, fixes and imports that only they served. Keep `homeAgents` and
  `/mock/home/:n`.
- **L5 · `scripts/walk-full-ux.mjs`**
  *Clickable:* gone. It walks the deleted block screens (Rex, Ines, the
  Keep card), so it can only fail or mislead. The 30 Nov screens are
  covered by `src/**/*.test.mjs` and `checks/`. *(It's outside `src/` and
  `checks/`: Columbo OKs Jony deleting it.)*

### Build notes (`build-notes-jony.md`, 25 Nov): every item open or closed
That file is the condensed spec of the deleted 25 Nov build. None of it is
on screen now. Each part, with its outcome:

| Build-notes part | Outcome | Reason |
|---|---|---|
| Data (`demoAgents.mjs`, `/mock/demo`) | **→ L4** | Served, but no screen reads it. |
| Top bar, agent menu (Palette · Export · Delete) | Closed, except Delete **→ L3** | The agent page top bar is `Share` + `Sketcher` (roadmap 3.1). Palette was cut with the old Sketcher. |
| Demo popover (Skip time, Claude on/off, Reset…) | Closed | Replaced by `?demo=N` on the home. Its controls served the deleted Studying flow. |
| Keys (⌘N, ⌘⇧N, ⌘1/2, ⌘E, ⌘⇧I…) | Closed | Today's keys are covered by `checks/home-keys.cjs`. The others belong to deleted screens. |
| Opening rule 0 / 1 / 2+ | Closed | Eraser logged it as a gap on 25 Nov. Today launch always opens Home, which is one clear way. |
| A1 Home cards, Sketches | Closed | Rebuilt as the real home (`Reports/real-home-signoff.md`). |
| Drop overlay, A2 door | Closed | Rebuilt as Build an agent on `/new`. Pick and drop pass. |
| A3 Delete sheet | **→ L3** | Its words are kept. No screen has it today. |
| B Make with material (Studying, piles, Keep card, Start studying) | Closed | Cut: the Studying top bar was removed on purpose (feature shipped), and Keep became Create. Real intake is P3 (shipped). |
| C Know (Sharp/Rough/Blank, Likeness, passage panel) | Closed | Replaced by Profile (Good at / Medium / Not trained for) + roadmap 1.1–1.2, done. |
| D Talk (Where from, own view, Not Rex, First words, Past talks, fix panel) | Closed | Talk + Where from + own view are real (P8). Past talks = 4.1–4.4, done. New talk, rename and delete wait for P9 (For Uncle Bob). Not Rex / fix panel: not in this stage. The Sketcher link is the one way to change the agent. |
| E Top-up, Remove + Undo, Face sheet, Palette | Closed | Top-up and Remove + Undo live in DNA (Profile-DNA switch, shipped). The face is Identity 2.1–2.4, done. Photo upload is cut ("AI souls, not human faces"). |
| F Export / Import sheets, clash, broken | Closed | Share 3.1–3.3 and Import 3.4–3.5 are done as mocks. The real file is P6 (For Uncle Bob). |
| Details that matter (B1–F2 words) | Closed | Each belongs to one of the parts above, and closes with it. |
| "Never shown" list | Closed | It still holds: none of those words is on screen. |

The 25 Nov sign-off's open gap, *someone double-clicks
`dist/Agent Creator.app` once*, still needs a person. It's under open
questions below, not on the L-list, because no build step can close it.

### For Uncle Bob
Backend the mocks wait for. Not on the L-list, and not built in this round:
- P6: a real agent file (zip) for Export and Import, replacing `export-import-mock.js`.
- P7: keep the chosen face (seed) with the agent. Identity says "not kept" today.
- P11: keep the trait values with the agent, next to P7.
- P9: a talk store, with many talks per agent, list, search, open and continue, plus New talk, rename and delete. It replaces `chat-history-mock.js`.

### Open questions
1. **The `.app` window**: nobody has double-clicked `dist/Agent Creator.app`
   yet (shells here refuse `open`). The user or Start has to do that once.
2. **Ethics before real export** (issues.txt): an orchestrator decision,
   needed before P6 goes real. The mock exports nothing, so it doesn't block L1–L5.
3. *Assumption:* Delete (L3) is in this round because the route exists and
   UJ12 dead-ends without it. If the orchestrator wants no new control now,
   drop L3. Everything else stands.
