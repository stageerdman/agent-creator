# Loop video: 30 s, seamless, 1080p

The presentation's loop ("Drop in a life's work. Talk to it."). It is rendered from the app's **real pages**
(`new-agent.html` and `agent-page.html`, their real CSS and modules), driven frame by frame on dummy data
(Ines Duarte, a negotiation coach, with 412 files). None of it is drawn by hand.

**Watch it:** open **`out/agent-creator_loop_30s.mov`** (QuickTime, Keynote, any player; set it to loop).
That file is the hand-off and is kept in git; the app does not serve the video. The other files are made
next to it by `render.mjs` and are not committed.

| File (in `out/`) | What it is |
|---|---|
| `agent-creator_loop_30s.mov` | **The hand-off.** H.264 in QuickTime .mov, 1920x1080, 60 fps, 30.0 s, no audio. Seamless: the last frame flows into the first |
| `agent-creator_loop_30s_1080p.mp4` | The same stream as MP4 (the .mov is a lossless remux of it) |
| `agent-creator_loop_30s_1080p.webm` | The same, in VP9 |
| `agent-creator_loop_poster_1080p.png` | Poster still: the face and the headline (t = 29 s) |

## The shots

| t (s) | Page | What happens |
|---|---|---|
| 0–3 | new agent | Bare field, 24 drifting fireflies. A Finder folder "Ines Duarte · 412" is dragged in and dropped near the centre, and 412 fireflies spill out across the whole frame. Title "Drop in a life's work." |
| 3–6.5 | Sketcher, menu | Close-up: "She coaches negotiation…" is typed and the Sketcher replies. Cut to the menu: the name lands and lights up |
| 6.5–10.5 | wide | 397 fireflies fly to Instructions / Knowledge / Skills, the counts tick, and 15 unused files stay in the field |
| 10.5–13 | Build card | Macro shot on the real Build card, fitted and centred (the Sketcher is widened so no line wraps; it narrows back to 480 at the press, 12.32 s); the cursor presses Build, which leaves "Started 09:41 · 397 files" |
| 13–17 | wide | The run line ("Transcribing … on this Mac", "Writing Knowledge", "Built") with every firefly lighting up as its file is written. Title "Built on your Mac." |
| 17–19.5 | field | Opens on bare field (the menu is fully out of frame). The agent's face (24 dots, the logo maths, its own look from its name) lands and flashes |
| 19.5–21.5 | agent page | Match cut to the same face as the page logo; the capability rows type in |
| 21.5–25.5 | talk | "They want my number first. Do I give it?" gets an answer, with "First words" lighting up. Title "Talk to it." on the same line as the other titles, the Talk box above it and "← Agents" out of frame |
| 25.5–28 | Where from | The cursor opens "Where from"; a cut-in punch on the passage and `workshops/lisbon-workshop-2019.txt` (2.45x pushing to 2.52x), the tagline fully out of frame |
| 28–30 | end card | "Drop in a life's work. Talk to it." / "Agent Creator · for Mac"; the face drifts apart into the opening's 24 fireflies |

## How it works

- `serve.mjs`: a static server. `/` serves `src/server/public` (with the two pages' boot script stripped);
  `/loop/…` serves this folder.
- `scene.html` + `scene.js`: both pages run in iframes. `window.renderAt(t)` sets the whole scene at
  `t` seconds as a **pure function of t**: the DOM state (messages, Build card, run line, section lines),
  the camera (CSS zoom per iframe), the fireflies (the app's own `wanderAt`, `flightAt`, `flyerAlpha`)
  and the face (the app's `makeLook` / `layoutOf` / `flash`, drawn with the logo's sprite). Open
  `/loop/scene.html?t=12.3` to look at one moment.
- `render.mjs`: headless Chrome (playwright-core, your installed Chrome) at 1440x810 css × 4/3 = 1920x1080.
  It screenshots every frame and pipes it to ffmpeg (ffmpeg-static), libx264 crf 18, then remuxes the MP4
  to the .mov and makes the WebM and the poster.

## Run it

```sh
cd presentation/loop-video
npm install
node render.mjs --frames=4,12.2,27.6   # check stills -> out/check/
node render.mjs                        # the full loop -> out/ (about 8-10 min)
```

Then commit `out/agent-creator_loop_30s.mov` (the only file in `out/` that git keeps).

Notes: headless Chrome drops out every few hundred frames on this machine, so `render.mjs` reopens the tab
or browser and goes on from the same frame (frames don't depend on each other, so nothing changes).
`--from` / `--to` render a part; `--fps` changes the rate.

Reuse: the scene is the base for the other presentation pieces. Change the dummy data at the top of
`scene.js` and the timings in `camera()` / `renderA()` / `renderB()`.
