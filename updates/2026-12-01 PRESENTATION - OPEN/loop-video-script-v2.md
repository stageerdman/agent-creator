# Loop video v2: the calm cut

Steve, 2026-12-03. For **Shutter**. Replaces `loop-video-script.md` (v1, 1 Dec). Roadmap: "Loop video v2" in
`update v1.md`.

**Why v2:** viewers said v1 was too busy, had too much text, and lost them. v1 had 10 shots at about 3 s each,
and every frame carried app text: menu counts, a chat, the Build card, a run line, the capability map. Each
piece was true, and together they were noise. v2 tells the same story with half the shots, twice the time per
shot and about a tenth of the words.

**Headline (unchanged):** *Drop in a life's work. Talk to it.*
**Length:** 30.0 s, loops with no seam. 1920×1080, 60 fps, silent. Same look, palette, fireflies and Ines Duarte
as v1. Everything in "The look" in v1 still holds unless this file says otherwise.

---

## The rule for every shot

**One thing. One line. Nothing else that asks to be read.**

- Each shot shows **one** thing that matters to the user. You can say what it is in five words.
- Each shot has **one** caption, at most six words, always in the same place.
- App text stays only if it **is** the one thing (the question and answer in shot 3, the passage in shot 4).
  Everything else is hidden for the video: labels, lists, counts, side panels, buttons, timestamps.

## Shot count and length, and why

**5 shots: 6 · 6 · 7 · 6 · 5 s = 30.0 s.**

- **Why 5.** The story has three beats people need: *it goes in easily → it becomes someone → you can ask it and
  check it*. Five shots give each beat one picture, plus a proof shot (the source) and the end card. A sixth shot
  would bring back something we cut on purpose (the Build card, the capability map).
- **Why about 6 s each.** A short-attention viewer needs about 1 s to see where to look, about 2 s to read a
  six-word line, and about 1 s to feel it before the next change. That's 4 s; we give 6 so it feels calm instead
  of rushed. v1 gave 3 s and asked for two reads (caption plus UI) in that time, which is where people got lost.
- **Why the hook is in the first second.** In a feed people decide in about 1–2 s. Shot 1 moves at once: the
  folder is already sliding in at 0.3 s and the caption is up at 0.8 s.
- **Why shot 3 gets 7 s.** It's the only shot with two lines of app text (a question and an answer). It gets the
  extra second so both can be read without hurry.
- **Why the end card gets 5 s.** The headline is the two captions people have already read (shots 1 and 3) put
  together, so it reads in one glance. The rest of the time is the loop: the face drifts back into the opening
  fireflies.
- **People join mid-loop.** A muted autoplay loop is often caught halfway. Every shot has its own caption and
  makes sense alone, so any 6 seconds tell part of the story.

**Pace.** No hard cuts. Shot changes are a continuous move (1→2), a match cut (2→3), one slow push (3→4) and a
400 ms fade (4→5). The camera does one slow push per shot (scale ×1.00 → ×1.03, ease-in-out over the whole
shot). Nothing else moves the frame. Captions fade in over 400 ms and out over 400 ms, on one baseline
(y ≈ 905 of 1080), 64 px, weight 600, `#EDEFE6`.

---

## The shot list

| # | Time (s) | Length | The one thing shown | Caption (the one line) | UI text removed for this shot |
|---|---|---|---|---|---|
| 1 | 0.0–6.0 | 6 s | **The drop.** The empty field with a few drifting fireflies (the loop seam). The cursor brings in one folder from the right and lets go at the centre. The folder opens into hundreds of fireflies that spill across the field and hang there. | 0.8–5.4: **Drop in a life's work.** | The menu (Instructions / Knowledge / Skills and their counts) is hidden, not just closed. Sketcher hidden. No header name. Folder label cut from "Ines Duarte · 412 items" to **"Ines Duarte"** (no count). No window title or "← Agents". |
| 2 | 6.0–12.0 | 6 s | **It becomes someone.** No cut: the same fireflies rise from the field and fly together, slowly and from every side, to the centre, where they form **her face** (Fireflies DNA, `makeLook('Ines Duarte')`). The face flashes once (≈ 10.2 s) and settles lit. | 6.8–11.4: **It learns how they think.** | v1's shots 2–6 are cut: no Sketcher chat, no menu roosts, no ticking counts, no "15 not used", no Build card or Build button, no run line ("Transcribing…", "Writing Knowledge", "Built"), no "Built on your Mac." title. No words on screen except the caption. All the flies go into the face (the 15 unused ones just fade out with the field). |
| 3 | 12.0–19.0 | 7 s | **You talk to it.** Match cut: the face becomes the small face at the top of the agent page, and the camera eases back. The question types itself into the Talk box and is sent: *"They want my number first. Do I give it?"* The answer streams in under it: *"Not yet. Let them say the first number."* | 12.8–18.4: **Talk to it.** | Hidden: the name and description under the face, the Profile / Talk switch, the whole capability map (Good at / Medium / Not trained for), "First words · 1 Dec", the "Say hello to Ines Duarte…" placeholder, "← Agents", the Talk box's frame once the question is sent. The answer is cut from 19 words to 8 (change `A2` in `scene.js`). No cursor: the question just types. |
| 4 | 19.0–25.0 | 6 s | **You can check it.** The camera keeps pushing in, slowly, from the answer to the line under it. The cursor clicks **Where from** (≈ 20.0 s) and the real passage opens: *"Whoever says the first number has drawn the map."* with the file under it: `lisbon-workshop-2019.txt`. The push ends on the passage and the file. | 20.6–24.4: **See exactly where it came from.** | The question fades to 0 and the answer dims to 35 % as the passage opens, so the passage is the only bright text. The face and the Talk box are pushed out of frame. The passage is cut from "…whoever says the first number has drawn the map the rest of you will walk on…" to the short line above (change `PASSAGE`). The folder path goes: `workshops/lisbon-workshop-2019.txt` → `lisbon-workshop-2019.txt` (change `CITE`). |
| 5 | 25.0–30.0 | 5 s | **The headline, and back to the start.** The page fades to the bare field in 400 ms. Her face is alone at the centre. The headline appears under it; then the face's fireflies loosen and drift outward into the opening's drifters. That's frame 0 of shot 1, so the loop has no seam. | 25.6–29.4: **Drop in a life's work. Talk to it.** and under it, small (24 px, `#8C9A90`): **Agent Creator · for Mac** | Every bit of UI is gone: no page, no box, no cursor. Only the face, the headline and the small tag. |

**On screen in the whole video:** 4 captions, 1 small tag, 1 folder name, 1 question, 1 answer, 1 "Where from",
1 passage, 1 file name. That's about 50 words, down from about 150 in v1.

---

## What was cut, and where it lives now

| Cut from the video | Why | Where it lives |
|---|---|---|
| The Sketcher chat ("She coaches negotiation…") | Two chat lines to read in 3.5 s; it's the *how*, not the benefit | Feature 2, *Say what it's for. Press Build.* |
| Flies flying to Instructions / Knowledge / Skills, with counts | Three labels and three numbers at once; the viewer doesn't need the filing system to get the benefit | Feature 1, *One drop* |
| The Build card and the Build press | Seven lines of small text in one shot | Feature 2, *Say what it's for. Press Build.*, and the prototype |
| The build time-lapse and "Built on your Mac." | A run line that changes four times in 4 s was the most confusing shot; "on your Mac" stays on the end card's tag (*for Mac*) | Feature 2 and the features section |
| The capability map (Good at / Medium / Not trained for) | Three labels and three answers in 2 s | Feature 3, *Their way of thinking. Their exact words.* |
| "First words · 1 Dec", placeholders, "← Agents" | Chrome, not story | The app and the prototype |

The story didn't lose a beat. It lost the explaining.

## Words check

- The captions: *Drop in a life's work.* · *It learns how they think.* · *Talk to it.* · *See exactly where it came
  from.* No *born / alive / soul / private / offline*.
- "See exactly where it came from" is about *this* answer, which has a source. It doesn't say every answer has one
  (persona answers can be its own view; Columbo's note in `one-liner.md`).
- "It learns how they think" stands for the Instructions file and the Knowledge base: real, shipped (PERSONA-
  GENERATION, RAG-BUILDER).
- App words that stay are the app's own: *Where from*, the Talk box.

## Done means (for L2–L4)

- 30.00 s, 5 shots on the times above, seamless loop (frame 1799 → frame 0, no jump in any firefly).
- At each shot's midpoint (3, 9, 15.5, 22, 27.5 s) the only visible text is what that row allows.
- Captions on one baseline, never on top of app text, never more than one on screen.
- Paused at any second, a stranger can say what the shot is about in five words.
