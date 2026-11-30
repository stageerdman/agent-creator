# Full UX prototype: build note

What was built for each step in `Reports/full-ux-prototype-roadmap.md`, and how to click through it.
Branch: `studio/design-and-build-the-know-identity-and-s-f7ee9943`. `npm test`: 583 pass, 0 fail.

**Where to click.** Start the web server (`npm start`, or Start in the studio) and open:
- **Demo** (no server data needed): home `/?demo=10`, then the first row, Marcus, which opens `/agents/home-01?demo=10`.
- **Created agent:** any agent you have kept (made in the Sketcher), at `/agents/:id`.

**Mock screens** show one quiet mark at the top, "Preview · …" with a hollow lime ring (`previewMark` in
`mock-data.js`). All fake data lives in `mock-data.js`. No mock panel calls `/api/`. Nothing makes, downloads or
reads a file.

| Step | Real or mock | Files | Hook |
|---|---|---|---|
| 1.1–1.2 Know | real / mock in demo | `know-view.js`, `mock-data.js` | Profile in `agent-page.js` |
| 2.1–2.4 Identity | mock | `identity-view.js`, `icon-mock.js` (P7), `characters-mock.js` (P11) | the face in `agent-page.html` |
| 3.1–3.3 Share | mock | `share-view.js`, `export-import-mock.js` (P6) | `a#share` in `agent-page.html`, mounted in `agent-page.js` |
| 3.4–3.5 Import | mock | `export-import-mock.js` | `button#import` in `agent-home.html` (Columbo OK, 2026-11-30: import is rare, so one quiet line at the end of the list is the right weight) |
| 4.1–4.4 Past talks | mock | `chat-history-mock.js`, `mock-data.js` | Talk in `agent-page.js` |

---

## 1. Know

**1.1 · What moved since you last looked** (real)
1. Open a created agent. Profile shows the map. Nothing is marked on a first visit.
2. In DevTools → Application → Local Storage, edit `know.<id>` so one line sits in a different row. Reload.
3. That line reads `· was [old row]` and blinks once (no blink with Reduce Motion). A line that wasn't there before reads `· new`.
4. Reload again. The marks are gone.
Lines you moved by hand (`yours`) never get a mark.

**1.2 · Know in demo** (mock)
1. `/?demo=10` → Marcus → Profile.
2. All three rows are filled with Marcus's own lines. Each line names a file (`· from …`) that is also in DNA → Made from.
3. "Preview · sample map" sits above the map. No `/api/` request. Without `?demo` nothing changes.

## 2. Identity (P7 + P11)

**2.1 · The face opens Identity**
1. Click the big face above the name, or Tab to it and press Enter. Its label is "Change [Name]'s look".
2. The panel opens under the header, and Profile, DNA and Talk step aside. It shows "Preview · not kept", with the current face first and selected.
3. Esc, or `Done`, closes it. The views come back as they were and focus returns to the face.

**2.2 · Draw again (P7)**
1. `Draw three more`: three new drawings of the same files appear and land one after another. The original stays first.
2. Pick one, and the big face changes at once. Pick the original to go back.
3. On close, a changed face flashes once. Reload, and the original face is back (nothing is kept).
*Note:* if you picked one of the three, `Draw three more` keeps it and redraws the other two.

**2.3 · Traits (P11)**
1. Under the drawings: Warmth, Edge, Calm and Curiosity sliders. Moving one tints and changes the selected face as you drag.
2. The plain line "Changes the look only. To change how [Name] talks, use the Sketcher." is shown.
3. With Reduce Motion on, the change shows without movement.

**2.4 · Identity in demo and for drafts**
- Demo: `/agents/home-01?demo=10` → click the face. It's the same panel and the same checks, with no `/api/` call.
- Drafts open in the Sketcher, never on this page, so there is nothing to check.

## 3. Share and Import (P6)

**3.1 · Share opens from the top bar**
1. On a created agent, or on the demo Marcus, click `Share` in the top bar. It's the only way to export.
2. The panel opens in place of the views, with "Preview · no file is made yet".

**3.2 · What travels, what stays**
- **Travels:** Name, Soul, Instructions, Skills, then every file (Made from and RAG) with its size, and a total. Each has a lit dot.
- **Stays here:** Capability map, Quality report, Talks. These have dim dots and the line "Only you see these. They stay on this Mac."

**3.3 · Export**
1. Click `Export`. The line "Would be made: [Name].agent · [size]" appears and the Travels dots flash once (no flash with Reduce Motion).
2. No download starts and no request is sent. Esc or `Close` returns, with focus back on `Share`.

**3.4 · Import opens from the home**
1. Home (`/` or `/?demo=10`): the last line under the agent list is `Import an agent file`. It's the only way to import.
2. Click it. The panel takes the list's place, with "Preview · sample files, nothing is read yet" and three sample files: `Wren Calloway.agent`, `[first agent's name].agent` and `old-export.agent`.
3. Esc or `Close` closes it, and focus returns to the Import line.

**3.5 · What's inside, then the three outcomes**
- **Valid** (`Wren Calloway.agent`): her face lands from her 4 files, with her name and soul, then the Travels list (same as Share) and a total. `Add to agents` shows "Would be added as Wren Calloway · new here". `Back` returns to the samples.
- **Name clash** (`Marcus.agent` in demo): the same view, plus "You already have an agent called Marcus." There is no `Add to agents`, only `Keep both`, which shows "Would be added as Marcus (2) · new here", and `Cancel`. Nothing is ever overwritten.
- **Broken** (`old-export.agent`): only "This file is from an older version and can't be read." and `Back`. No face, no list.
- Reload the home, and the list is unchanged.

## 4. Past talks (P9)

**4.1 · The way in, inside Talk**
1. On a created agent, open the agent page. Above the talk log, one quiet line reads `This talk · [your first words, up to 5]` (or `Today` before you've said anything) and `Past talks`.
2. Click `Past talks`. The list takes the log's place and the message box stays. "This talk" is first, then 10 sample talks, newest first, each with a topic title and a day ("Thu" … "Nov 3"). "Preview · sample talks" sits above the list.
3. Click "This talk", or `Past talks` again, or press Esc. The real log is back, exactly as before.
If you send a message while the list is open, the page returns to this talk and the answer shows there.

**4.2 · Search**
1. In the list, type `walk away`. It's only inside the lines of "The job offer", not in its title. That talk stays, with the matching line shown and the words marked in lime.
2. The list filters as you type, no Enter needed. "This talk" is searched too, over its real lines.
3. Type `zebra` and you get "No talk mentions ‘zebra’."

**4.3 · Open a past talk**
1. Click "The job offer". Its lines show the same way as the real log, and the line above reads `This talk · The job offer`, with "Preview · sample talk".
2. There's no box. In its place: "Picking up a past talk comes with chat history." and `Back to this talk`.
3. `Back to this talk` brings the real log back. Its last line glows once (not with Reduce Motion), and the box gets focus. No `/api/…/talk` request is sent.

**4.4 · Past talks in demo**
- Talk stays hidden in demo (as it is today), so 4.1–4.3 can only be checked on a created agent. There's no second way in for demo.

---

## Known edges (left as they are, on purpose or for Eraser to judge)
- Identity and Share can't both be open: each replaces the views, but opening one doesn't close the other. Close one first.
- "This talk" is searched over the lines the page had when it loaded. Lines sent since then aren't searched until you reload.
- If you type in the home search while Import is open, the list filters underneath. You see the filtered list after closing Import.
- In `agent-home.html`, the Import line and its small CSS block are the only change. Columbo OK'd them (2026-11-30).
