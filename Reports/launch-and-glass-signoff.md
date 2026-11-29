# LAUNCH-GLASS sign-off (Eraser)

**Verdict: RETURNED. Glass FAILS and the send firefly FAILS in the real app.**
Checked 2026-11-29 on main at `c065f9a`, the build Start installed. The user tried this build:
- **Glass:** the Sketcher chat is solid green. Nothing shows through it.
- **Firefly:** the send firefly doesn't fly straight to where the new message appears.

The browser checks pass, but the real window doesn't match them. So passing browser checks are not enough to prove either fix. Rauno fixes both next, and I sign off his work after.

**Lead for the glass (please verify, don't trust it):** "Solid green" is `#18211C`, the solid fallback. In the app that colour should only show when Reduce Transparency or Increase Contrast is on, and both are off on this Mac (`reduceTransparency` = 0, `increaseContrast` unset). In the installed app's WebKit, then, either the `@supports` glass block at `new-agent.html:153-156` isn't applying, or the fallback is winning another way. Check the computed `#sketcher` style inside the real app, not in Playwright.

**My own limit:** the studio's shell has no Screen Recording permission. `screencapture` says "could not create image from display", so I can't see real-window pixels myself. The next real-window sign-off needs that permission or a person's eyes.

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
| 6 | Glass over a busy /new, readable text, solid under Reduce Transparency, no black chat background, no shine behind Create | **FAIL in the real app.** The user saw a solid green panel with nothing showing through. Browser checks pass, so they don't catch this. |
| 7 | Send firefly lands in the new message | **FAIL in the real app.** The user saw it not fly straight to where the new message appears. |

## To finish
1. Rauno fixes the glass and the firefly in the real installed app.
2. Start rebuilds from main.
3. Real-window check, by me with Screen Recording permission or by a person: 3 cold launches (`.scratch/coldlaunch.cjs` captures frames from the first paint), glass over a busy /new, Reduce Transparency solid, firefly path.
4. I sign.
