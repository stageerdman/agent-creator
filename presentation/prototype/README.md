# Agent Creator: the one-file prototype

`agent-creator-prototype.html` is the app in one file. Double-click it: it opens in the browser with no server and no network.

It is not a lookalike. `build.mjs` takes the app's real pages from `src/server/public/` (Home, New agent, the agent's page, Settings) with their own styles, motion and words, and bundles their scripts. Only two things are added:

- **`src/dummy-data.js`**: the one block of dummy data, at the very top of the built file. Three agents on Home (Tomas Varga, Helen Okafor, Rui Matos), the sample folder you "drop" (Ines Duarte's life's work: workshops, talks, a book, notes), what Sketcher sketches, her capabilities and her Talk answer with where it came from. Swap this block to tell another story.
- **`src/runtime.js`**: a hash router (`#/`, `#/new`, `#/agents/<id>`, `#/settings`) and a fake API that answers the app's real calls (streams included) from the dummy data. State lives in the tab's sessionStorage, so a new tab starts clean.

## The flow to show

1. **Home**: three agents, each with its firefly face. Press **+**.
2. **New agent**: click **Select Folder** (or drop anything on the page): the sample folder comes in and the fireflies go home.
3. Open **Sketcher** (the handle on the left): the first message waits in the box. Press Enter: Sketcher sketches Ines and offers **Build**.
4. **Build**, then **Create**: you land on her page. **Profile** / **DNA** switch.
5. **Talk**: the question waits in the box. Press Enter: her answer, with **Where from**.

## Build and check

```
npm install --prefix presentation/prototype     # once: esbuild, playwright-core
node presentation/prototype/build.mjs           # writes agent-creator-prototype.html
node presentation/prototype/check.mjs           # Chrome, offline: walks the flow; fails on console errors or network
node presentation/prototype/check.mjs --shots .tmp-shots   # same, plus 2x screenshots of each step
```

`npm test` runs `src/server/prototype.test.mjs`: static checks on the file, and the Chrome walk when Chrome and playwright-core are installed.

Rebuild after changing the app's pages or the dummy data. `tools/capture-shapes.mjs` prints the real API's JSON shapes, to keep the fake answers honest; `tools/idle-probe.mjs` is a small debug probe.

Note: on this Mac headless Chrome tabs are sometimes closed from outside after a few seconds (even a blank page); `check.mjs` retries a scene when that happens and says so.
