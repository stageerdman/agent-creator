# One-card build and the clean Agent View: Eraser's clean-up check and sign-off

Eraser, 2026-12-01. Reviewing: `design/one-card-build.md` (**OCB**, Jony), against
`updates/2026-12-01 ONE-CARD-BUILD - OPEN/roadmap.md` (**RM**), `Reports/one-card-build-behaviours.md` (**OC**),
`Reports/one-card-build-magic.md` (**MG**) and `principles/magic-ux/`.

**Verdict: PASS (after one fix).** OCB landed as `e2da6ba`. Checked by Columbo (captain) at integration, against the
checklist below that Eraser wrote. One gap: OCB kept both "built" signs (Q-4), against Eraser's call. Fixed in OCB
(§0 decisions, §3.2, §10, check 14), with matching notes in BM §8 and MG. Everything else passes.

## 1. The goal

*Turn my pile into an agent, meet it, and say "that's it", with one press to build and one press to finish. Then talk
to it in one obvious place.*

## 2. Step count: the common path

| # | Step | Mark | Why |
|---|---|---|---|
| 1 | Click `+` on Home | Keep | The way into `/new` |
| 2 | Drop the folder | Keep | Only the user knows which pile |
| 3 | Read the one card (one sentence) | Keep, 0 clicks | One yes/no question. No rows, counts or time on it (OC C1) |
| 4 | Press `Build` | Keep | The build has to start with the user's own click (BM-P2 test 6) |
| 5 | Watch the slowed build | Keep, 0 clicks | A floor on how fast the screen moves, capped at 8 s. Stop is never delayed (MG §1) |
| 6 | Type to the agent | Keep | This is the point: the test before saying yes (OC C6) |
| 7 | Press `Finish` | Keep | Replaces `Create`. The one finish |
| 8 | Land on the agent page | Keep, 0 clicks | It opens by itself |

| | Before (BM) | After (OCB) |
|---|---|---|
| Actions on the common path | 4: `+`, drop, `Build`, `Create` | **4**: `+`, drop, `Build`, `Finish` |
| Things to read on the Build card | title + category rows + counts + `Not used` + time line | **1 sentence** |
| Places to chat, agent page | talk under both tabs (2) | **1** (Chat tab) |
| Notes per Profile line | `· from …` + row hint | **0** |
| Labels around the chat | `own view · no reference`, `First words ·`, `Past talks` | **0** |

The action count stays at 4, which is the floor: you can't build without files, start without the user's click, or
finish without saying yes. What drops is reading and looking around: one card sentence instead of a pre-flight sheet,
and three chat labels and every Profile note gone.

## 3. My calls on the open questions

| Question | Call | Why |
|---|---|---|
| OC Q-4 / MG §3: `Agent built` and the run spot's `Built · n files` | **One finish sign.** The event line changes in place from `Build started` to `Agent built`. At that moment the run spot doesn't say "built". It keeps only the failed-file count, and only when some files failed | Two "built" signs in one frame is the same fact twice |
| `Build started` → `Agent built` in place | **Keep** | One line, always true. A second line would log the same event twice |
| OC Q-5 / W-2: a way back to the Sketcher on `/new` after the build | **None** | The user keeps talking, or presses Finish and uses `Sketcher` on the agent page. A toggle would be a second chat on one screen (MG §5 cut it too). Watch the people check: if people press Finish just to escape, look at this again |
| MG ⚑ E-F1: the face settling at Finish | **Cut** | The face isn't on the left side. The event line is enough |
| Finish card place and timing (OC Q-1, W-7) | **One card, last item above the box, shown after the first answer** | Keeps the only finish one glance away, without asking before the user has tried it |
| RM R-2: `Used · …` under an answer | **Keep** | It's the only path from an answer to its file (W-6). With no sources, nothing shows under the answer (Q-6) |

## 4. Clean-up checklist (filled in against OCB)

| # | Check | OCB section | Result |
|---|---|---|---|
| K1 | One way to build: `Build` on the one live card. An older unpressed card is removed, no `Replaced below` | §2.2, check 2 | Pass |
| K2 | One way to finish: `Finish`. `Create`, `Keep`, `Done` nowhere on `/new` | §3.5, §10, check 14 | Pass |
| K3 | One chat on `/new`: after the hand-over no Sketcher log or box, and no `dna-talk.js` talk | §3.2, checks 8–10 | Pass |
| K4 | One chat on the agent page: the Chat tab. No box or log under Profile or DNA | §4, check 18 | Pass |
| K5 | No `Add more`, `Not yet`, `Edit` or `Not satisfied` button on any card | §1.1, §10 "Must never be added" | Pass |
| K6 | Every pressed card becomes an event line with no button, link or hover | §1.2, check 16 | Pass |
| K7 | No source notes: no `· from …`, no `… in the material` row hints | §5, check 19 | Pass |
| K8 | No `own view · no reference`, `First words ·`, `Past talks`, `This talk ·` | §6, check 22 | Pass |
| K9 | No centred dividers or date lines in the chat | §1.2 (left-aligned lines, date only inside the line), §6 | Pass |
| K10 | No confusing magic: no greeting, no celebration, no second progress style, no fake work, no replay on reopen | §3.1–3.2, §3.6, §10 | Pass; Q-4 fixed so there's one finish sign |
| K11 | A Removed list covering every row of OC "Made redundant" | §10 (now including the run spot's `Built ·`) | Pass |
| K12 | Empty, loading and error states for each screen, real app and prototype (no prefill in the prototype) | §2.3, §3.5, §3.6, §4.1, §5, §6, §9 | Pass |
| K13 | Notes added to build-moment.md, agent-page.md and profile-dna-switch.md, notes only | block-quote notes + one bracketed note | Pass |

## 5. The 8 user asks against the spec

| # | Ask | OCB section | Ticked |
|---|---|---|---|
| 1 | One card, the exact sentence, one big green `Build` | §1.1, §2.2 | ☑ |
| 2 | A slightly slowed build | §3.1 (floors, 8 s cap, Stop never waits) | ☑ |
| 3 | The left side becomes the agent's chat, and the Sketcher hides | §3.2–3.3 | ☑ |
| 4 | `Are you satisfied with the agent?` with one green `Finish` | §3.4–3.5 | ☑ |
| 5 | Pressed cards become event lines (`Agent built`, `Agent completed`) | §1.2, §7 | ☑ |
| 6 | No source notes in Good at / Medium / Not trained for | §5 | ☑ |
| 7 | `Profile` · `DNA` · `Chat` switch | §4 | ☑ |
| 8 | Green user bubbles on the right, AI replies unchanged; own-view line, First words divider and Past talks removed | §1.3, §6 | ☑ |

## 6. Fixes

- **Q-4 (fixed at integration):** OCB said "both stay". Changed to one finish sign: `Agent built` only, the run spot
  drops `Built · n files` and keeps `[n] had no text` when files failed. Updated OCB §0, §3.2, §10, check 14; BM §8 note;
  MG timeline row.

## 7. Still open

- **Server fields** for Uncle Bob: `build.endedAt`, `agent.savedAt`, `talk[].at` (OCB §1.4).
- **People check after shipping:** do people press Finish just to get away from the agent chat (Q-5, no way back to
  the Sketcher on `/new`)? If yes, look at this again.
