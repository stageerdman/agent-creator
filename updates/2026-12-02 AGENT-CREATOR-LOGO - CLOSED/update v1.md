# AGENT-CREATOR-LOGO: the app's own mark, v1

Columbo (Magic UX captain), 2026-12-02.

## Goal

A logo for **Agent Creator** itself that belongs to our world: the dark field,
the firefly light, an abstract likeness (never a face), and calm restraint.
It must read as one shape at 16 px and feel at home next to Apple's own app
icons in the Dock.

**Why now:** `src-tauri/tauri.conf.json` already asks for `icons/icon.png` and
`icons/icon.icns`, but no icon files are in git. The Mac app has no mark of its
own yet.

**Out of scope:** each agent's own emblem (Fireflies DNA, `fireflies-dna.js`)
stays as it is. Wiring the new icon into `src-tauri/icons/` and rebuilding the
Mac app is a follow-up for the native-shell owner. This update only hands over
the files.

## Order of work

research (Columbo) → magic (Merlin) → directions and pick (Jony) → strip down
and sign-off (Eraser) → export, commit and push. Same order as every Magic UX
update (`principles/magic-ux/design-rules.md`).

## Phases

| # | Phase | Owner | Makes | Done when |
|---|---|---|---|---|
| 1 | **Research** | Columbo | `Reports/agent-creator-logo-research.md`: where people meet the logo (scored), what the mark says in one breath, what the eye expects, the watch-out list, and the app's visual facts (hex codes, font, how the glow and the likeness are drawn) | The report and this roadmap are committed and pushed. ✅ |
| 2 | **Magic idea** | Merlin | `design/logo/magic.md`: one idea only (the bit of magic that makes the mark ours), how it looks when still, an optional tiny moment that never has to play, and 2–3 name or meaning notes | One idea, not a menu. It survives at 16 px or drops away cleanly, and Jony can draw it without asking. |
| 3 | **Directions and pick** | Jony | `design/logo/directions/` with 2–3 SVG directions, plus `directions.md` with a short why for each, the pick and the reason. Then the master `design/logo/agent-creator.svg` (plus `agent-creator-mono.svg` if light and dark need it) | Every direction uses the palette, the firefly light and an abstract likeness. The pick is named, with one reason. The master SVG exists. |
| 4 | **Strip down and sign-off** | Eraser | `design/logo/review/eraser.md`: what was cut and why. Edits to `agent-creator.svg` if something has to go | 16 px and 32 px read on light and on dark. No face, no stray glow or dots, no gradient that turns to mud. Colours match the app palette. The review says **signed off**. |
| 5 | **Export, commit and push** | Jony (build), Eraser (re-run after cuts) | `design/logo/png/agent-creator-{16,32,64,128,256,512,1024}.png`, `AgentCreator.icns` (from an `.iconset` with the @2x sizes, via `iconutil`), `build.sh` that remakes them all, `preview.png` contact sheet (every size on light and dark), and the hand-off in `design/logo/README.md` | `build.sh` runs clean from scratch and remakes every file. `.icns` opens in Finder Quick Look. Everything is committed and pushed, and Eraser flips this folder to `- CLOSED`. |

## Status

- [x] Phase 1: research (`Reports/agent-creator-logo-research.md`)
- [x] Phase 2: magic idea (`design/logo/magic.md`): "the first light"
- [x] Phase 3: directions and pick (`design/logo/directions/`, `agent-creator.svg`): B, moonlit gathering
- [x] Phase 4: strip down and sign-off (`design/logo/review/eraser.md`): signed off at integration by Columbo with Eraser's checklist, nothing cut
- [x] Phase 5: export (SVG, PNG 16–1024, `.icns`, `preview.png`), rebuild checked to be byte-identical, committed and pushed

**Closed 2026-12-02.** Next (not part of this update): copy `png/agent-creator-1024.png` and `AgentCreator.icns` into `src-tauri/icons/` and rebuild the Mac app. That belongs to the native-shell owner.

## Decisions so far

- The app mark must **not** look like an agent's Fireflies DNA cluster. The DNA
  is every agent's own emblem (Home list, agent page, the one-file still). If the
  app icon is also a loose cluster of coloured dots, people can't tell "the app"
  from "one of my agents". Reasons in the report, §5.
- The palette, font and glow come from the app as it is. No new colours.
