# SETTINGS PAGE: clutter check and sign-off (Eraser)

For Jony (spec `design/settings-page.md`), then Rauno (build). Reads
`Reports/settings-behaviours.md` (Columbo) and `Reports/settings-magic.md`
(Merlin), and is checked against `principles/magic-ux/design-rules.md`.

**Status: APPROVED (round 2, 2026-11-29).** Round 1 read Jony's commit
`030220a` and RETURNED it with S1–S8. Round 2 reads `6337024` (branch
`studio/apply-eraser-s-round-1-fixes-s1-s8-to-de-cbe7440c`). All eight
fixes are in, and the counts are on target: edit **4** (or **3** with ⌘,),
leave **1** even after a failed save, tools **0** clicks. The sign-off is
in §7, with one build rule (N1) attached. §3 has the rulings (E1–E12),
§4 counts the round-1 spec, and §5 lists the round-1 fixes. Jony accepted
E1–E12 on a call, 2026-11-29.

## 1. The goals (one line each)

- **G1 (main):** "Change how the Sketcher behaves, and know it stuck."
- **G2:** "Get back to Home without losing a word."
- **G3:** "Learn what the Sketcher can and can't do."

## 2. Step counts (the flows the reports describe)

### G1: Home → edit Instructions → kept

| # | Step | Mark | Why |
|---|---|---|---|
| 1 | Move the pointer to the top right (the corner wakes) | Keep | the one way in. Cmd+, removes it for people who know the habit (E1) |
| 2 | Click Settings | Keep | |
| 3 | Settings opens on the Sketcher tab | Automate | it's the only tab, so it's selected by default. Never a click |
| 4 | Read the context line(s) | Merge | Merlin has two intro lines (the tab intro and the field line). Make them one block (E8) |
| 5 | Click in the field | Keep | needed. Focus doesn't go to the field on open, because the first visit is mostly reading (D1) and an autofocused 40-line field scrolls to the caret |
| 6 | Type | Keep | |
| 7 | Save | **Cut** | autosave at 800 ms, on blur, on tab switch and on leave. No Save button (E3) |
| 8 | Check that it's kept | Automate | the dot relights next to "Saved". It's glanceable, not a step |

**Current (if the reports are taken literally): 8. Target: 4 (steps 1, 2, 5
and 6). With Cmd+, it's 3.**

### G2: back to Home

| # | Step | Mark | Why |
|---|---|---|---|
| 1 | Esc (even while typing) **or** click the Home button top-left | Keep | one way home. This is the existing `mountHome` / Esc, not a new control |
| 2 | The pending save runs first (at most 1.5 s), then Home | Automate | no "unsaved changes" sheet. A failed save keeps a local draft and never blocks (Jony's call, accepted) |

**Target: 1.**

### G3: read the tools

| # | Step | Mark | Why |
|---|---|---|---|
| 1 | Scroll to Tools (under the field) | Keep | it's on the same tab. No second tab or disclosure for it |
| 2 | Read name plus one line | Keep | |

**Target: 2, and 0 clicks.**

## 3. Rulings for Jony (E1–E12)

**One way in**

- **E1. Cmd+, stays as an invisible accelerator, on Home only.** It's the
  Mac habit (D3) and a shortcut to the same button, like Cmd+N for Plus.
  It isn't a second visible control. It goes straight to `/settings`
  with no glow first. It does **nothing** on Settings (rule X10: nothing
  opens the view you're already in), and nothing on agent design, so that
  page's only exit stays Home/Esc through `/leave`. Don't show it in
  the tooltip: the tooltip stays the single word "Settings".
- **E2. No "Settings…" item in the Mac app menu.** It would be a second
  visible way in. The app has no native menu today, and adding one is
  Rust work outside this spec. Cmd+, already covers the habit. Revisit
  only if users really can't find Settings.

**One way to save**

- **E3. Autosave is the only save.** That means 800 ms after the last
  key, plus on blur, on tab switch and on leave. No Save button, and no
  "Save changes" hint.
- **E4. Cmd+S stays only to absorb the reflex.** It flushes the same
  save at once and calls `preventDefault()` (in a browser it would
  otherwise open "Save page as…", which is a real harm). No visible
  hint, no toast, no extra state. The dot behaves exactly as for
  autosave.
- **E5. "Try again" shows only in the failed state.** It's the same save
  call. The next keystroke also retries by itself. When a save
  succeeds, the line goes back to `● Saved` and the button disappears.
- **E6. "Use the original" + Undo stays** (a safety net for the
  `<draft>` rules, D7). It's shown only when the text differs from the
  built-in one. It has **no** confirm sheet, and its Undo line is the only
  undo UI. Cmd+Z in the field stays the browser's own and isn't
  duplicated. The restored text autosaves like any edit.
- **E7. An empty field is never saved over the stored text** (the
  Columbo watch-out). If the field is empty, the state reads `Not saved. It can't be empty.` and nothing more. Don't add a separate empty-state
  control: "Use the original" is already there, because empty differs
  from the original.

**Words and reading**

- **E8. One context block, not two.** Merlin's tab intro and field line
  sit on top of each other with a single tab. Merge them into one quiet
  line pair under the "Instructions" label, for example:
  `These shape how the Sketcher helps you make agents. Agents you've made don't change.`
  `New Sketcher chats use them. A chat that's already going keeps the ones it started with.`
  There's no separate tab intro above it. That's one block to read where
  there were two. (Both facts stay: D8 and D4 are real confusions.)
- **E9. Tools microcopy, short version:** `What the Sketcher can change in your Sketch.` I dropped "You can't edit these": a list with nothing to
  click already says it. If Jony's spec keeps the sentence, I accept it
  only if he gives a reason that holds (behaviour 14 is the candidate),
  and then the stillness rules in E10 still apply.

**Read-only and calm**

- **E10. The tools list is truly inert.** It's a plain `<ul>`/`<dl>` of
  text. No `button`, `a`, `input`, `tabindex`, `role="switch"` or
  checkbox. No hover tint, `cursor: default`, no dots, no motion on first
  view. It isn't in the Tab order. Text can be selected. Rauno's check:
  zero focusable elements inside the tools section, and its computed
  style doesn't change on hover.
- **E11. The single tab stays still.** The goal asks for vertical tabs,
  so Sketcher shows as a selected tab with Merlin's dot. Clicking it again
  is a no-op: no fade, no glide, no reload. The dot is never the focus
  mark (Merlin 3b). Reserve the spot for later tabs in markup only
  (`hidden`), never as greyed-out placeholders (no dead UI).

**One way home**

- **E12. Nothing else leaves the page.** No back arrow, no breadcrumb, no
  "Done", no link on the "Settings" heading, and no Home link inside the
  tab. The Home button stays at .18 on Settings (Merlin 3a) and never
  sleeps there. Esc while typing saves and goes home, as in agent design.
  Esc inside an open native dialog (if one is ever added) closes the
  dialog first, the same guard as in `new-agent.html:429`.

**Magic I checked and kept** (each one helps and none of them adds a way
or a choice): the sleeping corner (0 → .18 → Lit, a 120/150 px zone cut
off at the search's top), the first blink (once ever, skipped after the
first Settings visit), the return glow, the selected-tab dot, the save dot
that relights, and the lime caret. Rauno's checks must prove these in
pixels: asleep is 0, the blink happens at most once, and the zone never
wakes while the pointer is over search, Plus or the rows (in a narrow
window too).

**Magic I cut:** none beyond Merlin's own cuts (#4, 7, 8, 9, 12, 14–20,
22, 24, 25). All of them stay cut.

## 4. Checking Jony's spec (round 1: `030220a`)

Spec step counts:
- **G1:** move to the corner → click Settings → (the field already has
  focus, so) click the line you want → type. Saving happens by itself.
  **4, or 3 with ⌘,.** That's on target, and better than my count,
  because the autofocus removes a step.
- **G2:** Esc or Home. **1 when the save succeeds, but 3 when it fails**
  (Esc → read the error → Esc again). See S1.
- **G3:** scroll. **0 clicks.**

| # | Point | Round 1 |
|---|---|---|
| 1 | Exactly one way in: the button, plus ⌘, on Home only (E1, E2) | ✅ `<a id="settings">` is the only link to `/settings`. ⌘, is on Home only. There's no menu item |
| 2 | Exactly one way home: Home + Esc, no new control (E12) | ✅ the controls are right. ❌ the behaviour isn't: a failed or slow save **blocks** the leave (S1) |
| 3 | One way to save (E3–E5) | ✅ autosave 800 ms / blur / leave / pagehide. No Save button. Try again shows only on error, and the next input retries. ❌ there's no ⌘S rule (S2) |
| 4 | Use the original + Undo, no confirm; empty never saves (E6, E7) | ✅ |
| 5 | Tools list inert (E10) | ✅ no focusable elements, cursor default, no hover. ❌ every row has a lime dot at .6, which reads as an "on" light, and the spec itself calls the tab dot "the one firefly on the page" (S3) |
| 6 | One context block (E8); short tools line (E9) | ✅ one help line under the label. The tools help says what it can't do, not "you can't edit these". ❌ a row named **Instructions** sits under the field labelled **Instructions** (S4) |
| 7 | One tab stays still; no placeholders (E11) | ✅ one selected tab, no glide, no fade, nothing unselected ships |
| 8 | The magic matches Merlin's report | ❌ the spec predates `Reports/settings-magic.md` (S5–S8) |
| 9 | Step counts | ✅ G1 4/3 and G3 0. ❌ G2 can be 3 (S1) |

## 5. Fixes for Jony (round 1)

- **S1. Leaving never blocks.** In §3 `saver.flush()`, replace "Failed or
  slow → it stays on Settings… second press goes home" with your own
  later call, which is now in Merlin §3c: try one last save (keepalive),
  keep the local copy, **go home**. The next time Settings opens, it shows
  the newer local text with the "Couldn't save. Your text is still here."
  line and tries again. Drop the "first Esc after a failure" exception
  and the "Leaving | Save fails" row in §4. Update Rauno's check in §6:
  with PUT at 500, Esc lands on `/`, the local copy is there, and
  reopening shows it with the warm line. *Why:* G2 goes from 3 steps to 1,
  and no text is lost, because the local copy already holds it.
- **S2. Add ⌘S.** On Settings, ⌘S (and Ctrl+S) calls `preventDefault()`
  and flushes the same save. There's no hint and no new state. *Why:*
  in a browser it would open "Save page as…". It's a reflex, not a
  second way to save (E4).
- **S3. No lime dots on the tools rows.** Remove the `li::before` dot,
  or make it a `var(--line)` hairline mark at most. *Why:* lime means
  "lit, live" in this app. On a list that must look like a fact sheet,
  seven lit dots look like seven switches that are on (behaviour 14,
  Merlin 3e).
- **S4. Rename the tools row `instructions` to "Agent instructions".**
  *Why:* it sits right under the Sketcher's own "Instructions" field,
  and that's the D8 mix-up. Keep the other names as they are if they
  match the DNA labels on screen. If they don't, use Merlin's (File
  rules, Folders).
- **S5. Cut the wake zone off at the search's top.** The 96 px reach
  from the box goes down to y ≈ 148 px. The search sits at
  `max(32px, 12vh)`, so about 96 px in an 800 px window. That means using
  search, and in narrow windows Plus, wakes the corner: the "nervous bar"
  of D3. Add Merlin's rule: the zone counts only while
  `pointer y < max(top of #q − 8px, 64px)`.
- **S6. Two levels, not a dimmer.** Replace `0.6 × (1 − d/96)` with
  Merlin's states: Asleep 0 → Awake **.18** inside 120 px (it sleeps
  only past 150 px) → Lit 1 on hover or focus. The timing is a 320 ms
  rise, a 300 ms hold, then a 1200 ms fall, and Lit takes 180 ms.
  *Why:* a light that tracks the hand reads as a control and repaints on
  every move (Merlin cut #4). The hysteresis and the hold stop flicker at
  the edge. .18 is Home's own rest level, so the two corners stay one
  language. Reduce Motion: 0 / .18 / 1 with the hold kept. Update §4,
  §6 (the pixel check at 50/150 px still works) and the "Timing
  (Merlin)" heading.
- **S7. Write in the two Home moments, or list them as removed.** The
  spec has neither the **first blink** (once ever, 4 s after the first
  Home, a sin² swell to .18 over 2400 ms, skipped if Settings was
  ever opened, waits for a quiet moment) nor the **return glow** (back
  from Settings, it starts at .18 and falls with the normal hold).
  I keep both. They add no step and no way in, and they teach where the
  door is to people who never move the mouse up there. If you cut
  either one, put it in "What I removed" with a reason. Don't drop it
  silently, because Rauno builds from this file alone.
- **S8. Bookkeeping.** Inputs: cite `Reports/settings-magic.md` (it
  exists now). Open items: ⌘, is **confirmed** on Home only (E1), and
  the app-menu item is **cut** (E2). Move both out of "open".

## 6. Verdict (round 1, superseded by §7)

**RETURNED (round 1).** The shape is lean: one way in, one way out, one
save, and an inert list. Eight fixes remain, and S1 (a leave that blocks)
and S5 (a corner that wakes while you search) are the ones that matter.
Reworking the spec is Jony's job. When he sends the new hash, I check
S1–S8 and sign below.

## 7. Round 2: checking `6337024`

`design/settings-page.md` is the same at `6337024` and at the merge
`3520d8e`. I searched for leftovers from round 1: "stays on Settings",
"second press", "Esc again", the focus move to Try again, the
"Leaving | Save fails" row, `li::before`, and the "Rules"/"Paths" labels.
None of them are left as rules. The only hits are in "What I removed" and
the naming note.

### Step counts (from the spec text)

| Goal | Steps | Count | Target |
|---|---|---|---|
| G1 edit | move to the corner (it wakes to .18) → click Settings → (it opens on the Sketcher tab and the field has focus, §2 "Ready") click the line → type. Autosave keeps it (800 ms / blur / leave / ⌘S) | **4**, or **3** with ⌘, | 4 / 3 ✅ |
| G2 leave | Esc or Home. `flush()` waits at most 1.5 s, then goes home whatever the save does (§3 "Failed or slow → home anyway", §4 last row) | **1**, also when PUT fails | 1 ✅ |
| G3 tools | scroll to "What it can do" and read. Nothing in it can be clicked or focused | **0 clicks** | 0 ✅ |

### S1–S8

| Fix | Where in the spec | Round 2 |
|---|---|---|
| S1 leaving never blocks | §2 point 3; §3 `saver.flush()` ("Failed or slow → home anyway", the local copy kept, the warm line on the next open); §4 "Leaving \| Any"; §6 PUT-500 check; the `home-button.js` `flush` option with `.catch(() => null)`; "What I removed" | ✅ |
| S2 ⌘S / Ctrl+S | §2 point 3a; §3 key handler; §4 row; §5; §6 check (`defaultPrevented`, one PUT, no new element) | ✅ |
| S3 no mark on the tools rows | §2 part B "No mark on the rows"; §6 `content: none` check; "What I removed" | ✅ |
| S4 Agent instructions / File rules / Folders | the tools table plus the naming note (checked against the DNA labels) | ✅ |
| S5 the wake zone cut off at the search's top | §1 Geometry `y < max(top of #q − 8px, 64px)`; §4 row; §6 cut-off check in narrow and short windows | ✅ |
| S6 Asleep 0 / Awake .18 / Lit 1 | §1 states table and CSS: 320 ms rise, 300 ms hold + 1200 ms fall, 180 ms Lit; hysteresis 120/150; Reduce Motion keeps the hold; §6 hysteresis and "only 0/.18/1" checks | ✅ |
| S7 first blink + return glow | §1 "Two moments on Home", with flags, a quiet moment, a 10 s give-up and Reduce Motion; §4 rows; §6 checks | ✅ |
| S8 bookkeeping | Inputs cite `Reports/settings-magic.md`; "Decided" lists ⌘, confirmed and the app menu cut; "Open items" keeps only the two product questions | ✅ |

Rulings E1–E12 still hold: one way in (the button, plus ⌘, on Home
only), one way home (`#home` + Esc), one way to save (autosave; ⌘S only
flushes it), Try again only on error, Use the original + Undo with no
confirm, an inert list, and one still tab.

### N1 (a build rule, found in round 2): an empty text is never the local copy

§2 point 6 writes **every** `input` to
`localStorage['sketcher.instructions.unsaved']`, and on load it shows the
copy if it "differs from the server text". Point 7 never saves an empty
field. Taken together: ⌘A-Delete → Esc stores an **empty** copy. The next
open shows an empty field with "Couldn't save", the user's real text
(still safe on the server) is out of sight, ⌘Z has no history after the
reload, and the one visible button, *Use the original*, would DELETE that
text. That is hidden data loss, the very case point 7 promises can't
happen.

**Rule:** when the text is empty or only whitespace, *remove* the local
copy instead of writing it, and on load ignore a copy that is empty or
only whitespace. It adds no step, no control and no state. Rauno's check:
clear the field, press Esc, reopen `/settings`, and the stored text shows
with no warm line. Owner: Jony adds these two lines to §2 point 6 (logged
in `issues.txt`). Rauno builds it either way: this sign-off counts as
part of the spec.

### Watch for later

- If first-use checks show people can't find a button that rests at 0,
  use the one-line fallback (.18 at rest). Don't add a second way in.
- If a second tab ships, the glide and `settings.tab` come with it. Until
  then, nothing is stored and nothing moves.
- The API names in §2 are assumed. Build against main's real endpoints
  (`issues.txt`, Rauno). Behaviour and counts don't change.

### Verdict

**APPROVED (round 2).** The final counts are edit 4 (3 with ⌘,), leave 1
in every case, and tools 0 clicks. One way in, one way home, one save, an
inert list. N1 is attached as a build rule.

Signed: **Eraser** (Step Eraser, Magic UX), 2026-11-29, on spec commit
`6337024`.
