# P11 · Picking a face and seeing the soul: the magic moments (Merlin)

Merlin (Magic Director), 2026-12-10. For **Jony** (`Reports/character-photo-spec.md`), then **Eraser**
(`Reports/character-photo-signoff.md`). Builds on `Reports/character-photo-roadmap.md` and
`Reports/character-photo-behaviours.md` (Columbo: **C1–C16**, **W-1–W-10**, **Q-1–Q-8**), Elon's
`Reports/agent-soul-dna-research.md`, and my P7 `Reports/agent-icon-magic.md` (*First sitting*, *Their face*).
Follows `principles/magic-ux/*.md`.

**Seven moments, all small.** Four for the face (C2–C4, C8, C10), three for the soul (C5, C6, C12), and one
deliberate non-moment (C9: the soul doesn't budge). Everything else stays plain on purpose: errors, removal
wording, the missing sliders (C11), the missing Generate button (C13), old agents without source tags (Q-7).

**Team rules this report keeps:** scores never glow · files blink, stars stay steady · one face per spot · spots
under 64 px are still · no magic on errors, deletion or private material · magic never costs the user time ·
Reduce Motion gets light-only versions. Lighting a star's files is the one place this touches *sources*: it is the
existing DNA-tab highlight, the same for every star, never weighted (see ⚑ M4).

---

## 1. The person and the true job

- **The face.** Mood: pride in a fresh agent, plus an itch: "it should look like *him*" (C2). They want it done in
  under 30 seconds and never think about it again. **True job: recognition** (C1). The face is a name you can see.
- **The soul.** Mood: doubt or curiosity ("why did it say that?", "did it get the new book?", C5, C6). **True job:
  testimony.** It's the agent showing its working, the way a good student points to the page they learned it from.
- **The human truth nobody uses:** people trust an idea more when several independent voices say it *together*.
  A rumour from one person is gossip; the same thing from three friends is true. The constellation's value isn't
  that a star has lines, it's that *these particular files agree*. The moment of pointing at a star should look like
  agreement, not like a database join.

## 2. Where else these jobs are done (searched wide, tested hard)

| Source | How it maps | Verdict |
|---|---|---|
| **Synchronous fireflies** (some species flash in unison across a whole valley on summer nights) | A star's source files = the fireflies that agree; pointing = they rise together once | **Kept: the soul moment (M3).** It's our own creature doing a real thing, and "flashing together" means *agreement* without a word |
| **A photo trimmed to fit a round locket** | Pick a picture, trim it to the circle, close it: it's now *the* face you carry | **Kept as the feeling of crop + finish (M1).** Not as a look: no locket graphic, no clasp |
| **A sitter taking their seat** (our portrait studio) | The photo or chosen sitting *settles* into the face's spot; the studio already says "sittings" | **Kept: the language** for Make (M4). Already ships as `Draw three more` |
| **Fireflies parting around a hand held still in a meadow** | Dragging an image over the face: the dots make room | **Kept (M0).** It's the drop target saying "ready" in our own language (C3) |
| **New stars appearing on a star chart after a better telescope** | A rebuild adds new file dots and new stars; old ones never move | **Kept as the rule for M5**: new light arrives, nothing reshuffles (C6) |
| Footnotes lighting in a book's margin | Claim → its citations | Cut as a look: that's what the plain file-row highlight already does. Kept as a check: rows and dots must light in the same frame |
| A family tree / genealogy chart | Idea → ancestors | Cut. Trees imply hierarchy and generations; the files are peers, not parents |
| A polaroid developing | Photo appears slowly | Cut again (P7): reads as loading |
| A wax seal / a stamp on the photo | "Kept" | Cut: a stamp is pressed *onto* something, and it would be a badge on the face (one face per spot) |
| Constellation lines drawing themselves star to star | The figure appears | Cut: lines are sources. Animating them makes evidence perform |

**Recommended world:** the fireflies we already have, at night: the face is the one you keep, the soul is the sky
they make, and agreeing fireflies flash together. **Backup 1:** same moments without M3's shared rise (files just
turn lit, as the DNA tab does today). **Backup 2:** only M2 and M3's plain highlight; every other change is instant.

---

## 3. The moments

Each row names the behaviour it serves. Times are for full motion; §4 has Reduce Motion.

### M0 · Making room: the face is ready for a drop (C3 · Q-2)

```
   dragging an image over…      ┌───────┐
                                │ ·   · │   dots ease ~12% toward the rim:
   [ photo.jpg ]  ───────────▶  │ ·( )· │   a clear centre = "put it here"
                                └───────┘
```

| | |
|---|---|
| **Trigger** | An image is dragged over the one drop target (wherever Jony and Eraser settle Q-2: inside the one place, or on the large face. Only one). Not on paste or pick, where there's no hover |
| **What happens** | The large face's firefly dots ease outward toward the rim, leaving the centre clear. Drag leaves: they ease back. Drop: M1 starts. A non-image drag (text, PDF): nothing moves; the plain refusal is Jony's |
| **How long** | 180 ms out, 180 ms back. Holds while hovering |
| **Why it helps** | C3's "flicker of doubt if nothing shows it will accept a drop" is answered in our own language, and it pre-empts the browser opening the image in a new tab. Large face only (≥ 64 px), so the small-spot stillness rule holds. If the face is already a photo, the photo dims to 70% instead (no dots to part) |
| **Weight · builds** | Light: a radial offset on the existing dots. **Rauno** |

### M1 · Settling: the photo finds its circle (C4 · C1 · C16)

| | |
|---|---|
| **Trigger** | An image arrives in the crop (drop, paste, pick, or a Generate result, C14), once decoded |
| **What happens** | The image appears at once, then glides into the **first guess** framing: centred; for tall (portrait-shaped) images, biased to the upper third where heads usually are. No face detection, so logos and book covers (C16) land honestly centred. Beside the circle, a **real-size preview row**: the 28 px face next to the agent's name, as in the list, updating live while they drag or zoom (C1: judge the crop where it will live) |
| **How long** | Glide 200 ms, `outQuad`. Any touch, scroll or key during the glide stops it where it is and hands over control |
| **Why it helps** | The glide shows *"I framed it for you, and it moves"*, so people know they can drag without a hint line (C4 expects drag + zoom). The live row stops the "just eyes at 28 px" crop (C1 friction) before it's saved |
| **Weight · builds** | Light. **Rauno** (glide, preview row), Jony places the row |

### M2 · Their face arrives (C2 · C1 · C10 · W-6)

```
  crop step                       agent page            list · left side · chat header
  ┌──────┐   circle travels       ┌──────┐              (◌) Tony   →   (☺) Tony
  │  ☺   │ ─────────────────────▶ │  ☺   │              300 ms crossfade, same frame
  └──────┘   320 ms               └──────┘
```

| | |
|---|---|
| **Trigger** | The finish word in the crop (Jony names it), after the save succeeds. Its reverse: `Remove`, and `Undo` |
| **What happens** | The cropped circle travels from the crop step into the large face's spot and becomes it (same pixels: what you framed is what you got). In the **same frame**, every other visible spot crossfades icon → photo (P7 *Their face*, A22). `Remove`: the photo crossfades out and **the same firefly face** comes back, the one it was before (original icon or chosen sitting, Q-4). `Undo` plays the same crossfade the other way. Remove gets no extra motion: deletion gets no magic, and it isn't a loss anyway |
| **How long** | Travel 320 ms `inOutQuad`; crossfade 300 ms. A failed save: nothing moves, one plain line |
| **Why it helps** | C2's delight ("now it's *him*") lands in every spot at once, so nobody wonders "did it save?" (C1 friction). The travel proves preview == result (C4). The fireflies coming back unchanged makes trying a photo safe (W-6, C10) |
| **Weight · builds** | Light: one FLIP transform + the P7 crossfade. **Rauno**; **Uncle Bob** makes every spot read the new `agent.photo` in one event |

### M3 · Keeping a sitting (C8 · W-6)

| | |
|---|---|
| **Trigger** | ① `Draw three more` in Make. ② Choosing a sitting |
| **What happens** | ① The three new sittings grow from their centres in spiral order, the same lifelong growth rule as the *First sitting*: same files, same dot count, just a new arrangement. ② The chosen sitting travels into the face spot like M2's circle, and every other spot crossfades. The original sitting always stays first in Make with the microcopy `first sitting` (W-6), so going back is just choosing it again (plus `Undo`) |
| **How long** | ① 400 ms for all three together (≤ 60 dots each, `STEP` shortened), skippable by clicking one. ② 320 ms travel + 300 ms crossfade |
| **Why it helps** | Growing from the centre says *"these are made from your material too"* (P7 I8): the tinkerer re-rolls a few times, then keeps one, without feeling it's random clip-art. `first sitting` answers "I liked my first one" before it's asked (W-6) |
| **Weight · builds** | Light: reuses `createDna`'s landing and M2's travel. **Rauno** |

### M4 · Tracing: pointing at a star, its files answer together (C5 · W-3 · the aha)

```
        ·        ✦ "Decisions, not conditions, determine destiny"
     ·     ●╲                         Files
        ·   ╲  ✦  ·                   ● Unlimited Power ch.3      ← lit
   ●─────────★                        ● Talk 2019 transcript      ← lit
        ·    │    ·                   · Tax notes.pdf             (dim)
             ●                        ● Notes on decisions.md     ← lit
```

| | |
|---|---|
| **Trigger** | Pointer over a star, or keyboard focus on it (Tab order = star order). Touch/click on a star pins it until Esc or a click elsewhere |
| **What happens** | ① The star's name shows **at once**, no tooltip delay. ② Its thin lines go from faint to clear. ③ Its files' dots and their rows in the file list **rise together once** (the existing `flash()` rise, 120 ms, all in the same frame: they agree), then hold lit while pointed. ④ Everything not linked dims to about 40%. Leave: all eases back to calm, each file back on its own beat. The star itself never changes brightness (stars stay steady). Clicking a lit file does what the DNA tab does today |
| **How long** | Name: 0 ms. Rise: 120 ms. Dim and return: 150 ms |
| **Why it helps** | This is the moment Columbo says to protect: "those three talk transcripts, makes sense" (C5). The shared rise turns "these rows got highlighted" into "these files *said this together*". A wrong file stands out at once ("the tax PDF?"), which is the honesty the view exists for (W-3) |
| **Honest edges** | Every star traces the same way: no brighter rise for more files, no size or glow by importance (scores never glow). An idea with no tagged files (old agents, Q-7) has no lines and no rise; its name shows with the plain note Jony words. File names only here, never in Share/Export (W-10) |
| **Weight · builds** | Light: reuses `flash()` and the existing row highlight. **Rauno** (drawing, hover), **Uncle Bob** (each star's own files from P11.3) |

### M5 · New light: what a rebuild added (C6 · Q-8)

| | |
|---|---|
| **Trigger** | The first time the DNA tab is shown after a build that added files or ideas (remembered per agent: the last build seen) |
| **What happens** | Only the **new** file dots land in their places with `createDna`'s existing landing, one by one. Old dots are already there and never move. New stars are simply present and steady: they don't animate (a star that "arrives" would perform). Nothing else plays. Later visits: all at rest from the first frame |
| **How long** | ≤ 600 ms total, however many files (capped stagger). Skipped by any pointer or key in the tab |
| **Why it helps** | "Where's the new book? … There, near the mindset stuff" (C6) without a "new" badge or a diff. It works *because* old dots never move: the eye finds the only movement |
| **Weight · builds** | Light: one stored build id + the existing landing. **Uncle Bob** (remember last seen build), **Rauno** |

### M6 · Your star: an idea written by hand (C12)

| | |
|---|---|
| **Trigger** | A line the user wrote into the persona (`by: 'hand'`) exists. First DNA-tab view after they wrote it |
| **What happens** | It's a **full star, the same as the others**: not hollow, not smaller (a lesser look would say "your idea counts less"). It has no lines, because it came from no file. It sits where its own words mean something: its text goes through the same meaning fingerprint and the same fixed projection as the files, so a hand-written idea about decisions lands near the decision files. Pointing at it shows its name and `Written by you` (already shipped in `dna-view.js`). ~~On its first view it turns on once, off → on~~ *Cut (Eraser E10, spec S29i): no star ever animates; it is simply on.* |
| **How long** | Steady from the first frame |
| **Why it helps** | C12 users "look for their idea in the agent". Finding it near related material, as a full star, tells them it's part of the agent's character, honestly unsourced. No lines and `Written by you` keep W-3 honest |
| **Weight · builds** | Light: one embedding of a short line on this Mac. **Uncle Bob** (place it), **Rauno**. If the spike fails (no meaning map), hand stars sit with the others at the centre, still with no lines |

### Non-moment · The soul doesn't budge (C9 · C11 · W-7)

- Stars and dots never move on press or drag. **No wiggle, no "can't do that" bounce**: a bounce says "almost
  movable". The cursor over a star is the normal pointer, never a grab hand.
- The trait sliders are simply gone (C11). No "where did they go" note, no ghost.
- The answer to "how do I change the soul?" is the honest one, already true: change what the agent is made of.

---

## 4. Reduce Motion

| Moment | Full motion | Reduce Motion |
|---|---|---|
| M0 Making room | Dots ease to the rim | The face's rim brightens; nothing moves |
| M1 Settling | 200 ms glide to the first guess | Appears at the first guess at once |
| M2 Their face | Travel + crossfade | Instant swap everywhere, same frame |
| M3 Keeping a sitting | Grow from centre; travel | Dots turn on in spiral order within 400 ms; instant swap |
| M4 Tracing | Shared 120 ms rise, then hold | Files turn lit in the same frame; no rise curve. Everything is still and lit anyway |
| M5 New light | New dots land | New dots turn on, one by one, ≤ 600 ms, no movement |
| M6 Your star | Simply on (turn-on cut, E10) | Simply on |

Keyboard and screen readers: every star is focusable, with the accessible name `[idea] · [n] files` or
`[idea] · Written by you`. The face spots keep the accessible name `[Name]` (it's a face, not a status).

## 5. Names

Labels stay plain; the world lives in microcopy and motion. **On screen** (new ones to add to §6 of
`updates/2026-11-25 FULL-UX - OPEN/magic-merlin.md`, Columbo):

| Feature | On screen | Note |
|---|---|---|
| The one place to change the face | `[Name]'s face` (heading) | Jony places it (Q-1) |
| Upload | `Use a photo…` | Already in §6 |
| Upload microcopy | `stays on this Mac` | Same phrase as References; answers W-4 once |
| Make | `Draw three more` | Already shipped |
| The original sitting in Make | `first sitting` | New microcopy (W-6) |
| Generate (Mac + Apple Intelligence only) | `Generate…` | Absent elsewhere, never greyed (W-9) |
| Remove / Undo | `Remove` · `Undo` | Already in §6 |
| The soul view | **DNA** (tab, as shipped) | No new label. "Palette" in old §6 is retired for this |
| A hand-written idea | `Written by you` | Already shipped |
| Ideas without source tags | Jony's plain line, e.g. `Sources show after the next build` | Plain, no magic (Q-7) |

**Internal names** (for specs and code, never on screen): *Making room* (M0) · *Settling* (M1) · *Their face* (M2,
from P7) · *Keeping a sitting* (M4) · *Tracing* and *in unison* (M3) · *New light* (M5) · *Your star* (M6) ·
*the constellation* (the large zoom on the DNA tab) · *stars* (ideas) · *dots* (files).

## 6. Ideas from inside the world, and the filter

**Considered (24):** dots part for a drop · photo dims under a drop · first-guess glide · live 28 px preview row ·
crop circle travels into the face · crossfade everywhere · fireflies return unchanged on Remove · sittings grow from
the centre · `first sitting` mark · files rise together on a star · instant star names · lines faint → clear ·
new dots land once after a build · hand star placed by its own meaning · hand star turns on once · fireflies swirl
into the photo · a firefly ring around the photo · stars twinkle · lines draw themselves on first view · a soft
chime on tracing · star size by number of files · a "new" glow on new stars · a wiggle when dragging a star ·
a locket clasp closing on finish.

**Kept** (the seven moments above): each maps to a behaviour, is light, never delays, and still feels fine the
100th time because the frequent ones (M4, M5) are short and quiet.

**Cut, and why:**
- *Fireflies swirl into the photo when it's added.* Sends light into someone's real photo, a goodbye drama for a
  small act, and implies the fireflies are gone (they come back on Remove).
- *A ring of fireflies around the photo.* Two faces in one spot (roadmap: out of scope).
- *Stars twinkle.* Breaks "stars stay steady"; steady stars are what read as character against moving knowledge.
- *Lines draw themselves on first view.* Lines are sources: animating evidence makes it perform.
- *Star size or brightness by how many files it has.* A score in disguise (scores never glow).
- *A "new" glow on new stars after a rebuild.* Same reason, and a badge. New dots landing already show what's new.
- *A chime on tracing.* No sound in the app, and C5 repeats every visit.
- *A wiggle / bounce when someone drags a star.* Says "almost movable" (W-7).
- *A locket clasp or frame graphic on finish.* A second visual language and a frame on the face (out of scope).
- *Hollow or smaller stars for hand-written ideas.* Says the user's idea counts less.
- *Face detection for the first guess.* Heavier, uneven across browsers, wrong for logos (C16); the upper-third rule
  is honest and good enough. Revisit only if people fuss at the crop.
- *A sparkle burst when Generate returns.* Generate is a curiosity (C14); its result joins the same M1, no extra show.

## 7. Marked for Eraser

| # | Idea | Risk | My call |
|---|---|---|---|
| **⚑ M4** | Linked files *rise together* on a star (touches sources) | Could read as decoration on evidence | Keep: it's the existing highlight with the existing `flash()` rise, identical for every star, 120 ms. Backup 1 drops the rise and keeps the plain light |
| **⚑ M0** | Dots part under a drag | A second drop target if Q-2 allows both places | Keep on whichever *one* target Eraser keeps; drop it if the target is a plain area with no face |
| **⚑ M3** | `first sitting` microcopy | A new word | Keep: it's the cheapest answer to W-6. Cut if Jony's Make layout already makes the original obvious |

## 8. Checks someone could test

All in an offscreen headless browser (Chrome and WebKit) on the app opened with Start; never the real screen.
Pixels, not only state.

1. **M2:** after the finish word, every visible spot shows photo pixels and no icon pixels within 350 ms; the large
   face's pixels equal the crop preview's (scaled). Remove → icon pixel-identical to before; Undo → the same photo.
2. **M1:** the live preview row at 28 px matches the list row's face after saving.
3. **M1:** a key press during the glide stops it in the next frame; a square logo lands centred.
4. **M4:** on star hover, its file dots and file rows are lit in the **same frame**; unlinked dots measurably dimmer;
   the star's own pixels unchanged (steady). Two stars with 2 and 9 files rise with the same peak brightness.
5. **M4:** a star with no tagged files draws no line pixels.
6. **M5:** after a rebuild adding 1 file, old dots' positions are identical before and after (± 0 px); only the new
   dot moves; on the next visit nothing moves.
7. **M6:** a hand-written star has no line pixels, the same radius as built stars, and hover shows `Written by you`.
8. **Non-moment:** press-drag on a star moves no pixel of the constellation.
9. **Reduce Motion:** no pixel changes position in any moment; Generate absent from the DOM in the browser.

## 9. Hand-offs

- **Jony:** place the one drop target (Q-2) and the 28 px preview row in the crop; name the crop's finish word;
  decide how `first sitting` shows in Make; word the no-tags line (Q-7). Turn §8 into acceptance checks.
- **Rauno (via Jony):** M0 offsets, M1 glide, M2/M3 travel (FLIP) + P7 crossfade, M4 trace (reuse `flash()` rise
  and today's row highlight), M5 landing (reuse `createDna`), all with the §4 versions.
- **Uncle Bob (via Jony):** one `agent.photo` change event for every spot (M2); each star's own files (P11.3);
  last-seen build per agent (M5); place hand stars by embedding their text with the same fixed projection (M6).
- **Eraser:** judge ⚑ M0, M3, M4.
- **Columbo:** add the on-screen words in §5 to the §6 names table; every moment above is tied to C1–C6, C8–C12,
  C14, C16.

### Behaviour → moment map

| Behaviour | Moment |
|---|---|
| C1 Glance at the face | M1 (real-size preview), M2 (every spot at once) |
| C2 Add the person's photo | M2 |
| C3 Paste or drag | M0 |
| C4 Fix the crop | M1, M2 (travel = preview is the result) |
| C5 Point at a star | M4 |
| C6 Open the soul after a build | M5 |
| C7 Replace the photo | M0–M2 again (same path, no extra moment) |
| C8 Draw and keep a sitting | M3 |
| C9 Try to drag a star | Non-moment |
| C10 Remove, want it back | M2 (Remove/Undo crossfade, fireflies unchanged) |
| C11 Look for the sliders | Non-moment (simply gone) |
| C12 Write an idea by hand | M6 |
| C13 Look for Generate | None: absent where it can't run (W-9) |
| C14 Use Generate | M1 → M2 (same path as Upload) |
| C15 Compare two souls | None needed: the fixed map makes it honest |
| C16 Upload a non-face | M1 (centred first guess, no face detection) |
