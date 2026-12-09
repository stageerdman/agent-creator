# Loop video: shot-by-shot script

> **Replaced on 3 Dec by `loop-video-script-v2.md`** (5 calm shots, one thing and one line each). This v1 is
> kept for its look rules and history. Don't build from its shot list.

Steve, 2026-12-01. For **Shutter**. Roadmap and series rules: `update v1.md` in this folder.

**Headline:** *Drop in a life's work. Talk to it.*
**Length:** 30.0 s, loops with no seam. **Format:** 1920×1080, 60 fps, MP4 (H.264) + WebM, silent (it autoplays
muted; the app itself has no sound).
**Who it's for:** Mac people with a pile of material. In 30 s with the sound off, they must get: *one drop → it
builds on my Mac → I talk to it and see where every answer came from.*

## The story in one line per act

1. **The problem, solved in one gesture** (0–6.5 s): a whole folder, one drop. A chaos of lights.
2. **It becomes someone** (6.5–19.5 s): the lights go home, one Build, and a face made of its own files.
3. **The moment that sells it** (19.5–30 s): you ask a real question and it answers *with the source*. That's the
   surprise: it isn't making it up.

## The look (take it from the app, invent nothing)

- **Ground:** `#0B1410` solid (`app-background.css`). There's never a gradient or a vignette on the ground.
- **Light:** firefly `--fly: #D8F26A`. Flash = 120 ms up, 900 ms down. Word glow = `text-shadow: 0 0 6px
  rgba(216,242,106,.55), 0 0 18px rgba(216,242,106,.22)` (`word-lit`, 1020 ms).
- **Glass** only on the floating Sketcher panel (see `Reports/sliding-arrow/webkit-desktop-open.png` for the real
  layout: Sketcher glass on the left, the field in the middle, the menu with Instructions · Knowledge · Skills on the
  right).
- **Fireflies:** reuse the real code (`src/server/public/fireflies-dna.js`, `firefly-gather.js`, `run-flies.js`) in the
  rebuilt scene, so the motion *is* the app's motion.
- **Titles:** SF Pro Display (fallback Inter), weight 600, `#EDEFE6`, 64 px, centred low (bottom third). They fade
  in over 300 ms, hold, and fade out over 300 ms. There are never more than 6 words on screen as a title.
- **Camera:** a slow push (scale 1.00→1.04 per shot, ease-out) on close-ups. Wides are static. Cuts are hard cuts,
  plus one match cut (shot 6→7). No whip pans and no 3D.
- **Cursor:** the macOS arrow, drawn, moving on eased curves. No click ripples.
- **Never** record the real screen. Rebuild each screen in HTML and canvas and render it headless (team rule).

## The person (invented)

**Ines Duarte**, a negotiation coach (in the app's mock data: *"Calm, slow to answer, never names a number
first."*). Folder: `Ines Duarte` with 412 items (talks `.m4a`, books `.pdf`, workshop notes `.md`, interviews `.txt`).

Numbers stay consistent all the way through: **3** Instructions + **388** Knowledge + **6** Skills = **397** used,
**15** not used, **412** dropped.

---

## Shots

| # | Time | Shot | What we see | On-screen text | What it tells |
|---|---|---|---|---|---|
| 1 | 0.0–3.0 | **Wide · The drop** | The app window, empty field, a few fireflies drifting (this is the loop seam, see shot 10). The cursor drags a Finder folder `Ines Duarte · 412 items` in from the right and lets go mid-field. On release, the folder dissolves into **hundreds of fireflies** that spill out and drift (the meadow). | Title, 0.6–2.8: **Drop in a life's work.** | One gesture. Their whole pile, taken at once. |
| 2 | 3.0–6.5 | **Close · The Sketcher** | The Sketcher glass panel, push in. The user types: *"She coaches negotiation. Make her someone I can ask before a deal."* The reply streams in: *"I've sketched **Ines Duarte**: calm, slow to answer, never names a number first."* Cut to the menu header: the name **Ines Duarte** appears and **lights once** (`word-lit`). | none (the UI talks) | You just say what it's for. It understands. |
| 3 | 6.5–10.5 | **Wide · The flies go home** | Field and menu. The fireflies lift out of the meadow and fly to their roosts in the menu, in three streams: **Instructions · 3 files**, **Knowledge · 388 files**, **Skills · 6 files** (the counts tick up). 15 flies stay dim in the meadow. | none | It sorts your material for you, and you can see where everything went. |
| 4 | 10.5–13.0 | **Macro · Build** | The Build card in chat: **Build Ines Duarte** · `Instructions 3 files` · `Knowledge 388 files` · `Skills 6 files` · `Not used 15 files · they stay put` · `About 25 min · on this Mac · you can stop it`. The cursor presses **Build** (button down 120 ms). | none | One button. Honest about time. It runs on *your* Mac. |
| 5 | 13.0–17.0 | **Wide · The build (time-lapse)** | Speed ramp: 25 min in 4 s. The roosts kindle file by file, then each roost **pulses together**, then glows still with `written`. The run line under the name ticks through: `Building · 397 files · about 25 min · on this Mac` → `Transcribing lisbon-workshop.m4a on this Mac · 214 of 397` → `Writing Knowledge · 388 files` → `Built · 397 files`. | Title, 13.4–16.8: **Built on your Mac.** | No upload, no API key. Private by design. |
| 6 | 17.0–19.5 | **Close · The face** | Create. The Sketcher panel slides away (220 ms). In the middle of the field the **face**, a cluster made of Ines's own files, **flashes all at once** (120 up, 900 down) and settles lit. Hold on it. | none | It's someone now, made of exactly what you gave it. |
| 7 | 19.5–21.5 | **Match cut · What it knows** | Match cut on the face (same size, same place) to the agent page. Beside it the capability card writes in, line by line: **Good at** · *Getting the other side to name the first number* / **Medium** · *Salary talks* / **Not trained for** · *Legal contract terms*. | none | It's honest about what it knows and what it doesn't. |
| 8 | 21.5–25.5 | **Close · Talk** | The Talk box **breathes** with `Say hello to Ines Duarte…`. The user types: *"They want my number first. Do I give it?"* The answer streams in, and above it **First words · 1 Dec** lights once: *"Not yet. Ask what their budget is built on. The first number sets the room, so let it be theirs."* | Title, 22.0–25.3: **Talk to it.** | Her thinking, in her voice, when you need it. |
| 9 | 25.5–28.0 | **Macro · Where from (the surprise)** | The cursor opens **Where from** under the answer. The real passage slides open: *"…whoever says the first number has drawn the map the rest of you will walk on…"*, with the file `workshops/lisbon-workshop-2019.txt` under it. Push in on the file name. | none | It didn't make that up. Here's exactly where it came from. |
| 10 | 28.0–30.0 | **Wide · End card + loop** | The UI fades to the bare field (400 ms). The face is left alone, centred. The words appear over it, then the face's flies loosen and drift outward into the empty field. That's exactly frame 0 of shot 1, so the loop is seamless. | 28.2–29.8: **Drop in a life's work. Talk to it.** · beneath it, small (24 px, `--quiet`): **Agent Creator · for Mac** | The headline, said once and remembered. |

### The three titles (the only marketing words in the video)

1. **Drop in a life's work.**
2. **Built on your Mac.**
3. **Talk to it.**
End card: **Drop in a life's work. Talk to it.** · *Agent Creator · for Mac*

All other words on screen are the app's own lines, exactly as the app shows them (`design/build-moment.md` §4–5,
`updates/2026-11-30 CREATING-A-SOUL/02-merlin-magic.md`, `agent-page.js` Where from,
`capability-view.js` labels). Don't invent new UI words. Don't use *born*, *alive* or *soul* anywhere.

## Rhythm

Cuts at 3.0 · 6.5 · 10.5 · 13.0 · 17.0 · 19.5 · 21.5 · 25.5 · 28.0. That's 10 shots, averaging 3 s. The quiet shots
(2, 4, 9) are close-ups with readable text. Each one holds at least 2.5 s, so a viewer can read every UI line once. The
loud shots (1, 3, 5, 6) are pure light and motion.

## Done means

- 30.0 s exactly, and the loop is seamless: frame 1799 flows into frame 0 with no jump in the fireflies' positions.
- Every UI line can be read at 1080p on a laptop, and no word is misspelled. Counts stay consistent (412 / 397 / 3 /
  388 / 6 / 15).
- The firefly motion comes from the app's code, and the colours come from its tokens.
- MP4 under 15 MB, WebM alongside it, a poster frame (shot 6, the face fully lit).
- A preview URL that opens and plays muted on autoplay. We ask the user before anything goes public.

## Cuts I made (so nobody adds them back)

- Home screen with many agents: it's a second story.
- Settings, token usage, export or import: these are features, not benefits.
- The DNA switch and editing a file's placement: real, but this is a 30 s story about trust, not control. They go to
  the core-features piece.
- Voice-over and music: it autoplays muted, and the app has no sound.
