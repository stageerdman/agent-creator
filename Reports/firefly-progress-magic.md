# Firefly progress: the colour journey, the run spot's names, and the run's magic moments

Merlin (Magic Director), 2026-12-01. For Jony (`design/firefly-progress.md`), then Eraser.
Builds on `Reports/firefly-progress-behaviours.md` (Columbo: behaviours 1–14, W-A to W-G, Q-A to Q-H) and the
Findability section of `updates/2026-11-30 THREE-TO-THRIVE - OPEN/design-jony.md` (F2.1 line words, F2.3 time line
and its breathing dot, F3 one button). I don't repeat them. **Where a word here and F2.1 differ, F2.1 wins.**

## Summary

**A firefly's light is its language.** Real fireflies talk to each other in flashes. Transcribing does the same thing
for a file: its sound is turned into words the agent can read. So each file's firefly **kindles**. It starts as a dim,
unlit fly. While it's transcribed it brightens in 5 steps, from cool sage to the app's lime. When its text is ready it
becomes **the lit firefly**: full lime with a steady halo. No step before that has a halo.

Nobody has to be told any of this. People simply see "dim = not yet, brighter = getting there, haloed = done". The
meaning is there to keep the team's choices consistent, not to explain on screen.

Four rules carry the whole design:
1. **Brightness, not hue, carries progress.** Each step is brighter than the one before, so a greyscale screenshot
   reads the same as colour (W-A). Hue only adds warmth.
2. **Done is different in kind.** Only a lit firefly has a halo. A fly paused at 99 % has none (W-B).
3. **Only one thing breathes: the active fly.** It breathes in step with the run spot's dot (F2.3): one heartbeat,
   two places. That ties the field to its words and its button (Q-B).
4. **Magic only marks real change.** There's a small flash when a file gets its light, one shared flash when the
   whole run is done, and nothing at all on reopen or Resume except honest state (W-G).

## 1. Who arrives, and what this is really for

- **Mood:** someone half-watching, doing other work, with a quiet worry ("is it still going? did it lose my stuff?").
  After a wrong drop it's a spike of panic. The next morning, low hopes ("probably have to start over").
- **The true job:** *"Show me my material is being taken care of, and how far along it is, without making me read."*
  And underneath that: **"nothing I gave you is lost."**

## 2. Where else this job is done (searched wide, tested hard)

| Source | How it maps | Verdict |
|---|---|---|
| **Fireflies talk in light** (each species flashes its own signal; some swarms flash in unison) | Sound becomes language = dim fly becomes lit. A run that finishes = separate lights flashing once together | **Kept: the world.** It's already the app's world, the mapping isn't forced, and synchrony gives one honest finale |
| Kiln and forge heat colours (dull red → orange → yellow → white as heat rises) | Brightness rises steadily with progress, so it reads in greyscale | **Kept as the rule** for the ramp (brightness rises with every step), not as the colours. Red and orange would clash with the app's lime and read as errors |
| Fruit ripening (green → gold) | Waiting = unripe, done = ripe | Backup. The colours fit (sage → lime), but "ripe" says nothing about stopping or a problem |
| Dawn over a field | The whole field lightens as files finish | Cut. It would mean lighting the background, which is heavy and fights "the field stays solid" |
| Finder or iCloud icons (fill, then a different shape for done) | Coarse fill + a shape change for done | **Kept as evidence** for "done is a different shape" (the halo), not as a look |
| Lanterns being lit along a path | Each one lit in turn | Cut. It implies order and position, but the flies wander |
| Tea steeping, bread browning | Colour deepens over time | Cut. They get darker, and darker reads as "less" on a dark field |

**Recommended world:** fireflies kindling (below). **Backup 1:** the same states with a ripening hue (sage → gold →
lime) if Jony finds the sage steps muddy. **Backup 2:** brightness and size only, one hue (if Q-D shows hue adds
nothing at 1.8 px). Both backups keep every rule in §3. Only the hue changes.

## 3. The state table (for Jony)

Measured on the field's background. "Light" means **what the eye sees**: the dot's colour × its alpha, checked in
pixels (design rules: "lit" means visibly bright). The values are starting points. Jony and Rauno tune them, but the
**order must hold in greyscale**.

| State (data) | Plain word (line / screen reader) | Colour | Light (seen) | Core radius | Halo | Motion | Readable without colour by |
|---|---|---|---|---|---|---|---|
| `waiting` | `Waiting` | `--fly` lime | .30 (today's `.32`) | 1.8 px | none | wanders as today | dimmest dot, no halo |
| `transcribing` step 1 (0–19 %) | `Transcribing` | sage `#A3B48C` | .42 | 2.0 px | none | **breathes** + wanders slower | brighter than waiting, breathing, bigger |
| step 2 (20–39 %) | `Transcribing` | `#B6CB8A` | .54 | 2.1 px | none | breathes | one step brighter |
| step 3 (40–59 %) | `Transcribing` | `#C7DE86` | .66 | 2.2 px | none | breathes | one step brighter |
| step 4 (60–79 %) | `Transcribing` | `#D3EC7A` | .78 | 2.3 px | none | breathes | one step brighter |
| step 5 (80–99 %) | `Transcribing` | `--fly` lime | .90 | 2.4 px | none | breathes | brightest **without a halo** |
| `done`, **the lit firefly** | `Done` (line: `Done · 18 files`) | `--fly` lime | 1.0 | 1.8 px | **steady 5 px halo at .16** (today's `processed`) | wanders, may shine as today | **the halo**: the only state that has one |
| `needs-you` | `Needs you` (line: `· 1 has no text`, gate: `2 need you`) | `--fly` lime, **never red** | .90 stroke | hollow **ring** 2.5 px, 1 px stroke (today's `mark`) | none | wanders, never shines | **its shape**: the only ring, found even among 3,000 dots |
| run `stopping` | `Stopping…` | stays at its step | stays | stays | none | breath finishes its current fade-out and holds; the field slows to still over 800 ms | the line `Stopping…` (no button) |
| run `paused` / file `stopped` | `Paused` (line: `Paused · 5 of 19 have text`, button `Resume`) | done stay lit; the cut fly goes back to `waiting` | waiting flies drop to **.22** | as their state | only done flies | **nothing moves** (F2.3) | the line says `Paused` + `Resume`; done flies keep their halo, the rest go dimmer than while running |

**How percent maps to a step:** `step = 1 + floor(progress × 5)`, capped at 5 while `progress < 1`. `done` comes only
from the server saying the file has text, **never from progress reaching 1**. The step only ever goes up during a
file. A step change is a 400 ms cross-fade (Reduce Motion: a snap).

**Why the core shrinks back at done:** a lit firefly is calm. Its light is in the halo, not in a bigger dot. That keeps
a done cloud quiet, and it makes "done" look like a different thing, not a step 6.

**Many files (behaviour 3, W-E):** only 1 or 2 flies are ever active, so the cloud's "fill level" is the share of
**haloed vs. dim** dots. That's the strongest contrast in the table (.30 vs 1.0 + halo), and it reads in greyscale.
Past `FIELD_CAP`, the drawn flies must stand for the whole run: the share of drawn flies that are lit must match the
line's `k of n` (for Jony and Uncle Bob: pick which drawn flies count as done by share, not by file).

**Hover and pointer (W-D):** no change on a firefly, ever. Flies aren't controls. The file's name lives in the line.

## 4. The run spot's names (plain on screen, firefly inside)

Labels stay plain (world-and-words). The firefly world lives in the marks and the motion, not in new words.

| Thing | Name the team uses (internal) | On screen (plain) | The firefly touch |
|---|---|---|---|
| The run's status line beside the field | **the run line** (unchanged) | F2.1's words exactly: `Transcribing interview.m4a on this Mac · 5 of 19 · about 6 min left` · `Paused · 5 of 19 have text` · `Done · 18 files` | Its leading dot (F2.3) is **the heartbeat**: it breathes **in phase** with the active fly. Same 2.4 s, same moment |
| The one button, running | — | `Stop` | When it's pressed, the active fly's breath settles at the same moment as the heartbeat dot |
| The one button, paused | — | `Resume` | When it's pressed, the next waiting fly starts breathing within ~1 s, at the same moment as the heartbeat |
| The count | — | `5 of 19 have text` (F2.1). **Not** "5 of 19 done" | `have text` is the lit flies. "Done" is kept for the run's finish word only (one word per action) |

I don't add any new on-screen word. **Note for Columbo:** the internal names *the heartbeat*, *kindling*, *the lit
firefly*, *First light*, *All lit* and *Kept light* should go into §6 of
`updates/2026-11-25 FULL-UX - OPEN/magic-merlin.md` as **internal only, not on screen**. My brief limits me to this file.

## 5. The magic moments

| Name | When | What happens | What it means | What the user feels | Lasts | Reduce Motion | Weight / who |
|---|---|---|---|---|---|---|---|
| **First light** | one file's text is ready (live, never on reopen) | Step 5's breath stops at full. One flash: light to 1.0, halo swells 5 → 7 px, then settles to the steady 5 px halo. The core eases from 2.4 to 1.8 px | this file now speaks the agent's language | a small "there" from the corner of the eye. Quiet enough for the 100th time | **600 ms** | halo on at once, no swell | tiny: one canvas tween per file · Rauno |
| **All lit** (the finish) | the last file's text is ready and the line turns `Done · 18 files` (live only) | After that file's First light, **every lit fly flashes once together**: halo .16 → .32 → .16, ease-in-out. Like fireflies that sync up for one beat. Then calm | separate files became one agent's knowledge | quiet pride: "it's all in." It's a reward, not a burst | **1.2 s**, once per run | no flash. The line's `Done` is the moment | light: one shared alpha curve · Rauno |
| **Kept light** (first open with a queue waiting) | open `/new` or come back to it while the run is Paused or still going | **No light-in and no flights.** Done flies are simply there, lit, at their home spots. Waiting ones are dim (.22 when Paused). The whole field shows in **one ≤ 200 ms fade**, never fly by fly. The heartbeat dot is steady (not breathing). `Resume` is at the line's end | nothing was lost. The work waited for you | recognition, relief: "it kept them." No hint that it's running | **≤ 200 ms**, then nothing | no fade | light: skip `born` light-in on restore · Rauno + Uncle Bob (restore states before the first frame) |
| **Settle** (Stop) | `Stop` pressed | The active fly finishes its current fade-out (≤ 1.2 s) and holds. The field's wander slows to still over 800 ms. On Paused, a cut file's fly lets go of its step and fades to waiting over **600 ms**, **at the same moment** the line adds `· interview.m4a starts over` (W-C) | the work rests, it isn't broken | calm control: "it stopped, and it said what it dropped" | ≤ 1.2 s + 600 ms | everything snaps; the line carries it | light · Rauno |
| **Wake** (Resume) | `Resume` pressed | Within **~1 s**, the next waiting fly starts breathing at waiting brightness (it's being started, even while the model warms up, Q-H). It moves to step 1 only with real progress. Done flies don't flicker. The field starts wandering again over 800 ms | it carries on from where it was | trust: "it didn't redo anything" | first sign ≤ 1 s | the 2 s on/off switch starts on that fly | light · Rauno + Uncle Bob (send "starting" at once) |

**The breath** (the one ongoing motion): the active fly's light goes between its step value and step − .18, over
2.4 s, ease-in-out, in phase with the heartbeat dot. It's slow enough to be calm, and with a cycle under 10 s it still
says "alive" on a 60-minute file whose step won't change for 12 minutes (behaviour 1). **Reduce Motion:** it switches
between the two values every 2 s with no tween, the same as F2.3's dot. The field doesn't wander (as today), and all
moments above snap. Screen readers: the field stays `aria-hidden`. The run line is what they hear.

## 6. Ideas from inside the world, and the filter

Kept (in the table above): **kindling steps by brightness** · **halo = done only** · **one breath, in phase with the
heartbeat** · **First light** · **All lit** · **Kept light** (no replay) · **Settle** with the cut fly letting go in
sync with the words · **Wake** within 1 s · **waiting dims to .22 when Paused**.

Cut, and why:
- *A rising spark or trail from the active fly to the run line* (to tie field and button): it's motion at the corner
  of the eye on every frame, it's busy, and it looks like a control. The shared heartbeat does the same job silently.
- *Lit flies drift together into one constellation as the run fills:* position would become a second, unexplained
  code, and it would fight the wander and Reduce Motion.
- *A sound chime on First light:* this repeats up to 3,000 times. If anything, a single soft tone on **All lit**,
  muted by default. I don't recommend it for the MVP.
- *A welcome flicker on first open:* says "running" when it isn't (W-G).
- *The flies spelling a word or the agent's initial when done:* decoration, heavy, and it hides the file count.
- *A red or salmon fly for problems:* hue-only and alarming (W-A). The ring already exists and is never red.
- *A progress arc around the active fly:* unreadable at 1.8 px and makes the fly look like a control.
- *Waiting flies "asleep", not wandering:* the field would look frozen. Columbo's "alive" rule wins.
- *8 or more steps:* more than the eye can tell apart (Columbo's assumption, behaviour 1). 5 is the limit.
- *Progress shown in the DNA logo (Q-E):* the logo is the agent's face. One place for the run. I agree with Columbo: no.
- *A light-in replay on return* "for continuity": it reads as "started over" (behaviour 2).

## 7. Checks Jony can build into the acceptance list

1. A greyscale headless screenshot mid-run (Playwright, offscreen, never the real screen) shows waiting, active,
   done, needs-you and paused as five distinct looks, judged by pixels (Q-D).
2. Step brightness rises strictly from waiting to step 1 and on to step 5, as measured in pixels.
3. A fly at step 5 in Paused has **no halo**. Every done fly has one.
4. With 140 flies, the active fly is found in under 2 s by its breath and size (person test, Q-F).
5. Reopening a Paused run draws done flies lit in the first frame, with no fly-by-fly light-in.
6. After Resume, the first visible change (fly + line) shows within 1 s.
7. All lit plays once on a live finish and never on reopen. First light never plays on restore.
8. Reduce Motion: no tweens anywhere. The 2 s switch on the active fly and on the heartbeat dot still shows "alive".

## Handoffs

- **Jony:** put §3 into the data shape (`state` + `progress` → step), place the run spot beside the field so the
  heartbeat and the active fly can be seen together, and turn §7 into acceptance checks. Decide on the backups if
  Q-D fails.
- **Rauno (via Jony's spec):** the canvas looks in §3, the breath in phase with `.run-time`'s dot, and the five moments
  in §5.
- **Uncle Bob (via Jony's spec):** restore per-file states before the first frame (Kept light). Send "starting" at
  once on Resume (Wake). `done` comes only from the server.
- **Columbo:** add the internal names to the §6 word list (I touched only this file).
