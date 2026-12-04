# Loop video v5: "The Board."

Steve, 2026-12-04. For **Shutter**. Builds on `loop-video-script-v4.md` (55 s). Only the opening changes:
**0.0–7.0 s is new, and 7.0–55.0 s is v4 frame for frame.** Roadmap: "Loop video v5" in `update v1.md`.

**Why v5:** the user loves v4. They want the opening to feel like real life: messages arriving on *their* phone,
from famous minds, and the fun of watching them answer each other. v4's faces said *you can talk to them*. v5
shows them *talking back*.

---

## The one idea

**You asked your agents one question. They all answer at once.**

A banner drops in: Barack Obama has messaged you. The camera zooms into his photo. Tap, and the group chat opens:
your own blue question at the top, then Obama, Tony Robbins and Warren Buffett answering in their own style,
with typing dots and tapbacks. It's quick, warm and a little funny, and in four seconds it says the thing:
*these are agents, and you can talk to them.*

Then the turn. Buffett's answer is *never say your number first*, and that is Ines Duarte's whole craft. So you add
her to the chat. Her small round photo is her stage, seen from behind. The camera pushes into it, and through it
into her talk: v3 shot 1, at 7.0 s, exactly where v4 already arrives. The famous minds show *what* it feels
like. Ines shows *how* you make one of your own.

**The bookend:** the opening starts by zooming into a photo (Obama's) and ends by zooming into a photo (Ines's).
Same move, and the second one opens the story.

---

## The look

It's the user's phone, in dark mode, on the film's dark field. It should feel like a messaging app everyone knows,
without copying anyone's device or brand.

- **The screen:** a phone-proportioned rounded rectangle, 560 × 1000 px in the 1920 × 1080 frame, centred at
  (960, 560) (its top at y 60, its bottom at 1060), corner radius 64, background `#000`, a 2 px rim `#1E2A24`.
  No bezel, notch, status bar, carrier, clock, Apple logo, or the word "iMessage". A few firefly drifters in the
  field around it, as in v4.
- **The banner** (0.3–2.0 s): a rounded glass card (radius 26, `rgba(44,44,46,.92)`, backdrop blur) 520 px wide
  at the top of the screen (top y 84). Left: a round photo, 64 px. Right: the name in **bold 20 px** `#FFFFFF`,
  and under it the message in 20 px `#E5E5EA`, one line.
- **The chat header:** three overlapping round photos (56 px, 2 px `#000` ring, overlap 18 px), under them the
  group name **The Board** (17 px, 600, `#FFFFFF`) and the member count **3 agents** (13 px, `#8E8E93`). A hairline
  `#1C1C1E` under the header. *3 agents* is the quiet line that says what these people are.
- **Your bubble** (right): `#0A84FF`, white text. **Their bubbles** (left): `#26262A`, text `#FFFFFF`. Text 26 px
  (so it's readable at laptop size), line height 1.25, padding 14 × 20, radius 26, max width 400 px, with the
  usual tail on a sender's last bubble.
- **Each sender:** the **name** above their bubble (14 px, `#8E8E93`, indented to the bubble) and their **round
  photo** (40 px) to the left of the bubble, bottom-aligned. These are the brief's "name and small round photo".
- **Typing dots:** a `#26262A` bubble (68 × 44) with three 10 px dots `#8E8E93`. Each dot's alpha goes .35 → 1 → .35,
  period 0.9 s, offset 0.15 s per dot (a pure function of t). The sender's name and photo show with the dots.
- **A bubble arrives:** the dots bubble morphs into the message bubble (width and height ease-out over 180 ms; the
  text fades in over the last 120 ms), and the thread above slides up by the new height over 180 ms, ease-out.
- **Tapbacks:** a 34 px round badge `#3A3A3C` with one emoji, on the top-right corner of the bubble it reacts to.
  It pops in at scale 0.4 → 1.1 → 1.0 over 220 ms.
- **The input bar** sits at the bottom of the screen (from y 980): a rounded field with a hairline border and no
  placeholder text. No keyboard.
- **The photos:** the same three Commons files in `presentation/loop-video/people/` with the same tone (saturation
  80 %), cropped round from their eye points in `content.mjs`, with the eyes at 42 % of the circle's height. Draw them
  from the full-size originals so the 3.4× zoom stays sharp. **Ines's photo** is a round crop of v3 shot 1's first
  frame (her from behind in the spotlight), live from the same drawing, so the push into it is one continuous image.
- **Type:** the film's font stack (SF Pro Text / Inter for the chat; SF Pro Display for the caption as in v4).
  Emoji from the system emoji font.

---

## The chat lines (word for word)

| # | Who | Line | Words |
|---|---|---|---|
| 0 | **You** (blue, already sent when the chat opens) | Salary talk tomorrow. Any tips? | 5 |
| 1 | **Barack Obama** | Let me be clear: you've earned this. | 6 |
| 2 | **Tony Robbins** | YES!! Stand tall. Ask for MORE 🔥 | 6 |
| 3 | **Warren Buffett** | Rule No. 1: never say your number first. | 8 |
| — | system line, centred, 14 px `#8E8E93` | You added Ines Duarte | 4 |
| 4 | **Ines Duarte** | *(typing dots only; she never answers here. Her answers come in shots 6–8.)* | 0 |

**Tapbacks (reacting to each other):**
- Obama 😂 on Robbins' caps (at 3.0 s).
- Robbins ‼️ on Buffett's rule (at 3.9 s).

**The header changes once:** when Ines is added, her round photo joins the three at the top and **3 agents**
becomes **4 agents**.

Why these lines:
- **Each one is a voice you'd know in one line**, a playful riff on their public style, not something they said:
  Obama's measured *let me be clear*, Robbins' all-caps energy, Buffett's *Rule No. 1* (a riff on his famous rule,
  not a quote of it).
- **They answer *you*.** The blue bubble at the top makes "agents you can talk to" obvious without a caption.
- **Buffett hands over to Ines.** *Never say your number first* is the idea behind *The Quiet Number*, her talk at
  14:20, the passage the film closes its circle on in shot 8. So the opening now feeds the surprise too.
- **The funny is in the reactions**, not in long jokes: Obama laughing at Robbins' caps, Robbins shouting at
  Buffett's dry rule. They're two emoji, so there's nothing extra to read.

---

## The shot list (0–7.0 s; everything after is v4)

Camera = centre (cx, cy) in frame px and scale s, as in `PLAN.md`. Frame 1920 × 1080, 60 fps.

| # | Time (s) | The one thing shown | Camera | Text allowed on screen |
|---|---|---|---|---|
| C1 | 0.0–1.9 | **Obama messages you.** 0.0–0.3 fade up from the seam's dark: the phone screen, black and empty except the input bar. 0.30–0.55 the banner drops in from above the screen's top edge (ease-out, 8 px overshoot). 0.55–1.10 the camera zooms into the banner, so his photo, his name and his line fill the frame. It holds there. | 0.0–0.55: s 1.0, centre (960, 560). 0.55–1.10: ease-in-out to **s 3.4** on the banner's centre. Hold to 1.9 (a slow drift to s 3.5). | `Barack Obama`, `Let me be clear: you've earned this.` |
| C2 | 1.9–2.3 | **Into the chat.** The "tap": the banner pulses (scale 0.98 for 80 ms) and opens into the chat. The banner fades as the chat comes up under it (the chat's bubble 1 is where the banner's line was). Header, your blue question, Obama's bubble with his name and photo. | 1.9–2.3: ease-in-out back to **s 1.12**, centre (960, 540). | header (`The Board`, `3 agents`), line 0, `Barack Obama` + line 1 |
| C3 | 2.3–3.1 | **Robbins jumps in.** 2.30–2.75 his name, photo and typing dots. 2.75 the bubble arrives (line 2). 3.00 Obama's 😂 lands on it. | s 1.12 → 1.14, a slow drift down the thread. | + `Tony Robbins`, line 2 |
| C4 | 3.1–4.6 | **Buffett has the last word.** 3.10–3.55 his name, photo and dots. 3.55 line 3 arrives. 3.90 Robbins' ‼️ lands on it. 3.9–4.6 is the read: all four lines are on screen together, and nothing moves but the drift. | s 1.14 → 1.18 | + `Warren Buffett`, line 3 |
| C5 | 4.6–5.6 | **You add Ines.** 4.60 the system line *You added Ines Duarte* fades in under Buffett's bubble (the thread slides up). The header gets a fourth photo and **4 agents**. 4.85 her name, round photo and typing dots appear. | s 1.18, the centre eases onto Ines's round photo (4.6–5.6). | + `You added Ines Duarte`, `4 agents`, `Ines Duarte`; caption from 4.9 |
| C6 | 5.6–7.0 | **Through her photo, into her stage.** The camera pushes into Ines's round photo, the same move and timing as v4's push into card 4. Her typing dots fade out at 5.7. The chat fades to the field as it leaves the frame (5.8–6.4), and the circle's edge opens past the frame's corners by 6.6. At 7.0 the frame is v4's 7.0 s frame: v3 shot 1, her talk, playing. | 5.6–7.0: ease-in, s 1.18 → the scale where the 40 px circle covers the frame, then hands over to v3's camera at 7.0 with matched velocity. | caption until 6.6; from 6.6 nothing but the stage |
| 1–9 | 7.0–55.0 | **v4, unchanged.** Same frames, captions, credit timing and seam. | as v4 | as v4, plus the new credit line in shot 9 |

**Caption:** *Anyone whose work you have.* 4.9–6.6 s, the same words, times, size and baseline as v4. Nothing of
the chat sits behind it: by 4.9 the camera has moved onto Ines's photo and the thread is above the caption's band.
If it still overlaps, the chat dims to 40 % under the caption band (as v4 dims the three cards).

**No other captions in 0–7 s.** The chat speaks for itself.

### Reading time

Four lines of 5–8 words plus one system line in 7 s. Each line stays on screen once it arrives, and 3.9–4.6 s is
a calm read of all four together. A first-time viewer gets the gist (*they're answering me, each in their own
way*), and the loop gives them the jokes on the second pass. **Don't speed up the typing dots to buy reading time,**
because the dots are the "it's live" feeling.

### Seam

Unchanged from v4: 54.8–55.0 s is dark, and 0.0–0.3 s fades up from the same dark into the black phone screen.
The banner arrives after the fade, so the first frames are calm.

---

## The credit line (shot 9, and word for word under the video on the website)

> Not affiliated with or endorsed by the people shown. Their messages are invented for this video.
> Photos: Pete Souza / The White House (public domain); Steve Jurvetson, CC BY 2.0, cropped and toned; US International Trade Administration (public domain).

Same style and place as v4 (14 px, `#8C9A90` at 60 %, two lines centred at y ≈ 1030 and 1050). Only the first
line changes. In `content.mjs`, `CREDIT` becomes these two lines.

---

## Honesty check

- **The rule change, stated plainly.** v4 said *no invented words from real people*. The user asked for
  in-character messages, so v5 has them, **in the opening only**, with three guards:
  1. **Playful advice in their public style.** No politics, no money tips beyond the joke, nothing that reads as a
     real statement or a real event. Nothing is a known quote word for word.
  2. **Nobody mentions the product.** None of them praises Agent Creator or says they use it. They only answer
     the user's question.
  3. **The credit says so:** *Their messages are invented for this video.*
- **The header says what they are:** *3 agents*, then *4 agents*. It's the quiet truth in the frame.
- **The app doesn't send messages to your messaging app today.** The opening is a dramatised group chat, the way
  it feels to have them on call. From 7.0 s the film shows the real app (its real Talk screen in shots 6–8). This
  goes to the user at the hand-off, not buried.
- **No device or brand copied:** no phone bezel, no status bar, no Apple logo, no "iMessage". The bubble colours and
  tapbacks are common chat conventions.
- **The endorsement flag from v4 gets stronger.** Invented messages next to real faces raise the publicity and
  false-endorsement risk. My call stays the same: fine for pitches, demos and private links. **The public website
  waits for the user's decision**, ideally after a quick legal check. The safe public version uses invented faces
  in the same chat (a day's work, the same timing).
- **No *born / alive / soul / private / offline*** anywhere in the opening.

## Done means (for the build and sign-off phases)

- 55.00 s, 3300 frames, 1920 × 1080, 60 fps. **Frames 7.0–55.0 s are v4's frames** (spot-check 7.0, 9.0, 32.5 and
  52.5 s against `out/agent-creator_loop_55s.mov`; only the credit line in shot 9 differs).
- The chat lines, names, header, system line and credit are word for word as above, from `content.mjs`, and
  `check-text.mjs` passes at **1.0, 2.5, 4.2, 5.8, 6.9 s** plus v4's midpoints from 9.0 s on.
- **The two-second test.** A still at 1.0 s (the zoomed banner): a stranger says "Obama messaged me". A still at
  4.2 s (the full chat): a stranger says "they're answering my question". Shutter makes both stills, and Steve
  judges them.
- At 6.9 s and 7.0 s there's no jump into v3 shot 1, and the seam (54.9 → 0.1 s) is the same dark.
- Render to `presentation/loop-video/out/agent-creator_loop_v5_55s.mov`. Don't touch v4's files. At sign-off
  (G4), v4 is kept as `…_v4_55s.mov`, and v5 goes to the live links.

---

## G4 sign-off (Steve, 2026-12-04): **signed off**

Judged on stills decoded from `out/agent-creator_loop_55s.mov` (55.00 s, 3300 frames, 1920×1080, 60 fps) at
0.15, 0.6, 1.0, 1.9, 2.1, 2.3, 2.6, 3.05, 4.2, 4.9, 5.4, 5.8, 6.2, 6.6, 6.9, 7.0, 52.5 and 54.9 s.

| Shot | Verdict |
|---|---|
| C1 | Passes the two-second test: at 1.0 s the banner fills the frame, "Barack Obama messaged me" in one look. The drop and zoom are calm. |
| C2 | The tap opens into the chat. The 0.2 s dissolve lets the banner sit on the header text for a few frames; it reads as a dissolve, not a fault. |
| C3–C4 | Feels real and fun: names over bubbles, round photos, typing dots, 😂 and ‼️ land on the right bubbles. At 4.2 s, "they're answering my question" in two seconds. Every line word for word. |
| C5 | *You added Ines Duarte*, the fourth header photo and **4 agents** all show. Her 40 px photo is dark, but that's on purpose: the push reveals her. The caption crosses the phone's edge but reads cleanly. |
| C6 | The zoom lands: the circle holds her stage at 6.2 s and opens to the full frame by 6.6 s. 6.6, 6.9 and 7.0 s are the same frame, so there's no jump into v4. |
| 9 / seam | The credit line is word for word. 54.9 s is the field's dark, and 0.15 s fades up from the same dark. The seam is clean. |

Still open for the user, not for the build: **the public website waits for their decision** on real faces with
invented messages (see the honesty check).
