# LAUNCH-GLASS sign-off (Eraser)

**Verdict: NOT SIGNED. Blocked on a permission, not on the work.**
Checked 2026-11-29 on main at `c065f9a`. Every check I can run passes. The two real-window checks (5 and 6) need screen pixels. macOS refuses to capture the screen for the studio's shell (`screencapture` reports "could not create image from display"), which means it has no Screen Recording permission. I won't approve a look I haven't seen.

## What main has
- `71a3450`: Columbo's left-side-check fix (no hang, and it retries when the browser is lost)
- `1daa273`: Jony's frosted glass, solid under Reduce Transparency, in the Mac app too
- `c065f9a`: my fix. The message ink in `#sketcher-log` went from .72 to .8. Under the new frost, left-side-check §11 had measured AA contrast at 3.88:1, below the 4.5:1 minimum. It now measures 4.6 to 4.73:1.

## Checks

| # | Check | Result |
|---|-------|--------|
| 1 | No `html`/`body` background outside `app-background.css`. `html.glass`, `GLASS_PAGE`, `.transparent(true)` and `.effects(glass())` are gone. | PASS (search: the only `html { background }` is in `app-background.css:6`) |
| 2 | `backdrop-filter` only on `#sketcher` | PASS (`new-agent.html:154`; solid `#18211C` at `:161-162`; `app.test.mjs:94` guards it) |
| 3 | Native window colour = first paint `#0B1410` | PASS (`main.rs:91` `Color(11,20,16)` = `--field`; Rust test `window_paints_the_one_shared_background`) |
| 4 | `npm test` | PASS: 419 tests, 417 pass, 0 fail, 2 skipped. `checks/left-side-check.cjs`: ALL PASS, no hang. |
| 5 | Start build + 3 cold launches, background never changes | Build PASS: Start built and installed `/Applications/Agent Creator.app` from `c065f9a`, and the app's own server (port 3517) serves a `/new` page byte-identical to `c065f9a`. 3 full quit-and-reopen cycles ran cleanly. **Visual: NOT SEEN**, because screen capture is blocked. |
| 6 | Glass over a busy /new, readable text, solid under Reduce Transparency, no black chat background, no shine behind Create | Code and browser checks PASS (left-side-check covers AA contrast, the solid fallback, no black background and no Create glow). **Real window: NOT SEEN**, same reason. |

## To finish
Someone gives the studio's shell Screen Recording permission (System Settings → Privacy & Security → Screen Recording), or someone with eyes on the Mac does checks 5 and 6. Then I re-run the cold launches (`.scratch/coldlaunch.cjs` captures frames from the first paint) and sign. If the glass doesn't read as glass in the real window, the only thing to tune is the gradient alphas (.11/.06/.05) in the `#sketcher` `@supports` rule.

Step count of what's left: 1 permission grant, then 1 re-run. Nothing in the flow needs redesign.
