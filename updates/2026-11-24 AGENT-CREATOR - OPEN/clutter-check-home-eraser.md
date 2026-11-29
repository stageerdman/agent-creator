# Clutter check: one clean way back home (Eraser, 2026-11-29)

**Goal (user):** leave agent design and get back to Home without losing the agent.

**Verdict: APPROVED.** There is one way home and it saves a draft. Nothing needed removing.

## Every way home I looked for

Files checked: `src/server/public/new-agent.html`, `left-side.js`, `home-button.js`, `creation-screen.js`,
`file-intake.js`, `src/server/app.mjs`, and the Tauri shell (`src-tauri/src`, no native menu).

| # | Way home | Found? | Decision | Why |
|---|----------|--------|----------|-----|
| 1 | Quiet house button `#home`, top-left | Yes | **Keep** | It's the one visible way home. A click goes through `mountHome` → `POST /api/agents/:id/leave` → `/`. |
| 2 | Esc | Yes | **Keep** | It's the keyboard twin of #1 and calls the same `way.home()`, so it also saves. It doesn't fire while a dialog is open, while you're renaming (Esc only undoes the name), or while Sketcher is open (Esc closes the panel or stops a running turn first). |
| 3 | Logo or title link | No | n/a | The `#name` heading is for renaming. It isn't a link. |
| 4 | Back / Cancel / Close links | No | n/a | The only "Close" is the sheet dialog's button, which closes the sheet and stays on the page. |
| 5 | Breadcrumbs | No | n/a | None. |
| 6 | Left side / Sketcher panel | No | Not touched | The arrow handle only opens and closes the panel. The Sketcher's own close stays as it is. |
| 7 | Script navigation that skips `/leave` | No | n/a | The only `location.href =` is `mountHome`'s `go`. The one other navigation (a missing agent → reload `/new`) stays in design and doesn't go home. |
| 8 | Links inside Sketcher replies (markdown) | Yes | **Keep** | They open in a new tab (`target=_blank`), so they don't take you home. |

## Step count (going home)

1. Click the house icon (or press Esc). Done: the draft is saved and Home opens.

Current: 1. Target: 1.

## Clutter check on the button

- At rest it is faint: `opacity: .18`. It brightens and glows on hover and keyboard focus.
- It's hidden while Sketcher is open (`body.sketching #home { visibility: hidden }`), and the panel (z 4) covers it.
- It doesn't overlap other controls. It's a 40px box at 12/12 in the top-left. The Sketcher handle sits at the left middle, the menu on the right, the note at the bottom middle and the pick button in the center.

## Change made

- `home-button.test.mjs`: added *"one way home, no second one"*. It checks that the Home link is the only `<a>` in agent design, that there's no Back or Cancel control, that the loaded scripts never navigate, and that only one place leaves the page. A second way home would now fail the tests.
- Full suite: 441 tests, 439 pass, 0 fail, 2 skipped.

## Watch for later

- Any new link in agent design (help, docs) must not go to `/`. Otherwise this test will catch it.
- If a native app menu is added later, a "Home" item must call the same `way.home()`, not load `/` directly.
