# Agent Creator: the one-file prototype

`agent-creator-prototype.html` is the app in one file. Double-click it: it opens in the browser with no server and no network.

It is not a lookalike. `build.mjs` takes the app's real pages from `src/server/public/` (Home, New agent, the agent's page, Settings) with their own styles, motion and words, and bundles their scripts. Only two things are added:

- **`src/dummy-data.js`**: the one block of dummy data, at the very top of the built file. Three agents on Home (Tomas Varga, Helen Okafor, Rui Matos), the sample folder you "drop" (Ines Duarte's life's work: workshops, talks, a book, notes), what Sketcher sketches, her capabilities and her Talk answer with where it came from. Swap this block to tell another story.
- **`src/runtime.js`**: a hash router (`#/`, `#/new`, `#/agents/<id>`, `#/settings`) and a fake API that answers the app's real calls (streams included) from the dummy data. State lives in the tab's sessionStorage, so a new tab starts clean.

## The flow to show

Every box starts empty, as in the app. Type the demo lines below (they are also in `dummy-data.js`).

1. **Home**: three agents, each with its firefly face. Press **+**.
2. **New agent**: click **Select Folder** (or drop anything on the page): the sample folder comes in and the fireflies go home. The folder picker is a stand-in: it always gives the same sample folder.
3. Open **Sketcher** (the handle on the left) and type *She coaches negotiation. Make her someone I can ask before a deal.* Sketcher sketches Ines, and one card asks whether to build: press the green **Build**.
4. The card becomes the line `Build started`; the build runs a little slowly (about 15 seconds), so each file and part can be followed.
5. When it's built, the left side becomes a chat with Ines (`Agent built`). Ask *They want my number first. Do I give it?*: she answers, with **Used** and **Where from**, and the card **Are you satisfied with the agent?** shows above the box.
6. **Finish**: `Agent completed`, then her page opens on **Chat**. **Profile** | **DNA** | **Chat** switch. Your messages are the green bubbles on the right.

The Home agents talk too: open one, then **Chat**.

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
