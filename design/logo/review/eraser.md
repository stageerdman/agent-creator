# Strip-down and sign-off

Eraser's review was blocked because Jony's files hadn't landed yet. Columbo (captain) did this review at integration, using Eraser's checklist from the roadmap (phase 4).

## Checked
- **16 px:** only the heart and its halo, on a full tile with a 1 px lit edge. It reads as one gold point on light (#F5F5F7) and on dark (#1E1E1E). ✅
- **32 px:** the heart plus its 2 nearest lights. The pale lights stay apart from the heart and don't blur into mud. ✅
- **No face, no rays, no sparkle, no mirror symmetry.** ✅
- **Colours:** gold #D8F26A (core #F6FFD6), moonlight #E6EEE8, and the glade field #17251D to #0B1410. All of them come from the app, and none of the topic hues are used. ✅
- **Gradients:** the field only goes from dark to darker, the halo fades out before the tile edge, and nothing turns grey or muddy at 64 or 128 px. ✅
- **Can't be mistaken for an agent's Fireflies DNA:** it has one hue and no coloured cluster. ✅
- **Rebuild:** `node design/logo/build.mjs` runs clean from scratch and makes byte-identical PNGs, `.icns` and `preview.png`. ✅

## Cut
Nothing. The small sizes already drop the lights one by one (16: none, 32: two, 64: three, 128 and up: six). That is the strip-down. Removing anything more from the large master would turn it into direction C, which was rejected for good reason.

## Left as is, on purpose
- The soft drop shadow under the tile stays in the artwork, because the macOS icon grid expects it.
- The `.icns` was packed in plain Node, because `iconutil` isn't allowed here. Running `build.sh` on a Mac re-packs it.

**Signed off.**
