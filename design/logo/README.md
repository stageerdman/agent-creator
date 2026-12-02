# Agent Creator logo: hand-off

**The mark:** *the first light*. One gold firefly heart, with a life's work of pale lights gathered round it on the dark glade tile. No face, one colour (gold) plus moonlight.

See `preview.png` for every size on light and on dark.

## Files
| File | What it is |
|---|---|
| `agent-creator.svg` | Master, 1024 canvas on Apple's icon grid (tile 824, radius 185). Used for 128 px and up. |
| `src/agent-creator-16.svg` | Hand-drawn 16 px: heart and halo only, tile filled to 14 px, 1 px lit edge (#2E4237). |
| `src/agent-creator-32.svg` | Hand-drawn 32 px: heart and the 2 nearest lights. |
| `src/agent-creator-64.svg` | Hand-drawn 64 px: heart and the 3 nearest lights. |
| `agent-creator-mono.svg` | One colour, follows `currentColor`, no tile. For light or dark text, templates and docs. Heart solid, gathered lights at 40%. |
| `png/agent-creator-{16…1024}.png` | Exports. |
| `AgentCreator.icns` | macOS app icon. Every @2x slot uses the drawing of its own point size (16@2x is the 16 drawing at 32 px). |
| `preview.png` | Contact sheet: each size at actual pixels, 16 and 32 at 8x, and the mono mark, on #F5F5F7 and #1E1E1E. |
| `directions/` | The three directions and why B was picked. |

## Make it again
`design/logo/build.sh` (or `node design/logo/build.mjs`). It renders with `@resvg/resvg-js`, which build.sh fetches with `--no-save` if it's missing, writes the PNGs, the iconset in `.build/` (gitignored), the .icns and the preview. If `iconutil` is on the machine, build.sh re-packs the .icns with it. Edit the master for 128 px and up, and the `src/` drawings for the small sizes.

## Rules
- Gold #D8F26A (core #F6FFD6) is only for the heart. The gathered lights are #E6EEE8. Never add the topic hues: that would make the app look like one of its agents.
- 16 px is the heart alone. Don't add lights back at that size.
- No face, no rays, no sparkle, no mirror symmetry.

## For later (not in the icon)
**Answering flash:** in the About window the heart could pulse once, slowly (the firefly "answering" blink from the glade), when the window opens. This stays a motion idea only. The static icon never shows it.

## Note
The .icns in git was written by `build.mjs` in plain Node (PNG chunks icp4–ic14), because `iconutil` isn't allowed in this build environment. Running `build.sh` on a Mac re-packs it with `iconutil`.
