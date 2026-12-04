# Loop video v4: "Talk to Barack Obama."

Steve, 2026-12-04. For **Shutter**. Builds on `loop-video-script-v3.md` (signed off, 50 s), which stays the live
video until v4 is signed off. Roadmap: "Loop video v4" in `update v1.md`.

**Why v4:** v3 tells the story well, but a stranger needs 10–15 s to work out *what* Agent Creator is. The user
wants that answered in the first 2–3 seconds, with real people they already know.

---

## The one bold idea

**Put a famous face above the app's own talk box. Let the box say the rest.**

The app's Talk box already says `Talk to {name}` (`talkPlaceholder()` in `src/server/public/agent-page.js`).
So the opening has no caption, no logo and no explanation. It shows a real face and, under it, the real app
line **Talk to Barack Obama**. Two words of UI and one face are enough. A viewer understands it straight away:
*this turns a person into someone I can talk to.*

Then we break the pattern. After three famous faces, the fourth card is someone nobody knows: Ines Duarte on her
stage, seen from behind. The caption tells you why that matters: **Anyone whose work you have.** The camera goes
into that card, and the v3 story starts from there. The famous faces show *what* Agent Creator makes. Ines shows
*how*, and that it works for your own person, not just celebrities.

**Why it's rebellious:**
- **Hard cuts.** Every other join in the film is soft. These three cuts are the only fast moment. That's the jolt,
  and then the calm v3 rhythm takes over.
- **No caption over the faces.** The app's own words do the selling.
- **We never put words in a famous person's mouth.** The box stays a placeholder: no question sent, no answer.
  That's a legal choice and a taste choice. The only answers in the film are Ines's, and she's invented.

**Headline (end card, unchanged):** *Drop in a life's work. Talk to it.*

---

## The people and their photos

Three faces, and three is the most we use. Each photo is free to use, and each one is **cropped to the same
head-and-shoulders frame with the eyes on one line**, then **toned to the field** (saturation 80 %, a soft dark
vignette fading into `#0B0F0D`, no filters on the face itself). People have to recognise the faces; that's the
whole point, so no heavy stylising.

| # | Person | File (Wikimedia Commons) | Author | Licence | What we must do |
|---|---|---|---|---|---|
| 1 | **Barack Obama** | [`President Barack Obama.jpg`](https://commons.wikimedia.org/wiki/File:President_Barack_Obama.jpg), 2687×3356, official portrait, Oval Office, 6 Dec 2012 | Pete Souza, Official White House Photo | **Public domain** (work of the US federal government) | Nothing for copyright. Credit anyway (good manners). |
| 2 | **Tony Robbins** | [`Tony Robbins 1.jpg`](https://commons.wikimedia.org/wiki/File:Tony_Robbins_1.jpg), 1350×1800, TED 2006 | Steve Jurvetson (via Flickr) | **CC BY 2.0** (no share-alike) | Credit the author and licence, link the licence, and say it's been changed ("cropped and toned"). |
| 3 | **Warren Buffett**, standing in for Alex Hormozi (see below) | [`Warren Buffett at the 2015 SelectUSA Investment Summit (cropped).jpg`](https://commons.wikimedia.org/wiki/File:Warren_Buffett_at_the_2015_SelectUSA_Investment_Summit_(cropped).jpg), 818×1090, 17 Apr 2015 | US International Trade Administration | **Public domain** (US federal government work) | Nothing for copyright. Credit anyway. |

Checked against the Commons API on 4 Dec 2026 (licence, author and size above come from the file pages).

**Alex Hormozi: there's no free photo.** Commons has no photo of him, and his own photos are copyrighted. We don't
take one from Google or Instagram. Buffett fills the same role (the money and business mind) and is easy to
recognise at 1.4 s. **If the user wants Hormozi**, they need to send a photo his team has licensed for this use.
Then it's a straight swap: same crop, same tone, `Talk to Alex Hormozi`.

Rejected options: Oprah Winfrey (`Oprah Winfrey 2016.jpg`, public domain) is a good alternate if the user wants a
woman in the row. Einstein is out, because his estate actively enforces his likeness.

### Endorsement: a flag for the user, before the public website

A free licence covers the **photo's copyright only**. It does **not** give permission to use the **person** in
an ad. US "right of publicity" laws (and EU personality rights) apply to the commercial use of a face, whoever
took the photo. On a product page, a famous face next to `Talk to …` can read as "they use this" or "they
approved this agent".

- **In the video:** the end card gets a small credit and disclaimer line (shot 9 below).
- **On the website:** put the same line directly under the video.
- **My call:** fine for pitches, demos and private links. **Before this goes on the public website, the user
  decides**, ideally after a quick legal check. The safe public version has the faces swapped for invented ones
  (a 1-day change, the same layout). I'll raise this with the user at the hand-off, not bury it.

---

## Length: 55 s

**Opening 7.0 s + v3 trimmed to 48.0 s = 55.0 s** (3300 frames, 1920×1080, 60 fps, silent).

- **v3 shot 1 (her talk) goes from 5 s to 4 s.** It used to be the hook. The opening is the hook now, so shot 1
  only needs to set up the 14:20 pause. The pause moves from 3.6 s to 2.8 s into the shot.
- **v3 shot 2 (her folder) goes from 5 s to 4 s.** The viewer already knows where the story is heading, so the
  folder can scroll faster.
- **Everything else stays as signed off.** The three exchanges are what the user asked for, and the homes and the
  mark are the "it forms" moment. I didn't cut them.
- **Why not cut harder:** 55 s still fits every feed and loops well on a page. Any more cuts would come from the
  conversation, and the user asked for more conversation, not less.

---

## The shot list (new times)

| # | Time (s) | Length | The one thing shown | Caption | Text allowed on screen |
|---|---|---|---|---|---|
| O1 | 0.0–1.8 | 1.8 s | **Barack Obama.** Fade up from black (0.0–0.3 s). His portrait, centred, head and shoulders filling about 62 % of the height, toned into the dark field. Under it is the app's Talk box (its real CSS: glass, rounded, 720 px wide) with the placeholder **Talk to Barack Obama** and the caret blinking once. A few firefly drifters in the dark around him. | none | `Talk to Barack Obama` (the placeholder, the app's `--quiet` colour brought up to 85 % for legibility). Nothing else. |
| O2 | 1.8–3.2 | 1.4 s | **Tony Robbins.** **Hard cut.** Same frame, same box, same eye line. | none | `Talk to Tony Robbins` |
| O3 | 3.2–4.6 | 1.4 s | **Warren Buffett** (or Hormozi if licensed). **Hard cut.** Same frame. | none | `Talk to Warren Buffett` |
| O4 | 4.6–7.0 | 2.4 s | **And anyone.** The camera pulls back fast (300 ms, ease-out), and the face becomes the third of **four cards in a row** on the field, the same size, each with its Talk box line under it. The fourth card, on the right, is **Ines's stage**: the v3 talk frame (her from behind in the spotlight, the hall in silhouette). It has no name and no box. The three famous cards dim to 40 %. At 5.6 s the camera pushes into the fourth card, which fills the frame by 7.0 s. | 4.9–6.6: **Anyone whose work you have.** | The caption, the three `Talk to …` lines (dimmed), nothing on card 4. |
| 1 | 7.0–11.0 | 4 s | **Her talk.** As v3 shot 1, already playing. It **pauses at 9.8 s**, and the player reads **14:20**. | 7.4–10.6: **Every talk.** | As v3 shot 1. |
| 2 | 11.0–15.0 | 4 s | **Everything she made.** As v3 shot 2, with a slightly faster scroll. | 11.5–14.5: **Every book. Every note.** | As v3 shot 2. |
| 3 | 15.0–20.0 | 5 s | **One drop.** As v3 shot 3 (⌘A, 412, drop at ≈ 18.6 s). | 15.6–19.4: **Drop in a life's work.** | As v3. |
| 4 | 20.0–24.0 | 4 s | **It all finds its place.** As v3 shot 4. | 20.6–23.4: **Every file finds its place.** | As v3. |
| 5 | 24.0–29.0 | 5 s | **It becomes her.** As v3 shot 5 (flash at ≈ 27.4 s). | 24.6–28.4: **It learns how they think.** | As v3. |
| 6 | 29.0–36.0 | 7 s | **First question.** As v3 shot 6. | 29.8–35.4: **Talk to it.** | As v3. |
| 7 | 36.0–42.0 | 6 s | **She answers like herself.** As v3 shot 7. | 36.6–41.4: **It answers the way they would.** | As v3. |
| 8 | 42.0–50.0 | 8 s | **The proof, and the surprise.** As v3 shot 8 (Where from clicked at ≈ 45.6 s, `[14:20]` passage from `The Quiet Number – Porto 2018.mp4`). | 46.2–49.4: **See exactly where it came from.** | As v3. |
| 9 | 50.0–55.0 | 5 s | **The line.** As v3 shot 9: her mark, the headline and the tag. **New:** a credit line along the bottom from 50.4 s. The mark loosens at 53.0 s and is dark by 54.8 s. | 50.6–54.4: **Drop in a life's work. Talk to it.** + **Agent Creator · for Mac** | The headline, the tag, and **the credit line** (below). |

**The credit line (shot 9, and word for word under the video on the website):**
> Not affiliated with or endorsed by the people shown. Photos: Pete Souza / The White House (public domain);
> Steve Jurvetson, CC BY 2.0, cropped and toned; US International Trade Administration (public domain).

14 px, weight 400, `#8C9A90` at 60 %, two lines centred at y ≈ 1030 and 1050. It's small and readable when
paused, and nobody reads it at speed. That's fine: it's there for the record, not for the story.

### How the opening hands over to v3

- **The pull-back in O4 turns the faces into cards**, so they're agents in the app's world and not posters.
- **Card 4 is v3's first frame.** The push into it is one continuous camera move, with no cut, so the stranger's
  talk *is* the start of the old story. "Anyone whose work you have" becomes Ines on the next beat.
- **The circle still closes.** Shot 8 still cites 14:20 from the talk. The opening adds a second, wider circle:
  the end card fades to dark, and the dark fades up into Obama. Famous minds → your own person → the line →
  famous minds.

### Seam

54.8–55.0 s is dark (the mark has faded out). 0.0–0.3 s fades up from the same dark into O1. Same dark frame, no
jump.

---

## Honesty check

- **`Talk to {name}` is the app's real line** (`talkPlaceholder(name, true)`; before the first answer the box
  says `Say hello to {name}…`). We use the "answered" form because it's shorter and matches the headline. Shutter
  renders the real `#talk-box` CSS, not a lookalike.
- **The app doesn't ship with famous agents.** The video doesn't say it does. It shows what you can make if you
  have someone's work (O4 says this word for word). Nothing in the film claims the people took part.
- **No invented quotes from real people.** No question is sent to a famous face, and no answer appears.
- **No *born / alive / soul / private / offline*.** The new caption is *Anyone whose work you have.*
- **The rule change, stated plainly:** v1–v3 said "no real person, ever". The user asked for real people in the
  opening, so v4 changes that **for the opening only**. The story, the folder, the files and every answer stay
  invented (Ines Duarte).

## Done means (for the build and sign-off phases)

- 55.00 s, 3300 frames, 1920×1080, 60 fps, shots on the times above, and a dark-to-dark seam.
- O1–O3: one face, one `Talk to …` line, the same crop and eye line (the eyes within ±4 px across the three
  shots), hard cuts on 1.8 and 3.2 s.
- The two-second test: a still at 1.0 s, shown to someone who has never heard of the app, gets "you can talk to
  Obama". Shutter makes the still and Steve judges it.
- `check-text.mjs` at the new midpoints: 0.9, 2.5, 3.9, 5.8, 9.0, 13.0, 17.5, 22.0, 26.5, 32.5, 39.0, 47.0, 52.5 s
  (shot 8 is checked after the passage opens). Only the text allowed in each row is on screen.
- The credit line on the end card is word for word as above, and the photo files sit in
  `presentation/loop-video/people/` with a `SOURCES.md` (file page URL, author, licence, what we changed).
- Hand-off: `presentation/loop-video/out/agent-creator_loop_55s.mov`. The v3 `…_50s.mov` stays as it is.
