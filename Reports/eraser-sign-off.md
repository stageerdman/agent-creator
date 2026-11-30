# Eraser sign-off: Full UX prototype and Build an agent

Date: 30 Nov 2026 · Branch: studio/eraser-walk-the-prototype-and-build-an-a-9a352433

## What I walked

I walked every screen in the order a real user meets it. I read the UI code in `src/server/public/` and checked on a running server (port 3505) that each screen loads: `/`, `/new`, `/agents/home-01?demo=10`, `/settings`, `/api/agents` and `/delete-agent.js` all return 200.

1. **Home** (`agent-home.html`, `agent-list.js`, `export-import-mock.js`, `settings-corner.js`): search, `+` for a new agent, one quiet "Import an agent file" line at the end of the list, and the Settings corner (⌘, is its keyboard twin).
2. **Build an agent** (`new-agent.html`, `new-agent.js`, `creation-screen.js`, `left-side.js`, `home-button.js`, `dna-talk.js`): Select Folder or drop anywhere, files sort into System prompt / Knowledge / Skills, the Sketcher handle opens the glass panel, the Create card appears when the Sketcher says the agent is ready, Home button (Esc is its twin), and the F14 talk box over the field once the agent is created and the Sketcher is shut.
3. **Agent page** (`agent-page.html`, `agent-page.js`, `identity-view.js`, `share-view.js`, `chat-history-mock.js`, `delete-agent.js`, `dna-view.js`, `know-view.js`, `capability-view.js`): ← Agents, Share, Sketcher (top right), face → Identity (looks and traits), Profile | DNA switch, Talk with Past talks, and Delete last in DNA.
4. **Settings** (`settings.html`, `settings.js`): Sketcher instructions tab.

## Step count for the main path

Make an agent and talk to it: 1 `+` → 2 drop a folder (or Select Folder) → 3 talk with the Sketcher (as many turns as you need) → 4 Create → 5 type to the agent. That's five steps, and each one is needed. Drafts always open in the build screen (`agent-page.html:248`), so there's no wrong door.

## What I checked for doubles (one way each)

| Thing to do | The one way | Twin, not a double |
|---|---|---|
| New agent | Home `+` | — |
| Import | Home "Import an agent file" line | Hides while you search |
| Settings | Home corner | ⌘, |
| Open a section's text | Section icon (opens the editor popup) | The belt does something else: it shows that section's files |
| Remove a file | Remove on the file row, with Undo (no "are you sure?") | — |
| Open or shut the Sketcher | Handle (opens and shuts) | Esc stops a running answer first, then shuts the panel |
| Leave the build screen | Home button | Esc |
| Change a created agent | Agent page "Sketcher" link (the only `designHref` link) | — |
| Change the look | Tap the face → Identity (pick a look, Close) | Esc |
| Share or export | Share → Export | — |
| Delete | DNA → Delete, with a confirm | The confirm stays: deleting loses real data |

## Must-fix cuts

**None.** I found no screen with two ways to do the same thing, no clutter that confuses, and no magic that hides an action. So I changed no code. Making a cut just to show I did something would break the rule "never approve on a feeling", and it works the same the other way: I won't cut on a feeling either.

## Test result

`npm test`: 617 tests, **615 pass, 0 fail, 2 skipped**. That matches the baseline. (First I had to run `npm install`, because `unpdf` was missing from this checkout. That's the same fix Columbo used.)

## Later (left alone on purpose)

1. **Two places to talk to a created agent:** Talk on the agent page and the F14 box on `/new?agent=…`. They do different jobs: the F14 box is for trying the agent while you build (it lights up the sections it used), and the agent page is the real chat. F14 is a feature you asked for, so I kept it. Watch for: do turns from the F14 box land in the same talk book (P9) as the agent page's Talk? If not, the user will look for a chat they can't find. Make them one talk, or label the F14 box as a try-out.
2. **Past talks is still a mock** (`chat-history-mock.js`, with a preview mark), even though the server's talk book (P9) now exists. It needs wiring up, and that's not a cut.
3. **Identity says "not kept"** even though the server's `PUT /api/agents/:id/look` (P7, P11) now saves the look. Once it's wired up, remove the "not kept" mark.
4. **`#not-yet` line on the agent page** (`agent-page.html:205`): drafts are sent to the build screen before this line can show, so it only appears if the server's `isDraft` flag and the draft status disagree. It's a harmless safety net. Remove it once the server guarantees the two always agree.
5. **Import is still a mock** (P6 is waiting on the ethics decision).

## Verdict

**SIGNED OFF.** The main path is five steps, every action has exactly one way in (keyboard twins aside), the only confirm protects against data loss, and tests are green at 615 / 0 / 2. Nothing needed cutting. The later items above are wiring and watch items, not clutter.
