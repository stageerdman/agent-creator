# Prototype design parity: sign-off

**Verdict: NOT signed off. 15 items are still open (listed below).**

The prototype is not yet identical in design to the real app. Jony's list (`Reports/prototype-design-parity.md`, For Shutter 1–13) is accurate. I found three things it missed, all on the DNA tab, and I've decided item 4. Shutter has made no fixes yet: the last prototype commit is `289f66c`. So every item below is open. Once Shutter's fixes land, I'll check each item again and update this file.

## What I checked myself

I ran the real app (`checks/mock-engine-server.mjs` with fake AI, a scratch home seeded the way `checks/seed-home.cjs` does it) and the built `agent-creator-prototype.html`, both in Chrome. On each screen I compared every visible button, link, heading, tab, field, label and placeholder.

| Screen | Result |
|---|---|
| Home | Same controls and words. The only difference is the dummy agents (intended). |
| New agent | Same controls and words. |
| Settings (default view) | Same, except that the real app shows "What it can do" and the prototype doesn't. This is Jony's #1. |
| Agent › DNA | **Three missed differences**, A–C below. Line 73 of Jony's report says Remove/Undo and Add… have "no other differences". That is not true in the prototype. |

**Nothing extra.** The prototype has no buttons, paths or words that the real app lacks, apart from the two that Jony's list already covers: the prefilled boxes (#4) and the folder picker stand-in (#9). There is one browser-only line that the prototype can show and the app never does. It is a very rare path, listed as D.

## Missed items, added to the For Shutter list

14. **High · DNA › RAG files › Remove shows an error instead of Undo.**
    - Real app: "‹file› taken out of ‹agent› · still on this Mac · Undo".
    - Prototype: "Couldn’t change it. Try again." plus Remove again.
    - Cause: `runtime.js` has no answer for `DELETE /api/agents/:id/knowledge/sources`. It returns 404, and the console warns "no dummy answer".
    - Fix: answer it by moving the file out of Knowledge and returning `{ ok: true }`. Undo already works through `POST /sections/knowledge/files`.
15. **High · DNA › Add… shows "Paused · 0 of 0 have text · Resume".**
    - Real app: the new file's row is read and then rests with Remove.
    - Prototype: the new row appears, but the Knowledge status line says Paused with a Resume button.
    - Cause: `POST /api/agents/:id/workflows/knowledge` isn't answered (`runtime.js:145` handles only GET).
    - Fix: answer it with a short run stream, using the same events the real Knowledge workflow sends: the reading and done steps for the new file, then done.
16. **Medium · DNA › Made from › Remove would show the same error as #14.** You can't see it yet because Made from is empty for every agent (#8). As soon as #8 is fixed, it will show.
    - Fix: answer `DELETE /api/agents/:id/files` so the real Undo line shows, with the same words as the real app: "taken out of ‹agent› · still on this Mac".
    - While you're there, also answer the other edit calls the DNA and Talk views make, so that no editing step ends in "Couldn’t change it":
      - `PATCH /knowledge/sources` (editing a read file's text, `run-view.js:207`)
      - `POST /sources/decide` (`run-view.js:163,186`)
      - `PUT /skills/:id` (only reachable if dummy agents get skills)

Accepted as is (not counted as open):

- **D · Low · shell.** If someone uses Add… with a file over 50 MB, the prototype says "Too big to send from a browser · Add it in the app" (`dna-view.js:156-157`), because it runs in a browser tab. The app never says this. It's rare and comes from the shell, like #13.

## Decision on #4: prefilled Sketcher and Talk boxes

**Drop the prefill** (`runtime.js:250-252, 255-257`). The boxes should start empty with their real placeholders.

Why:
- The goal is "identical in design". A prefilled box shows words the real app never shows and hides the placeholder the real app always shows. It's the first thing a viewer reads on both screens.
- Dropping it costs no steps that matter. The fake Sketcher gives the same sketch whatever is typed (`chatTurn`), and the fake Talk answer doesn't depend on the words either. The presenter types any one line and presses Enter: one step, the same as the real app.
- If you want a script for the demo, put the suggested line in the README, not on screen.

## Item status

| # | Item (from Jony's report unless marked new) | Visibility | Status |
|---|---|---|---|
| 1 | Settings › Sketcher: "What it can do" hidden | High | Open |
| 2 | Settings › Sketcher instructions: one-line default | High | Open |
| 3 | DNA › Instructions "No instructions yet" for Home agents | High | Open |
| 4 | Prefilled Sketcher / Talk boxes: **drop the prefill** | High | Open |
| 5 | DNA › Quality "No files yet" | Medium | Open |
| 6 | Talk › "Used ·" names aren't links | Medium | Open |
| 7 | Run card skips "Reading ‹file› · k of n" | Medium | Open |
| 8 | DNA › Made from empty for Home agents | Medium | Open |
| 9 | Folder picker stand-in: say so in the README | Medium | Open |
| 10 | Talk with a Home agent never cites | Low | Open |
| 11 | Sketcher's later replies always the same sentence | Low | Open |
| 12 | Fake state names (not visible) | Low | Open |
| 13 | Shell: no solid panel, a tab instead of a window | Low | Accepted as is |
| 14 | **New:** RAG Remove shows an error instead of Undo | High | Open |
| 15 | **New:** Add… ends in "Paused · Resume" | High | Open |
| 16 | **New:** Made from Remove and the other edit calls unanswered | Medium | Open |
| D | **New:** browser-only "Too big to send" line | Low | Accepted as is |

**Next:** Shutter fixes 1–12 and 14–16, then rebuilds the prototype. After that I check each one again in Chrome against the real app and mark it fixed or still open. When there are no open items, the verdict here becomes "Identical in design: signed off".
