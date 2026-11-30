# Full UX prototype: phased roadmap for Know, Identity, Share, P6, P7, P9 and P11

*Columbo, 2026-11-30. Built on `Reports/full-ux-prototype-behaviours.md`
(behaviours B#, deep dives D#). For Merlin (magic per step), Jony (build),
Eraser (cut review).*

## How to read this

- Seven names, **four screens**: Know (real), Identity = P7 + P11 (mock),
  Share = P6 (mock), Past talks = P9 (mock). Each name in the brief maps
  to a step below. Building any of them twice would be a second way.
- Every step says: **From** (where the user reaches it), **Does** (what
  they do), **Data** (what it shows), **Done** (a check a tester clicks).
- **Real** = uses the existing backend. **Mock** = the backend doesn't
  exist; the screen reads only `mock-data.js` and the agent object the page
  already has, shows the quiet preview mark, calls **no** missing API, and
  writes nothing to the server.
- All mock data lives in `src/server/public/mock-data.js`. Invented people
  and roles only, never real living people.
- Test agent for the checks: any created agent at `/agents/:id`, and the
  demo home `/?demo=…` → an agent (`/agents/:id?demo=…`).

| Screen | Real or mock | Brief names | Steps |
|---|---|---|---|
| Know | **Real** | Know | FULL-UX 1.1–1.2 |
| Identity | **Mock** (preview) | Identity, P7, P11 | FULL-UX 2.1–2.4 |
| Share | **Mock** (preview) | Share, P6 | FULL-UX 3.1–3.5 |
| Past talks | **Mock** (preview) | P9 | FULL-UX 4.1–4.4 |

**FULL-UX 0 · the preview mark (shared, once).** One quiet mark, the same
words everywhere (Merlin names it), shown at the top of each mock panel.
*Done:* every mock panel in steps 2–4 shows the same mark, and DevTools →
Network shows no request to `/api/` while using any mock panel (only page
assets).

---

## 1. Know (real) · B2, B4, B5, B10 · D2, D4

Already on screen and real: Profile's three rows from the P12 map, the
files behind each line (`· from …`), the "Mapping what [Name] will be good
at…" line while it builds, moved lines marked `yours`, and DNA → Quality
(P10). **No new page or tab.** What's left:

**FULL-UX 1.1 · What moved since you last looked**
- **From:** the agent page, Profile (opens first). Nothing to click.
- **Does:** comes back after adding material in the Sketcher and reads the
  map.
- **Data:** real. The page keeps the last map it showed on this Mac
  (`localStorage`, like `levels.<id>`), compares it with the new one, and
  marks each line that changed row with `· was [old row]` once. A new line
  gets `· new`. The next visit shows them plain.
- **Done:** open an agent; note the map. In DevTools, edit the stored last
  map to move one line to another row; reload. That line shows `· was …`.
  Reload again: the mark is gone. An agent seen for the first time shows
  no marks.

**FULL-UX 1.2 · Know in demo**
- **From:** demo home `/?demo=…` → any agent → Profile.
- **Does:** a tester reads a full, specific map without a server.
- **Data:** mock, from `mock-data.js`: one niche map per demo agent
  (3–4 Good at, 2–3 Medium, 2 Not trained for, each line with 1–2 file
  names from that agent's `dna`). Profile in demo shows it with the
  preview mark.
- **Done:** in demo, Profile shows all three rows filled, each line with a
  `· from` file name that also appears in DNA → Made from. No request to
  `/api/`. Without `?demo` nothing changes.

*Not built (already met or a second way):* "why this line" (the `· from`
files are there), the building state (there), an "Add material" or
"Teach this" button (the Sketcher link at top right is the one way).

---

## 2. Identity = P7 icon + P11 character (mock) · B7, B11, B12, B17 · D5

The face is the Fireflies DNA soul ("AI souls, not human faces", shipped).
**No photo upload** (open question 1 in the behaviour report).

**FULL-UX 2.1 · The face opens Identity**
- **From:** the agent page: click (or Enter on) the agent's face above the
  name. This is the only way in. The face gets a button role and the label
  "Change [Name]'s look".
- **Does:** opens the Identity panel in place, under the header (Profile,
  DNA and Talk step aside); Esc or the panel's close returns, with focus
  back on the face.
- **Data:** the agent's real face (from its `dna`) as the first option.
- **Done:** click the face → the panel opens with the preview mark and the
  current face shown as the first, selected option. Esc → panel closes,
  Profile/DNA/Talk are back as they were, focus is on the face. Tab reaches
  the face, Enter opens it.

**FULL-UX 2.2 · Draw again (P7)**
- **From:** the Identity panel.
- **Does:** asks for more drawings and picks one.
- **Data:** mock. Three more drawings of the *same* DNA (same files, other
  seeds from `mock-data.js`), so each still reads as this agent. "Draw
  again" swaps the three for three new ones; the original stays first.
- **Done:** "Draw again" → three new drawings, the original still first.
  Pick one → the big face on the page shows it at once. Pick the original →
  back to how it was. Reload → the original face (nothing kept), and the
  panel said so ("Preview · not kept").

**FULL-UX 2.3 · Traits (P11)**
- **From:** the Identity panel, under the drawings.
- **Does:** moves 3–4 traits to tune the look.
- **Data:** mock traits from `mock-data.js` (for example Warmth, Edge,
  Calm, Curiosity), each a small control. Each visibly changes the selected
  drawing (colour warmth, spread, speed). One plain line: "Changes the look
  only. To change how [Name] talks, use the Sketcher."
- **Done:** move each trait → the drawing visibly changes on screen (not
  only a value). With macOS Reduce motion on, the change is shown without
  movement. The plain line is visible.

**FULL-UX 2.4 · Identity in demo and for drafts**
- **From:** `/agents/:id?demo=…`, and a not-yet-created agent.
- **Done:** in demo, clicking the face opens the same panel with the same
  checks, no `/api/` call. A draft never reaches the agent page (it opens
  in the Sketcher), so there is nothing to check there.

---

## 3. Share = P6 export and import (mock) · B8, B9, B14–16 · D6, D7

**FULL-UX 3.1 · Share opens from the agent page**
- **From:** the agent page's top bar: a quiet `Share` link left of
  `Sketcher`. Only for created agents (same rule as Sketcher's link). The
  only way to export.
- **Does:** opens the Share panel in place; Esc or close returns.
- **Data:** the agent's own name, face and files (real, read from the page's
  agent object, no new request) plus mock sizes where a size is missing.
- **Done:** on a created agent, `Share` is visible and opens the panel
  with the preview mark. On a draft or in demo-without-agent it isn't
  there. Esc closes it.

**FULL-UX 3.2 · What travels, what stays here**
- **From:** the Share panel.
- **Does:** reads before exporting.
- **Data:** two short lists. **Travels:** name, soul, instructions, skills,
  each knowledge file by its own name with its size, and a total.
  **Stays here:** the capability map, the quality report, talks.
- **Done:** every file in DNA → Made from and RAG files appears under
  Travels with a size. Under Stays here: exactly the map, the quality
  report and talks. Nothing else.

**FULL-UX 3.3 · Export**
- **From:** the Share panel, one button `Export`.
- **Does:** exports.
- **Data:** mock. No file is made and nothing downloads. A plain line
  shows what would have been made: `[Name].agent · [total size]`, and the
  preview mark says a real file comes with the agent file standard.
- **Done:** click `Export` → the line appears; no download starts (check
  the browser's downloads); no `/api/` request.

**FULL-UX 3.4 · Import opens from the home**
- **From:** the home (`/`): one quiet `Import an agent file` line at the
  end of the agent list. The only way to import. *(Needs a small hook in
  `agent-home.html`, which is outside Jony's listed files: Columbo OKs it
  when fitting the parts.)*
- **Does:** opens the Import panel; picks one of three sample files (the
  mock can't read a real file yet).
- **Data:** mock, three files in `mock-data.js`: a valid one (an invented
  editor agent, 4 files), one whose name matches an agent already in the
  list (use the first agent's name), one broken (an old format).
- **Done:** the line is at the end of the home list and opens the panel
  with the preview mark and the three samples. Esc closes it.

**FULL-UX 3.5 · What's inside, then the three outcomes**
- **From:** the Import panel, after picking a sample.
- **Does:** reads who is in it, then adds or cancels.
- **Data:** valid → name, face drawn from its mock files, the file list
  (same Travels list as 3.2), and `Add to agents`. Name clash → the same,
  plus one plain choice: `Keep both` or `Cancel` (never a silent
  overwrite). Broken → one plain reason ("This file is from an older
  version and can't be read."), nothing changed.
- **Done:** each sample shows its outcome. `Add to agents` and
  `Keep both` show a preview line ("Would be added as …") and the home
  list is unchanged after reload. Broken shows only the reason and a way
  back.

---

## 4. Past talks = P9 chat history (mock) · B1, B3, B13, B18, B19 · D1, D3

The current talk on the agent page stays real and unchanged. Past talks
are mock.

**FULL-UX 4.1 · The way in, inside Talk**
- **From:** the agent page, Talk: one quiet line above the talk log with
  the open talk's title and `Past talks`. The only way in.
- **Does:** opens the list in place of the log; the box stays for the
  current talk.
- **Data:** the current talk on top as "This talk" (real), then 8–15 mock
  talks from `mock-data.js`, newest first, each with a topic title ("The
  job offer", "Rent or buy", never "New chat") and a day spread over
  several weeks.
- **Done:** on a created agent, the line shows; click `Past talks` → the
  list with "This talk" first and the preview mark on the mock part.
  Click "This talk" → back to the real log exactly as before.

**FULL-UX 4.2 · Search**
- **From:** the top of the Past talks list.
- **Does:** types a word they remember.
- **Data:** mock talks' titles **and lines**. Each mock talk has 4–10
  real-sounding lines so words like "walk away" find something.
- **Done:** type a word that is only inside a talk's lines (not a title) →
  that talk stays, with the matching line shown and the word marked. The
  list filters while typing, no Enter. A word found nowhere → "No talk
  mentions '[word]'."

**FULL-UX 4.3 · Open a past talk**
- **From:** the list.
- **Does:** reads it.
- **Data:** the mock talk's lines, shown like the real log (same look),
  with its title in the line above. The box is replaced by one plain
  preview line: picking a past talk back up comes with chat history, and
  `Back to this talk`. No fake answers (watch-out).
- **Done:** open a mock talk → its lines and title show; there is no box
  to type into; `Back to this talk` returns to the real log and the box
  gets focus. Network shows no `/api/…/talk` request.

**FULL-UX 4.4 · Past talks in demo**
- **From:** `/agents/:id?demo=…` (Talk is hidden in demo today).
- **Done:** decide in the build: if Talk stays hidden in demo, 4.1–4.3 are
  checked on a created agent only, and the build note says so. No second
  entry is added for demo.

*Not in this stage:* a `New talk` button, rename and delete of talks
(B6, B13). They need the real P9 store; a mock of them would be dead UI.

---

## What changes where (for Jony)

| Step | File (Jony's) | Hook |
|---|---|---|
| 1.1–1.2 | `know-view.js`, `mock-data.js` | Profile in `agent-page.js` |
| 2.1–2.4 | `identity-view.js`, `icon-mock.js` (P7), `characters-mock.js` (P11) | the face in `agent-page.html` |
| 3.1–3.3 | `share-view.js`, `export-import-mock.js` (P6) | top bar in `agent-page.html` |
| 3.4–3.5 | `export-import-mock.js` | end of the list in `agent-home.html` (needs Columbo's OK) |
| 4.1–4.4 | `chat-history-mock.js` | Talk in `agent-page.js` |

No step touches `settings.html` or `settings.js`.

---

## What is left (30 Nov)

Every step above (FULL-UX 0 to 4.4) works and was clicked on 30 Nov. So
did Eraser's fixes E1 to E8 and the Build an agent flow (pick, drop,
chat). `npm test`: 596 pass, 0 fail.

What's left is a short list, L1 to L5, in
`updates/2026-11-25 FULL-UX - OPEN/update v1.md` under "What is left
(30 Nov)":
- two browser checks that still expect the old page (L1, L2);
- deleting an agent, which has a real route but no screen (L3);
- leftovers of the deleted 25 Nov build: dead mock routes and an old walk
  script (L4, L5).

The real backend the mocks wait for (P6, P7, P11, P9) is listed there under
"For Uncle Bob".
