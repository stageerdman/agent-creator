# Loop video: 55 s, seamless, 1080p (v4: famous minds first, then the life's work story)

The presentation's loop ("Drop in a life's work. Talk to it."). **v4** opens with three real famous faces,
each above the app's own Talk box (`Talk to Barack Obama`, `… Tony Robbins`, `… Warren Buffett`), hard cuts,
then a pull-back to four cards; the fourth is Ines's stage, and the camera pushes into it to start the v3 story.
The opening shows real photos only (free licences, `people/SOURCES.md`) and never puts words in their mouths.
Everything after it is invented: her talk and her folder are **designed scenes** drawn in `scene.js` (canvas
and HTML) with dummy content for an invented person, Ines Duarte. The Talk box, the drop, the field, the mark
and the chat are the app's **real pages and CSS** (`new-agent.html` and `agent-page.html`), driven frame by frame.

**Watch it:** open **`out/agent-creator_loop_55s.mov`** (QuickTime, Keynote, any player; set it to loop).
The older links **`out/agent-creator_loop_50s.mov`** and **`out/agent-creator_loop_30s.mov`** hold the same v4
video (identical bytes, so git keeps it once). **v3** (50 s, no opening) is kept as
**`out/agent-creator_loop_v3_50s.mov`**, **v2** (30 s calm cut) as **`out/agent-creator_loop_v2_30s.mov`**.
Those .mov files are kept in git; the app does not serve the video. The other files are made by `render.mjs`
and not committed.

| File (in `out/`) | What it is |
|---|---|
| `agent-creator_loop_55s.mov` | **The hand-off (v4).** H.264 in QuickTime .mov, 1920x1080, 60 fps, 55.0 s (3300 frames), no audio. Seamless: it fades to the field's dark at 54.8 s and frame 0 fades up from the same dark |
| `agent-creator_loop_50s.mov`, `…_30s.mov` | The same v4 file at the older paths, so existing links show the newest video |
| `agent-creator_loop_v3_50s.mov` | v3, the 50 s life's work story, as signed off |
| `agent-creator_loop_v2_30s.mov` | v2, the 30 s calm cut, as signed off |
| `agent-creator_loop_55s_1080p.mp4` | The v4 stream as MP4 (the .mov is a lossless remux of it) |
| `agent-creator_loop_55s_1080p.webm` | The same, in VP9 |
| `agent-creator_loop_poster_1080p.png` | Poster still: the mark, the headline and the credit line (t = 52.5 s) |

## The opening (v4, 0–7 s)

Script: `updates/2026-12-01 PRESENTATION - OPEN/loop-video-script-v4.md`.

| # | t (s) | What happens | Text |
|---|---|---|---|
| O1 | 0–1.8 | Obama's face (eyes on one line, toned, feathered into the field) above the real `#talk-box`; the caret blinks once | `Talk to Barack Obama` (placeholder) |
| O2 | 1.8–3.2 | Hard cut: Tony Robbins, same crop and box | `Talk to Tony Robbins` |
| O3 | 3.2–4.6 | Hard cut: Warren Buffett (stands in for Hormozi, who has no free photo) | `Talk to Warren Buffett` |
| O4 | 4.6–7 | Pull-back to a row of four cards, the three faces dim; the fourth is Ines's stage; push into it, which becomes v3 shot 1 | Anyone whose work you have. |

From 7 s the v3 story runs as below, every time + 5 s (shots 1 and 2 are 4 s each instead of 5). The end
card carries a small credit line: *Not affiliated with or endorsed by the people shown*, and each photo's author
and licence (`CREDIT` in `content.mjs`). It fades with the end card.

## The shots (v3, times in v3's own clock)

Script: `updates/2026-12-01 PRESENTATION - OPEN/loop-video-script-v3.md`. One thing and one caption per shot;
the app text a shot doesn't need is hidden by **video-only CSS** that `scene.js` injects into the iframes (the
real app is not changed). Captions: 48 css (64 of 1080), weight 600, one baseline at y 679 css (905 of 1080).
All words live in `content.mjs`, shared by the scene and the text check.

| # | t (s) | What happens | Caption |
|---|---|---|---|
| 1 | 0–5 | Her talk, drawn: a dark stage, a warm spotlight, Ines seen from behind on the right third (no face), a full hall in silhouette, a side screen with one warm firefly-coloured dot. A hand lifts, she turns a little. At 3.6 s it pauses: the picture holds and dims 10 %, a pause mark shows for 600 ms, the player bar reads `14:20` | Every talk. |
| 2 | 5–10 | Pull-back: the paused talk becomes one tile of a Finder-like window "Ines Duarte" with 42 tiles (stage and studio stills, microphones, three typographic covers *Let Them Go First* / *Slow Yes* / *Rooms We Leave*, documents, notebook scans). File names 13 px at 50 %. The window scrolls one row | Every book. Every note. |
| 3 | 10–15 | ⌘A: the selection ripples top left to bottom right (400 ms), the cursor grabs, the tiles fold into a stack with the badge `412`. The window and its desktop swipe away left as the app's field comes in; the drop at the centre (13.6 s) folds the stack into a soft knot of light | Drop in a life's work. |
| 4 | 15–19 | The knot bursts: 412 fireflies fly in three streams to three soft homes low in the field, each glowing as it fills. Labels `Instructions` · `Knowledge` · `Skills` (15 css = 20 of 1080, 45 %) | Every file finds its place. |
| 5 | 19–24 | Labels fade, the homes lift and spread, their fireflies fly in from every side and form her mark (`makeLook('Ines Duarte')`), one flash at 22.4 s | It learns how they think. |
| 6 | 24–31 | Match cut to the same mark on the agent page. "They want my number first. Do I give it?" types and is sent; "Not yet. Let them say the first number." streams; a closed Where from fades in | Talk to it. |
| 7 | 31–37 | Exchange 1 dims to 35 %. "The deal stalled. Should I push?" / "No. Slow down. A stall is where yes gets made." / closed Where from | It answers the way they would. |
| 8 | 37–45 | Exchange 1 scrolls out, exchange 2 dims. "They went silent on the call. Now what?" / "Don't fill it. The silence is doing the work." The cursor opens Where from (40.6 s): "[14:20] When they go quiet, don't rescue them. The silence is doing the work." from `The Quiet Number – Porto 2018.mp4`; the underline draws under the last sentence; the camera frames the passage | See exactly where it came from. |
| 9 | 45–50 | 400 ms fade to the bare field and the mark alone; headline and "Agent Creator · for Mac". At 48 s the mark's fireflies drift outward into the dark by 49.8 s; frame 0 fades up from that dark (0–0.3 s) | Drop in a life's work. Talk to it. |

**The cite is what the app shows.** For a transcribed talk the app cites the original file: the talk's
transcript is keyed by its source path (`src/creator/talkPrompt.mjs`, `excerpts[].file`), and the transcript
keeps one `[mm:ss]` per paragraph, so the passage starts with `[14:20]`. The other two answers carry their
real Where from DOM too (closed): `lisbon-workshop-2019.txt` and `Slow Yes.pdf`.

## How it works

- `serve.mjs`: a static server. `/` serves `src/server/public` (with the two pages' boot script stripped);
  `/loop/…` serves this folder.
- `scene.html` + `scene.js`: the drawn talk and folder, and both app pages in iframes. `window.renderAt(t)` sets
  the whole scene at `t` seconds as a **pure function of t**: the talk picture, the folder (scroll, selection,
  fold), the DOM of the chat, the cameras (CSS zoom per layer), the fireflies (the app's `flightAt`) and the mark
  (the app's `makeLook` / `layoutOf` / `flash`, drawn with the logo's sprite). Open `/loop/scene.html?t=12.3`
  to look at one moment.
- `render.mjs`: headless Chrome (playwright-core, your installed Chrome) at 1440x810 css × 4/3 = 1920x1080.
  It screenshots every frame and pipes it to ffmpeg (ffmpeg-static), libx264 crf 18, then remuxes the MP4
  to the .mov, copies it to the old link and makes the WebM and the poster.

## Run it

```sh
cd presentation/loop-video
npm install
node render.mjs --frames=2.5,7.5,42    # check stills -> out/check/
node render.mjs                        # the full loop -> out/ (about 15-20 min)
PORT=3506 node check-text.mjs          # the only visible text at each shot's midpoint is what the script allows
node check-mov.mjs 0.15,0.9,2.5,3.9,5.8,9,13,17.5,22,26.5,32.5,39,47,52.5,54.9   # duration, frame count and stills from the .mov
```

Then commit the three `.mov` files in `out/` (the only files there that git keeps).

Notes: headless Chrome sometimes drops out on this machine, so `render.mjs` reopens the tab or browser and goes
on from the same frame (frames don't depend on each other, so nothing changes). The desktop behind the
folder is never zoomed, and in shot 1 only the talk's tile is drawn, so no layer grows to many thousand px.
`--from` / `--to` render a part; `--fps` changes the rate.
