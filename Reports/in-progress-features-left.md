# In-progress features: what is really left

Audited by Elon Engineer on 2026-11-29 against main `6140a47`. This starts from `Reports/requirements-audit.md` (27 Nov, `544f761`), which is now out of date: about 150 commits have landed since then (the agent page, Talk, RAG, the capability map and the quality backends, Settings).

## How I checked

- `npm test` on main: **469 tests, 467 pass, 2 skipped, 0 fail**.
- I ran the server (`npm start`, PORT 3505). `/`, `/new` and `/settings` return 200, and `GET /api/agents/:id/capabilities` and `/quality` answer. On all 33 saved agents they return `map: null` and an empty report, so **nothing has ever built them**.
- I read the code: `agent-page.js` and `agent-page.html`, `left-side.js`, the routes in `src/server/routes`, and every caller of `buildCapabilities`, `buildQuality` and `buildPersona`.
- **Biggest finding:** the P12 map, the per-file scores and the P10 report are only reached through `POST …/build` routes. **No page calls them, and nothing starts them on its own.** The Profile's "Good at / Medium" and the DNA's "Quality" are filled by simple rules on the page (`agent-page.js:13-29`), not by this backend. So three features count as "80 %" because their backend is done, but the user sees none of it.

## Summary

| Feature | Done? | Listed | True % | What's left, in one line |
|---|---|---|---|---|
| Sketch · Profile switch | Not done | 30 % | **50 %** | read-only: no editing; levels guessed, not taken from P12 |
| Sketch · DNA switch | Not done | 30 % | **40 %** | four plain lists; nothing can be adjusted; no real quality |
| Build an agent (chat / drag & drop / folders) | Not done | 55 % | **85 %** | browser-drop bytes; Sketcher can't read a file when asked |
| Creating a soul | Not done | 90 % | **65 %** | the moment after Create (name, face, "Say hello", first words) was deleted |
| Full UX prototype (.app) | Not done | 35 % | **45 %** | Know / Identity / Share and P6, P7, P9, P11 journeys not clickable |
| Frontend: The Left Side | Not done | 75 % | **85 %** | talk to the built agent over its DNA (F14); read a file on request (F15) |
| P12 capability map | Not done | 70 % | **55 %** | no trigger, no UI, no launch card |
| Per-file quality & usefulness score | Not done | 80 % | **55 %** | no trigger, no UI |
| P10 learning insight & quality score | Not done | 80 % | **50 %** | no trigger, no UI (progress, persona rating, scores) |

**None of the nine is done.** Five are higher than listed, because work landed after the last audit. Four are lower, because their backend is finished but no user can reach it.

---

## 1. Sketch · Profile switch: Not done, 50 %

**On main:** `/agents/:id` has a Profile | DNA switch that works with the arrow keys. The face is the agent's Fireflies DNA mark, and the page shows the name and description, then Good at / Medium / Not trained for.

**Left:**
1. Editing on the Profile: image, name and description are read-only (the feature asks for "edit"). Today the only way to change them is the Edit button, which goes back to /new.
2. Take the levels from the real P12 map (`GET /api/agents/:id/capabilities`). Right now `profileLevels()` guesses: a skill with files counts as "Good at", Knowledge folder names count as "Medium", and "Not trained for" is the fixed text "Anything outside these".
3. Tap a chip to move it between levels, and keep it on this Mac (that was in the deleted build).
4. Description falls back to the instructions' first sentence. Check this still holds on the new page.

## 2. Sketch · DNA switch: Not done, 40 %

**On main:** the right order (Instructions → Made from → RAG files → Quality). The instructions are shown as markdown, the others as plain name lists (`agent-page.js:96-105`).

**Left:**
1. "Made from" should link each part of the instructions to the files behind it. Today it is a flat list of every DNA file.
2. RAG files: on/off, Remove + Undo, swap. The server routes for these already exist (`routes/knowledge.mjs`, sources adjust/swap/remove), but the page shows names only.
3. Quality: show the real per-file scores (feature 8) and the persona rating (feature 9). Today it is just "N of M files learned".
4. "The user can adjust every part from here" is not done for any part.
5. The magic layer (Merlin's layer moment) was deleted with the old screen and not rebuilt.

## 3. Build an agent: chat, drag & drop, or pick folders: Not done, 85 %

**On main:** the folder picker, drops anywhere, nested folders and paths typed in chat (`intake/scanAsked`) all land in the DNA list, never in the chat. The Sketcher routes by path and by plain-word rules. Each move is shown with a glow and a flight (allocate events). Every used file gets a .txt copy, and Knowledge is really embedded (RAG).

**Left:**
1. A file dropped in the browser has no disk path. Its bytes are never sent (`PUT …/sources`), so it gets no .txt copy and the agent can't learn from it. issues.txt, owner Jony.
2. "Does not read content unless the user asks": the "unless asked" half is missing. The Sketcher has no way to read a file on request (F15, roadmap slot 2).
3. Decide whether a re-scan refreshes a .txt copy when its original changes (issues.txt, Uncle Bob).

## 4. Creating a soul: the magical creation moment: Not done, 65 %

**On main:** the + folds into a firefly; the orbit wakes on a drop; the likeness gathers from mess into the DNA mark as files are used; files glow and fly when allocated; a send firefly marks your message; the Sketcher's firefly waits while it thinks; then a Create card, and "Created. You can keep changing it."

**Left:** the arc the feature lists as shipped was built on the screens deleted in `793c876`, and none of it was rebuilt: *first sketch washes in → the name arrives → Create inks the face → points to Talk ("Say hello") → First words mark on the first real answer*. After Create the user stays on /new with one text line. There is no moment that hands the new soul over to its own page and its first talk. This one change is most of the missing 35 %.

## 5. Full UX prototype of the whole app (.app): Not done, 45 %

**Clickable on main:** home (UJ1), build and creation (UJ2), Talk on the agent page with "Where from" (part of UJ4-7), the Profile and DNA views (thin, see 1-2), Settings, and the .app installed from Start.

**Left:**
1. Know / Identity / Share-export (UJ8-11). These screens were deleted, and Columbo's ruling on which ones the MVP needs is in `updates/2026-11-27 REQUIREMENTS-AUDIT - OPEN/research-roadmap-columbo.md`.
2. Clickable mocks for the planned pillars: P6 zip export, P7 icon, P9 chat history, P11 characters.
3. The capability card at launch and the quality views (features 7-9).

## 6. Frontend: The Left Side: Not done, 85 %

**Done since the last audit:** F8 formatted replies; F10 one Create card from the server's ready flag (no word matching); F12/F13 "move outstanding files to knowledge" makes each file glow and fly into its section (browser check step 8); one sliding arrow in and out; a glass panel. F1-F7, F9 and F11 were already met.

**Left:**
1. **F14:** a barely noticeable chat with the built agent over its DNA, on the same screen, that shows when it uses a skill or RAG. Talk exists, but only on `/agents/:id` as a normal chat with a "Used ·" line and "Where from". It is not over the DNA and has no visual of skill or RAG use.
2. **F15:** the Sketcher "has access to all files": it can route them but can't open or read one when asked.
3. issues.txt BROWSER-CHECK ENV: left-side-check's WebKit pass is still blocked by browsers being closed on the shared Mac, so its newest steps have only been seen in Chrome.

## 7. P12 · Agent capability map: Not done, 55 %

**On main:** the backend is reviewed. One AI call writes good at / medium / not trained for and saves it in `capabilities.json`, marked stale when the sources change. The creator chat sees it, and a test proves the agent never does.

**Left:**
1. **A trigger:** build the map on its own when files land or change. Today only `POST …/capabilities/build` starts it, and nothing calls that. All 33 saved agents have `map: null`.
2. **UI:** show it to the user while they build ("as soon as the user uploads materials").
3. **The launch card** (Good at / Medium at / Not trained for) when the agent is created.
4. Use it in the Profile (feature 1, point 2).

## 8. Per-file quality & usefulness score: Not done, 55 %

**On main:** each file gets a structure score (plain code) and a usefulness score with a reason (AI, cached per file). Routes: `GET /api/agents/:id/quality` and `POST …/quality/build` (SSE). Tested.

**Left:**
1. **A trigger:** today only the POST starts it, and nothing calls that (the report is empty for every agent).
2. **UI:** a score and its reason next to each file, in the DNA "Quality" part and/or the creation screen's Knowledge list, so the user can keep or swap. The swap route already exists.

## 9. P10 · Learning insight & knowledge quality score: Not done, 50 %

**On main:** the same report adds learning progress (files, readable, learned, scored), a persona-capture rating (beliefs, voice, work, honesty, missing beliefs) and stale marks. The agent never sees it.

**Left:**
1. A trigger (shared with feature 8).
2. **UI:** show "what it learned from", the progress, and the persona rating with its missing beliefs, next to the P12 map (the feature says build the two together).
3. "Show learning progress" live while the build runs. The SSE progress exists, but nothing listens to it.

---

## The one move that clears the most

Features 7, 8 and 9 share one missing piece: **start the builds on their own** (after files are used, debounced, and again when they go stale), **then show the results on the agent page's Profile and DNA views.** That one job lifts five features at once (1, 2, 7, 8, 9). It needs no new backend, because the routes and saved files are already there. After it, the next biggest gain is the moment after Create in feature 4.
