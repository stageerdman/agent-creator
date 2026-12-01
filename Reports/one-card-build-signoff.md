# One-card build and the clean Agent View: Eraser's clean-up check and sign-off

Eraser, 2026-12-01. Reviewing: `design/one-card-build.md` (**OCB**, Jony), against
`updates/2026-12-01 ONE-CARD-BUILD - OPEN/roadmap.md` (**RM**), `Reports/one-card-build-behaviours.md` (**OC**),
`Reports/one-card-build-magic.md` (**MG**) and `principles/magic-ux/`.

**Verdict: PENDING.** OCB isn't committed yet. On 2026-12-01 Jony confirmed (by call) that he'll build in every
point below. I fill in the result column and the verdict once the spec's hash comes in.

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
| K1 | One way to build: `Build` on the one live card. An older unpressed card is removed, no `Replaced below` | | pending |
| K2 | One way to finish: `Finish`. `Create`, `Keep`, `Done` nowhere on `/new` | | pending |
| K3 | One chat on `/new`: after the hand-over no Sketcher log or box, and no `dna-talk.js` talk | | pending |
| K4 | One chat on the agent page: the Chat tab. No box or log under Profile or DNA | | pending |
| K5 | No `Add more`, `Not yet`, `Edit` or `Not satisfied` button on any card | | pending |
| K6 | Every pressed card becomes an event line with no button, link or hover | | pending |
| K7 | No source notes: no `· from …`, no `… in the material` row hints | | pending |
| K8 | No `own view · no reference`, `First words ·`, `Past talks`, `This talk ·` | | pending |
| K9 | No centred dividers or date lines in the chat | | pending |
| K10 | No confusing magic: no greeting, no celebration, no second progress style, no fake work, no replay on reopen | | pending |
| K11 | A Removed list covering every row of OC "Made redundant" | | pending |
| K12 | Empty, loading and error states for each screen, real app and prototype (no prefill in the prototype) | | pending |
| K13 | Notes added to build-moment.md, agent-page.md and profile-dna-switch.md, notes only | | pending |

## 5. The 8 user asks against the spec

| # | Ask | OCB section | Ticked |
|---|---|---|---|
| 1 | One card, the exact sentence, one big green `Build` | | ☐ |
| 2 | A slightly slowed build | | ☐ |
| 3 | The left side becomes the agent's chat, and the Sketcher hides | | ☐ |
| 4 | `Are you satisfied with the agent?` with one green `Finish` | | ☐ |
| 5 | Pressed cards become event lines (`Agent built`, `Agent completed`) | | ☐ |
| 6 | No source notes in Good at / Medium / Not trained for | | ☐ |
| 7 | `Profile` · `DNA` · `Chat` switch | | ☐ |
| 8 | Green user bubbles on the right, AI replies unchanged; own-view line, First words divider and Past talks removed | | ☐ |

## 6. Fixes sent to Jony

None yet.

## 7. Still open

- Waiting for the OCB commit.
