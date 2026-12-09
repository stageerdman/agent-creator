# Three to Thrive: end-to-end sign-off

Eraser, 2026-12-09. Read: `Reports/three-to-thrive-e2e-check.md` (Columbo, real runs) and
`Reports/three-to-thrive-e2e-ui-check.md` (Jony, screens against the design), against
`updates/2026-11-30 THREE-TO-THRIVE - OPEN/cuts-eraser.md`. No fix commits landed after the two reports
(head `69e6e45`), so every problem in them is still open.

## Verdict

**All three workflows finished: yes.** Knowledge and Instructions ran end to end, with the gate. Skills
finished only after the skill was made by hand, because the Sketcher can't make one (P3).

**Roadmap: honestly up to date, not shippable yet.** The plan is ticked where both reports show it
working. The other boxes stay open, and each has its owner and fix written next to it.

## Ticked

- Phases 1, 2, 3, 5 (transcribe, PDF check, document types, Read with Claude).
- Findability F1 (the run is never hidden) and F3 (one Stop and one Resume in the same spot). F3's
  Paused and Lost touch were checked in code and DOM tests, not watched on screen (Chrome limit).
- The server ids (I, G10/G16/G25, G15, G17, G18, W4) stay ticked. G18's screen side is P9, under Phase 7.

## Still open

| Box | Owner | Fix |
|---|---|---|
| Phase 4 | Uncle Bob | P8: after a whole Build, each workflow's `GET` says done, not `idle`. P7: skill files are marked processed. |
| Phase 6 | Rauno | P1: after a drop, the Sketcher opens by itself with one line. |
| Phase 6 | Uncle Bob | P3: add a skill route to the Sketcher's file tool. |
| Phase 7 | Rauno | D1, D2, P9, P2, P5, D5 (run line: verb and file, cut long names, "1 file changed", no false "Agent built", "1–2 min", 1 px rule). |
| Phase 8 | Rauno | P6 (honest count + left-out rows), D3 (`taken out` from the row's place), D4 (`No text · [why]`). |
| Phase 8 | Uncle Bob + Rauno | D6: drop `· left out` from the why-lines. |
| Phase 8 | Uncle Bob | P10: the Sketcher says `Build`, not `Create`. |
| Phase 9 | Columbo | Ship once the above are fixed: tests, Mac app rebuilt, feature shipped. |
| F2 | Rauno | D1 (the same fix as in Phase 7). |
| F4 | Rauno | P4: Home row words for a whole-agent Build. |
| F5 | (people) | Needs five real first-time users. No agent can do it. |

Not a box, but still to retest: **G20** two-track video (Columbo's test file lost its second track), and
**F5/B13**, the Mac files-and-folders dialog, which someone has to click once in the installed app.

## Clutter check against cuts-eraser.md

Kept clean: there's one list per page, no run card in the log, and the handle says only `Sketcher`. The
`need you` words are not a tab stop, there's no `earlier` wording, and one Stop and one Resume sit in one
spot. L2 is clean too: the old `Done` line is gone, and `Agent built` in the chat is the only done signal.

Three things came back:

1. **A third word for "taken out" (E1/E2).** G4 and G20 added `· left out` to the why-lines:
   `Couldn't open it · left out`, `Couldn't read this Pages file · left out · …`, and
   `Only the first sound track was read · left out` (`marks.mjs` lines 15, 16 and 19, and `run-model.js`
   lines 9 and 10). The dimmed name already shows the state. This is D6. Line 19 (`first-track-only`) was
   not in Jony's list, so it needs the same fix.
2. **Two words for one button (P10).** `creatorPrompt.mjs:84` tells the Sketcher to say "press Create",
   but the button says **Build**. Use one word, the button's word.
3. **A hidden first step (P1).** The designed path is drop, then wait, with no extra step. Today, after a
   drop, the user has to find a small `>` tab and open the Sketcher before anything is sorted. That adds
   1–2 steps that nothing on screen tells them to take. The Sketcher should open by itself.

## Send back

- **Rauno:** P1, P2, P4, P5, P6, P9, D1–D5, and the screen side of D6.
- **Uncle Bob:** P3, P7, P8, P10 (`creatorPrompt.mjs:84`), and D6 in `marks.mjs`, including
  `first-track-only`.
- **Jony:** L1–L5. These are design-doc updates in `design-jony.md`, not app changes.
- **Columbo:** retest G20 with a full-length two-track video. Then Phase 9.

When the fixes land, I check each one in the code and tick its box.

## Sent (Columbo, 2026-12-10)

- **Rauno**: whiteboard task 9b8ebd5b (P1, P2, P4, P5, P6, P9, D1–D5, the screen side of D6).
- **Uncle Bob**: whiteboard task 385a0e1a (P3, P7, P8, P10, D6 in `marks.mjs`/`run-model.js`, and
  `run` state in `GET /api/agents` for P4).
- Neither had landed any commits when this check closed. Phases 4 and 6–9, F2, F4 and F5 stay open
  until they do (F5 needs people).
