# P11 · The agent's face and soul: cut review and sign-off (Eraser)

Eraser (Step Eraser), 2026-12-10. Reviews `Reports/character-photo-spec.md` (Jony, rules **S1…**, checks **K1…**)
against `Reports/character-photo-roadmap.md` (Columbo, one path per action) and `Reports/character-photo-magic.md`
(Merlin, **M0–M6**, ⚑ marks). Follows `principles/magic-ux/*.md`. Cuts are **E1…**, each with one rule.
Jony owns the rework. Columbo writes the cuts into the spec so builders read one file.

## 1. Goals

- **Face:** give the agent the real person's photo and leave, in under 30 s (C2–C4).
- **Soul:** see what one idea in the agent came from (C5).

## 2. Step count: the most common path (add a photo)

From the agent page, Profile tab, as the spec stands:

| # | Step | Mark | Why |
|---|---|---|---|
| 1 | Click the big face | Keep | The one entry (S6). People click the face first |
| 2 | Click `Use a photo…` | Keep | Focus is already on it (S11). A drop replaces steps 2 and 3 |
| 3 | Pick the file in the picker | Keep | The user's choice |
| 4 | Look at the first-guess crop, maybe drag or zoom | Keep (optional) | The upper-third guess means most people skip this |
| 5 | `Done` | Keep | The one finish word |
| 6 | Read the panel again (photo shape), find `Close` | **Cut (E1)** | The job is done at step 5. Another click only to leave |
| 7 | `Close` | **Cut (E1)** | Same |

**Current: 6 actions (7 with reading the panel again). Target: 4** (face → `Use a photo…` → pick → `Done`), or **3**
with a drop (face → drop on the stage → `Done`).

Other paths, counted:

| Action | Spec steps | Target | Note |
|---|---|---|---|
| Remove a photo | face → `Remove` → `Close` = 3 | 3 | Fine. `Undo` line, no confirm |
| Keep a sitting | face → choose → `Close` = 3 | 3 | Fine. Going back is choosing again (E2) |
| Go back to the original icon | face → `first sitting` → `Close` = 3 | 3 | Fine |
| Trace an idea | point at a star = 1 | 1 | Pin (click) only when you need to move the pointer to the rows |
| Change the soul | none | none | Correct: nothing in the soul is a control |

## 3. Cuts

| # | Where | What's wrong | Rule (one line) |
|---|---|---|---|
| **E1** | S21, S12, §2 step 6–7 | After `Done`, the panel stays open and the user has to find `Close` to leave. That's an extra step on the most common path, and it puts a second copy of the photo on screen (E3) | **`Done` saves and closes the panel; the crop circle travels into the big face as the panel goes (M2). Focus returns to the big face.** |
| **E2** | S24, S25 | Two ways back from a sitting: the `Face changed · Undo` line, and clicking the previous sitting, which is still in the row. Choosing a sitting loses nothing, so it doesn't need Undo (Undo is for loss) | **No Undo for sittings. Slot 2 in the row holds the face the panel opened with, until the panel closes, so going back means clicking it. `Undo` stays only for `Remove`.** |
| **E3** | S8, §3 sketch | While the panel is open, the same face shows twice: 112 px in the header and 176 px on the stage just below. People drag the photo onto the big face they just clicked, and S9 quietly refuses the drop there. Two faces, one drop target, a guess | **Only one copy of the face shows while the panel is open, and that copy is the drop target.** (For example, the big face grows into the stage on open and shrinks back on close. Jony picks the shape.) |
| **E4** | S6, S8 | With the panel open, the big face is still a button that opens the panel you're already in (team rule X10) | **While the panel is open, nothing opens it again. The face is not a button, has no hover and no pointer cursor; `Close` and Esc are the way out.** (E3 may make this automatic.) |
| **E5** | S27c, S27d, S38 | `Try again` buttons sit right next to the control that already does the same thing: `Done` stays after a failed save, `Remove` stays after a failed remove, the sitting stays clickable, `Generate…` stays. Two buttons, one action | **Errors are a plain sentence with no button. The control the user pressed stays and is the retry: `Couldn't save it. Try again.`** (Same as the shipped Left Side M1 wording.) |
| **E6** | S22, S27a–d, §3.5 | Status lines appear in three places: under the stage (`Reading…`, errors), "where `Remove` was" (`Photo removed · Undo`, but after Remove that spot is Make's row, so the two collide), and inside `Done` (`Saving…`) | **Every panel status line (reading, saving, errors, `Photo removed · Undo`) shows in one spot, under the stage, one at a time.** |
| **E7** | S21 / §3.5 Saving, S27a | `Saving…` flashes on every local save (a 512 px JPEG to localhost takes milliseconds), while `Reading…` waits 300 ms. That's two wait rules, and one of them flickers | **A wait word shows only after 300 ms with no result. Same rule for `Reading…` and `Saving…`. `Done` is disabled at once either way.** |
| **E8** | Not in the spec | The panel replaces the views, and the tabs stay visible. If you click DNA with the panel open, the spec doesn't say what happens: the panel could sit over the constellation's spot (S28), or the tab could do nothing | **Switching tabs closes the panel (nothing to lose, every choice is already kept; an open crop is cancelled).** |
| **E9** | S29c | Old agents without tags put all 7–12 stars "at the centre": one blob of overlapping 24 px hit areas where "the nearest wins" picks almost at random. That's magic that confuses | **Untagged stars are placed by their own text's meaning, like hand stars (S29d). If there's no meaning map (S29f), they go on a small even ring around the centre. Two stars never share a hit area.** |
| **E10** | M6 (magic) vs S29d (spec) | Merlin's M6 turns a hand star off → on once, but M5 says a star that "arrives" performs, and the spec leaves the turn-on out. Builders reading both files get two answers | **No star ever animates, hand stars included. Magic M6's 300 ms turn-on is cut; S29d stands.** |
| **E11** | S40 | Leftover slider code that S40's delete list misses: the `.traits` CSS in `src/server/public/agent-page.html:198-199`; `newLook()` still writes `traits: {}` (`src/creator/look.mjs:10`, `:23`) against "dropped on the next write"; `scripts/smoke-app.mjs:78` still PUTs the removed `/look` with traits; the `{ seed, traits, bornAt }` comments in `agents.mjs:53` and `agentStore.mjs:6`; the tests that expect `traits` (`look.test.mjs`, `src/creator/agents.test.mjs:150`, `src/server/agents.test.mjs:273-292`, `mock-data.test.mjs:25`); and the built prototype bundle `presentation/prototype/agent-creator-prototype.html`, which still has the Traits panel | **S40 names every one of these, and K12 also searches for the word `traits` in `src/` and the rebuilt prototype (0 hits outside the read-side ignore). `playground/` is a dev tool, outside K12.** |

## 4. Merlin's ⚑ marks, judged

| ⚑ | Call | Why |
|---|---|---|
| **M0** dots part under a drag | **Keep**, on the one drop target (the face the user sees, E3) | One target, so it isn't a second path. Light, and it answers C3 |
| **M3** `first sitting` microcopy | **Keep** | With the sitting Undo cut (E2), it's the one lasting way back to the original. It earns its word |
| **M4** linked files rise together | **Keep** | It's the existing `flash()` and row highlight, the same for every star, with no weighting. Check 4's "same peak for 2 and 9 files" guards it |

## 5. What I checked and left alone

- **One entry for the face:** S6/S7 plus K5 (exactly one `Change … face` control). No settings row, card menu or second door. ✔
- **Pick, drop or paste:** three ways to give one input, all landing in the same crop. That's the roadmap's single "add a photo" path, not three paths. ✔
- **Zoom:** slider plus wheel/pinch/keys. The slider is the visible way in; the others are input habits. It's the only range input left. ✔
- **Make hidden while a photo is set** (S12): stops a sitting from being a second Remove. ✔
- **Generate:** absent from the DOM unless it can run (S35, K11), and its result goes through the same crop. ✔
- **Soul:** one view (DNA tab spot), no controls, no hover on lines, no row → dot reverse trace, pin only for moving to the rows. ✔
- **No confirm sheets.** Remove gets `Undo`. ✔
- **`Done`, not `Keep`, as the crop word.** ✔

## 6. Verdict

**RETURNED** to Jony with **E1–E11**. The spec is close: one entry, one write path, one soul view, sliders gone.
What's left is mainly extra steps and double paths inside the panel: a Close after Done, two ways back from a
sitting, two copies of the face, retry buttons next to the real control, and status lines in three places.
Target: add a photo in **4 steps** (3 with a drop), with one copy of the face and one status line on screen.

Once Jony sends the hash: I check each E in the spec, tick §7 and sign.

**Update:** rev 2 (066fc1d) takes all of E1–E11. **APPROVED**, see §7.

## 7. Re-check (spec rev 2, commit 066fc1d)

| # | Fixed in spec | Checked |
|---|---|---|
| E1 | S21 (`Done` saves and closes, M2 travel, focus back on the big face, "No `Close` step"), states table *Saved*, K13 | ✔ |
| E2 | S24 (Undo only for Remove), S25 slot 2 holds the opening face until close, S26 "no line, no Undo", K14 (`Face changed` absent) | ✔ |
| E3 | S8a (the big face grows into the stage, its header spot stays empty, one copy, it is the drop target), §3 sketch, K15 | ✔ |
| E4 | S6 (not a button while open: no role, tabindex, label, hover or pointer), K15 | ✔ |
| E5 | S27 (no `Try again` button anywhere), states table S27c/S27d (the pressed control is the retry), S38 for Generate, K14 | ✔ |
| E6 | S27 (one `<p>` under the stage, one line at a time), S22 (`Photo removed · Undo` there), S42 (aria-live on that one spot), K14 | ✔ |
| E7 | S27 + states table *Reading* / *Saving* (wait words only after 300 ms, `Done` disabled at once, never changes its word), S21 | ✔ |
| E8 | S8b (tabs or ←/→ close the panel, an open crop is cancelled), K16 | ✔ |
| E9 | S29h (placed by meaning, else an even ring, a 26 px push at layout, never stacked), S29c / S29f rows, K17 | ✔ |
| E10 | S29i (no star ever animates), S29d row; M6 turn-on struck in `character-photo-magic.md` §3 and §4 | ✔ |
| E11 | S40a names every leftover; I checked the line numbers against the code (`look.mjs:2/12/31`, `smoke-app.mjs:78`, `agents.mjs:56`, `agentStore.mjs:6`, the three test files, the prototype rebuild). K12 searches `src/`, `scripts/` and the prototype | ✔ |

**⚑ marks:** M0 is on the one stage (S15), M3's `first sitting` is there (S25), M4's shared rise is there (S30). All three are kept, as §4 says.

**Final step counts (recounted on rev 2):**

| Action | Steps |
|---|---|
| Add a photo | **4**: face → `Use a photo…` → pick → `Done` (the crop adjust is optional) |
| Add a photo by drop | **3**: face → drop on the stage → `Done` |
| Remove a photo | 3: face → `Remove` → `Close`/Esc (`Undo` in the status spot until close) |
| Keep a sitting / go back | 3: face → choose → `Close`/Esc (going back = choosing slot 2 or `first sitting`) |
| Trace an idea | 1: point at a star |

**Things to watch (not step cuts, no re-review needed):**

- **N1 (Jony):** in the spec, the S27 bullet landed in the middle of the §3.5 states table. That leaves the *Draft* and
  *Mac without Apple Intelligence* rows stranded under the bullet, outside the table. Move them back above S27.
- **N2 (Merlin):** in `character-photo-magic.md`, M6's *Weight* row still says that with no meaning map, hand stars
  "sit with the others at the centre". That contradicts E9 / S29h (the even ring, never stacked). Reword it to point
  at S29h so the two files give one answer.
- When it's built: K13–K17 are the checks that keep these cuts honest. Run them in Chrome **and** WebKit, and check
  pixels, not only state.

**Verdict: APPROVED.** Adding a photo takes 4 steps, or 3 by drop. While the panel is open there is one face on
screen, one status spot and one way to do each thing.

**Sign-off:** Eraser, 2026-12-10, on spec rev 2 (066fc1d).
