# Feature visuals

One staged still per core feature (brief: `updates/2026-12-01 PRESENTATION - OPEN/features.md`).
Each scene is a small HTML page built from the app's real CSS values and modules in
`src/server/public` (askCard + BUILD_ASK, the Where from markup, the menu icons, Fireflies DNA via
makeLook / fills / layoutOf / topicColor), on made-up data for Ines Duarte. Rendered in headless
Chrome: 1440x900 css at 2x = **2880x1800 PNG** (16:10), plus a WebP (quality 92).

| File | Shows |
|---|---|
| `feature_01_one-drop_2x.png/.webp` | The moment after the drop: Ines Duarte's tilted folder, a stream of fireflies with three file names, splitting and landing in still roosts above **Instructions / Knowledge / Skills** (Knowledge fullest) |
| `feature_02_say-what-its-for_2x.png/.webp` | One Sketcher card: "Who will ask Ines, and when?" / "Me, before a deal.", the three parts with counts, and the one glowing **Build** button under them |
| `feature_03_their-exact-words_2x.png/.webp` | A quiet question ("They want to meet in the middle. Do I?"), Ines's answer, **Where from** open on `Negotiation Is a Conversation.pdf, p. 112`, the sentence underlined in firefly gold and joined by a thread |
| `feature_04_one-file_2x.png/.webp` | One file with Ines's Fireflies DNA as its emblem, the three parts tucked behind it like a deck, the last fireflies slipping in at the folded corner, labelled **Coming next** |

## Make them again

```
npm install --prefix presentation/features
node presentation/features/render.mjs        # all four
node presentation/features/render.mjs 2,3    # only some
```

Needs Google Chrome installed (Playwright's `channel: 'chrome'`). Uses PORT (default 3505) for a
local static server while rendering. `node presentation/features/serve.mjs` serves the scenes at
`/features/1-drop.html` … for a look in a browser.
