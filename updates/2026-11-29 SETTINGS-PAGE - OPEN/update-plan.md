# SETTINGS-PAGE: update plan

Columbo (Magic UX), 2026-11-29.

Goal: a Settings page. Home gets a firefly top bar with one Settings
button. Settings has vertical tabs. The first and only tab, Sketcher, lets
you edit the Sketcher's Instructions and see its tools.

Order of work: Columbo's research (`Reports/settings-behaviours.md`), then
Merlin's magic (`Reports/settings-magic.md`), then Jony's spec
(`design/settings-page.md`), then Eraser's sign-off
(`Reports/settings-signoff.md`). Rauno builds from Jony's spec only.

## Roadmap

Build the phases in this order. Each phase ends with its own tests, and
the phase is done only when they pass (`npm test`, plus the headless
check named in the phase). Checks look at what the eye sees: pixels and
computed styles in offscreen headless Chrome and WebKit, never the user's
real screen.

### Facts from the code today

- Home is `src/server/public/agent-home.html` at `GET /`. Search (`#q`)
  gets focus on every load. Cmd+N presses Plus.
- The quiet Home button exists only in agent design
  (`src/server/public/new-agent.html`, `#home`): 40 × 40 px at 12 px from
  the top left, opacity .18 at rest, 1 with a soft glow on hover or
  focus, 180 ms. Its logic is `src/server/public/home-button.js`
  (`mountHome`, `leaveDesign`). Esc calls the same `home()`.
- `leaveDesign` posts to `POST /api/agents/:id/leave`. With no agent id
  it skips the call and goes home at once. Settings has no agent, so on
  Settings the same code goes straight home. Whatever Settings still has
  unsaved must be saved before that happens (see Phase 2 and 3).
- The Sketcher's Instructions are the `RULES` text in
  `src/creator/creatorPrompt.mjs` (`buildCreatorPrompt()`). They are code,
  not data. Nothing stores them today.
- The Sketcher runs with `--tools ""` (`src/engine/claudeArgs.mjs`), so it
  has no CLI tools. What it can do is write a `<draft>` block with these
  keys: `name`, `persona`, `instructions`, `files`, `rules`, `paths`,
  `ready`. That list is the honest "tools" list.
- `claude --resume` keeps the first system prompt of a session. Edited
  Instructions reach **new** Sketcher chats only, not chats that resume.
- The app's data home is `~/.agent-creator` (`AGENT_CREATOR_HOME` in
  tests), from `src/creator/agentStore.mjs`.

### Phase 1: the firefly top bar on Home only

Build:
- A top bar on Home only. It is invisible at rest. It holds one Settings
  button on the right. The button glows in when the mouse comes near and
  when it gets keyboard focus (distance, timing and the reduced-motion
  version come from Merlin's report and Jony's spec).
- The button opens `/settings`. It is the only way into Settings.
- No top bar on any other page.

Tests that end the phase:
- Page test: `agent-home.html` has exactly one link or button to
  `/settings`. No other served page has one.
- Headless check (Chrome and WebKit): at rest the bar and button are
  invisible on screen (pixel check, not only `opacity` in CSS). Move the
  mouse near: the button is visibly lit. Move away: it fades back. Tab
  from search: the button gets focus and is visibly lit. Enter opens
  `/settings`.
- Reduce Motion: the button still shows on hover and focus, with no
  motion.
- Search still gets focus on load. Cmd+N and Plus still work. The rows
  are not covered by the bar (click the top row's centre: it opens).

### Phase 2: the Settings page frame

Build:
- `GET /settings` serves a new page. Vertical tabs on the left, the
  selected tab's content on the right. Only one tab for now: Sketcher,
  selected by default.
- The quiet way home: the same `#home` button (same look, same place)
  and Esc, wired through `mountHome` from `home-button.js`. No new back
  link, breadcrumb or close button.
- The "pending" step of `mountHome` on this page waits for any unsaved
  Instructions to be saved (Phase 3) before going home.

Tests that end the phase:
- Route test: `GET /settings` returns the page. It loads in the Mac app
  (same `PAGE_MODULES` rules as other pages).
- Page test: the page has exactly one link (`#home`) and one place that
  leaves the page (`mountHome`'s `go`), like the guard in
  `home-button.test.mjs`.
- Headless check: the tab list is on the left and is a real tab list
  (`role="tablist"`, the Sketcher tab `aria-selected="true"`). Arrow keys
  move between tabs. The content panel is on the right. Home click and Esc
  both land on `/`.

### Phase 3: the Sketcher tab

Build:
- Instructions: an editable field filled with the Sketcher's current
  Instructions. Edits are stored in the data home, not in code, and
  `buildCreatorPrompt()` reads the stored text when there is one, else
  the built-in `RULES`. How and when it saves (autosave or a button),
  the saved / unsaved / failed states, and a way back to the original
  text: as Jony's spec says.
- Tools: a read-only list of what the Sketcher can do, a name plus one
  line each, built from the real `<draft>` keys. Nothing in it can be
  clicked to edit.
- A plain line says edits apply to new Sketcher chats (see Facts).
- Esc while typing in Instructions: as Jony's spec says.

Tests that end the phase:
- API test: save the Instructions, read them back, restart the server,
  read them again: the same text. An empty or failed save never wipes the
  stored text. Going back to the original gives the built-in `RULES`.
- Creator test: a new Sketcher session gets the stored Instructions as
  its system prompt. With nothing stored it gets `RULES`, unchanged.
- Headless check: edit, reload the page, the edit is still there. Edit
  then press Home or Esc at once: the edit is saved before Home shows.
  Make the save fail (mock server): the failed state shows, and the text
  the user typed stays in the field.
- Tools: the list matches the `<draft>` keys the parser accepts. No
  input, button, link or `contenteditable` inside it.
- A very long Instructions text scrolls inside its field and the page
  does not break.

### Phase 4: the final walk-through

Eraser walks every path in offscreen headless Chrome and WebKit against
the built app, and writes the result into `Reports/settings-signoff.md`:
- Home: find the bar with the mouse, and with the keyboard. Open Settings.
- Settings: read the tools, edit the Instructions, reload, see the edit.
  Go back to the original.
- Go home by the Home button and by Esc, with and without unsaved typing.
- Make a new agent and check that its Sketcher uses the edited
  Instructions.
- Reduce Motion on.

Tests that end the phase: `npm test` passes in full, every headless check
above passes on the commit named in the sign-off, and the Start button
opens the newest app with Settings in it.

## Status

- [ ] Phase 1: top bar on Home
- [ ] Phase 2: Settings page frame
- [ ] Phase 3: Sketcher tab
- [ ] Phase 4: final walk-through

Design work:
- [x] Columbo's behaviour report (`Reports/settings-behaviours.md`)
- [x] Merlin's magic report (`Reports/settings-magic.md`)
- [ ] Jony's spec (`design/settings-page.md`): written, but Eraser
  returned it (round 1, S1–S8 in `Reports/settings-signoff.md` §5).
  The spec at `80a1638` still has the dimmer (0–.6), the leave that
  blocks on a failed save, lime dots on the tools rows, and no first
  blink or return glow. Jony applies S1–S8.
- [ ] Eraser's sign-off on the reworked spec. Rauno starts Phase 1
  only after it.
