# P7 · The icon is born: the magic moment (Merlin)

Merlin (Magic Director), 2026-12-10. For **Jony** (`Reports/agent-icon-spec.md`), then **Eraser**
(`Reports/agent-icon-signoff.md`). Builds on `Reports/agent-icon-roadmap.md` and `Reports/agent-icon-behaviours.md`
(Columbo: **I1–I14**, **W-A–W-I**, **Q-A–Q-I**). Follows `principles/magic-ux/*.md`.

**Two moments only.** ① **First sitting**: the icon is born at the build's real finish. ② **Their face**: a photo
takes the icon's spot (P11, written now so it plugs in). Everything else about the icon is still, on purpose.

**No new on-screen words.** The world lives in motion here. The finish keeps its shipped words (`Agent built · 17:48`
in the chat, `[Name] is built. Talk to [Name].` in the status line). Internal names (never on screen): *First sitting*,
*the sparks*, *Their face*.

---

## 1. The person and the true job

- **Mood at the finish (I4):** tired from waiting, curious, a little hopeful. They watched their files turn into
  fireflies for minutes. Now they want one answer: *"Did it work, and is it really them?"*
- **True job of the icon:** daily, *"let me find my agent in one glance"* (I1–I3). Once, at birth: *"show me this
  face is grown from my material, not stuck on."* (I4, I8)
- **The human truth:** people don't re-roll what they watched grow. A child's drawing on the fridge is never
  "regenerated". If the icon is *seen* coming from the same lights they watched, it is theirs. If it pops in, it's a
  logo, and they ask for another (I8). The framing does half the work, so the birth must be seen, once.

## 2. Where else this job is done (searched wide, tested hard)

| Source | How it maps | Verdict |
|---|---|---|
| **Fireflies sending one spark each into a lantern jar** | lit files → the dots of the icon; jar = the icon's spot | **Kept: the world.** It's the app's own creature, the sparks come from the lights they watched, and nothing leaves the field (the files stay put) |
| A portrait sitter, the painter's last stroke, the varnish | the build = the sitting; the finish = the portrait is done | **Kept as the name** (*First sitting*), fits the portrait-studio world and "Draw three more" sittings later. Not a look: a painted canvas would be a second visual language |
| A newborn's footprint taken at the hospital | made from the body itself, taken once, kept forever | **Kept as evidence** for "once, then never again". Not a look |
| A wax seal pressed on a letter | the mark sets the moment the work is finished | Cut. A stamp is pressed *onto* something: exactly the "logo stuck on" feeling we avoid |
| A constellation named when the stars line up | dots → a figure | Cut as the moment: it's P11's large zoom. Kept as the link (the icon is its small zoom) |
| A tree ring / pearl growing in layers | grows, never reshapes | Kept as the rule for *after* the birth (new files add dots outward; old dots never move) |
| Developing a polaroid | the image slowly appears from nothing | Cut. It appears from *chemistry*, not from the material; and a slow fade feels like loading |

**Recommended:** the sparks (below). **Backup 1:** no flight. The icon's dots light one by one in its spot, in spiral
order, in the same frame as matching field fireflies blink once (the Reduce Motion version, for everyone). Lighter;
still honest. **Backup 2:** the icon simply appears with one shared `flash()` of all its dots. Lightest; loses the
"from my material" proof, so use only if the build team runs out of time.

---

## 3. Moment ① · First sitting: the icon is born (I4 · Q-A · Q-B)

```
 field (left)                         menu header (right)
  ·  ✦  ·   ✦                          ┌──────────────────────┐
    ✦    ·     ✦ ─ ─ spark ─ ─ ─ ─ ─ ▶ │ (◌)  Interview coach │
  ·   ✦   ·  ✦  ─ ─ spark ─ ─ ─ ─ ─ ─▶ │  ↑ the icon gathers  │
  (lit files give a spark; they stay)  └──────────────────────┘
```

| | |
|---|---|
| **Trigger** | The server's real finish of the first build (`built`, with `endedAt`), live on `/new`: the same frame where chat and Create unlock and `Agent built · [time]` appears (`left-side.js` `built(at)` → `toAgent({ animate: true })`). Never before (an icon before the finish would be a lie about the agent, I4). Never on reopen, never on a later rebuild |
| **Where** | The icon's spot next to the agent's name in the creation screen's menu header (Jony sizes it). Until this frame the name is alone there, as ONE-FLOW decided (no emblem during reading) |
| **Motion** | Each dot the icon will have (≤ 60, `PLACED`) is a **spark** from the field firefly of the file that dot belongs to. The field fly brightens a touch as it gives (`flash()` rise, 120 ms), a small spark lifts from it and drifts to its own slot in the icon. Sparks land in **spiral order** (slot 0 at the centre first, outward), so the icon visibly grows from the middle: the same rule it will follow for life. When the last spark lands, all dots blink **once together** (`flash()`, 1020 ms), then each falls onto its own beat. That first shared blink is the "it's alive" beat |
| **Timing** | Starts in the finish frame, after nothing. Stagger 0–600 ms in spiral order; each flight 700 ms, `inOutQuad`, slight arc, no trail. Shared blink at ≈ 1.3 s, done by ≈ 2.4 s. Then still. Everything works from frame 0: chat takes typing, Create is live, focus never moves. A key press or click in the chat skips the rest (sparks land at once). Window hidden: on return, show the end state, no replay |
| **Wording** | None new. The shipped finish words carry it: chat event `Agent built · [time]`, status `[Name] is built. Talk to [Name].` The icon's accessible name is just `[Name]` (it's a face, not a status). Screen readers hear the existing status line, nothing extra |
| **Why it helps** | It answers "is this made from my material?" without a sentence (I4, I11): the doubter sees the same lights become the face. Because they watched it grow, fewer ask to "make it again" (I8). Because it grows from the centre in slot order, the icon they meet tomorrow in the list is *exactly* the picture they just watched form (I1, W-B) |

**Honest edges (no magic on errors, scores, sources or private material):**
- Files that failed or weren't used give **no spark**. They aren't in the agent, so they aren't in its face. The run
  line still names them plainly (`· 1 had no text`); the birth never covers or delays it, and never sits over it.
- Sparks are bare light. No file names, no hover labels, no topic words travel with them (W-F).
- Big builds (past `FIELD_CAP`): a dot whose file has no drawn fly gets its spark from the nearest drawn fly of the
  same colour. Still ≤ 60 sparks; the extra MB only add glow, as `createDna` already does.
- A build where nothing could be used: no sparks, no birth. The icon shows its plain rest look (Jony's Q-D answer).
- The icon never says anything about quality: no brighter birth for a "good" build, no dimmer one for a weak one.
  Same motion for every agent.

**Remembered once per agent.** The server keeps that the icon was born (a time next to `look.seed`; Jony names the
field). Any later visit, rebuild or restart draws the icon lit and at rest in the first frame. That's W-H.

**Weight:** medium-light. ≤ 60 sparks on one overlay canvas, for ≈ 2 s, once per agent. Reuses `flash()`, the
spiral `slot()`, `inOutQuad`, the existing tap-to-section flight in `creation-screen.js`, and `createDna`'s landing.
**Builds:** Rauno (motion), Uncle Bob (the finish hook and the "born" flag).

## 4. After the birth: still, and only ever growing

This isn't a moment. It's the promise that makes the moment worth anything.

- **Still in every daily spot.** Home list, left side and chat header show the icon lit, at rest, the same pixels
  (I1–I3). It never pulses while the agent thinks, never dims or glows with a score, a source or a quality rating
  (W-E). Daily Talk: nothing moves before the first words.
- **Fixed part + growing part (I7).** Shape, tilt and beat are set once by `look.seed`; a rename never reshapes it.
  New learned files add dots in the next free slots, outward, one by one, with the existing landing; old dots never
  move. Read as "it learned", never "it changed".
- **Hover:** the one-flash `notice()` only on a single large icon (agent page). The creation header is a small
  32 px spot: still, no hover (spec §0, Eraser E5). List and left-side rows: no flash, so a moving mouse doesn't make the list flicker (I10).
- **Reduce Motion:** see §6.

## 5. Moment ② · Their face: a photo takes the spot (P11 · I9 · Q-C · W-D)

| | |
|---|---|
| **Trigger** | The user picks a photo (`Use a photo…`, P11) and it is saved. Also its reverse: `Remove` on the photo |
| **Motion** | One 300 ms crossfade, in **every visible spot at once** (list, left side, chat header, creation header). Icon out, photo in, same circle, same size. No goodbye, no sparks flying off, no shrink to a badge |
| **Timing** | 300 ms, once per change, after the save succeeds. A failed save changes nothing and says so plainly |
| **Wording** | Only the existing labels (`Use a photo…`, `Remove`, `Undo`). No "goodbye", no "replaced your icon" |
| **Why it helps** | Clone-makers get "now it's him" (I9) with no second face in any spot (W-D). The icon isn't lost: it is kept from the same seed and comes back unchanged, with the same crossfade, if the photo is removed. So trying a photo is safe and needs no confirm |

**Rules that make it simple:**
- **One face per spot, never two.** Photo if there is one, else the icon. Never the icon as a badge on the photo,
  never side by side.
- **A photo before the first build** (if P11 ever allows it): there is no First sitting. The photo is the face and
  the sparks don't fly. Light isn't sent into someone's photo.
- The large zoom (constellation, DNA tab) still shows the fireflies with a photo. It is the agent's soul, not its face,
  so it isn't a "spot".

## 6. Reduce Motion

- **First sitting:** nothing flies. In the finish frame, the field flies that give a dot brighten once in place (the
  120 ms rise only), and the icon's dots **turn on one by one in spiral order** (the existing `STEP_REDUCED`, 60 ms
  apart, capped so the whole icon is on within 600 ms). No shared blink, no beat afterwards. Light only, no movement.
- **After:** still, lit, no blink, no drift (as `createDna` already does). New dots just turn on.
- **Their face:** an instant swap, no crossfade.
- Skipping, the "born" flag and the honest edges are the same in both modes.

## 7. Ideas from inside the world, and the filter

**Kept:** sparks from lit files only · the field keeps its fireflies (a spark, not the fly itself, so nothing
"disappears", build-moment ⚑E2) · spiral order from the centre = the lifelong growth rule · one shared first blink,
then each on its own beat · birth in the same frame as the unlock, never blocking · skip on type or click · remembered
per agent, never replayed · no new words · photo crossfade everywhere at once · the icon returns unchanged when a
photo is removed.

**Cut, and why:**
- *The whole field flies into the icon.* The meadow emptying reads as "my files are gone", and 3,000 movers is a
  blizzard.
- *A ring or halo drawn around the newborn icon.* Decoration; a ring already means "needs you" in this app.
- *The name writing itself in light next to the icon.* The name is already there; it would delay reading it.
- *A soft chime when the sparks land.* There's no sound in the app (FULL-UX §8). And it'd repeat for collectors weekly.
- *The Sketcher saying "Meet [Name]'s face!"* A second announcement next to `Agent built`, and it frames the icon as
  chosen, which invites re-rolls (I8).
- *A caption "made from your 36 files" under the icon.* A legend. The doubter's one honest sentence belongs on the DNA
  tab (I11), not in the moment.
- *Brighter or bigger birth for bigger builds.* It reads as a score (W-E).
- *Replaying the birth on hover, or a "watch again" button.* A button that only plays an animation (design rules X10),
  and it makes the face perform.
- *The icon "breathing" in the chat header while the agent answers.* A status on the face (W-E, I2).
- *A goodbye flutter when a photo replaces the icon.* Drama for a small act. And it implies the icon is gone, which
  it isn't.
- *The icon forming already during the build, dot by dot.* They'd bond with a half-face that then changes (I4); the
  DNA is only known at the finish.
- *A polaroid-style fade-in.* Reads as loading, not growing.

## 8. Marked for Eraser

| # | Idea | Risk | My call |
|---|---|---|---|
| **⚑ M1** | Field flies brighten as they give a spark | Could read as "this file is being processed again" | Keep: 120 ms rise only, after the build ended, never a breath. Cut to Backup 1 if a person test reads it as work |
| **⚑ M2** | The shared first blink of all icon dots | Could read as a status flash | Keep: once per agent, live only. It's the existing `flash()` curve |

## 9. Checks someone could test

All in an offscreen headless browser on the app opened with Start, never the real screen. Pixels, not only state.

1. On a live build finish, the icon spot is empty (no icon pixels) in the frame before the server's finish and has
   lit pixels within 2.5 s after. Chat takes typing and Create is live in the finish frame itself.
2. The final birth frame and the home list's icon for that agent (scaled to the same size) match pixel for pixel,
   allowing only for blink phase. Compare under Reduce Motion, where there's no blink.
3. The count of sparks equals the icon's dot count (≤ 60). No spark starts at a failed or unused file's fly.
4. The field's lit fireflies are all still drawn after the birth (count before = count after).
5. Reopen `/new` for that agent, restart the app, rebuild: the icon is lit at rest in the first frame, with no
   overlay canvas and no spark.
6. A key press in the chat during the birth puts the final icon in place in the next frame. Focus never moves.
7. Reduce Motion: no pixel moves position during the birth. Dots go from off to on in spiral order, all on within
   600 ms. Positions are identical 1 s apart afterwards.
8. With `· 1 had no text` on the run line, the line is fully visible (no overlap) throughout the birth.
9. Photo saved: every visible spot shows the photo and no icon pixels within 350 ms. No spot shows both. Remove the
   photo: the icon comes back pixel-identical to before.
10. While the agent answers in Talk, the chat header icon's pixels don't change.

## 10. Hand-offs

- **Jony:** place the icon spot in the creation menu header (empty until the finish), size it, and spec the sparks
  (overlay canvas, spark size and light) in the shared drawing. Answer Q-D (zero used files), Q-E to Q-H. Name the
  "born" flag next to `look.seed`. Turn §9 into acceptance checks.
- **Rauno (via Jony):** the spark flight reuses the tap-to-section flight; the landing reuses `createDna`'s slot order.
  Skip on input; no replay on restore.
- **Uncle Bob (via Jony):** the finish hook is `built(at)` in `left-side.js`. Save the "born" time once on the server,
  and send it with the agent so every first frame knows.
- **Eraser:** judge ⚑ M1–M2.
- **Columbo:** no on-screen words to add to §6. Internal names to note: *First sitting*, *the sparks*, *Their face*.
