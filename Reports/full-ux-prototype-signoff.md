# Full UX prototype: Eraser's cut review and sign-off

*Eraser, 2026-11-30. Checked against `Reports/full-ux-prototype-build.md` (the build note),
`Reports/full-ux-prototype-roadmap.md`, `Reports/full-ux-prototype-magic.md` and
`principles/magic-ux/`. Code read at `f7715af` (team branch). For Jony (fixes) and Columbo (fit).*

## Verdict: RETURNED (round 1)

Most of it is lean, and every roadmap step was built. **No mock calls `/api/`**: demo Profile uses
`demoFetch`, Share and Import read only the page's agent and `mock-data.js`, and Past talks never fetches.
Every mock shows the same `○ Preview · …` mark from one helper. `npm test`: **585 pass, 0 fail**
(after `npm install`, since `unpdf` was missing in this checkout).

It goes back for **4 must-fix problems** (E1 to E4), two of which make a screen look broken, and
**4 small cuts** (E5 to E8). Fixing these is Jony's job. I re-check each item below once he sends the hash.

**Goal, in one sentence:** see what the agent knows now, change its look, see what would leave in a
share, and find an old talk, each from one obvious place, with nothing that looks real but isn't.

## Step counts (most common path)

| Path | Steps now | Target | Note |
|---|---|---|---|
| Know: see what moved | 0 (open the page) | 0 | Keep. Nothing to click. |
| Identity: change the look | 1 face → 2 pick → 3 Done/Esc | 3 | Keep, but reopening is broken (E1) |
| Share: see what travels | 1 Share → read → 2 Export → 3 Close | 3 | Keep |
| Import: check a file | 1 Import line → 2 sample → 3 Add/Keep both → 4 Close | 4 | Keep. Fewer is impossible for a picker. |
| Past talks: find and read | 1 Past talks → 2 type → 3 open → 4 Back | 4 | Keep. Two buttons say the same thing (E3). |

## Must fix

| # | Problem | File | What to change |
|---|---|---|---|
| **E1** | **Identity reopens wrong.** After you pick look 3 and move Warmth, Done keeps both on the big face. Reopening resets `picked = 0` and `traits` to neutral, so "Look 1, as it is" shows as selected and every slider sits at the middle while the face is still look 3 and tinted. The next slider move jumps the face. It looks broken. | `identity-view.js` `open()` (line 53) | Pick one, the one with fewer surprises: **(a)** reopen from what the face shows now (the picked seed first and selected, sliders at their values), or **(b)** reset the big face to the original on close. The flash on close says "that's her now", so (a) fits the magic. |
| **E2** | **Identity and Share can both be open** (listed as a known edge). Both panels stack under the header, and each saves and restores `views.hidden` on its own. So closing Identity first brings Profile, DNA and Talk back while Share is still open. Two panels plus the views is a broken screen. | `identity-view.js` `open()`, `share-view.js` `open()` | Opening one closes the other. One panel at a time, with no new UI. |
| **E3** | **Two ways back from the list, one of them is a button for the view you're in.** While the Past talks list is open, the `Past talks` button stays visible with the same label but now *closes* the list. The "This talk" row and Esc already go back. This breaks the rules "no button opens the view you're already in" (X10) and "one word per action". | `chat-history-mock.js` `list()` / toggle (lines 31, 93) | Hide `Past talks` while the list is showing, and show it again when the log or a past talk is open. "This talk" (the first row) and Esc stay as the ways back. |
| **E4** | **"This talk" means two things.** With a past talk open, the line above reads `This talk · The job offer`, but "This talk" is also the name of the current talk (the first row, and `Back to this talk` right below). So the user reads that the job offer is *this* talk, while the button says to go back to this talk. The roadmap only asks for "its title in the line above". | `chat-history-mock.js` `open()` line 70, `say()` | When a past talk is open, the line reads `The job offer · Thu` with no "This talk ·". Keep `This talk · …` only for the current talk. Update build note 4.3. |

## Small cuts

| # | Problem | File | What to change |
|---|---|---|---|
| **E5** | Two words for "close this panel": Identity says `Done`, while Share and Import say `Close`. Both buttons do the same thing. | `identity-view.js` line 85 | Use `Close` (Identity keeps nothing, so "Done" also hints that something was kept). Update build note 2.1. |
| **E6** | Share always lists **Skills** under Travels, even for an agent that has none. DNA only shows Skills when there are some, so this is a row nobody needs and it promises something that isn't there. | `export-import-mock.js` `travels()` line 30 | List Skills only when the agent has skills (the same rule DNA uses). |
| **E7** | Search in the Past talks list misses what you just said: the "This talk" lines are read once when the page loads. Someone who types a word from a minute ago gets "No talk mentions…" about their own talk. | `chat-history-mock.js` line 30 | Read "This talk"'s lines from the log each time the list opens. Drop that known edge from the build note. |
| **E8** | While Import is open, the home search still filters the hidden list, and Enter can open the top match behind the panel. That's a second, invisible thing going on (a known edge). | `agent-home.html` (search `input` handler) | Typing in the search closes Import, so the list you're filtering is the one you see. |

## Fine as built (checked, no change)

- **Know 1.1/1.2:** marks only on rows that moved, at most 6 blinks 90 ms apart, a still version under
  Reduce Motion, no marks on a first visit, `yours` lines skipped, demo keeps nothing. One way in (Profile).
- **Identity 2.2/2.3:** `Draw three more` keeps the pick and redraws the other two, landing 120 ms apart.
  Traits are filters, so a still frame changes too. The plain "look only" line is there. The face is the only way in.
- **Share 3.1–3.3:** one link, Travels lit and Stays here dim, exactly the 3 Stays-here rows, Export makes
  no file and shows the line plus a flash, with no flash under Reduce Motion.
- **Import 3.4–3.5:** one line at the end of the home list. Valid, clash and broken work as the roadmap
  says, the broken file gets no face and no motion, nothing is added, and the line is fine on an empty home.
- **Past talks 4.2/4.3/4.4:** filters as you type and marks the word. A past talk has no box. Back focuses
  the box and glows once. There's no demo entry (Talk stays hidden in demo).
- **Not built, on purpose and correctly:** New talk, rename or delete of talks, photo upload, "Teach this".
- `agent-home.html` hook: Columbo's OK is still open (build note). That's for Columbo, not a cut.

## Also for Jony (notes, not blockers)

- The headers of `icon-mock.js` and `characters-mock.js` say "Tested in icon-mock.test.mjs /
  characters-mock.test.mjs", but neither file exists (they're covered inside `identity-view.test.mjs`).
  Fix the comment or add the files.

## Re-check (to fill in after Jony's fixes)

| # | Fixed? | How I checked |
|---|---|---|
| E1 | ☐ | |
| E2 | ☐ | |
| E3 | ☐ | |
| E4 | ☐ | |
| E5 | ☐ | |
| E6 | ☐ | |
| E7 | ☐ | |
| E8 | ☐ | |
| `npm test` 0 failing | ☐ | |
| Feature `f-full-ux-prototype-of-the-whole-app-app` reads correctly | ☐ | |

**Sign-off:** not yet. RETURNED, round 1.
