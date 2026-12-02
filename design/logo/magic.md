# The Agent Creator logo: the one bit of magic

*Merlin, 2026-12-02. Phase 2 of `updates/2026-12-02 AGENT-CREATOR-LOGO - OPEN/`.
Read with `Reports/agent-creator-logo-research.md` (Columbo). For Jony (directions
and the final) and Eraser (cut review).*

## The one idea: the first light, with a life's work gathered round it

Inside the app, every agent starts the same way. Before it has any files, its logo
is **one calm gold dot** (`STILL = '#D8F26A'` in `src/server/public/fireflies-dna.js:138`).
Then each file you drop lands as a firefly on the golden-angle spiral around it,
until the cluster is *someone* (`slot()`, `fireflies-dna.js:39`).

The app's own mark is that same thing, made still:

> **One gold firefly at the heart. A few cooler lights gathered round it on the
> spiral. The heart is the brightest thing in the icon.**

- **Meaning:** many pieces of a life's work, one voice that answers. It is Steve's
  headline as a picture: *Turn a life's work into someone you can ask.*
- **Why it belongs:** it isn't a new symbol. It's the first dot every agent the
  person makes starts from. After their first agent, the Dock icon quietly tells
  them, "every agent starts here".
- **Why not the obvious ones:** a firefly in a jar is about capture (wrong for a
  person's work). A lone firefly could be any nature app. A glowing orb or a
  sparkle says "generic AI". A ring of dots round a centre is fine, but only if it
  stays on the spiral. Symmetric, it turns into a flower or a face.

## How it looks when still (this is the logo; nothing has to move)

```
   ┌───────────────────────┐   squircle, solid field #0B1410 (never glass)
   │        ·              │
   │    ·        ·         │   5–7 gathered dots, cool topic hues
   │        ◉       ·      │   (topicColor 0–2 only), dimmer and smaller
   │   ·       ·           │
   │              ·        │   ◉ = heart dot, #D8F26A, biggest, with the
   └───────────────────────┘       app's firefly halo (core toward white)
```

- **The heart dot** sits at slot 0 of the spiral, a little off the icon's centre
  (the spiral's centre, not the square's), so the mark has a lean and isn't a
  target. It's the only gold, the largest dot (about the app's `MAX_R` share of the
  box), and it carries the app's sprite glow: core about 70% toward white, then
  gold, then a soft falloff (`spriteOf()`, `fireflies-dna.js:128`).
- **The gathered dots:** 5–7 of them on slots 1–7, in at most **two** cool hues from
  `topicColor()` (green-teal and blue, 110–280°). They're smaller and dimmer than
  the heart, and none touches it. Their size can step down outward, like a real
  cluster. Seed the spiral turn and tilt from `makeLook('Agent Creator')`, so the
  app's mark follows the same rule as any agent's.
- **No faces:** no two dots of equal size side by side above the heart (they read as
  eyes). No mirror symmetry. If any draft looks back at you, rotate the tilt.
- **No rays, stars or sparkles.** Every light is a round dot with a soft glow.
- **On light backgrounds** (Finder in light mode, slides): the squircle keeps its
  dark field. The mark is always *a night with one firefly*, never dots on white.
  If a mono version is needed, the heart is the solid dot and the gathered dots
  are 40% of the same ink.

## The 16px rule: the gathering drops away, the first light stays

| Size | What's drawn |
|---|---|
| 1024–128 | heart + 5–7 gathered dots + halo |
| 64 | heart + the 3 nearest gathered dots, slightly bigger so they stay round |
| 32 | heart + 1–2 nearest dots, or the heart alone if those turn to mud |
| **16** | **the heart dot and its halo only**, on the dark field |

At 16px the mark becomes exactly what a new agent looks like in the app: one calm
gold dot. That's a clean drop-away, not a loss, because the smallest size still
says "the first light". Jony draws 16 and 32 by hand (separate SVGs, or a flag in
`build.sh`). Don't scale them down from the master.

## The optional tiny moment: the answering flash (never needed to read the mark)

Real fireflies answer each other: one flashes, and its neighbours reply. That's the
app's promise, *someone you can ask*, so it's the only motion the mark ever gets.

- **Where:** only in the app's **About window**, when it opens. Not the Dock (no
  custom Dock animation; the system bounce stays the system's), not Home, and never
  before Talk's first words.
- **What:** the heart does the app's real flash (`flash()`: 120 ms up, 900 ms down).
  Then the gathered dots answer in spiral order, 60 ms apart, each with a softer
  flash. Total under 1.6 s, once per window open, and then it rests.
- **Reduce Motion:** nothing moves. The still mark is the whole logo.
- **Sound:** none (the app has no sound).
- **Weight:** a few lines reusing `flash()` from `fireflies-dna.js`. Optional:
  shipping without it loses nothing.

## Name and meaning notes (for us, not for the screen)

The UI words stay plain (`principles/magic-ux/world-and-words.md`). None of these
go on screen, and never *born*, *alive* or *soul*.

1. **The first light.** Our name for the heart dot. Every agent begins as it, and
   the app's icon is it with a life's work gathered round. In files and notes, call
   the mark "the first light", not "the orb" or "the logo dot".
2. **The gathering.** The cool dots: the books, talks and notes. They are many,
   cooler and quieter, and they serve the one voice at the centre.
3. **The answering flash.** The only motion the mark has. A firefly flash means "I
   am here", and the answer means "I heard you". It's a reminder that the whole app
   exists so someone can be asked.

## Cut, and why

- **A firefly lighting a silhouette or head:** a human face, banned.
- **A jar or lantern of fireflies:** it's about capture, and too much detail at 16px.
- **The heart pulsing in the Dock or menu bar:** it repeats all day and pulls the
  eye. Still is calmer.
- **The full agent DNA with many hues:** pretty, but it turns to mud below 64px and
  reads as confetti.
- **A trail of fireflies flying into the mark:** that's motion drawn into a still
  icon, and too busy.
- **Spelling an "A" with the dots:** a letter costs a second to decode, and no Apple
  app icon does it well.

## Hand-off

- **Jony:** build every direction around *the first light*. At least one direction
  should be the plain version above. Keep the heart gold `#D8F26A` on field
  `#0B1410` and use the app's glow. Hand-draw 16 and 32. The answering flash is a
  note in `README.md` for a later About window, not a deliverable now.
- **Eraser:** check that 16px is the heart alone and reads on light and dark. Check
  that no draft has a face or mirror symmetry, that the only gold is the heart, and
  that there are at most two cool hues.
