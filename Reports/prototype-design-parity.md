# Prototype vs real app: design parity (DRAFT, in progress)

Checked: presentation/prototype/agent-creator-prototype.html, rebuilt from main source with build.mjs (rebuild gives no diff, so the file is current).

## How the prototype is made (why most design is identical by construction)

build.mjs copies each real page (agent-home, new-agent, agent-page, settings) as it is: its `<style>`, `<body>` and module script (bundled), plus app-background.css. Colours, fonts, sizes, spacing, corners, shadows, icons and motion are therefore the same CSS and JS. Differences can only come from:
1. the fake API in presentation/prototype/src/runtime.js answering differently from the real server,
2. the dummy data (src/dummy-data.js),
3. the runtime's own additions (prefilled boxes, router),
4. the shell (Tauri WebKit window vs a browser tab).

## Findings so far (to be put into per-screen tables)

### Settings
- "What it can do" list: real GET /api/sketcher/tools returns 10 tools (Name the agent, Write the persona, Write the instructions, Route files, Sort files by rule, List files, Browse Folder, Read a file, Propose a Build, Mark ready; see src/creator/sketcher/sketcherTools.mjs). Prototype returns [] (runtime.js:172), so settings.html:247 hides the whole "What it can do" part. HIGH.
- Instructions text: real default is the full Sketcher prompt (src/creator/creatorPrompt.mjs, starts "You are the Sketcher. You help the user create an AI agent by chatting with them…"). Prototype shows one line "You help a person make an agent from their files." (runtime.js:168,170). HIGH.
- Consumption: both all zeros on a fresh app; same.

## Still to check
Home, New agent (pick/drop, Sketcher chat, build card, build status / run card, Create), Agent page (Profile, DNA view, capability map, Talk + Where from), Settings consumption, shell differences (Tauri data-reduce-transparency etc.).
