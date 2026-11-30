# Profile and DNA switches: Eraser's cut review and sign-off

Eraser, 30 Nov 2026. Reviewed: `design/profile-dna-switch.md` at `1219c00` (with round 1, C1–C6, already
applied) and `design/profile-dna-magic.md` at `99cd12e`. Checked against the code on this branch
(`agent-page.js`, `agents.mjs`, `files.mjs`) and `design/agent-page.md`.

**Verdict: RETURNED.** Six cuts, D1–D6, all small. Reworking the docs is Jony's job. When they're in, I check
each one and sign below.

**Goal (Columbo):** *"Let me check it's really them, and fix what's wrong, right here."*

---

## 1. Step counts, by goal

The most frequent path gets the fewest steps (B-scores from `Reports/profile-dna-switch-behaviours.md`).

| Goal | Steps in the doc now | After the cuts | Notes |
|---|---|---|---|
| Rename (B2) | 1 click name · 2 type · 3 Enter/away = **3** | 3 | Lean. Keep. |
| Write my own description (B5) | 3 | 3 | Lean. |
| Get the automatic line back (B12) | 1 click · 2 clear · 3 away = **3** | 3 | No reset button. Good. |
| Move a chip (B6) | 1 click chip · 2 pick level = **2** | 2 | Good. |
| Turn a file off (B4) | 1 Remove = **1** (+1 Undo) | 1 | Good, but the **same file has two Removes** today: see D1. |
| Edit the instructions (B10) | 1 **double**-click · 2 type · 3 ⌘Enter/away = **3**, with a hidden gesture | 3, with **no** hidden gesture | D3 |
| Replace a file with a newer one (B9, 6/4, occasional) | Swap…: 1 Swap… · 2 pick · 3 Open = **3** | Remove + Add…: 1 Remove · 2 Add… · 3 pick · 4 Open = **4** | +1 step on a rare path to delete a whole second control. D2 |
| Add a file (C6) | 1 Add… · 2 pick · 3 Open = **3** | 3 | Good. |
| From an answer to the file behind it (B3) | 1 click the name = **1** | 1 | Good. |

**Controls per RAG row:** 2 verbs now (`Swap…`, `Remove`) → **1** (`Remove`).
**Ways to remove one Knowledge file:** 2 now (Made from and RAG files) → **1**.
**Gestures to open the one inline field:** 2 now (single click for name/description, double-click for the
instructions) → **1**.

---

## 2. The cuts (Jony)

### D1 · One file, one row, one Remove (required)

**What's wrong.** `Made from` is drawn from `a.dna`, which is **every** file of the agent (`files.mjs dnaOf`),
Knowledge files included. `RAG files` is the Knowledge files. So every Knowledge file shows **twice** on the
DNA tab, and each copy gets its own `Remove`, which call different routes and mean different things:
- Made from → `DELETE …/files?path=`: out of the agent completely.
- RAG files → `DELETE …/knowledge/sources?path=`: out of the embeddings only.

That's two ways to do almost the same thing, with two different Undo lines (`taken out of [Name]` /
`taken out of Knowledge`). It's exactly Columbo's B4 fear ("which one do I want?").

**Cut.** Each file shows in exactly one part:
- **Made from** = the files that are *not* in Knowledge (persona, skills, the rest).
- **RAG files** = the Knowledge files.
- Each row has one `Remove`. ★2 lights a part's files **wherever their row is** (Made from or RAG files),
  and the `From …` line names them the same way.

*Where:* 2.3 (At rest), 2.4, Phase 2 done-when (add: "no file name shows twice on the DNA tab"), and
`dnaSections()` in §7 for Rauno.

### D2 · Cut Swap: Remove + Add… already do it (required)

**What's wrong.** Since C6, the list has `Add…`. Swap is now a second way to do "Remove the old one, add the
new one". It also brings its own state machine (`Swapping…`, `Swapped for … · Undo`, the W5 swap-back), its
own magic (★4), three new words and a second verb on every row. All of that is for B9, which scores 6/4
("real but occasional").

**Cut.** Delete `Swap…` and everything it brings:
- 2.4: the `Swap…` verb, the Swap rows (pressed / Swapping / Swapped / no text / failed), and the swap route
  from the routes list. The row verb set is just `Remove`.
- W5 is still covered by `Add…`, which already says `gave no text` on its row. The old file stays because the
  user hasn't removed it. No swap-back logic is needed.
- Phase 2 done-when: drop the Swap line.
- Phase 3: drop ★4. Its checks become the `Add…` check (a scanned PDF says `gave no text`, nothing lit).
- §4 table: `RAG Remove + Undo, Add…` → B4, B7, B9.
- §6 words: drop `Swap…`, `Swapped for [file] · Undo`, `[new] gave no text, so [old] is still in use` and
  `Swapping…`.
- Note: the server swap route stays. It just isn't used on this page.

### D3 · One inline field, one gesture: a single click edits the instructions too (required)

**What's wrong.** §1 says the name, description, instructions and skills are **one** component, but the
instructions open on a *double*-click, because a single click is kept for 2.3's lighting. That gives one
component two gestures, and the double-click is a guess (Jony's own assumption list says so). Nothing in 2.3
needs the click: on the Mac, hover lights the files and keyboard focus lights them too. "Tap" has no user
on this app.

**Cut.**
- Hover (150 ms) or focus lights the files and shows `From …`. A **single click** opens the field with the
  caret where you clicked. Enter on a focused part opens it too.
- Drop "tapped" from 2.3 and ★2.
- Drop the double-click assumption from §4.
- Change the step count in §5 to "click, type; saves when you click away".

### D4 · The dim on Remove is a state, not a fade (required, tiny)

**What's wrong.** ★3 dims the removed name over 300 ms, ease-in. That's motion on a deletion, and the world
rule is "no magic on deletion". The doc's own "Never: magic on Remove itself" says the same.

**Cut.** The name in the Undo line shows at 40 % at once. Drop ★3 from the Phase 3 table, and drop the
"dim starts only after the server's OK" check's motion part. Keep the rule that the dim waits for the
server's OK.

### D5 · `design/agent-page.md` still contradicts the final doc (required)

**What's wrong.** Rauno is told to build "from this file only", but the file also says it "extends
`design/agent-page.md`". That doc still says:
- **Edit**, top right (lines 11, 17, 20), and the draft line `Not created yet. Edit it to finish…` (line 39).
  C6 renamed it **Sketcher**.
- Quality = `"n of m files learned"` (line 30). The real Quality part (`quality-view.js`) replaced it.
- Demo: "no Edit".

Two docs that disagree make two ways to build it.

**Cut.** Update those lines in `agent-page.md`: Sketcher, the new draft line, and Quality pointing to
`quality-view.js`. Also fix the comment in `agent-page.js:126` when Rauno builds. If you'd rather not touch
`agent-page.md`, add one line at its top: "Where `profile-dna-switch.md` differs, it wins."

### D6 · Mark what the magic doc lost (required, tiny)

**What's wrong.** `profile-dna-magic.md` still describes the **Use** switch, ★4 Swap, the 300 ms dim and the
`dim ones are simply not used · they stay on this Mac` microcopy, and its checks 1 and 4 test the switch.
If anyone builds from it, the cut controls come back.

**Cut.** Add a three-line note at its top: "Superseded where it differs by `design/profile-dna-switch.md`.
Dropped: the Use switch (it became Remove + Undo), ★4 Swap (it became Add… + Remove), the timed dim (it's a
state now), and the 'dim ones' line." Merlin's text stays as his record.

### Optional · O1 · Keep §5 to the decisions

§5 is a debate log ("one pushback", "I said no"). Rauno only needs the decision and the step counts. If you
like, shorten it to the outcome lines. It isn't required for sign-off.

---

## 3. What I checked and kept

- **Inline edits instead of Edit/Save/pencil**, Esc to cancel, a quiet `Saved`: lean. No second edit path is
  left on the page once Edit is renamed Sketcher (C6).
- **No photo, no reset button, no tap-to-cycle, no PATCH title/note, no Talk box on the DNA tab:** all correct
  cuts. Leave them out.
- **Chip menu** with ✓ and "pick the map's own level = the way back": one control, and the way back is built
  in. Keep.
- **Undo line in place of the row, and Undo on instruction saves:** this is Undo over "are you sure?". Keep.
- **Sketcher and `Add…` both add files:** settled in round 1 (C6). The page adds to Knowledge, and the
  Sketcher places files by section. Not re-opened.
- **Magic kept:** ★1 plays only on the first DNA pick per visit and never blocks a click. ★2 is words plus a
  flash. ★3b lights on Undo. ★5 is a 240 ms glide that can be clicked mid-glide. The `Used` arrival flash
  stays. Every moment is ≤ 1.2 s and none of them repeats on a repeated action. Good.

## 4. Watch-outs for later (no change needed now)

- **★2 while reading.** Moving the mouse down the instructions will light rows again and again. The 150 ms
  hold and the 700 ms guard should keep it calm. If testers find it busy, raise the hold, and don't add a
  toggle.
- **Removing a Made from file** doesn't rewrite the instructions already written from it. The part still says
  `From [file]`. That's honest. Watch whether people expect the words to change, too.
- **Hover-only row verbs:** check that first users find `Remove` (the same check as the rename assumption).
- **`Used · …` and `Where from`** both name files under an answer. Only `Used` links. Keep it that way, and
  don't add a second link.

---

## 5. Sign-off

| Cut | Fixed in (commit) | Checked | Note |
|---|---|---|---|
| D1 One file, one row, one Remove | integration commit (Columbo) | ☑ applied | 2.3 At rest (Made from = non-Knowledge files), ★2 lights wherever the row is, Phase 2 done-when, §7 `dnaSections()` |
| D2 No Swap | integration commit (Columbo) | ☑ applied | 2.4 Swap verb/rows/route gone, W5 via Add…, ★4 dropped, §4 and §6 updated, server route noted unused |
| D3 Single click edits the instructions | integration commit (Columbo) | ☑ applied | 2.1 single click, "tapped" dropped, assumption replaced, §5 step count |
| D4 Dim is a state | integration commit (Columbo) | ☑ applied | §0, 2.4 Removed row (40 % at once), ★3 row dropped, Phase 3 check |
| D5 agent-page.md agrees | integration commit (Columbo) | ☑ applied | Top line "profile-dna-switch.md wins", Edit → Sketcher, draft line, Quality → quality-view.js; agent-page.js:126 comment assigned to Rauno in §7 |
| D6 Magic doc marked | integration commit (Columbo) | ☑ applied | Superseded note at the top of profile-dna-magic.md |

**Verdict:** D1–D6 applied word for word by the captain at integration (Jony's round did not reach them). Each row above was checked against the cut's own text. O1 (shorten §5) was left out, as it is optional. **Ready for Rauno.** If Eraser finds a gap when re-reading, it goes back as one small fix; no cut is open now.
