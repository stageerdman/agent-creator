# Feature visuals

One staged still per core feature (brief: `updates/2026-12-01 PRESENTATION - OPEN/features.md`).
Each scene is a small HTML page built from the app's real CSS values and modules in
`src/server/public` (askCard + BUILD_ASK, the Where from markup, the menu icons, Fireflies DNA via
makeLook / fills / layoutOf / topicColor), on made-up data for Ines Duarte. Rendered in headless
Chrome: 1440x900 css at 2x = **2880x1800 PNG** (16:10), plus a WebP (quality 92).

| File | Shows |
|---|---|
| `feature_01_one-drop_2x.png/.webp` | The moment after the drop: a tilted folder, a stream of fireflies with three file names, splitting into lit **Instructions / Knowledge / Skills** |
| `feature_02_say-what-its-for_2x.png/.webp` | One Sketcher card: "Who will ask Ines, and when?" / "Me, before a deal.", the three parts with counts, the real Build card and its glowing **Build** button |
| `feature_03_their-exact-words_2x.png/.webp` | Ines's Talk answer, **Where from** open on `Negotiation Is a Conversation.pdf, p. 112`, the sentence underlined in firefly gold and joined by a thread; quiet **Good at · Medium · Not trained for** chips |
| `feature_04_one-file_2x.png/.webp` | The three parts folding into one file with Ines's Fireflies DNA as its emblem, labelled **Coming next** |

## Make them again

```
npm install --prefix presentation/features
node presentation/features/render.mjs        # all four
node presentation/features/render.mjs 2,3    # only some
```

Needs Google Chrome installed (Playwright's `channel: 'chrome'`). Uses PORT (default 3505) for a
local static server while rendering. `node presentation/features/serve.mjs` serves the scenes at
`/features/1-drop.html` … for a look in a browser.
