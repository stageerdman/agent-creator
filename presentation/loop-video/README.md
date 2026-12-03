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
| `agent-creator_loop_poster_1080p.png` | Poster still: the face and the headline (t = 27.5 s) |

## The shots (v2, the calm cut)

Script: `updates/2026-12-01 PRESENTATION - OPEN/loop-video-script-v2.md`. One thing and one caption per shot;
every other bit of app text is hidden by **video-only CSS** that `scene.js` injects into the iframes (the real
app is not changed). Captions: 48 css (64 of 1080), weight 600, one baseline at y 679 css (905 of 1080).

| # | t (s) | What happens | Caption |
|---|---|---|---|
| 1 | 0–6 | Bare field with drifting fireflies. A folder labelled "Ines Duarte" slides in from the right, is dropped at the centre and opens into hundreds of fireflies that hang across the field. Menu, Sketcher and header hidden | Drop in a life's work. |
| 2 | 6–12 | No cut: every firefly rises and flies to the centre, where they form her face (`makeLook('Ines Duarte')`); it flashes once (~10.2 s) and settles lit. No other words | It learns how they think. |
| 3 | 12–19 | Match cut to the same face on the agent page. The question types into the Talk box: "They want my number first. Do I give it?"; the 8-word answer streams in: "Not yet. Let them say the first number." Name, profile/talk switch, capability map, placeholders and "← Agents" hidden | Talk to it. |
| 4 | 19–25 | Slow push from the answer down. "Where from" opens the passage "Whoever says the first number has drawn the map." and `lisbon-workshop-2019.txt`; the question fades out and the answer dims to 35 % | See exactly where it came from. |
| 5 | 25–30 | 400 ms fade to the bare field and the face alone; headline and "Agent Creator · for Mac"; the face loosens into the opening's drifters (frame 1799 flows into frame 0) | Drop in a life's work. Talk to it. |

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
PORT=3506 node check-text.mjs          # the only visible text at each shot's midpoint is what the script allows
node check-mov.mjs 3,9,15.5,22,27.5    # duration, frame count and stills from the rendered .mov
```

Then commit `out/agent-creator_loop_30s.mov` (the only file in `out/` that git keeps).

Notes: headless Chrome drops out every few hundred frames on this machine, so `render.mjs` reopens the tab
or browser and goes on from the same frame (frames don't depend on each other, so nothing changes).
`--from` / `--to` render a part; `--fps` changes the rate.

Reuse: the scene is the base for the other presentation pieces. Change the dummy data at the top of
`scene.js` and the timings in `camera()` / `renderA()` / `renderB()`.
