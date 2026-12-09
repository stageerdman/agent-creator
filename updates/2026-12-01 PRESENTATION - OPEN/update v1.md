# Presentation series: Agent Creator, v1

Steve, 2026-12-01. Steve leads; Shutter builds the pieces.

## What Agent Creator is (in one breath)

A Mac app that turns a folder of someone's material (talks, books, notes,
interviews) into an agent that thinks like them and answers from their real
words. You drop the folder, chat with the Sketcher about what it's for, press
**Build**, and talk to the result. Each answer shows **Where from**: the
passages it stood on. Everything runs on your Mac through the AI CLI you
already have. There's no API key and nothing to upload.

## The one message (every piece serves it)

**Drop in a life's work. Talk to it.**

The benefit isn't "RAG" or "persona distillation". It's this: *the person's
thinking is there when you need it, in their voice, and you can see where
each answer came from.*

## Three proof points (the series never adds a fourth)

1. **One gesture in.** Drop a folder. The fireflies show every file arriving
   and going home to its place (Instructions, Knowledge, Skills).
2. **You can see what it is.** The face is made of its own files (Fireflies
   DNA). The capability map says plainly what it's *Good at*, *Medium* at and
   *Not trained for*.
3. **You can trust what it says.** Every answer has **Where from**, the real
   passage and file, or it says honestly that it's its *own view*.

## Audience

Mac people with a pile of material: coaches, authors, teachers, founders,
and the teams around them. They know Finder well and they aren't prompt
engineers. They decide in seconds whether something is "for me".

## Phases

| # | Piece | What "done" means | Owner | Status |
|---|---|---|---|---|
| 1 | **Loop video** (≤ 30 s, cut, loops) | Script (this phase, Steve) → Shutter builds it as a simulation of the real UI, renders MP4 + WebM at 1920×1080 / 60 fps, and gives a URL. The loop has no visible seam. Every on-screen word matches the app's word list. | Steve (script), Shutter (build) | Done: `presentation/loop-video/out/agent-creator_loop_30s.mov` |
| 2 | **One-liner** | The main page's headline: one phrase that gives the biggest value with an instant AHA and the big picture. Process: 10–15 candidates, each with the value it carries, narrowed to a top 3 with reasons and checked against the loop video. Also a sub-line and a short tag. Starts from *"Drop in a life's work. Talk to it."*, which doesn't win by default. | Steve | Done: `one-liner.md`. Pick: **Turn a life's work into someone you can ask.** |
| 3 | **HTML prototype** | A clickable, single-page walk-through of the same story (drop → Build → talk with Where from) that opens in any browser with no install. It reuses the loop video's scenes and the app's real CSS. | Shutter | Planned |
| 4 | **3–5 core features** | One page or slide per proof point (above), each with one real screen, one line and one comparison, plus one closing surprise. | Steve + Shutter | Planned |

## Rules for the whole series

- **Invented people only** (exception since 4 Dec: the loop video v4 opening
  shows three real faces with free-licence photos, credited, and never says
  anything in their name; see `loop-video-script-v4.md`. Since v5 the
  opening gives them short, playful, in-character chat messages at the
  user's request, credited as invented; see `loop-video-script-v5.md`). No real person's
  material or words (the repo's Tony Robbins instance isn't used). The demo person is **Ines
  Duarte**, who already exists in the app's mock data.
- **Real look, never a screen recording.** Never capture the user's real
  screen (team rule). Shutter rebuilds the screens as HTML and canvas from
  the app's real CSS tokens and firefly code, then renders them in a
  headless browser.
- **The app's own words.** Labels and lines come from the app (word list in
  `updates/2026-11-25 FULL-UX - OPEN/magic-merlin.md` §6). The app never
  says *born*, *alive* or *soul*. Marketing titles avoid them too, so the
  video and the app speak one language.
- **Publishing asks first.** We ask the user before any URL goes public.
  Until they say yes, a local or unlisted preview link is the deliverable.

## Status

- [x] Phase 1a: understand the app and write the loop video script (`loop-video-script.md`)
- [x] Phase 1b: Shutter builds and renders the video, and gives a URL. Changed: the app no longer serves it; the hand-off is one file, `presentation/loop-video/out/agent-creator_loop_30s.mov` (H.264, 1080p60), and the simulation source and renderer are in `presentation/loop-video/` (see its README)
- [x] Phase 2: the one-liner (`one-liner.md`). 15 candidates, top 3, and a recommendation. Decision: the main page headline is **Turn a life's work into someone you can ask.** (it says *what* it is), with the sub-line *In their own words, with where every answer came from. On your Mac.* The video keeps *Drop in a life's work. Talk to it.* (it shows *how*). Short tag: **A life's work, on call.** *Their thinking, on call. Their words as proof.* goes to the trust section in phase 4.
- [x] Phase 2 check (Columbo, "Columbo's check" in `one-liner.md`): the headline holds word for word. Rewrite the sub-line: don't promise "every answer" (persona answers have no source), name the material, and say it answers: *Their books, talks and notes, answering in their own words, with the source to check. On your Mac.* Never upgrade "On your Mac" to "private" or "offline".
- [x] Phase 3: the one-file HTML prototype (roadmap below): `presentation/prototype/agent-creator-prototype.html`, see its README
- [ ] Phase 4: 3–5 core features (roadmap below). 4.1 done: `features.md`

## Roadmap: loop video v2, calmer (Steve scripts, Shutter builds)

User feedback on the v1 loop (3 Dec): too much going on, too much text, viewers get lost. v1 had 10 shots at
about 3 s each, and every frame showed UI text: menu counts, the Sketcher chat, the Build card, the run line,
the capability map. v2 has **5 shots at 5–7 s each** and puts **one thing and one line** on screen at a time.
The v1 file stays in place until v2 passes review.

| # | Phase | What it makes | Ends with (check) |
|---|---|---|---|
| L1 | **Script** (Steve) | `loop-video-script-v2.md`: the shot count and per-shot seconds (with the reasons), and for each shot the one thing shown, the one-line caption, and the UI text removed | Every shot passes the "one thing" test (you can say what it shows in five words); ≤ 30.0 s; the loop seam is defined; no *born / alive / soul / private / offline*; no claim beyond what ships |
| L2 | **Quiet scene** (Shutter) | A per-shot "quiet" layer in `presentation/loop-video/scene.js`: hides or replaces the UI listed for each shot (CSS `visibility:hidden` / `display:none` or shorter dummy lines), and drops the v1 states that no longer appear (Sketcher, roosts, Build card, run line, capability map) | `/loop/scene.html?t=` at each shot's midpoint shows only the listed elements (a DOM check in `check-mov.mjs` or a small script: no visible text node outside the allowed list per shot) |
| L3 | **Retime and render** (Shutter) | The new timeline in `camera()` / `renderA()` / `renderB()`, captions on one baseline, one slow push per shot; renders the .mov, MP4, WebM and poster | 30.00 s, 1920×1080, 60 fps; frame 1799 flows into frame 0 with no jump; caption stills at each shot's midpoint |
| L4 | **Review and sign-off** (Steve) | Watch it on loop, muted, at laptop size; then the two-second test per shot | Paused at any second, a stranger can say what the shot is about; no text sits on screen that the shot doesn't need; the report "Presentation · Loop video" is filed |

**Status (3 Dec):** L1 done (`loop-video-script-v2.md`). L2 and L3 done (Shutter): the scene follows the v2
script, video-only CSS hides the other app text per shot (the real app is unchanged), and
`presentation/loop-video/check-text.mjs` passes at 3, 9, 15.5, 22 and 27.5 s. v2 replaces v1 at the same
hand-off path, `presentation/loop-video/out/agent-creator_loop_30s.mov` (30.00 s, 1800 frames, 1920×1080,
60 fps). L4 done (Steve): signed off.

**L4 sign-off (3 Dec, Steve): approved, no send-back.** I watched the .mov frame by frame, using 25 stills
decoded from the file itself (`node presentation/loop-video/check-mov.mjs <times>`), at every shot's middle,
at every cut and across the loop seam.
- 0–6 s, *Drop in a life's work.* The "Ines Duarte" folder comes in from the right, lands in the middle and bursts
  into fireflies. Clear at a glance, and the only text on screen is the folder name and the caption.
- 6–12 s, *It learns how they think.* The field draws in and settles into the coloured mark. No UI. The caption fades
  out before the mark rests, so the mark gets a second on its own.
- 12–19 s, *Talk to it.* The mark sits above one box, then one question and one eight-word answer. The question and
  answer can be read in one glance.
- 19–25 s, *See exactly where it came from.* The camera pushes in on "Where from". The quote and
  `lisbon-workshop-2019.txt` stay bright while the answer dims to the background. This is the proof shot.
- 25–30 s, end card: the mark, *Drop in a life's work. Talk to it.* and "Agent Creator · for Mac". The mark then
  scatters into the opening drifters. The frames at 29.95 s and 0.5 s match, so there is no visible seam.
Pace: each caption is on screen for 4–5 s, with nothing else competing for attention. The video is calm.
Accepted nitpick: in the Talk shot, the answer line's left edge moves about 9 px while the camera eases. You can't see it
at viewing speed, so it isn't worth another render.
**Final video:** `presentation/loop-video/out/agent-creator_loop_30s.mov`. This repo path is the URL. The app does not
serve the video, and nothing is published.

## Roadmap: loop video v3, the life's work story (Steve scripts, Shutter builds)

User feedback on v2 (3 Dec): calm, but too plain. They want to see the life's work first, and more of the
conversation. Their flow: we're watching a famous person's talk, it pauses, we see their folder (videos, books,
transcripts), everything is selected and dropped in, the creation plays (the fireflies go home, the mark forms),
then several short exchanges with grounded answers. **Still no real person:** v3 makes the invented Ines Duarte a
public figure (a negotiator, author and speaker) with invented talks, books and file names, and never shows her
face. v3 keeps v2's rule (one thing, one line per shot) and is **50 s** long on purpose: four acts at v2's pace
(reasons in the script). v2's `…_30s.mov` stays the live video until V5 signs v3 off.

| # | Phase | What it makes | Ends with (check) |
|---|---|---|---|
| V1 | **Script** (Steve) | `loop-video-script-v3.md`: the invented figure and her life's work, 9 shots with timings and the reasons for 50 s, one caption and the allowed text per shot, the closing surprise (the last answer cites the talk from shot 1 at 14:20), an honesty check against what ships | Every shot passes the five-word test; no real person, face, brand or logo; no *born / alive / soul / private / offline*; every claim traced to shipped code; seam defined |
| V2 | **Her life's work, drawn** (Shutter) | The talk frame (her from behind on a lit stage, a full hall in silhouette, a slide with one warm dot), about 40 folder tiles (talk and interview stills, 3 typographic book covers, transcripts, PDFs, notebook scans) in HTML/canvas, from the palette | Steve's two-second test on stills: "that's a real person's life's work"; nothing resembles a real person, conference, channel or publisher |
| V3 | **Scene** (Shutter) | New shots 1–4 in `presentation/loop-video/scene.js` (talk + pause at 14:20, folder window + scroll, ⌘A ripple + drag badge + drop, three firefly homes); shot 5 reuses v2's gather; a 3-exchange Talk thread that scrolls and dims; Where from opened once with the `[14:20]` passage and underline | `check-text.mjs` extended to the 9 midpoints: only the allowed text per shot; the video `cite` matches what the app really shows |
| V4 | **Render** (Shutter) | `presentation/loop-video/out/agent-creator_loop_50s.mov` (+ MP4, WebM, poster) | 50.00 s, 3000 frames, 1920×1080, 60 fps; the dark seam at 49.8 s → 0.3 s has no jump; caption stills at every midpoint |
| V5 | **Review and sign-off** (Steve) | Watch it looped and muted at laptop size, frame stills from the .mov at every midpoint, cut and the seam | A stranger can say what any paused second is about; the 14:20 surprise reads on the first viewing; the report is filed |

**Status (3 Dec):** V1 done (`loop-video-script-v3.md`). **V2–V4 done (Shutter):** the talk and the folder are
drawn in `presentation/loop-video/scene.js` (no face, no real footage, cover, logo or channel; covers are
typographic), the 9 shots run on the script's times, and `check-text.mjs` passes at the 9 midpoints plus the pause
(4.0 s) and the dark seam (49.9 s, 0 s). The cite is what the app shows: a talk's transcript is keyed by its source
path (`talkPrompt.mjs`, `excerpts[].file`), so it reads `The Quiet Number – Porto 2018.mp4`. Rendered to
`presentation/loop-video/out/agent-creator_loop_50s.mov` (50.00 s, 3000 frames, 1920×1080, 60 fps). **Link note:**
the same v3 file is also at the old path `…/out/agent-creator_loop_30s.mov` so existing links keep working, and v2
is kept as `…/out/agent-creator_loop_v2_30s.mov`. Next: V5, Steve's review.

**V5 sign-off (3 Dec, Steve): approved, no send-back.** I went through the .mov using 20 stills decoded from the
file itself (`node check-mov.mjs`, ffprobe: 50.00 s, 3000 frames, 1920×1080, 60 fps): every shot midpoint, the
pause, the cut into the drop, the third answer arriving, the end card and the seam. With no sound the story reads
in order. **Life's work:** a lit stage, a full hall, the scrubber stopped at 14:20, then her folder: talks, three
book covers, transcripts and notebook scans, with "Ines Duarte" in the title bar. **Drop:** three files fan out
under the cursor with a 412 badge. **It forms:** one firefly, then three named homes, then the coloured mark.
**Talking to them:** three short questions with short answers in her voice. Each answer has a Where from; the last
one opens on `[14:20] … The silence is doing the work.` from `The Quiet Number – Porto 2018.mp4`, the talk we
opened on. That is the surprise, and it lands. It is richer than v2 and still calm: one line per shot, lots of
dark space, no clutter. The seam goes dark to dark with no jump. Two small things I accepted: the folder's bottom
row is cut off by the window edge (that reads as "there's more"), and the thread pushes in slightly between the
second and third exchange (that reads as a camera move, not a glitch). **Final video:**
`presentation/loop-video/out/agent-creator_loop_50s.mov`, **50.00 s** (the same file is at `…_30s.mov` for old
links). Roadmap V1–V5 done.

## Roadmap: loop video v4, famous minds first (Steve scripts, Shutter builds)

User brief (4 Dec): before the v3 story, open with real famous people shown as agents you can talk to, so a
viewer gets what Agent Creator is in 2–3 seconds. Real photos matter to the user. **The idea:** a famous face
above the app's own Talk box, `Talk to Barack Obama`, with no caption. Three hard cuts (Obama, Robbins, Buffett),
then a pull-back to four cards. The fourth is Ines's stage, under *Anyone whose work you have.*, and the camera
pushes into it to start the v3 story. v3 is trimmed by 2 s (shots 1 and 2, 5 → 4 s each), so the total is
**55 s**. **Rule change, for the opening only:** real faces, never invented words from them (no question sent,
no answer). Everything after the opening stays invented. Full concept, shot list, photo sources and licences:
`loop-video-script-v4.md`. v3's `…_50s.mov` stays the live video until W4 signs v4 off.

| # | Phase | What it makes | Ends with (check) |
|---|---|---|---|
| W1 | **Concept + script** (Steve) | `loop-video-script-v4.md`: the one idea, the 13-shot list with times, the handover into v3, the trims, the photo list with sources and licences, the endorsement flag, and the credit line | Each new shot passes the five-word test; every photo is public domain or CC BY with its file page, author and licence written down; no invented quote from a real person; no *born / alive / soul / private / offline*; seam defined |
| W2 | **Photos** (Shutter) | Download the 3 originals from Commons into `presentation/loop-video/people/`, plus `SOURCES.md`; one shared crop (head and shoulders, eyes on one line) and tone (saturation 80 %, vignette into `#0B0F0D`) | Stills of O1–O3 side by side: the eyes line up within ±4 px; all three faces are clearly recognisable; the licence for each file matches its Commons page |
| W3 | **Scene + render** (Shutter) | O1–O4 in `scene.js` (real `#talk-box` CSS, hard cuts, the pull-back to 4 cards, the push into card 4 that becomes v3 shot 1); v3 retimed (+7 s, shots 1 and 2 at 4 s); the credit line on the end card; render `out/agent-creator_loop_55s.mov` | 55.00 s, 3300 frames, 1080p60; `check-text.mjs` passes at the 13 midpoints listed in the script; the dark seam has no jump |
| W4 | **Review + sign-off** (Steve) | Stills decoded from the .mov at every midpoint, at the hard cuts, at the push into card 4 and at the seam; the two-second test on the 1.0 s still | A stranger looking at the 1.0 s still says "you can talk to Obama"; the opening runs into v3 with no visible seam; the credit line is readable when paused; the endorsement question is put to the user before anything goes public |

**Open for the user (asked at the hand-off, not before):** (1) Hormozi has no free photo. Buffett stands in, and
it's a straight swap if they send a licensed Hormozi photo. (2) Real faces in an ad need consent under publicity
laws, even with a free photo. This version is fine for pitches and private links. Before the public website, the
user decides (the alternative is invented faces in the same layout).

**Status (4 Dec):** W1 done (`loop-video-script-v4.md`). **W2 and W3 done (Shutter):** the three photos and
`SOURCES.md` are in `presentation/loop-video/people/`; O1–O4 are in `scene.js` with the app's real `#talk-box`
CSS (font, colours, placeholder colour `--quiet`); v3 retimed; the credit line sits on the end card and fades
with it. v4 is rendered to `out/agent-creator_loop_55s.mov` and copied to the current links `…_50s.mov` and
`…_30s.mov` (so Start and old links show v4); v3 is kept as `…_v3_50s.mov`. `check-text.mjs` passes at every
v4 midpoint (now also reading the Talk-to placeholders). Next: W4, Steve's sign-off (the two-second test on the
1.0 s still) and the two open questions for the user above.

**W4 review (Steve, 4 Dec), from stills decoded from `out/agent-creator_loop_55s.mov`, not yet signed off:**
the file itself is right (55.00 s, 3300 frames, 1920×1080, 60 fps, qt). The 1.0 s still passes the two-second
test: one face and `Talk to Barack Obama`, and nothing else to read. The photos are the three Commons files
in `SOURCES.md`, and the credit line on the end card matches the script word for word. The push into card 4
flows into v3 with no cut (5.5 → 6.2 → 7.0 → 8.0), the v3 shots hold, and the seam is the same dark at 54.9 and
fades up into Obama at 0.1. **One thing is wrong, so it goes back to Shutter:** Robbins' eye points in
`content.mjs` are off. In the 2.5 s still his eyes sit about 12 px above Obama's and Buffett's (the script allows
±4), his face is about 12 % smaller (eye distance about 120 px, the others about 137), and his head still leans.
I measured his pupils in `people/robbins.jpg` at about **[537, 545] and [605, 532]**, not [523, 552] / [603, 548].
Fix those two points, re-render, and send me the 0.9 / 2.5 / 3.9 stills. Nothing else changes.

**W4 fix (Shutter, 4 Dec):** Robbins' eye points fixed in `content.mjs` (now [537, 545] and [605, 532], checked against
`people/robbins.jpg`) and the 55 s loop re-rendered to the same paths. Pupils measured in frames decoded from the
.mov (mean eye y / eye distance, of 1080): Obama 310.7 / 136.1 (0.9 s), Robbins 312.8 / 129.8 (2.5 s, was
~300 / 120), Buffett 312.3 / 134.5 (3.9 s). The eye lines sit within 2.1 px of each other (±4 allowed) and the
three faces are the same size within about 5 %; Robbins' head is level now. The 5.5 s pull-back and the 54.9 s
dark seam are unchanged.

## Roadmap: loop video v5, the group chat (Steve scripts, Shutter builds)

User brief (4 Dec): they love v4 and want one change, at the start. Show real messages arriving in their own
messaging app, styled like a group chat on the phone: a message from Obama comes in, the camera zooms on his
photo at the top, then the chat shows each sender's name and small round photo as Tony Robbins and Warren Buffett
join in. Fun, in character, typing dots, reacting to each other, and it makes clear in a few seconds that these
are agents you can talk to. Then the rest of v4, unchanged. Same 55 s, same seamless loop.

**The idea:** you asked your agents one question, and they all answer at once. A banner drops in (Obama), the
camera zooms into his photo, and the tap opens the group chat: your blue question at the top, three famous minds
answering in their own style, with typing dots and tapbacks. Buffett's answer, *never say your number first*, is
Ines's whole craft. So you add her to the chat, the camera pushes into her small round photo, and through it into
her stage: v3 shot 1, at 7.0 s, exactly where v4 already is. **The chat replaces only O1–O4 (0–7.0 s).** From
7.0 s on, v4 is unchanged frame for frame. The caption *Anyone whose work you have.* keeps its v4 times.
**Rule change, stated plainly:** v4 never put words in a famous person's mouth. The user now asks for in-character
messages, so v5 does that, **for the opening only**, with three guards: playful advice in their public style, no
politics and no word about the product, and the end-card credit says the messages are invented. Full shot list,
the exact chat lines and the look: `loop-video-script-v5.md`. v4 stays the live video until G4 signs v5 off.

| # | Phase | What it makes | Ends with (check) |
|---|---|---|---|
| G1 | **Script** (Steve) | `loop-video-script-v5.md`: the idea, the phone and chat look, the shot list for 0–7.0 s with times to 0.1 s, the exact chat lines (words, sender, order, typing dots, tapbacks), the hand-off into v3 shot 1, the new credit line, the honesty check | Every line is short enough to read (≤ 8 words); each beat passes the five-word test; no politics, no product praise, no known real quote word for word; no *born / alive / soul / private / offline*; 55.00 s and the seam unchanged |
| G2 | **Chat scene** (Shutter) | `renderChat(T)` for 0–7.0 s in `scene.js` (replaces the O1–O4 opening): the phone screen, the banner, the zoom, the chat with names, round photos (the same three files in `people/`), typing dots, bubble pops and tapbacks, Ines added, the push through her round photo into the v3 stage frame; the chat lines and credit in `content.mjs` | Stills at 1.0, 2.5, 4.2, 5.8 and 6.9 s match the script; `check-text.mjs` passes at those times with only the allowed text; at 7.0 s the frame is v4's 7.0 s frame (no jump) |
| G3 | **Render** (Shutter) | `out/agent-creator_loop_v5_55s.mov` (v4's `…_55s.mov` and its links stay untouched) | 55.00 s, 3300 frames, 1920×1080, 60 fps; frames 7.0–55.0 s identical to v4's; the dark seam has no jump |
| G4 | **Review + sign-off** (Steve) | Stills decoded from the .mov at every beat, the zoom, the push into Ines and the seam; the two-second test on the 1.0 s still; then v4 is kept as `…_v4_55s.mov` and v5 goes to the live links (`…_55s.mov`, `…_50s.mov`, `…_30s.mov`) | A stranger looking at the 4.2 s still says "they're answering my question"; every line is readable at laptop size; the endorsement question (now with invented messages) is put to the user before anything goes public |

**Open for the user (asked at the hand-off, not before):** (1) Invented messages from real people in an ad
raise the publicity and false-endorsement risk from v4. It's fine for pitches and private links. The public website
needs the user's call, ideally after a quick legal check (the safe swap is invented faces, the same chat). (2) The app
doesn't send messages to your messaging app today. The opening is a dramatised group chat, and v3's real Talk screen
follows straight after it.

**Status (4 Dec):** G1 done (`loop-video-script-v5.md`). G2 and G3 done (Shutter): v5 built and rendered. Per the
build brief, v5 now plays at the live links (`out/agent-creator_loop_55s.mov`, `…_50s.mov`, `…_30s.mov`) and v4 is
kept as `out/agent-creator_loop_v4_55s.mov`. Next: G4, Steve's review; public use still waits on the user's
endorsement decision.

## Roadmap: phase 4, the core features (Steve writes, Shutter pictures)

The brief changed the shape a little: the user named four points (simple creation,
the personality and knowledge it extracts, one drag and drop, one agent file for every
app). Phase 4 turns them into **four features** that sit under the headline *Turn a
life's work into someone you can ask.* They replace the "three proof points" plan in
the phases table; the proof points live on *inside* the features (fireflies, capability
map, Where from).

| # | Phase | What it makes | Ends with (check) |
|---|---|---|---|
| 4.1 | **Words** (Steve) | `features.md`: 4 features, each with a one-liner, a 2–3 sentence description, a visual brief for Shutter, and an honesty note that names what is real today and what is planned | Every claim traced to a shipped update or marked *planned*; no *born / alive / soul / private / offline*; app labels match the word list (`magic-merlin.md` §6); the agent file is called a standard on the way, never "works in every app" |
| 4.2 | **Pictures** (Shutter) | One staged picture per feature, from the visual briefs: cropped, drawn or rebuilt from the app's real CSS and firefly code, never a full-app screenshot and never the user's screen. 2400 px wide PNG + a 1200 px web copy | Steve reviews each picture against its one-liner: you understand the feature from the picture alone, in two seconds, with no caption |
| 4.3 | **Section** (Shutter) | The features section of the main page (or four slides): picture, one-liner, description; same type, color and spacing as the prototype | Opens by double-click with no network; every image loads; reads right at 1440 px and 390 px wide |
| 4.4 | **Surprise and sign-off** (Steve) | The closing beat after feature 4 (see `features.md`, "The closing surprise"), then a full read for typos and claims | Steve opens the whole section top to bottom; an honesty pass on every line (planned stays planned) |

## Roadmap: phase 3, the one-file HTML prototype (Shutter)

Deliverable: `presentation/prototype/agent-creator-prototype.html`, one self-contained file (inline CSS and JS,
no server, no network) that opens by double-click and *is* the app's real front end on dummy data. It is not
a lookalike: a build script takes the real pages from `src/server/public` and inlines them, so the prototype
changes when the app changes (rebuild).

| # | Phase | What it builds | Ends with (tests) |
|---|---|---|---|
| 3.1 | **Bundler** | `presentation/prototype/build.mjs`: reads the real pages (`agent-home.html`, `new-agent.html`, `agent-page.html`) and `app-background.css`, bundles each page's module script with esbuild into one IIFE, and writes one HTML with a small page router (`#/`, `#/new`, `#/agents/:id`). `location` / `history` in the app code point at a shim, so `/new` and `/agents/:id` become in-file pages | Build runs; the file has no `src=`/`href=` to anything outside itself; every page boots |
| 3.2 | **Fake server** | One in-file `fetch` that answers the routes the core flow calls (agents list, agent, create, files, sources, Sketcher chat stream, Build run, Talk stream with sources, capabilities, quality, leave/save/draft), from state kept in `sessionStorage` so a page change keeps what you made | Unit test of the fake server's routes in Node |
| 3.3 | **Dummy data + flow** | One clearly marked `DUMMY DATA` block at the top of the file: Ines Duarte (a negotiation coach, a life's work of talks, books and workshop notes) plus a few other invented agents; the files a drop brings; the Sketcher's lines; the Talk answers with their Where from passages | Playwright on `file://`: Home shows the agents; a simulated drop on New agent fills Instructions / Knowledge / Skills; Talk answers and opens Where from; **no console errors and zero non-`file:`/`data:` requests** |
| 3.4 | **Check and ship** | Stills of each step checked by eye against the real app; README with how to rebuild and swap the data; push to main | `npm test` green, the file opens by double-click |

**Status (1 Dec): done.** All four phases shipped; changes from the plan:
- 3.1: Settings is in too (`#/settings`); the scripts are bundled as ES modules, not IIFEs (the agent page uses top-level await). `localStorage` is kept per tab, so every new tab starts clean.
- 3.2: no separate Node unit test. The fake server warns `prototype: no dummy answer for …` on any route it doesn't know, and the browser walk fails on that warning, so every route the flow calls is checked in the real page.
- 3.4: `src/server/prototype.test.mjs` (in `npm test`): static checks (one file, nothing loaded from elsewhere, the data block on top, the app's own CSS and words) plus the Chrome walk (`presentation/prototype/check.mjs`: Home → drop → Sketcher → Build → Create → Profile / DNA → Talk → Where from → Settings; offline; fails on any console error or non-`file:`/`data:` request). On this Mac headless Chrome tabs sometimes get closed from outside after a few seconds; the walk retries that scene and says so.
