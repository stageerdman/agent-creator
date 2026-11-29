# Sketcher chat glass: what changed and what to look at (Jony, 2026-11-29)

**User goal:** see at a glance that the chat floats over the agent page, and read every word in it.
The audit (F6) found the glass hardly showed over the near-black /new page.

## Why it didn't read as glass
The panel was a *dark* tint (`rgba(12,14,10,.16)`) over a *dark* page, with a 32px blur.
Dark on dark looks like nothing, and 32px smeared the fireflies into mush.
Over a dark scene, glass reads by **light**: a pale frost that makes the pane a little lighter
than the page, a brighter edge, and the lights behind showing as soft glows.

## What changed (`src/server/public/new-agent.html`, `#sketcher`)
| | Before | After | Why |
|---|---|---|---|
| Fill | `rgba(12,14,10,.16)` | `rgba(12,14,10,.08)` + frost `linear-gradient(180deg, rgba(232,239,224,.11) → .06 at 30% → .05)` | A pale, even frost: the pane is visibly there, slightly brighter at the top like lit glass. It's even across the panel, so it never pools behind the box or the Create card. |
| Blur | `blur(32px) saturate(1.6)` | `blur(24px) saturate(1.8) brightness(1.25)` | Fireflies, cards and text behind stay placeable as soft glows (24px still softens a lit dot, as the test asks). The colour and brightness lift makes them glow through the frost. |
| Edge | border `.12`, inset top `.16` | border `rgba(232,239,224,.2)`, inset top rim `rgba(255,255,255,.3)`, faint inner line `.03`, shadow `0 16px 48px .55` | A thin light edge with a brighter top rim, so the pane never melts into the page. |
| No-blur fallback | `rgba(12,14,10,.92)` | solid `#18211C` | One solid surface for every no-glass case. |
| Reduce Transparency | `rgba(12,14,10,.94)`, blur still on | solid `#18211C`, `backdrop-filter: none`, no frost | A truly solid, readable surface. Also applies under `prefers-contrast: more` (Increase Contrast). |

Not changed: each message keeps its own dark ink (`--ink: rgba(6,9,6,.72)`), so body text keeps
AA contrast even over the brightest dot (white behind gives ink ≈ rgb(76,78,76): body text ≈ 7:1,
the dim 72% lines ≈ 4.5:1). The log has no fill (no black chat background), the box's halo is
its own (no shine behind Create), and `app-background.css` and the launch background are untouched.

## Reduce Transparency in the Mac app (new)
The Mac app runs on macOS WebKit, which **does not support** `prefers-reduced-transparency`
(WebKit bug 175497). So the media query alone would never fire in the real app.
`src-tauri/src/main.rs` now reads the Mac setting at launch
(`defaults read com.apple.universalaccess reduceTransparency`). When it's on, the shell injects a tiny
script that marks `<html data-reduce-transparency>` the moment the page's `<html>` exists, and
`html[data-reduce-transparency] #sketcher` makes the panel solid. It only adds an attribute, never a
background, so launch can't change or flick. Limit: the setting is read at launch, so toggling it
needs the app restarted.

## Tests and checks
- `npm test`: 419 tests, 417 pass, 0 fail, 2 skipped. `src/server/app.test.mjs` now also checks the frost and
  brightness lift, and that all three solid paths (media query, Increase Contrast, the shell's mark) come after the glass.
- `npm run test:shell`: 9 pass, including the new `reduce_transparency_reaches_the_chat_styles`.
- `checks/glass-look.cjs` (new): screenshots the open chat in Chrome and WebKit, as glass and with the shell's
  mark. All 4 pass. It needs `playwright-core` (`npm install --no-save playwright-core`).

## Eraser: what to look at in the real installed app
1. **Glass reads as glass:** open Sketcher on /new with a busy page behind it (dropped files and the likeness lit).
   The pane should be a little lighter than the page, have a thin light edge with a brighter top rim, and show
   the fireflies and cards behind it as soft glows, not as sharp shapes and not as nothing.
2. **Text:** message text, the dim "Sketching…" line, notes and lime links stay easy to read where the lit likeness is right behind them.
   The "Sketcher" title sits on bare glass with a soft shadow, so check it over the brightest spot.
3. **Reduce Transparency:** turn it on (System Settings → Accessibility → Display), **fully quit and reopen** the app.
   The panel should be solid `#18211C` with no blur, and the text should be readable. Turn it off and reopen: the glass is back.
4. **Old bugs:** no black box behind the messages. No white or lime shine behind or around the Create card or the
   box. The send dot still lands in the new message.
5. **Launch:** three cold launches. The background must never change. The shell only adds an attribute when Reduce Transparency is on, so try one launch with it on as well.
6. If the frost reads too strong or too faint in the real window, tune just the gradient alphas (`.11 / .06 / .05`)
   in `#sketcher`'s `@supports` rule. Leave the ink, blur floor (≥24px) and fill (≤.2) alone, because tests guard them.

---

# Earlier round (2026-11-28): one background, one glass

Kept for history. The chat numbers below (.16 fill, 32px blur, .92/.94 fills) are replaced by the section above.

- **One background:** `src/server/public/app-background.css` holds the only screen background (`--field: #0B1410`),
  linked first in the `<head>` of all three pages. The pages' own fields, the `html.glass` override and the body vignette
  are gone. The Mac window paints the same `#0B1410` with no vibrancy, so the first frame is the final one.
- **Only one glass:** `backdrop-filter` sits on `#sketcher` only. It was removed from the home search field and the
  Talk box. `#menu`, `#sheet::backdrop` and the row hover are plain translucent fills, not glass.
- **What to check then:** three cold opens, then go home → agent → /new and back. The colour should never change.
