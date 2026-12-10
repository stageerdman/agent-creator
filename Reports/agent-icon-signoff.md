# P7.3 · The agent icon: cut review and sign-off (Eraser)

Eraser (Step Eraser), 2026-12-10. Reviews `Reports/agent-icon-spec.md` (Jony, P7.2) against
`agent-icon-roadmap.md`, `agent-icon-behaviours.md` (Columbo) and `agent-icon-magic.md` (Merlin), the team rules in
`principles/magic-ux/`, and the code on this branch.

**Verdict: RETURNED** (round 1). Fixes E1–E8 below go to Jony. The sign-off is at the bottom (§5).

---

## 1. The goal

**Daily:** find *my* agent in one glance and trust it's the same face as yesterday (I1–I3, I5).
**Once:** see that the face grew from my material (I4).

## 2. Step count

| # | Path | Steps today (spec as written + live code) | Target |
|---|---|---|---|
| 1 | Find an agent (home list / left side) | glance → click = **2** | 2 (Keep) |
| 2 | Check "right agent?" in chat header | glance = **1** | 1 (Keep) |
| 3 | First sight (birth) | 0 actions, 0 waits (never blocks, skippable) | 0 (Keep) |
| 4 | Change the face | **5+ in a path that doesn't keep anything:** click big face → panel opens → Draw three more → pick a look → drag Traits sliders → Close; reload undoes it all | **0** in P7 (no way to change it; I8, Q-I) |
| 5 | Add a photo | P11, 0 in P7 | 0 in P7 |

Paths 1–3 are lean. Path 4 is the problem: it's a live, second way to change the face, and it keeps nothing.

## 3. Findings

| # | Where | Finding | Mark | Fix (Jony owns the wording) |
|---|---|---|---|---|
| **E1** | Spec §0 row 5, §10; code `identity-view.js`, `agent-page.html:243–261`, `icon-mock.js`, `characters-mock.js` | The "Draw three more" sittings aren't just a mock on a shelf: the big face on the agent page is a **button** ("Change [Name]'s look") that opens a panel with three other faces, Draw three more, and **Traits sliders that restyle the face** (`applyTraits(face, …)`), all marked "not kept". After P7 that's a second way to change the face, it shows faces that aren't the agent's, and a reload silently undoes it. Traits touching the face also breaks the roadmap ("trait sliders don't drive the icon"). Eraser's call on "does it stay at all": **no, not in P7.** | **Cut** | Spec §0 and §10: in P7.4 the agent-page face is no longer a button (no role/tabindex/label/title, no `can-open`); `mountIdentity` is not mounted; `identity-view.js`, `icon-mock.js`, `characters-mock.js` leave the page (and `PAGE_MODULES`). The face keeps its hover `notice()` as a large zoom. Kept sittings can come back later as a Feature when people ask (I8). |
| **E2** | Spec §1.3 caller list | Misses `export-import-mock.js:97` (Import preview draws the face from `s.name`). An imported agent would preview a different face from the one it shows after import (W-B, A1). | **Fix** | Add it to §1.3 and §10: it passes `seed: look.seed` (carried in the file, §1.1), name only as fallback. |
| **E3** | Spec §1.4 vs §7 | Two answers for "build finished, nothing used": §1.4 says the creation header shows **no icon spot**, §7 says **shown, calm dot**. | **Merge** | Keep §7 (the agent is built, so it has a face; same as every other spot). Fix §1.4 to say so; A11 already covers it. |
| **E4** | Spec §11 bullet 2, §2 note | "If Eraser prefers fewer changes, keep 56" leaves the builder two options. | **Cut** | Decided: **40, still.** Drop the 56 alternative from §11. |
| **E5** | Spec §0 row 3 vs Merlin §4 | Merlin lists the creation header as a hover spot; the spec (rightly) makes it 32 px, still, no hover. Two sources, two rules. | **Fix** | One line in spec §0 ("Hover on the creation header: dropped, it's a small spot") so the build reads one rule. |
| **E6** | Spec §5 hairline | The app has no light mode. The `inset 1px` hairline is code for a mode that doesn't exist. | **Defer** | Keep the night circle (it's free and makes A23 pass). Move the hairline to "when light mode ships". |
| **E7** | Spec §4 crossfade, A22 | The 300 ms photo crossfade is Merlin's P11 moment; `agent.photo` can't be set in P7, so it's built and tested against a stub only. | **Defer** | Keep the order rule (photo → else icon, `error` → icon) and A21 in P7. Move the crossfade and A22 to P11. |
| **E8** | Spec §9 A16 | "With motion on, the frame at 3 s equals the same": fine, but the tolerance must be A1's (blink is over by 2.4 s). Wording only. | **Fix** | Say "within A1's tolerance" for both halves. |

**Checked and kept (no change):**
- **⚑ M1 (giving fly's 120 ms rise): Keep.** Under Reduce Motion it is the only link between the field and the face; one rule for both modes is simpler than two. It runs after the build ended, once.
- **⚑ M2 (one shared blink at the end): Keep.** Once per agent, live only, existing `flash()`, no blink under Reduce Motion.
- Inputs (§1): name, persona, traits, quality, sources, run status and file names are never drawn. No magic on scores, sources, errors or deletion (sparks are bare light; failed files give none; the run line is never covered, A19). ✔
- No new on-screen words, no controls, `aria-hidden`, no "Add a photo" hint. ✔
- Seed rule (`p7:` + id; old agents = name; non-`p7:` mock seeds re-migrated). ✔ One rule, protects people's known faces.
- Skip on any key/click, `visibilitychange` → end state, never replays (A17, A18). ✔
- Checks are pixel-level, offscreen headless browser only. ✔

## 4. What Jony sends back

One commit on `Reports/agent-icon-spec.md` with E1–E8, and the hash. No code (P7.4/P7.5 build it).

## 5. Re-check and sign-off

| # | Done in spec | Checked by Eraser |
|---|---|---|
| E1 | §0 row "Identity panel" (cut, with the exact P7.4 changes); §2 large zooms no longer list it; §10 build row; roadmap P7.4 + Later §3 | Columbo (integration) |
| E2 | §1.3 caller list adds `export-import-mock.js:97` with `seed: look.seed`; §10 build row | Columbo |
| E3 | §1.4 now says: hidden before finish; after any finish (even nothing used) the calm dot shows, matching §7 | Columbo |
| E4 | §2 "Decided: 40, still"; §11 alternative removed | Columbo |
| E5 | §0 row "Hover on the creation header: dropped"; Merlin §4 aligned | Columbo |
| E6 | §5 hairline moved to "when light mode ships"; night circle kept (A23) | Columbo |
| E7 | §4 order rule + A21 stay in P7; crossfade and A22 marked P11 (§4, §7, A22, §10) | Columbo |
| E8 | A16: both halves "within A1's tolerance" | Columbo |

**Sign-off:** fixes E1–E8 applied at integration by the team captain (Columbo), each to Eraser's exact wording in §3,
because Jony's round-1 commit didn't arrive. No new decisions were added. **Signed off for build (P7.4 Uncle Bob,
P7.5 Rauno).**
