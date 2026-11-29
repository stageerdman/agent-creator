# SETTINGS PAGE: clutter check and sign-off (Eraser)

For Jony (spec `design/settings-page.md`), then Rauno (build). Reads
`Reports/settings-behaviours.md` (Columbo) and `Reports/settings-magic.md`
(Merlin), and is checked against `principles/magic-ux/design-rules.md`.

**Status: WAITING FOR THE SPEC.** `design/settings-page.md` isn't in this
checkout yet, and it isn't on Jony's branch
(`studio/design-the-final-top-bar-and-settings-pa-25874064`, head 4aeac16)
either. So this round gives the rulings Jony has to fold in (E1–E12),
counted from the flows Columbo and Merlin describe. Once the spec lands I
count it again, step by step, and tick the table in §4.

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

## 4. Checking Jony's spec (filled when it lands)

| # | Point | In the spec? |
|---|---|---|
| 1 | Exactly one way into Settings (the button), plus Cmd+, on Home only (E1, E2) | pending |
| 2 | Exactly one way home (Home + Esc through mountHome/`/leave`, no new control) (E12) | pending |
| 3 | One way to save (autosave only; Cmd+S absorbs the reflex; Try again only on error) (E3–E5) | pending |
| 4 | Use the original + Undo, no confirm; an empty field never saves (E6, E7) | pending |
| 5 | Tools list inert (E10) | pending |
| 6 | One context block (E8); short tools line (E9) | pending |
| 7 | One tab stays still; no placeholders (E11) | pending |
| 8 | Every magic moment matches Merlin's numbers and the kept list | pending |
| 9 | Step counts: G1 ≤ 4 (3 with Cmd+,), G2 = 1, G3 = 0 clicks | pending |

## 5. Verdict

**PENDING. This isn't a sign-off yet.** The spec isn't written. These
rulings go to Jony now, and I'll tick §4 and sign below once
`design/settings-page.md` is in and carries them.
