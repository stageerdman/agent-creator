# P7.2 · The agent icon: build spec (Jony)

Jony (UI Design), 2026-12-10. Hand-off for **Uncle Bob** (code, P7.4) and **Rauno** (motion/UI, P7.5).
Reads with `Reports/agent-icon-roadmap.md`, `Reports/agent-icon-behaviours.md` (Columbo: I1–I14, W-A–W-I,
Q-A–Q-I) and `Reports/agent-icon-magic.md` (Merlin: First sitting, Their face). Next: Eraser, in
`Reports/agent-icon-signoff.md`.

**The icon in one line:** the agent's firefly cluster from `fireflies-dna.js`, drawn **still** in a small circle,
the same pixels in every spot, shaped by a seed kept once at birth and grown only by learned files.

No new visual language. No new on-screen words. No controls.

---

## 0. User goal, and what I removed

**Goal (I1–I3, I5):** find *my* agent in one glance, every day, and trust it's the same face as yesterday.
**Once (I4):** see that the face was grown from my material.

| Removed | Why |
|---|---|
| The name as the shape's source (`makeLook(name)`) | A rename reshaped the face (I7, W-B). The seed is now kept once. |
| The live blink and drift in the home list, left side and chat header | A list where every row blinks is hard to scan (I1); a moving face in the chat header reads as a status (I2, W-E). Small spots are **still**. |
| Hover flash (`notice()`) on rows | A moving mouse made the list flicker (I10). Only large icons (≥ 64 px) flash on hover. |
| Persona, quality, sources, traits as icon inputs | The icon must never look better or worse with a score or reveal private text (W-E, W-F). Persona waits for P11 source tags. |
| The Identity panel ("Draw three more" sittings, Traits sliders that restyle the face) | A second way to change the face that a reload undoes, showing faces that aren't the agent's (I8, Q-I; Eraser E1). **Cut in P7.4:** the agent-page face is no longer a button (no role, tabindex, label, title or `can-open`); `mountIdentity` is not mounted; `identity-view.js`, `icon-mock.js`, `characters-mock.js` leave the page and `PAGE_MODULES`. The face keeps its hover `notice()` as a large zoom. Kept sittings may come back later as a Feature if people ask. |
| Hover on the creation header icon (Merlin §4 lists it) | It's a small spot (32 px): still, no hover, like every spot < 64 px (Eraser E5). |
| An accessible name on the icon, a tooltip, a click target | Every spot already shows the name next to it. The icon is decoration for screen readers (`aria-hidden`), one less tab stop. |
| A separate light-mode drawing | One rule instead: the icon always sits on its own night circle (§5). |
| The light-mode hairline and the 300 ms photo crossfade | No light mode and no photo exist in P7, so they'd be code for nothing (Eraser E6, E7). Hairline waits for light mode; crossfade and A22 move to P11. |

---

## 1. What drives what (the same agent → the same icon)

Everything below is a pure function of **`look.seed`** + **the agent's learned files** (`faceFiles(a)` in
`left-side.js`, the list every spot already uses). Nothing else is read.

| Visual property | Driven by | Code | Fixed or grows |
|---|---|---|---|
| Spiral turn (where slot 0, 1, 2… sit) | `look.seed` | `makeLook(seed).seed` → `slot(i, seed)` | **Fixed** |
| Outline squash (0.80–0.92) | `look.seed` | `makeLook(seed).squash` | **Fixed** |
| Tilt (0–2π) | `look.seed` | `makeLook(seed).tilt` | **Fixed** |
| Beat length (2.4–3.4 s, large zoom only) | `look.seed` | `makeLook(seed).period` | **Fixed** |
| First colour on the hue arc | `look.seed` (new agents only) | `hueStart(seed)` (§1.2) | **Fixed** |
| Number of dots | Learned files' bytes: 1 dot per started MB, ≤ 60 (`PLACED`) | `dotsFor`, `fills` | Grows |
| Size of each dot (2.5–6.0 box px) | How full that MB is | `fills` | Grows |
| Colour of each dot | The file's `topic` (else its top folder), in order of first appearance, from `hueStart` | `topicColor(k)` | Grows (new topics take the next colour; old ones never change) |
| Soft glow behind the cluster | MB past 60 dots | `glowLevel` | Grows |
| Each file's blink phase (large zoom only) | `addedAt` gaps | `beatsOf` | Grows |

**Never an input:** the name (after migration), persona text, instructions, traits, quality, sources cited, run
status, errors, file names. File names are only used to derive a topic when `topic` is missing (existing
`topicFromName`); they are never drawn or exposed.

**Growth rule (existing, kept):** new learned files take the next free slots outward; old dots never move. A
removed file's dots go at once (no magic on deletion); the freed slots are refilled by dots that were glow-only, in
the order they lit (`setFiles`, unchanged).

### 1.1 The seed (`look.seed`, `src/creator/look.mjs`)

`look.seed` is a string (1–200 chars, `cleanLook` already checks this). The server sets it **once** and never
changes it afterwards. The client never writes it in P7.

| Agent | Seed the server writes | When |
|---|---|---|
| New agent (made after P7 ships) | `"p7:" + agent.id` | When the draft is created (so it exists before any finish) |
| Existing agent with no `look.seed` (migration, Q-H) | the agent's **current display name**, exactly as `nameOf(a)` shows it today (trimmed; empty → `"Untitled"`) | Once, on first load after the update; written back to the agent file |
| Existing agent that already has a `look.seed` (from the Identity mock) | **Ignore it and migrate as above**, unless it starts with `p7:`. The mock seeds were never shown as the face in the list, so the list face stays as people know it | Same moment |

Why `p7:` + id: the id is unique and never changes, so two agents named "Sales coach" are never twins (W-A), and
a rename never reshapes (W-B). Why the old name for old agents: `makeLook(name)` is today's drawing, so
`makeLook(seed)` with seed = that name gives the **same pixels** people already know (W-B).

Server shape (Uncle Bob):

```js
agent.look = { seed: "p7:6f2c…", traits: {…}, bornAt: "2026-12-10T17:48:03.120Z" | null }
```

- `bornAt`: ISO time of the **first** successful build finish (the same `endedAt` the finish event carries).
  `null` until then. Written once, never changed by a rebuild, restart, import or rename.
- Sent with every agent the app reads (list, page, `/new` reopen), so every first frame knows the seed and
  whether the face is born.
- The live finish event sends `born: true` **only** on the finish that set `bornAt`. Every other finish sends
  `born: false` (or omits it).
- Export / import carries `look.seed` and `look.bornAt` unchanged (I14). An imported agent is already born: no
  birth plays on import.

### 1.2 Colour start (`hueStart`, answers Q-E)

Two agents from the same course share topics, so today they'd share colours. New agents start the colour list
at a seed-picked place; old agents keep today's colours.

```js
// fireflies-dna.js
export const hueStart = seed => String(seed).startsWith('p7:') ? hash(String(seed)) % FIRST_SLOTS.length : 0;
// colorOf(topic): topicColor(hueStart(seed) + topicSlot.get(topic))   // the k-th topic uses topicColor(k + start)
```

So shape (from the seed) and colour (from the seed + topics) both differ, which also keeps agents apart in
greyscale (W-G): squash and tilt differ even when hue doesn't.

**Known limit, said plainly:** an agent with a single file under 1 MB is one dot. Two such agents differ only by
colour (7 starts). That's honest (it really is one small thing); it grows apart as it learns. The name always
sits next to it.

### 1.3 `createDna` changes (Uncle Bob)

One drawing, used by every spot. Backward compatible:

```js
createDna(canvas, { seed, name, files, still = false })
//   seed: look.seed. If missing, falls back to name (old callers keep working).
//   still: true → the still version (§3). false → the alive version (today's behaviour).
logo.blink()    // new: all lit dots flash once together (used only by the birth, §6). Works in still mode.
```

- `makeLook(seed ?? name)` replaces `makeLook(name)`. The function body is unchanged.
- `colorOf` adds `hueStart(seed)` to the topic index.
- Every caller passes `seed: a.look.seed`: `agent-home.html:218`, `agent-page.html:252`, `left-side.js:252`,
  `export-import-mock.js:97` (Import preview: `seed: look.seed` carried in the file, §1.1; name only as fallback,
  so the preview is the same face the agent shows after import), and the new icon helper (§2).

### 1.4 No learned files yet (answers Q-D, I12)

Before the build finishes, the creation header shows no icon spot (the icon isn't born, §6). Once a build has
finished, even one where nothing could be used, the agent is built and has a face: every spot, the creation
header included, shows the existing calm dot (`STILL #D8F26A`) at the centre, with its alpha raised from **.35 to .60** so it reads as a
single lit spark ("new"), not a fault ("broken"). No blink, no ring, no "empty" words.

---

## 2. Sizes and spots

Design from the smallest size up (I3). The drawing box stays `BOX = 56`; a spot is that box zoomed.

| Spot | File | Size (css px) | Version | Hover |
|---|---|---:|---|---|
| Left side (agent rows, Sketcher handle label) | `left-side.js` | **28** | still | none |
| Chat header (before the agent's name above the talk, `#sketcher-title` and the agent page talk header) | `left-side.js`, `agent-page.html` | **28** | still | none |
| Creation screen header (before `#name` in `#menu header`, `new-agent.html:377`) | `new-agent.html` | **32** | still (after its birth) | none |
| Home list row | `agent-home.html` (`.row canvas`) | **40** (was 56) | still | none |
| Large zooms: agent page logo, home side panel `.who` | existing | 64–72 | alive | `notice()` |
| The build mark on `/new` (140–240) | `left-side.js` `#mark` | unchanged | unchanged | unchanged |

Why 40 in the list: the list is for finding, not studying; 40 keeps the row calm next to 15 px names and still
holds 60 dots without merging (checked by A5). Decided: **40, still** (Eraser E4). If the list's row height
needs 56 for other reasons, keep the canvas 40 and centre it; do not scale the icon up.

### 2.1 One helper, every small spot

Uncle Bob adds `src/server/public/agent-icon.js`:

```js
export function mountIcon(host, agent, { size, reduced }) // → { el, update(agent), destroy() }
```

- Makes one element: `<span class="agent-icon" aria-hidden="true">` (size × size, `border-radius: 50%`,
  `overflow: hidden`, `flex: none`, background `var(--field)` = `#0B1410`).
- Inside: the **face** (§4): an `<img>` (photo) or a `<canvas>` with `createDna(cv, { seed, files, still: true })`.
- Still icons are drawn **once** on mount and again only when `update()` gets new learned files (each new dot
  turns on, `STEP_REDUCED` 60 ms apart, then the helper stops drawing). No `requestAnimationFrame` loop at rest.
- Used by the left side, chat header, creation header and home list. The large zooms keep their own canvases.

### 2.2 Small-size legibility rule

At 28 px the box is zoomed ×0.5, so a 2.5 px dot would be a 2.5 px blur. In still mode, every dot's sprite is
drawn at least **5 css px** across (`s = max(s, 5 / k)` in box units, `k = size / BOX`). Dots may overlap a little
at 28 px with 60 dots; they still read as one cluster with a shape and a colour, which is all that's needed here.

---

## 3. Still version and alive version

| | **Still** (`still: true`) | **Alive** (`still: false`) |
|---|---|---|
| Used in | All spots < 64 px (§2) | Large zooms ≥ 64 px, only when Reduce Motion is off |
| Dot alpha at rest | **.75** (= today's Reduce Motion rest) | `.12 + .8 × flash` (today) |
| Dot size | `2 × r` (with the §2.2 floor) | grows ×1.3 on its blink (today) |
| Blink on beat | No | Yes, each file on its own phase |
| Drift | No | ±1.5 box px, 8 s loop (today) |
| New dots | Turn on one by one, 60 ms apart, no motion | Land from just outside in 300 ms, 90 ms apart (today) |
| `notice()` on hover | Ignored | Once, ≤ 1 per 700 ms (today) |
| `blink()` | Yes: alpha `.75 + .25 × flash(t)`, size ×(1 + .3 × flash) | Yes (same flash) |

At rest, the still icon at 28, 32 and 40 px is the **same picture**, only scaled. It never changes while the agent
thinks, answers, fails, or is scored (W-E).

---

## 4. Photo, then icon (the face order, P11-ready)

Each spot shows **one face**:

1. `agent.photo` (a URL the server gives once P11 lands; field name owned by P11) → `<img alt="" draggable="false">`,
   `object-fit: cover`, same circle, same size.
2. Else → the icon canvas.

- If the image fails to load (`error` event), the spot shows the icon instead, at once, and stays on it for that
  page view.
- Never both: no badge, no ring of fireflies round the photo, no side-by-side (W-D).
- The large zooms (agent page DNA, constellation) keep showing fireflies with or without a photo.
- **P7 builds the order rule only** (photo → else icon; `error` → icon), checked by A21 with a stub. The swap
  animation (Their face: 300 ms opacity crossfade in every spot at once, instant under Reduce Motion; removing
  the photo brings the icon back pixel-identical) is **P11**, with A22.
- Until P11: `agent.photo` is never set, so every spot shows the icon. No "Add a photo" hint anywhere (I6).

---

## 5. Light and dark (answers Q-G, W-I)

The app is dark only today (`--field: #0B1410`, no `prefers-color-scheme` rules). The icon is built for both
anyway, with one rule and no second drawing:

- The icon always sits on its own **night circle**, filled `#0B1410`. On the dark ground it's invisible (same
  colour), so dark mode looks exactly as today. On any light ground it reads as a small night sky with fireflies:
  the additive glows stay bright because they are drawn over night, not over white.
- **When light mode ships** (not in P7): the circle gets a hairline, `box-shadow: inset 0 0 0 1px rgba(0,0,0,.08)`,
  so it doesn't bleed into grey surfaces. Nothing else changes.
- The photo uses the same circle; its night fill shows only while it loads.

---

## 6. When the icon appears during creation (First sitting, Merlin §3)

Before the finish, the creation header shows the name alone. The icon slot exists in the markup but is
`hidden` (no dead UI, no placeholder):

```html
<header><span class="agent-icon" id="face" aria-hidden="true" hidden></span><h1 id="name" …></h1></header>
```

`#face`: 32 × 32, `margin-right: 10px`, vertically centred on the name's first line.

### 6.1 The trigger (Uncle Bob)

The live finish handler in `left-side.js` — `built(at)` → `toAgent({ animate: true })` — receives `born` from the
server event. Play the birth **only if** `animate && born === true && learned files > 0`. Every other case
(`reopenBuilt`, a rebuild, a restart, an import, `born` false, zero used files, a photo already set) shows the
final state in the first frame: `#face` visible, still icon, lit, no overlay.

### 6.2 The birth (Rauno)

All of this starts in the **same frame** as the unlock (chat takes typing, Create is live, `Agent built · [time]`
shows). Nothing waits for it. Focus never moves.

1. `#face` un-hides with its canvas **empty** (all dots off).
2. One overlay `<canvas>` (`position: fixed; inset: 0; pointer-events: none; z-index` above the field, below the
   Sketcher panel and the run line) carries the sparks. Removed from the DOM when the birth ends.
3. **Sparks:** one per placed dot (≤ 60), in **slot order** (0 = centre, outward). Each starts at the field
   firefly of the file that dot belongs to (`dotAt(file, t)` in `left-side.js`). A dot whose file has no drawn
   fly starts at the nearest drawn fly of the same colour. Failed / unused files give no spark (they have no dot).
4. The giving fly brightens once: its own `flash()` rise only (120 ms), then back to its normal level. It stays
   where it is; field counts don't change.
5. **Spark look:** the dot's own colour sprite (`spriteOf(colorOf(topic))`), drawn 6 css px across, alpha .9,
   additive. No trail, no label, no name.
6. **Flight:** start times 0–600 ms spread evenly across slot order; each flight 700 ms, `inOutQuad`, on a
   quadratic arc whose control point sits 12 % of the distance above the straight line. It ends exactly on that
   dot's still position inside `#face` (`getBoundingClientRect` + the layout point × scale).
7. **Landing:** as a spark arrives, its dot turns on in `#face` (alpha .75) and the spark is gone.
8. When the last spark lands (≈ 1.3 s): `logo.blink()` once (1020 ms flash), then still. Done by ≈ 2.4 s.
9. **Skip:** any key press in the chat box or any click anywhere → every remaining spark lands in the next frame,
   no blink, overlay removed. **Window hidden** (`visibilitychange`) → same, so return shows the end state.
10. Never brighter, bigger or longer for a bigger build. Same curve for every agent.

**Reduce Motion:** no overlay, no flight. In the finish frame, the giving flies do their 120 ms rise in place, and
the dots in `#face` turn on one by one in slot order, `min(60, 600 / n)` ms apart, so all are on within 600 ms.
No blink. Then still.

**Never overlaps the truth:** the run line (`· 1 had no text`, counts) and the status line keep their place and
full opacity throughout; the overlay is below them in z-order and no spark path is drawn over the run line's box.

---

## 7. States, per spot

| State | Creation header `#face` | Left side / chat header / home list |
|---|---|---|
| Draft, before finish | hidden (name alone) | not listed yet; if a draft row shows, its spot is the empty night circle, no lit dot (not born; the calm dot comes only after a finish, §1.4) |
| Finish, live, first build, ≥ 1 used file | birth (§6) → still icon | still icon (appears when the list next renders; no animation) |
| Finish, nothing used | shown, calm dot, no sparks | calm dot |
| Reopen / rebuild / restart / import | still icon in the first frame | still icon in the first frame |
| New files learned later | new dots turn on, 60 ms apart | same |
| File removed | its dots go at once | same |
| Renamed | unchanged pixels | unchanged pixels |
| Agent thinking / answering / error / score shown | unchanged pixels | unchanged pixels |
| Photo set (P11) | photo (crossfade is P11's) | same, all spots at once |
| Photo fails to load | icon | icon |

---

## 8. Accessibility

- The icon is `aria-hidden="true"`, not focusable, not clickable on its own; the row or title next to it carries
  the name. Screen readers hear the existing status line at the finish, nothing new.
- Reduce Motion: no movement anywhere, ever (§3, §6). Read once from `matchMedia('(prefers-reduced-motion:
  reduce)')` and on its `change` event.
- Colour is never the only difference between agents: seed-driven squash and tilt differ too (W-G).
- No hover-only information.

---

## 9. Acceptance checks (pixel-level)

All in an offscreen headless browser (Playwright Chrome **and** WebKit) on the app served by Start, at DPR 2.
Never the real screen. "Lit pixel" = a pixel inside the icon circle whose max(R,G,B) exceeds the night fill's by
≥ 40. Fixtures: a mock engine run with 3 topics and 14 files (36 MB), plus 10 agents for A5.

**Same agent, same icon**
- **A1 · Every spot matches.** For one agent, screenshot the icon at the home list (40), left side (28), chat
  header (28) and creation header (32). Scale each to 28 × 28 (bilinear). Every pair differs by ≤ 3 % of channel
  values on average and ≤ 1 lit-pixel count per 100.
- **A2 · Rename.** Rename the agent; the 40 px home icon is pixel-identical (0 differing pixels) before and after.
- **A3 · Restart.** Stop and start the server; reload; the 40 px icon is pixel-identical.
- **A4 · Migration.** An agent saved before P7 (no `look.seed`) renders the 56 px large logo pixel-identical to
  today's `createDna(cv, { name, files })`, and its stored seed afterwards equals that name. Agents with a
  `look.seed` that doesn't start with `p7:` are migrated the same way.
- **A5 · Twins.** Two new agents with the same name and the same files: their 28 px icons differ in ≥ 10 % of lit
  pixels. Ten fixture agents at 28 px, greyscale: no two icons are within 3 % mean difference.
- **A6 · Growth.** Learn one more file: every dot lit before keeps its centre (± 0.5 css px at 40 px); only new
  dots appear.

**Still and alive**
- **A7 · Still is still.** Each small spot: two screenshots 2 s apart (motion on) are identical (0 pixels differ).
  No `requestAnimationFrame` callback runs for the icons after mount + 1 s (count with an rAF spy).
- **A8 · Hover does nothing small.** Hover a home row icon and a left-side row: 0 pixels change in the icon.
- **A9 · Talk never moves it.** While the agent streams an answer, the chat header icon's pixels are identical in
  every captured frame (≥ 10 frames).
- **A10 · Legible at 28.** At 28 px, every placed dot shows a blob ≥ 5 css px across (lit connected area ≥ 20
  device pixels), and the icon has ≥ 1 lit pixel in each of its 3 topic hues (hue within ± 12° of `topicColor`).
- **A11 · Calm dot.** An agent with no learned files: exactly one lit blob, centred (± 1 css px), its brightest
  pixel ≥ 55 % of a normal rest dot's.

**Birth**
- **A12 · Not before.** In the frame before the server's finish event, `#face` is `hidden` and the header has 0
  icon pixels. Within 2.5 s after, `#face` shows lit pixels.
- **A13 · Never blocks.** In the finish frame itself the chat box accepts a typed letter and Create is enabled;
  `document.activeElement` is the same before and after the birth.
- **A14 · Honest sparks.** Overlay spark count (blobs at t = 300 ms, plus landed) equals `info().placed`. With one
  failed file, no spark starts within 8 px of that file's fly.
- **A15 · Field stays.** Lit field fireflies counted before and 3 s after the birth are equal.
- **A16 · Ends where it lives.** Under Reduce Motion, the final `#face` frame scaled to 28 equals the left-side
  icon within A1's tolerance. With motion on, the frame at 3 s (blink over by 2.4 s) equals it within A1's
  tolerance too.
- **A17 · Skip.** Key press in the chat at 500 ms: in the next frame the overlay is gone and `#face` equals its
  final frame.
- **A18 · Once.** Reload `/new` for that agent, restart, rebuild: the first frame shows the still icon, no overlay
  canvas exists, no spark pixels.
- **A19 · Run line safe.** With `· 1 had no text` on the run line, its box's pixels are identical in every birth
  frame to the frame before the birth.
- **A20 · Reduce Motion birth.** No pixel moves: dot centres never change between frames; dots go from off to on
  in slot order; all on by 600 ms; no frame later than that differs.

**Face order and modes**
- **A21 · Photo first.** With a stub `agent.photo`: every spot shows the image and 0 icon pixels; no spot has
  both. Make the image 404: every spot shows the icon.
- **A22 · Photo swap (P11, not P7).** Set then remove the photo: within 350 ms every spot shows the new face;
  after removal the icon is pixel-identical to before. Under Reduce Motion the change is complete in the next frame.
- **A23 · Light ground.** Render the 28 px icon on `#FFFFFF`: the night circle is present (corner-of-circle pixels
  = `#0B1410` ± 2), and lit-pixel count equals the dark-ground count ± 2 %.
- **A24 · Screen reader.** The accessibility tree has no node for any icon; tab order is unchanged by the icon.

---

## 10. Who builds what

| Piece | Owner | Files |
|---|---|---|
| `look.seed` written at draft creation (`p7:` + id); migration of old agents; `look.bornAt`; `born` on the finish event; export/import carry both | Uncle Bob | `src/creator/look.mjs`, `agents.mjs`, `agentStore.mjs`, the finish route, server tests |
| `createDna({ seed, still })`, `hueStart`, `blink()`, the 5 px floor, the calm dot at .60 | Uncle Bob | `fireflies-dna.js` + tests |
| `agent-icon.js` `mountIcon` (photo/icon, night circle, still drawing) and its use in home list, left side, chat header, creation header | Uncle Bob | `agent-icon.js`, `agent-home.html`, `left-side.js`, `agent-page.html`, `new-agent.html` |
| The birth: overlay, sparks, flight, landing, blink, skip, Reduce Motion | Rauno | new `icon-birth.js` (`playBirth({ face, logo, sparks, reduced }) → { skip() }`), hooked from `built()` |
| Cut the Identity panel from the agent page (E1): face not a button, no `mountIdentity`, drop `identity-view.js`, `icon-mock.js`, `characters-mock.js` from the page and `PAGE_MODULES` (and their page-level tests) | Uncle Bob | `agent-page.html`, `PAGE_MODULES` |
| Import preview passes `seed` (E2) | Uncle Bob | `export-import-mock.js` |
| Checks A1–A21, A23–A24 (A22 is P11) | Uncle Bob (A1–A11, A21, A23–A24), Rauno (A12–A20) | `checks/agent-icon-check.cjs` |

## 11. Decisions I made without asking (for Columbo and Eraser)

- **Seed for new agents is `p7:` + id**, set at draft creation; old agents keep their name as seed. Simplest way to
  be unique, rename-proof and migration-exact at once.
- **Home list icon goes from 56 to 40 px and becomes still.** The list is for finding (I1). Confirmed by Eraser (E4).
- **Left side and chat header are 28 px; creation header 32 px.** Columbo's 24–28 guess; 28 holds the 5 px dot floor.
- **Persona does not drive the icon in P7.** Honest inputs only; persona joins with P11's source tags, in the large
  zoom first.
- **The born flag is `look.bornAt`**, plus `born: true` on the one finish event that set it.
- **The ⚑ M1 / M2 calls stay Merlin's** (giving fly's 120 ms rise; one shared blink). Eraser kept both.


### Round 1 (Eraser's cut review): E1–E8 done, checked by Jony

First applied by Columbo at integration (976b213); Jony re-checked each one against `agent-icon-signoff.md`:

| # | Where in this spec | What it says now |
|---|---|---|
| E1 | §0 row 5, §10 row "Cut the Identity panel" | P7.4: agent-page face not a button (no role, tabindex, label, title, `can-open`); `mountIdentity` not mounted; `identity-view.js`, `icon-mock.js`, `characters-mock.js` leave the page and `PAGE_MODULES`; face keeps its large-zoom hover `notice()`; kept sittings may return later as a Feature |
| E2 | §1.3 callers, §10 row "Import preview" | `export-import-mock.js:97` passes `seed: look.seed`, name only as fallback |
| E3 | §1.4 | Matches §7: once built, nothing used → creation header shown with the calm dot |
| E4 | §2 note, §11 | 40, still. No 56 option |
| E5 | §0 row 6 | Creation-header hover dropped: small spot |
| E6 | §5, §0 last row | Night circle kept; hairline waits for light mode |
| E7 | §4, §7, §9 A22, §10 | P7: photo → else icon, `error` → icon, A21. P11: 300 ms crossfade and A22 |
| E8 | §9 A16 | "Within A1's tolerance" for the Reduce Motion half and the motion-on half |

M1 and M2: kept as Merlin wrote them, no change.
