# Agent page — spec

Where `design/profile-dna-switch.md` differs from this file, it wins.

> **Replaced in part by `design/one-card-build.md`** (2026-12-01): the switch is now `Profile | DNA | Chat` and the talk
> lives only in the Chat tab (§4, §6); Profile lines have no `· from …` and rows have no hints (§5); the Draft line and
> `Create` (§6, §10). Where they differ, `one-card-build.md` wins.

Files: `src/server/public/agent-page.html`, `agent-page.js`, tests in `agent-page.test.mjs`, browser check `checks/agent-page-check.cjs`.

## User goal
"I made an agent. Now I want to **use** it, see **who it is** and **what it's made of**, and **go back to change it**."
Ties to user-model goals 2 (see what it took) and 4 (adjust it), and the new goal: talk to it.

## What was removed, and why
- **Word-matched Keep button** in the left-side chat. It appeared when Sketcher's reply *sounded* finished. Replaced by one **Create** button driven by the server's `ready` flag (event `ready` or `done.ready`). One signal, one button.
- **A second edit path.** The page has one way back into the build screen: **Sketcher**, top right (it was called Edit). The draft line points at it instead of adding its own button.
- **Talk for drafts.** A draft has nothing finished to talk to; it gets one plain line instead of a box that fails.
- **Legends and counts** on Profile. Three words, nothing else.

## Flow
Home → agent card → agent page (Profile shown) → type in the box, Enter → answer streams in, a quiet `Used · …` line under it.
Sketcher (top right) → `/new?agent=<id>` → build screen with that agent.

## Layout (top to bottom)
1. Back (top left), **Sketcher** (top right; hidden in demo).
2. Face (the agent's logo), name, description.
3. Switch: **Profile | DNA** (tabs; arrow keys move between them).
4. Profile: `Good at` · `Medium` · `Not trained for`, from the real capability map (P12,
   `GET /api/agents/:id/capabilities`; drawn by `capability-view.js`).
   - Each row has a quiet hint about the material: "plenty in the material" · "some in the material" · "not in the material yet".
   - Each line names the files it rests on: `Tax returns · from tax.md, rates.pdf`.
   - An empty row: "Nothing here yet." (Not trained for: "Nothing missing that we know of.").
   - Map stale or missing → the page starts the build itself and shows "Mapping what [Name] will be good at…" above the rows until it lands. A failed build keeps the old map.
   - Plain: no colour, no motion.
5. DNA, in this order: **Instructions** (markdown) → **Skills** (only if any) → **Made from** (DNA files not in Knowledge) → **RAG files** (Knowledge) → **Quality** (drawn by `quality-view.js`). A file shows in one list only.
6. Talk (the primary action): log + one text box. Enter sends, Shift+Enter is a new line.

> Items 3, 4 (hints and `· from` lines) and 6: replaced by `design/one-card-build.md` §4–§6 (Chat tab, no source notes).

## States
| State | What shows |
|---|---|
| Loading | Header only; views hidden until the agent is read. |
| Missing (404) | "This agent isn't here" / "It may have been removed." |
| Error | "Couldn't open this agent" / "Go back and try again." |
| Draft | Profile/DNA + "Not created yet. Open the Sketcher to finish, then talk to it here." No talk box. |
| Created | Profile/DNA + talk box, earlier turns (`a.talk`) shown. |
| Answer streaming | Reply bubble shows "…", then markdown as it arrives. |
| Talk error | Your words go back in the box; "It couldn't answer. Press Enter to try again." Typing hides it. |
| Demo (`?demo=n`) | Mock row; no Sketcher, no Talk, no draft line. |
| Empty parts | Each says so: "Nothing yet", "No instructions yet", "No files yet", "None in Knowledge". |

## Backend it reads (Uncle Bob's part; shapes assumed)
- `GET /api/agents/:id` → agent with `draft.status` (`'saved'` = created), `dna[]`, `talk[]` (`{who, text, used}`).
- `GET /api/agents/:id/system-prompt` → `{text}`; `/sections/knowledge/files` → `[{name, path, state}]`; `/skills` → `{skills:[{name, fileCount}]}`.
- `POST /api/agents/:id/talk {message}` → SSE `delta {text}` … `done {say, used:[{kind:'skill'|'file', name}]}` or `error {error}`.

## Accessibility
Tabs use `role=tablist/tab/tabpanel` with roving tabindex. Talk log is `aria-live=polite`; the error is `role=alert`. Text box has a label. All text meets contrast on the dark glass.

## E4 (Knowledge turns bright only when embedded)
The embedded event doesn't exist yet (Columbo's RAG plan, slot 1, Uncle Bob), so a Knowledge file still turns bright on processed; E4 waits for it.
