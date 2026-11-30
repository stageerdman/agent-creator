# Profile and DNA switches: the final design (Jony)

Jony, 30 Nov 2026. Rauno builds from this file only. Eraser's round 2 cuts (D1–D6) applied at integration.
Built on `Reports/profile-dna-switch-behaviours.md` (Columbo: phases, behaviours B1–B14, watch-outs W1–W6) and
`design/profile-dna-magic.md` (Merlin: moments ★1–★5). It extends `design/agent-page.md`. Where the two differ, this file wins.

**Already on main. Don't redesign these:** the P12 rows (`capability-view.js`), the Quality part
(`quality-view.js`) and the F14 talk (`dna-talk.js` on the build screen; Talk on the agent page). This doc only
adds controls on top of them.

---

## 0. The user goal, and what I removed

**Goal (Columbo):** *"Let me check it's really them, and fix what's wrong, right here."*
User model goals 2 (see what it took), 3 (fix a wrong placement), 4 (adjust the words) and 6 (talk to it).
The Profile is the one-second "who is it?" look (B1). The DNA is the "why did it say that?" look (B3). Neither
one sends you anywhere else to fix something.

**The no-buttons test.** With every control gone, the user wants three things: the right name and line, the
right files, and the right words. The fastest path for each one is to **edit the thing itself where it
already sits**. So there are no Edit buttons, no Save buttons and no mode switch. Text you can change is
just text you can click. A file row carries the one verb it needs.

| Removed | Why |
|---|---|
| **Separate on/off switch on RAG rows** (Merlin ★3, "Use") | The server has no "off" state. Off would be the same as Remove (`DELETE …/knowledge/sources` takes it out of the embeddings at once). Two controls for one result is exactly Columbo's B4 fear ("which one do I want?"). **Remove + Undo is the on/off.** Remove = off, Undo = on. The name in the Undo line shows at 40 % at once (a state, not a fade). |
| **Photo upload for the face** | The face is the likeness (the DNA mark made from the name and files). A photo breaks the portrait-studio world and needs a new backend field. B11 is low (6+3). The face follows the name. That *is* how you change the image. |
| **Save / Cancel / pencil icons** | Enter or clicking away saves, and Esc cancels, like renaming in Finder (B2). A quiet `Saved` is the only sign. |
| **"Reset" button for the description** | When you clear the line, it falls back to the automatic one. The empty box shows that automatic line as its placeholder, so the way back can be seen without an extra control. |
| **Tap-to-cycle on chips** | People guess the order wrong (B6). A three-item menu with a tick is clear and still takes only two taps. |
| **Swap…** on file rows (Merlin ★4; Eraser D2) | Remove + `Add…` already replace a file. Swap was a second way to do it, with its own states, magic and words, for a rare need (B9, 6/4). The server route stays; this page doesn't use it. |
| **The same file in two lists** (Eraser D1) | A Knowledge file used to show in Made from *and* RAG files, with two Removes that meant different things. Now each file shows in one part only. |
| **Double-click to edit the instructions** (Eraser D3) | One inline field, one gesture: a single click edits everywhere. Hover and focus do the lighting. |
| **A Talk box on the DNA tab** | Talk is already on the page under both tabs. F14's talk-over-DNA lives on the build screen only. |
| **Magic on Remove, on errors and on Quality** | World rule: no magic on deletion, errors or scores. |

---

## 1. Shared rules (all phases)

- **Inline text field** (one component, reused for the name, the description, the instructions and a skill):
  - At rest it looks exactly like today's text. On hover the cursor becomes a text cursor and a 1 px `--line`
    underline shows. Nothing else changes.
  - Click or Enter (when focused) → the text becomes editable in place, at the same size and position. Nothing
    moves.
  - **Enter** saves (Shift+Enter makes a new line in multi-line fields; there, **⌘Enter** or clicking away saves).
    **Clicking away** saves. **Esc** brings back the old text and doesn't save.
  - Saving: the text stays as typed. When the server says OK, a quiet `Saved` (12 px, `--quiet`) shows to the
    right of or under the field for 1.2 s, then goes away. No motion.
  - Fails: the typed text stays in the field and the field stays open. `Couldn't save. Try again.` shows in
    `#F2A08C`, as `role=alert`. Enter tries again.
  - Empty name → it doesn't save and the old name comes back (an agent always has a name).
  - Accessibility: a `role=textbox` with an `aria-label` ("Name", "Description", "Instructions", "Skill
    [name]"). Tab reaches it. The focus ring is the page's `:focus-visible`.
- **Row verb** (one component, used for every file row): the verbs sit at the end of the row in `--quiet`, 13 px,
  and show on hover or focus-within. They are always there for screen readers and the keyboard. The tap target
  is at least 28 px high. The accessible name includes the file: "Remove tax-2023.pdf".
- **Undo line** (one component): it takes the row's place at the same height, so nothing jumps. It stays until
  the page is left or another row is removed (only the newest removal can be undone). The `Undo` button is the
  focus target right after Remove.
- **Hand edits win:** every edit goes through a route that already records hand edits (`PUT …/draft`,
  `PUT …/system-prompt`, `PUT …/skills/:skillId`), so the Sketcher never overwrites it (W3).
- **Reduced motion:** every state still shows. Only the motion goes.
- Words: everything new is listed in §6 and goes into the word list.

---

## Phase 1: Profile edits

Columbo: the smallest and most frequent edits (B1, B2, B5, B6, B12). Build this first.

### 1.1 The description fallback (a bug: fix it first)

**Rule:** `description` = the hand-written line if there is one, **else** `shortDescription({persona,
instructions})` (the first sentence of the persona, else of the instructions, about 80 characters), **else**
nothing.
- *Backend (Uncle Bob):* `GET /api/agents/:id` (`agents.mjs view()`) returns `description` worked out by this
  rule, plus `descriptionAuto` (the fallback on its own, which the field uses as its placeholder). Home's
  `summary()` uses the **same function**, so Home and the agent page always match (W4).
- *Backend:* add `description` to `draft.mjs FIELDS`, so `PUT …/draft {description}` saves it as a hand edit.
  `description: ""` clears the hand edit, and the fallback comes back.
- *Page:* `descOf(a)` reads `a.description` first.

### 1.2 Name, in place

| State | What shows |
|---|---|
| At rest | `h1#name` as today. Hover: a text cursor and the underline. |
| Editing | The same h1, now editable, with all its text selected. |
| Saving | The typed name stays. The tab title and the Back link stay the same until the server says OK. |
| Saved | `Saved` under the name for 1.2 s. `document.title` updates. **The face redraws at rest** (a new `createDna` with the new name, all lit, no gathering; Merlin §5). |
| Failed | The field stays open, with `Couldn't save. Try again.` under it. |
| Empty + Enter/away | The old name comes back. Nothing is saved. |
| Demo | Not editable (plain text). |

Route: `PUT /api/agents/:id/draft {name}`.

### 1.3 Description, in place

| State | What shows |
|---|---|
| At rest, own line | The hand-written line. |
| At rest, automatic | The fallback line, the same look. |
| At rest, nothing | `Add a line about [Name]` in `--quiet`. It is the field itself, not a button. |
| Editing | Editable in place. If the line was automatic, the field opens **empty** with the automatic line as its placeholder, so whatever they type is theirs, and clearing it shows what they'd get back. |
| Saved | `Saved` for 1.2 s. |
| Cleared + saved | It goes back to the automatic line (B12). `Saved` shows. |
| Failed | As for the name. |

Single line, at most 140 characters (the counter shows only past 120). Route: `PUT /api/agents/:id/draft {description}`.

### 1.4 The image

No control. The face is the agent's DNA mark and is drawn from its name and files, so **renaming changes
it** (that's the answer to Columbo's open question 4: yes, wanted, because it is their likeness). There is no
hover state on the face beyond today's `notice()`.

### 1.5 Chips move between levels (kept on this Mac)

Each P12 line (`.levels .lines li`) becomes a button. Its text is the line, followed by the existing `· from …`.

| State | What shows |
|---|---|
| At rest | As today. Hover: a pointer cursor and the underline, under the line text only. |
| Menu open | A small popover is attached to the line: `Good at` · `Medium` · `Not trained for`, with a ✓ on the current level. Under it, 12 px `--quiet`: `Changes this page only, not what [Name] can do`. |
| Picked another level | The menu closes. The line moves to the end of its new row (★5 glide). After the label it carries the `yours` mark (12 px, `--quiet`, the same mark the Sketch uses). |
| Picked the map's own level | The `yours` mark goes away and the override is deleted. That is the way back. |
| Map rebuilding | The overrides are still applied over each new map as it arrives (W2). |
| A moved line is gone from the new map | It stays in its chosen row with `yours`. Hand edits win. |
| A row emptied by moves | The existing `Nothing here yet.` text. |
| Demo | The menu works, but nothing is kept. |

Keys: Enter or Space opens the menu, ↑/↓ move, Enter picks, Esc closes and returns focus to the line. The
menu is `role=menu` with `menuitemradio`.
Storage: `localStorage['levels.<id>'] = { "<line text>": "good"|"medium"|"notTrained" }`. It's matched by the
exact line text. *Page only.* `capability-view.js` gains `applyLevels(map, overrides)` (a pure function,
tested) and calls it before drawing.

### Phase 1: done when
- [ ] A real (non-demo) created agent shows a description on its page, and it's the same line as on Home.
      Checked live with an agent that has no hand-written line.
- [ ] I click the name, type "Clara", press Enter: `Saved` shows, the tab title says Clara, the face redraws at
      rest, and after a reload and on Home it still says Clara. A Sketcher turn afterwards doesn't rename it.
- [ ] Esc while renaming brings back the old name. An empty name never saves.
- [ ] I write my own description. It shows on Home and after a reload. Clearing it brings back the automatic
      line, and the placeholder showed that line before I cleared it.
- [ ] A failed save keeps my text in the field with `Couldn't save. Try again.`, and Enter retries.
- [ ] I move a chip from Good at to Medium: it lands at the end of Medium with `yours`, and is still there
      after a reload and after a map rebuild. Picking Good at again removes `yours`.
- [ ] All of it works with the keyboard alone, and a screen reader reads every field and menu by name.
- [ ] The B1 glance is unchanged: at rest, nothing new can be seen until you hover.
- [ ] `npm test` passes, with unit tests for the fallback rule, the `description` field and `applyLevels`.

---

## Phase 2: DNA controls

Columbo: every part has its one control here, and the next Talk answer shows the change (W1).

**Order of the parts** (from `agent-page.md`, with one addition): **Instructions → Skills → Made from → RAG
files → Quality.** Skills is new (Columbo, open question 8). It shows **only when the agent has skills**.
Otherwise the part isn't drawn at all (no empty placeholder).

### 2.1 Instructions, in place

The whole instructions block is one multi-line inline field (markdown source while editing, rendered at rest).
It keeps its `max-height: 40vh` scroll.

| State | What shows |
|---|---|
| At rest | The rendered markdown, cut into **parts** (one paragraph, list item or heading block each). Each part is focusable (`tabindex=0`) for 2.3. |
| Editing | A single click on any part, or Enter on a focused part, opens the raw markdown for the whole block, with the caret where you clicked (or at that part). Hover and focus do 2.3's lighting; the click is only for editing. |
| Saved | ⌘Enter or clicking away saves (Enter is a new line, never a save). `Saved · Undo` shows under the block until the next edit or until the page is left. It goes back to the rendered view. Undo = `PUT` the previous text. The instructions change how the agent behaves, so this is the one field whose save gets an Undo (Eraser C3). |
| Failed | As in §1. |
| Empty | `No instructions yet` is the field. Click to write. |

Route: `PUT /api/agents/:id/system-prompt {text}`.

### 2.2 Skills (new part, only if the agent has any)

Each skill is one row: its name and `· n files`. Click → it opens below in place as a multi-line inline field
with the skill's text (`GET /api/agents/:id/skills/:skillId`). It saves with `PUT /api/agents/:id/skills/:skillId`,
following the §1 rules. Only one skill is open at a time. No add or delete here. That's the Sketcher's job
(Sketcher, top right → /new).

### 2.3 Made from: links from each part to its files

| State | What shows |
|---|---|
| At rest | Made from lists the DNA files that are **not** in Knowledge (persona, skills, the rest; `dnaSections().madeFrom` minus the Knowledge files). Knowledge files show only under RAG files (2.4). **No file name shows twice on the DNA tab.** Each row has one row verb: `Remove`. |
| A part is hovered (150 ms) / focused | Under that part, one 12 px `--quiet` line: `From tax-notes.md, letters/2024.md`. Those files' rows light once (★2), **wherever their row is** (Made from or RAG files). |
| A part with no known file | One line under it: `Written by you` (from `handLines`) / `Written in chat` / `No file known`. Nothing lights up. **Never a guessed link.** |
| Made from row → Remove | An Undo line in its place: `[file] taken out of [Name] · still on this Mac · Undo`. |
| Undo | The row comes back in the same place (★3b). |
| Empty | `No files yet` |

*Backend (Uncle Bob):* when the Sketcher writes or changes a part, it saves which files it read for that part:
`instructions.parts: [{ text, files: [path], by: 'sketcher'|'hand' }]`, returned by
`GET …/system-prompt` as `{ text, parts }`. Agents built before this get `parts` without `files` → `No file
known`.
Routes: Remove = `DELETE /api/agents/:id/files?path=`. Undo = `POST /api/agents/:id/files {files:[{path,size}]}`.

### 2.4 RAG files: Remove + Undo (this is the on/off) and Add…

The list is read from `GET /api/agents/:id/knowledge/sources` (it now has `state`, `size`, `text`, `embed`), not
`/sections/knowledge/files`.

| State | What shows |
|---|---|
| At rest | The file name. One row verb: `Remove`. |
| Remove pressed | At once: `Taking out…` in the row. |
| Removed (server OK) | The row is replaced by an Undo line at the same height, and the name in it shows at 40 % at once (a state, no fade): `[file] taken out of Knowledge · still on this Mac · Undo`. **From this moment the next Talk answer can't use it** (the server drops the embeddings in the same call). |
| Remove failed | The row comes back as it was, with `Couldn't change it. Try again.` No motion. |
| Undo | `POST /api/agents/:id/sections/knowledge/files {files:[{path,size}]}` → the row comes back in its old place, lit once (★3b). |
| Empty | `None in Knowledge` |
| **Add…** (the last line of the list, quiet, always there) | It opens the system file picker (several files allowed) → `POST /api/agents/:id/sections/knowledge/files {files:[{path,size}]}` → the new rows appear at the end with `Learning…`, then `POST …/knowledge/build`. Each new name lights once when it's learned (the same moment as ★3b). Files that gave no text say so on their row: `gave no text`, and nothing lights (this covers W5: to replace a file, Add… the new one, then Remove the old one; the old one stays in use until you remove it). 2 steps instead of 5 through /new (Eraser C6). |

Routes (all exist):
- List: `GET /api/agents/:id/knowledge/sources`
- Remove (off): `DELETE /api/agents/:id/knowledge/sources?path=`
- Put back (on / Undo): `POST /api/agents/:id/sections/knowledge/files {files:[{path,size}]}`
- Not used on this page: `PATCH …/knowledge/sources` (title / note / text; no user goal here) and `POST …/knowledge/sources/swap` (Remove + Add… do it; Eraser D2). Both stay on the server.

*Note (Rauno):* a put-back or added file has to be embedded again before Talk can use it. The page calls
`POST …/knowledge/build` right after Undo or Add…. The row shows `Learning…` (an existing word) until the build
answers. Remove needs no build.

### 2.5 The Talk → DNA loop (B3)

In the `Used · …` line under an answer, each **file** name becomes a link (the page's `.md a` style). Click →
the DNA tab is picked, the page scrolls that file's row into view, the row lights once (`.lit`, Merlin idea 17),
and focus moves to its `Remove`. Skills in `Used` stay plain text. That makes the loop "why? → fix → ask again"
three moves: click the name, Remove, type.

### 2.6 Quality

No change. Quality goes stale after a Remove or Add…, and `quality-view.js` already rebuilds it on its own.

### Phase 2: done when
- [ ] I click a part of the instructions once, change a word, and press ⌘Enter: `Saved` shows, and the next Talk
      answer follows the new words.
- [ ] An agent with skills shows a Skills part. I open one, edit it and save. An agent without skills shows no
      Skills part.
- [ ] Hovering or focusing a part with saved links shows `From …` and lights exactly those Made from rows. A part
      with no link says `Written by you` / `Written in chat` / `No file known`, and nothing lights.
- [ ] RAG: Remove → the Undo line shows at the same height. The next Talk answer never uses that file (checked with
      the real route and a mocked engine). Undo puts it back in the same place, and after `Learning…` the next
      answer can use it again.
- [ ] No file name shows twice on the DNA tab: a Knowledge file is only under RAG files, and it has one Remove.
- [ ] Made from: Remove + Undo works the same way.
- [ ] Instructions: `Saved · Undo` brings back the previous text.
- [ ] RAG `Add…`: two picked files show up at the end, `Learning…`, then lit once. The next answer can use them.
      A scanned PDF says `gave no text` on its row and nothing lights.
- [ ] Top right says `Sketcher` and opens `/new?agent=<id>`. No `Edit` is left on the agent page.
- [ ] A file name in `Used · …` opens the DNA tab at that row with focus on its Remove.
- [ ] Every control is reachable by keyboard and named for screen readers ("Remove tax-2023.pdf").
- [ ] A failed call never leaves a row looking changed.
- [ ] `npm test` passes, with tests for the parts → files view and the RAG row state machine.

---

## Phase 3: the layer magic

Merlin's moments, placed on the screens above. The timings are Merlin's. Everything is `transform`/`opacity`
plus the existing `lightOnce` (`.lit`, 1020 ms). Nothing changes `pointer-events` or the tab order.

| Moment | Where (screen · state) | What | Length |
|---|---|---|---|
| ★1 Looking underneath | DNA tab, **first** pick per page visit | The parts rise 6 px and fade in, top first, 60 ms apart (five parts when Skills shows). From the second pick it's instant. Back to Profile is always instant. | ≤ 440 ms |
| ★2 The call and the answer | 2.3 · a part is hovered or focused | Its files' row names flash (Made from or RAG files). The same part won't re-light within 700 ms. | 1020 ms |
| ★3b Light back | 2.3 / 2.4 · Undo | The row's name flashes once. | 1020 ms |
| ★5 The witness's say | 1.5 · picked another level | The chip glides (FLIP) to its new row, then shows `yours`. It can be clicked mid-glide. | 240 ms |
| — | 2.5 · arriving from `Used` | The row flashes once (the same `.lit`). | 1020 ms |

**Never:** magic on Remove itself, on errors, on Quality, on `Saved`, on the rename (the face redraws at rest),
or on going back to Profile. No sound.

**Reduced motion:** ★1 and ★5 are instant. ★2 → the linked names go bold while the part is hovered or focused.
★3b and the arrival get no flash. (The 40 % dim on a removed name is a state, so it is the same with or without motion.)

### Phase 3: done when (Merlin's checks, by what the eye sees)
- [ ] On the first DNA pick, a click on a RAG row's `Remove` at 50 ms works. On the second pick the computed
      `animation-name` is `none`.
- [ ] Hovering a part with two linked files: exactly those two names are visibly bright (pixels) within 200 ms, and
      no other row is.
- [ ] A part with no link: nothing is bright.
- [ ] Remove: the 40 % dim shows only after the server's OK, with no fade, and the row's height and position don't change.
- [ ] Undo: the row is back at the same index, lit once. Add… of a scan: nothing lit.
- [ ] Chip move: it glides in about 240 ms, ends in the new row with `yours`, and is still there after a reload and
      a rebuild.
- [ ] Reduced motion: none of the moments animates, and every state still shows.
- [ ] Each moment is ≤ 1.2 s and never delays a control.

---

## 4. Checked against the user model

| Design | Goal | Behaviour |
|---|---|---|
| Inline name / description | 4, 6 | B2, B5, B12 |
| Chips | 2 | B6 |
| Instructions / Skills inline | 4 | B10, B13 |
| Made from links | 2 | B8 |
| RAG Remove + Undo, Add… | 3 | B4, B7, B9 |
| Used → DNA row | 2, 3, 6 | B3 |

Nothing is left without a goal. The only control without a direct goal (`PATCH` title/note) was cut.

**New assumptions (guesses, check them):**
- People find that the name is editable from the hover underline alone. *Check:* ask 3 first users to rename;
  see whether they click the name or look for a button.
- People find Remove + Add… for replacing a file (B9) without a Swap. *Check:* ask 3 users to replace a file with a
  newer one and count their steps (target 4).
- Remove + Undo is enough for "off" (nobody needs a file parked off for weeks). *Check:* see whether anyone asks
  for a removed file back after the Undo line is gone.

## 5. Eraser's round 1 (provisional cuts C1–C6), applied

- **C1 Remove + Undo is the on/off:** kept. One pushback: Eraser asked that the file not be really removed until
  Undo expires. I said no, because "off" has to take effect at once, so the next answer can't use the file (W1).
  Nothing is deleted from the Mac at any point. Remove only takes it out of the embeddings, and Undo puts it back
  and learns it again. The Undo line stays until the page is left or another row is removed (well over 6 s).
- **C2 No photo:** kept. The face redraws when the name saves (on Enter or clicking away).
- **C3 Inline edits:** kept, as in §1. Added `Saved · Undo` to the instructions (2.1). Enter in the instructions
  is a new line.
- **C4 Skills:** kept. Skills are added only through the Sketcher (Sketcher → /new).
- **C5 Used → DNA row:** kept (2.5). One click, no new button, no flash under Reduce Motion.
- **C6 Edit:** **renamed `Sketcher`** (top right, hidden in demo, same `/new?agent=<id>` link). Talking to the
  Sketcher is now its only job. Adding files moved onto the page as `Add…` at the end of RAG files (2.4).
  The draft line (`agent-page.md`) changes to: `Not created yet. Open the Sketcher to finish, then talk to it
  here.`

**Step counts** (Eraser's targets): turn off a file 1 (+1 Undo) · rename 2 · edit the instructions 2
(click, type; saves when you click away) · replace a file 4 (Remove, Add…, pick, Open) · add a file 2 · from an answer to its file's row 1.

## 6. Words (add to §6 of `updates/2026-11-25 FULL-UX - OPEN/magic-merlin.md`)

- New labels: **Add…** · **Skills** (part title) · **Sketcher** (replaces `Edit` on the agent page).
- New microcopy: `Saved` · `Couldn't save. Try again.` · `Add a line about [Name]` · `Changes this page only, not
  what [Name] can do` · `From [files]` · `Written by you` · `Written in chat` · `No file known` · `[file] taken
  out of Knowledge · still on this Mac · Undo` · `[file] taken out of [Name] · still on this Mac · Undo` ·
  `gave no text`.
- Reused: `Remove` · `Undo` · `Taking out…` · `Learning…` · `Couldn't change it. Try again.` · `yours` ·
  `Good at` / `Medium` / `Not trained for`.
- **Dropped from Merlin's list:** `Use` (folded into Remove + Undo), `dim ones are simply not used · they stay on
  this Mac` (the Undo line already says it), and everything Swap brought: `Swap…`, `Swapped for [file] · Undo`,
  `[new] gave no text, so [old] is still in use`, `Swapping…` (Eraser D2).

## 7. Who builds what

- **Rauno:** everything on the page (`agent-page.js`/`.html`, with `dnaSections()` leaving Knowledge files out of
  `madeFrom` (D1) and the stale `Edit` comment at `agent-page.js:126` fixed (D5), `capability-view.js` `applyLevels`, an
  `inline-field.js` component and a `file-row.js` component, each with its own tests and states).
- **Uncle Bob:** `description` in `draft.mjs FIELDS` and in `view()`/`summary()` (1.1), and instruction `parts`
  with `files` (2.3). Both are small, and Phase 1 only needs the first one.
