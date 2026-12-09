# Prototype vs real app: design parity

Checked: `presentation/prototype/agent-creator-prototype.html`, rebuilt from main source with `build.mjs` (the rebuild gives no diff, so the file is current), against the real app in `src/server/public/*` and the server in `src/server/routes/*` and `src/creator/*`.

## How the prototype is made (why most of the design is identical by construction)

`build.mjs` copies each real page (agent-home, new-agent, agent-page, settings) as it is: its `<style>`, its `<body>` and its module script (bundled), plus `app-background.css`. Colours, fonts, type sizes, spacing, corners, shadows, icons, motion and timing curves, and every fixed word on screen are therefore the same CSS, the same markup and the same JS. I checked that no page style or copy string is rewritten by the build.

So a difference can only come from four places, and I went through each one:
1. the fake API in `presentation/prototype/src/runtime.js` answering differently from the real server,
2. the dummy data (`presentation/prototype/src/dummy-data.js`),
3. what the runtime adds itself (prefilled boxes, the folder pick, the router),
4. the shell (the Tauri WebKit window compared with a browser tab).

Words that the AI writes in the real app (the Sketcher's replies, an agent's answers, capability lines) differ on every run, so they are not counted as differences. Only their **shape** is counted (for example: is there a link, a list, an empty state).

Visibility means how likely a first-time viewer is to notice it: **high** means it's on screen in the main path, **medium** means it's on screen but secondary or off the main path, **low** means only a careful or expert viewer would notice.

---

## 1. Home

| What differs | Where | Real app | Prototype | Visibility |
|---|---|---|---|---|
| — | — | — | — | — |

**No differences.** The list, the faces, search, "Import an agent file" (a mock in the real app too, `agent-home.html:178`), the card menu and Delete all run the real code. Rows get the same shape as `GET /api/agents` (id, isDraft, draft name/status/description, dates, dna). The face colours come from each file's `topic`. The prototype uses the first folder name as the topic (`runtime.js:70`), and the real app sets it when files are added. Both give two or three colours per agent, so they look alike.

## 2. New agent: pick or drop a folder

| What differs | Where | Real app | Prototype | Visibility |
|---|---|---|---|---|
| The folder picker never opens | New agent › "Choose a folder" / drop zone | Opens the Mac's folder picker (`<input id="folder">` or `/api/pick-folder` in `folder-card.js:98`); the files are the user's own | No picker. After 250 ms the 10 sample files of "Ines Duarte" arrive (`runtime.js:242-244`). A drop of anything gives the same 10 files (`runtime.js:245-248`) | medium (this is the purpose of the demo, but a viewer who expects a dialog won't see one) |

Apart from the picker, the split, the file list, the counts and the motion are the real code: **no other differences.**

## 3. New agent: Sketcher chat

| What differs | Where | Real app | Prototype | Visibility |
|---|---|---|---|---|
| The message box starts with text in it | New agent › Sketcher box `#sketcher-box` | Empty, so the placeholder shows | Already holds "She coaches negotiation. Make her someone I can ask before a deal." (`runtime.js:251-252`, `dummy-data.js:51`), so the placeholder is never seen | high |
| Every later reply is the same sentence | Sketcher chat, 2nd message onwards | A new AI reply each time | Always "Noted. I’ve kept that in how she answers." (`runtime.js:186`) | low (shows only if the viewer keeps chatting) |

The first reply's events (`draft`, `files`, `allocate` per file, `build-card`, `ready`, `done`) are the same events that `left-side.js:202-209` handles in the real app. The right side fills in, files move to their sections, and the build card appears: same look.

## 4. New agent: build card, build status (run card), Create

| What differs | Where | Real app | Prototype | Visibility |
|---|---|---|---|---|
| The status line skips the reading stage | Run card status line (`run-model.js` `line()`) | The Build reads every file first, then writes each part (`src/creator/build/build.mjs:65-89`: `plan` → `category … reading` + `file` events → `category … building` + `step`). The line shows "Building · 10 files · on this Mac", then "Reading ‹file› · k of 10", then "Writing instructions · n files", then "Writing knowledge · n files" | Sends `category … building` before the file events (`runtime.js:209-211`), so the line jumps straight to "Writing instructions · 3 files" while the files are read. "Reading ‹file› · k of n" never shows | medium |
| Category end state | Run card, between categories | `category { state: "done" }` (`build.mjs:85`) | `category { state: "built" }` (`runtime.js:212`). It looks the same, because the model only checks for "building" | low (not visible; listed so the fake matches the real stream) |
| Build length | Run card | Real reading and writing take tens of seconds or more | About 4 s for 10 files | low (on purpose, for the demo) |

Build card ("Build reads her workshops…"), Create, the capability map under Create: real code with the real shapes (`{ good, medium, notTrained }`, `capability-view.js:12`), so **no differences** there.

## 5. Agent page: Profile (capability map)

| What differs | Where | Real app | Prototype | Visibility |
|---|---|---|---|---|
| — | — | — | — | — |

**No differences.** `GET /capabilities` gives the real shape `{ map, stale }`, and the three rows (Good at / Medium / Not trained for), moves and "Know" marks are the real code. Each Home agent has one line per row, and Ines has 2/1/1. A real map usually has more lines, but that's data, not design.

## 6. Agent page: DNA view

| What differs | Where | Real app | Prototype | Visibility |
|---|---|---|---|---|
| Home agents have no instructions | DNA › Instructions (first part), for Tomas Varga, Helen Okafor, Rui Matos | A created agent always has instructions written by the Sketcher | Empty (`runtime.js:79`: `instructions: ''`), so it shows "No instructions yet" (`dna-view.js:83`) | high |
| Home agents are "made from" nothing | DNA › Made from, Home agents | The Sketcher sends some files to the instructions (they show under Made from) and the rest to Knowledge | Every file goes to Knowledge (`runtime.js:78`), so Made from says "No files yet" while RAG files lists them all | medium |
| Quality says "No files yet" for agents that have files | DNA › Quality (last part), every agent, Ines after Build too | `GET /quality` lists every file in use (`src/creator/quality/qualityReport.mjs:63`), so it shows "Only you see this. ‹name› doesn't.", "References · n" (+ "· k hard to study"), and when stale starts "Studying · k of n" then the bands (`quality-view.js:45-56, 92-95`) | Always `files: []` (`runtime.js:156`), so "No files yet" (`quality-view.js:47`), which contradicts the file lists above it | medium |
| Status line under RAG files | DNA › RAG files run line | `GET /workflows/knowledge` gives `idle`/`done`/… (`routes/workflows.mjs:27-31`) | Gives `built`/`ready` (`runtime.js:145`). The model treats both as "no run", so the line stays hidden in both | low (not visible; listed so the fake matches) |

Instructions text (Ines), Made from / RAG rows, Remove/Undo, Add…, Delete, and the first-open rise all run the real code with real shapes: no other differences.

## 7. Agent page: Talk and "Where from"

| What differs | Where | Real app | Prototype | Visibility |
|---|---|---|---|---|
| The talk box starts with text in it | Agent page › `#talk-box` (Ines only) | Empty, showing the placeholder (`talkPlaceholder`, `agent-page.js:180`) | Already holds "They want my number first. Do I give it?" (`runtime.js:254-258`) | high |
| "Used · file" is plain text, not a link | Under an answer, the "Used ·" line | Each used item is `{ kind, name }` (`routes/talks.mjs:24`); a `file` is a link that opens DNA and lights the row (`agent-page.js:193-199`) | Items have only `{ name }` (`runtime.js:222`), so `x.kind !== 'file'` and the name is plain text with no link and no jump to DNA | medium |
| Home agents never cite | Talk with Tomas / Helen / Rui | Answers cite passages under "Where from" when the files hold the answer | Always `sources: []` (`runtime.js:220`), so "‹name›'s own view · no reference" (`agent-page.js:38`), and the answer is always the same sentence (`dummy-data.js:27`) | low (only if the viewer talks to a Home agent) |

Ines's answer, "Used ·", "Where from" with its passage and the typing rhythm otherwise match the real look.

## 8. Settings: Sketcher

| What differs | Where | Real app | Prototype | Visibility |
|---|---|---|---|---|
| "What it can do" is missing | Settings › Sketcher, the tools part `#can-do-part` | `GET /api/sketcher/tools` lists 10 tools: Name the agent, Write the persona, Write the instructions, Route files, Sort files by rule, List files, Browse Folder, Read a file, Propose a Build, Mark ready (`src/creator/sketcher/sketcherTools.mjs`) | Answers `[]` (`runtime.js:172`), so `settings.html:247` hides the whole part | high |
| Instructions text is one line | Settings › Sketcher › Instructions field | The full default Sketcher prompt (`src/creator/creatorPrompt.mjs`, starting "You are the Sketcher. You help the user create an AI agent by chatting with them…"): a long, multi-paragraph text | "You help a person make an agent from their files." (`runtime.js:168, 170`) | high |

Saved / Saving… / Back to the original / Undo states are the real code (`settings.js:21-26`): no other differences.

## 9. Settings: Consumption (usage)

| What differs | Where | Real app | Prototype | Visibility |
|---|---|---|---|---|
| — | — | — | — | — |

**No differences.** Both show all zeros on a fresh app, with the same shape (`range`, `since`, `total`, `bySource` with sketcher / test-ground / conversations / other, `byAgent`, `byDay`). A real app that has been used shows numbers here. If the demo should show a used app, that's a data choice, not a design one.

## 10. Shell (window vs browser tab)

| What differs | Where | Real app | Prototype | Visibility |
|---|---|---|---|---|
| "Reduce transparency" isn't followed | New agent › Sketcher panel `#sketcher` | When macOS "Reduce transparency" is on, the Mac shell marks `<html data-reduce-transparency>` and the panel turns solid `#18211C` (`new-agent.html:167-170`, `src-tauri/src/main.rs`) | The mark is never set, so the panel stays glass | low (only for viewers with that Mac setting on) |
| Window frame | Every screen | A Mac app window | A browser tab, with the browser's address bar and tabs | low (expected for a one-file prototype) |

---

## For Shutter

Ordered by how visible each one is. Each fix belongs in the prototype's runtime or dummy data. None needs a change to the app.

1. **High · Settings › Sketcher, "What it can do" is hidden.** Make `/api/sketcher/tools` (`runtime.js:172`) return the real 10 tools, with their names and descriptions from `src/creator/sketcher/sketcherTools.mjs`.
2. **High · Settings › Sketcher instructions.** Make the default text in `runtime.js:168,170` the real default prompt from `src/creator/creatorPrompt.mjs`, rather than one line.
3. **High · DNA › Instructions for the Home agents shows "No instructions yet".** Give each Home agent its own instructions (and persona) in `dummy-data.js` and seed them in `runtime.js:79`.
4. **High · Sketcher box and Talk box start filled.** Real boxes start empty with a placeholder. Either drop the prefill (`runtime.js:251-252, 257`) or keep it and note it in the README as the one intended demo aid. Eraser should decide which, because it changes words on screen.
5. **Medium · DNA › Quality says "No files yet".** Make `/quality` (`runtime.js:154-157`) return each used file as `{ path, role, state, structure, usefulness }` the way `qualityReport.mjs:43-74` does, so it shows "References · n" (and bands once built).
6. **Medium · Talk › "Used ·" names aren't links.** Add `kind: 'file'` to each used item in `runtime.js:222`.
7. **Medium · Run card skips "Reading ‹file› · k of n".** Make `buildRun` (`runtime.js:203-216`) follow the real order: `plan` → per category `category reading` + `file` events → per category `category building` + `step` → `category done` → `done`.
8. **Medium · DNA › Made from is empty for Home agents.** Send their notes-type files to `system-prompt` in the seed (`runtime.js:78`), as `sectionOf` already does for Ines.
9. **Medium · Folder picker.** The intended stand-in. Keep it, but say so in the README.
10. **Low · Talk with a Home agent never cites.** Give `talkFallback` (`dummy-data.js:26-28`) a source per agent.
11. **Low · Sketcher's 2nd+ replies are always the same sentence** (`runtime.js:186`).
12. **Low · Fake states that don't match the real ones (nothing visible):** `category … built` → `done` (`runtime.js:212`), and `/workflows/:name` `built`/`ready` → `done`/`idle` (`runtime.js:145`).
13. **Low · Shell:** no "Reduce transparency" solid panel, and it's a browser tab rather than a window. Accept as is.
