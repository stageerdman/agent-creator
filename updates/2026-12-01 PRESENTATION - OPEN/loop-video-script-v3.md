# Loop video v3: the life's work story

Steve, 2026-12-03. For **Shutter**. Follows `loop-video-script-v2.md` (the calm cut), which stays the live video
until v3 is signed off. Roadmap: "Loop video v3" in `update v1.md`.

**Why v3:** the user said v2 is calm but too plain. It starts with a folder that means nothing yet, and it
shows only one question. They want to **feel whose work it is first**, and then **see a real conversation**.
v3 keeps v2's rule (one thing, one line) and tells a fuller story:

> We're watching her talk. We pause. Here is everything she ever made. We drop it in. It becomes her.
> We ask her three things. The last answer comes from the very talk we were watching.

**Headline (unchanged):** *Drop in a life's work. Talk to it.*
**Length:** **50.0 s**, loops with no visible seam. 1920×1080, 60 fps (3000 frames), silent. Same palette,
fireflies, mark and type as v2 unless this file says otherwise.

---

## The person: Ines Duarte, made bigger

**No real person, ever.** The user's example was a famous politician. We don't use a real name, face, voice,
footage, book or logo, and nothing should look like one.

We keep **Ines Duarte**. She's invented, she's already in the prototype and the features page, and so the
whole series shows one person. v3 turns her from "a coach" into **a public figure with a life's work**:

- **Who:** a negotiator who spent thirty years at the table (trade talks, labour disputes, hostage calls), then
  became an author and speaker. Her famous talk is *The Quiet Number*.
- **Her life's work (all invented):**
  - Talks (video): `The Quiet Number – Porto 2018.mp4`, `Slow Is a Strategy – Geneva 2015.mp4`,
    `Keynote – Negotiation Forum 2022.mp4`, `Q&A – Lisbon 2019.mov`
  - Interviews: `Radio interview – 2011.mp3`, `Harbour Talks podcast – ep 12.m4a`, `TV interview – 2017.mp4`
  - Books: **Let Them Go First** (2011), **Slow Yes** (2016), **Rooms We Leave** (2021), as `.pdf` and `.epub`
  - Workshop transcripts and notes: `lisbon-workshop-2019.txt`, `porto-masterclass-2021.txt`,
    `anchoring-exercises.md`, `salary-calls.md`, `first-offers.md`, `silence-checklist.txt`
  - Letters and field notes: `letters-to-my-students.pdf`, `field-notes-1998.pdf`, scanned notebook pages (`.jpg`)
- **How she looks:** we never show her face. In the talk she's a small figure **seen from behind and to one
  side** on a dark stage in a warm spotlight, with a full hall in silhouette in front. That reads as "a famous
  talk" at once, and nobody can mistake her for a real person. Her slide behind her is dark, with one small
  warm dot on it, the colour of a firefly (a hint that pays off later).
- **Book covers:** typographic only. Title, her name small, in three muted colours from the palette (deep
  green, clay, ink blue). No photo, no publisher logo, no badge like "bestseller".
- **Video thumbnails:** stage silhouettes, two chairs in a TV studio, a microphone on a desk. All drawn
  (HTML/canvas or simple vector), with no faces and no channel or conference logos.

---

## Length, and why 50 seconds

**9 shots: 5 · 5 · 5 · 4 · 5 · 7 · 6 · 8 · 5 s = 50.0 s.**

- **The story now has four acts, and each needs its own time.** *Her life* (15 s: the talk, the folder, the
  drop), *the making* (9 s: the fireflies go home, the mark forms), *the talk* (21 s: three exchanges),
  *the line* (5 s: the end card). v2 squeezed the first two acts into 12 s, and that's why it felt plain.
- **The talk gets the most time on purpose.** The user asked for more conversation. Three exchanges is the
  smallest number that feels like a conversation and not a demo. One is a trick, two is a pair, three is a talk.
- **v2's pace stays.** No shot is shorter than 4 s, and none has more than one caption. We made the film longer
  instead of faster.
- **Why not 30 s.** At 30 s we'd have to cut either her life or the conversation, and those are exactly the
  two things the user asked for.
- **Why not 60 s.** Every extra second would be a fourth exchange or a second look at the folder. That's more
  of the same, not more story. 50 s still loops well on a landing page and fits every social feed limit.
- **The hook is in the first second.** The talk is on screen from 0.3 s: a stage, a spotlight, a full hall.
  People don't need to read anything to want to know whose talk it is.
- **People join mid-loop.** Every shot still has its own caption and makes sense alone.

**Pace.** No hard cuts. The joins are a pull-back (1→2), a continuous move (2→3 and 3→4), a continuous
gather (4→5), a match cut (5→6), the thread scrolling (6→7→8) and a 400 ms fade (8→9). The camera makes one
slow push per shot (scale ×1.00 → ×1.03, ease-in-out). Captions as in v2: 400 ms fade in and out, one
baseline (y ≈ 905 of 1080), 64 px, weight 600, `#EDEFE6`.

---

## The shot list

| # | Time (s) | Length | The one thing shown | Caption (the one line) | Text allowed on screen (everything else hidden) |
|---|---|---|---|---|---|
| 1 | 0.0–5.0 | 5 s | **Her talk.** A video fills the frame: Ines on a dark stage in a warm spotlight, seen from behind and to one side, a full hall in silhouette. She moves a little (a hand lifts, she turns slightly). A thin player bar runs along the bottom. At 3.6 s the video **pauses**: the picture holds, dims 10 %, and a pause mark shows for 600 ms. The player time reads **14:20**. | 0.8–4.4: **Every talk.** | The caption. `14:20` in the player bar, small, from the pause on. No title, no lower third, no channel name, no other player buttons. |
| 2 | 5.0–10.0 | 5 s | **Everything she made.** The camera pulls back: the paused video becomes one tile in a Mac folder window called **Ines Duarte**, among about 40 tiles (talk stills, interview stills, three book covers, transcripts, PDFs, notebook scans). The window scrolls slowly down to show more rows. There's more here than one screen holds. | 5.6–9.4: **Every book. Every note.** | The caption and the window title `Ines Duarte`. File names under the tiles are small (13 px, 50 % opacity). They're texture, not reading. The three tiles that come back later (`The Quiet Number – Porto 2018.mp4`, **Slow Yes** cover, `lisbon-workshop-2019.txt`) sit in plain view, but nothing points at them. No sidebar, toolbar, item count or path bar. |
| 3 | 10.0–15.0 | 5 s | **One drop.** ⌘A: the selection tint ripples across every tile, top left to bottom right, in 400 ms. The cursor grabs them. The tiles fold into one stack under the cursor with the drag badge **412**. The folder window slides away left, the Agent Creator field (dark, a few drifters) fills the frame, and the cursor lets go at the centre (≈ 13.6 s). | 10.6–14.4: **Drop in a life's work.** | The caption and the badge `412`. No app chrome, no "for a new agent" drop-overlay line, no menu, no Sketcher. |
| 4 | 15.0–19.0 | 4 s | **It all finds its place.** The stack bursts into fireflies. They fly in three streams to three soft homes low in the field, and each home glows as it fills. | 15.6–18.4: **Every file finds its place.** | The caption, plus three small dim labels under the homes: `Instructions` · `Knowledge` · `Skills` (20 px, 45 % opacity). **No counts**, no "set aside", no run line. |
| 5 | 19.0–24.0 | 5 s | **It becomes her.** The labels fade. The three homes lift, and their fireflies fly together from every side into the centre and form **her mark** (Fireflies DNA, `makeLook('Ines Duarte')`). It flashes once (≈ 22.4 s) and settles lit. | 19.6–23.4: **It learns how they think.** | The caption only. No Build card, Build button, "Studying", "Built" or name. |
| 6 | 24.0–31.0 | 7 s | **First question.** Match cut: the mark becomes the small mark at the top of her page. The question types itself and is sent: *"They want my number first. Do I give it?"* The answer streams in: *"Not yet. Let them say the first number."* A quiet **Where from** fades in under it, 150 ms after the stream ends. It stays closed. | 24.8–30.4: **Talk to it.** | The caption, the question, the answer, `Where from`. Hidden: name, description, tabs, capability map, event lines ("Agent built", "Agent completed", "First words"), "Used ·" line, placeholder, "← Agents". |
| 7 | 31.0–37.0 | 6 s | **She answers like herself.** The thread moves up by one exchange, and exchange 1 dims to 35 %. New question: *"The deal stalled. Should I push?"* The answer: *"No. Slow down. A stall is where yes gets made."* Then a closed **Where from**. | 31.6–36.4: **It answers the way they would.** | The caption, both exchanges (the first one dimmed), and the two `Where from` lines. Same things hidden as in shot 6. |
| 8 | 37.0–45.0 | 8 s | **The proof, and the surprise.** Exchange 1 scrolls out of frame and exchange 2 dims. New question: *"They went silent on the call. Now what?"* The answer: *"Don't fill it. The silence is doing the work."* **Where from** fades in, the cursor clicks it (≈ 40.6 s), and the passage opens: *"[14:20] When they go quiet, don't rescue them. The silence is doing the work."* Under it is the file: `The Quiet Number – Porto 2018.mp4`. The underline draws under *The silence is doing the work.* (300 ms, left to right). The camera pushes in until the passage and the file fill the middle third. **The answer came from the talk we paused in shot 1, at the same 14:20.** | 41.2–44.4: **See exactly where it came from.** | The caption, the last question and answer (answer dims to 35 % when the passage opens), `Where from`, the passage, the file name. Exchange 2 is pushed out of frame by the camera. |
| 9 | 45.0–50.0 | 5 s | **The line, and back to her talk.** The page fades to the bare field in 400 ms. Her mark sits alone at the centre, with the headline under it. At 48.0 s the mark's fireflies loosen and drift outward, fading into the dark by 49.8 s. Frame 0 fades up from that dark into the stage (0.0–0.3 s), so the loop goes from her mark straight back to her. | 45.6–49.4: **Drop in a life's work. Talk to it.** and under it, small (24 px, `#8C9A90`): **Agent Creator · for Mac** | The headline and the tag only. |

**On screen in the whole video:** 8 captions, 1 headline, 1 tag, 1 player time, 1 window title, 1 badge,
3 dim home labels, 3 questions, 3 answers, 3 "Where from", 1 passage, 1 file name. That's about 95 words in
50 s, against v2's 50 words in 30 s, and almost all the new words are the conversation the user asked for.

### The surprise, and how to land it

The video saves its delight for shot 8. The last answer cites `The Quiet Number – Porto 2018.mp4` at
**[14:20]**, the talk and the moment we paused at the very start. First-time viewers feel the circle close
("that's the talk from the beginning"). Viewers on the second loop see it the other way round: the pause at
14:20 now means something. To land it:
- The player time `14:20` in shot 1 and the `[14:20]` in the passage use the same type, so the eye matches them.
- The video tile in shot 2 keeps the paused frame as its thumbnail, so the viewer sees it's the same talk.
- **Never put the video picture inside the app.** The app's Where from shows the passage and the file, not
  video. The surprise comes from our editing (shot 1 → shot 8), not from a feature the app doesn't have.

---

## Honesty check (what the video claims, and what ships)

- **Video in, transcript out: real.** Video and audio are transcribed on the Mac (`src/creator/sourceText/
  transcribe.mjs`), and the transcript keeps one `[mm:ss]` mark per paragraph (`transcript.mjs`). So a passage
  from a talk really does begin with its time, as in `[14:20] When they go quiet…`.
- **Where from: real.** It's a closed line under an answer with sources (`agent-chat.js`). Opened, it shows the
  passage and its file (`<blockquote><p>…</p><cite>file</cite></blockquote>`). The underline is a video-only
  touch, from the Where from spec (`magic-merlin.md` ★1), and doesn't change what's shown.
- **Shutter checks one thing in the app:** what the `cite` shows for a transcribed video, the original name
  (`…mp4`) or the transcript's name. Use exactly what the app shows. If it's the transcript's name, the file
  line becomes that name, and the `[14:20]` in the passage still carries the surprise.
- **PDF, EPUB, MP4, MOV, MP3, M4A, TXT, MD, JPG** are all kinds the app reads (`src/creator/intake/kinds.mjs`).
  The 412 files are believable.
- **Cut because it doesn't ship:** the `[Name]'s own view · no reference` line. The chat deliberately shows
  nothing under an own-view answer (`agent-page.test.mjs`), so we don't show an "it tells you when it's
  opinion" exchange. All three answers are grounded, each from a different kind of material (workshop
  transcript, book, talk video). That's the breadth of a life's work, which is the point.
- **Cut: video playing inside Where from.** It isn't in the app (see "The surprise").
- **Words:** no *born / alive / soul / private / offline* on screen. The user's brief says "the soul forms".
  We **show** it (shot 5) and never **say** it. The caption stays *It learns how they think.* App words used
  are the app's own: *Where from*, *Instructions*, *Knowledge*, *Skills*.
- **"It answers the way they would"** stands for the persona and instructions (PERSONA-GENERATION), which
  are real and shipped. It doesn't say "it is them".

## What changed from v2, and why

| v2 | v3 | Why |
|---|---|---|
| Opens on a folder labelled "Ines Duarte" | Opens on **her talk**, then shows her folder full of work | The viewer has to care whose work it is before it goes in |
| The folder flies in already closed | **⌘A, drag, drop** of 412 real-looking files | "A life's work" has to be seen to be believed |
| The fireflies go straight to the mark | They **go home** (3 homes, 4 s), *then* form the mark | The user asked for it. It shows the work being sorted, not just eaten |
| 1 question, Where from in its own shot | **3 exchanges**, Where from opened once (last) | A conversation, not a demo; one open passage is proof enough |
| Passage from a workshop .txt | Passage from **the talk we watched**, at 14:20 | The closing surprise ties the end to the opening |
| 30 s | 50 s | Four acts, same calm pace (see "Length") |

## Done means (for V2–V5 in the roadmap)

- 50.00 s, 3000 frames, 1920×1080, 60 fps; 9 shots on the times above.
- Seam: the fade to dark at 49.8–50.0 s and the fade up at 0.0–0.3 s meet on the same dark frame. No jump.
- At each shot's midpoint (2.5, 7.5, 12.5, 17, 21.5, 27.5, 34, 42, 47.5 s; shot 8 is checked at 42 s, after the passage
  has opened), the only visible text is what that
  row allows (`check-text.mjs`, extended).
- Nothing looks like a real person, brand, conference or channel. No face is shown.
- Captions on one baseline, never on top of app text, never more than one on screen.
- Paused at any second, a stranger can say what the shot is about in five words.
- Hand-off: `presentation/loop-video/out/agent-creator_loop_50s.mov` (new path). v2's `…_30s.mov` stays as it is.
