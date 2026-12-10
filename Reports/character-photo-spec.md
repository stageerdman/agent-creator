# P11 · The agent's face and soul: build spec (Jony)

Jony (UI Design), 2026-12-10. Hand-off for **Uncle Bob** (store, write path, data), **Rauno** (panel, crop,
constellation drawing and motion) and **Elon** (spikes). Next: Eraser, in `Reports/character-photo-signoff.md`.
Reads with `Reports/character-photo-roadmap.md` (phases, one path per action), `character-photo-behaviours.md`
(Columbo: C1–C16, W-1–W-10, Q-1–Q-8), `character-photo-magic.md` (Merlin: M0–M6) and the shipped
`agent-icon-spec.md` (P7: seed, bornAt, `mountIcon`, face order §4).

**In one line:** one face, changed in one place (click the big face); one soul, read in one place (the DNA tab).
Nothing in the soul is a control.

Rules are **S1…**. Each says which phase builds it. "Must" is a check; everything else is the shape.

**Rev 2 (Eraser's cuts E1–E11, `character-photo-signoff.md` §3), all taken.** Adding a photo is now **4 steps**
(face → `Use a photo…` → pick → `Done`), **3 with a drop** (face → drop on the stage → `Done`). One copy of the face
on screen, one status line, no retry buttons, no Undo for sittings, no star animates.

---

## 0. User goal, and what I removed

**Goals.** *Face:* find and recognise the agent in a glance (C1); give it the real person's photo in under 30 s,
right after the build (C2–C4). *Soul:* see what the agent is made of, and where each idea came from (C5, C6).

| Removed | Why |
|---|---|
| A separate "Edit face" button, a settings row, a menu item for the face | People click the face first (C2, P7 I8). The face *is* the entry. A second door is a second path. |
| Drop or paste anywhere on the page | A second entry (Q-2). Drop and paste work only inside the face panel. The page swallows stray image drops so the browser never opens a tab (S9). |
| Three tabs or buttons "Upload / Make / Generate" | They aren't modes, they're sources. One panel shows the face with its sources under it. |
| Rotate, flip, filters, frames, re-crop | The crop is move + zoom + Done (C4). Re-crop = add the photo again (Q-3). |
| A confirm sheet for Remove | Reversible: `Undo` line (team rule). |
| "Not kept" preview mark, the "Changes the look only…" note, Close as the main button | The panel now keeps what you choose. Every choice is live at once, so there's nothing to confirm. |
| Sittings shown while a photo is the face | Choosing a sitting would be a second way to remove the photo. With a photo set, the panel shows the photo and `Remove`; Make returns after Remove (S12). |
| Trait sliders (Warmth / Edge / Calm / Curiosity) and any replacement tint | Not from the agent, don't change it, and teach "the soul is a setting" (C9, C11, W-7). Gone, no ghost (S40). |
| A greyed or upsell Generate | Dead UI (W-9). Absent from the DOM unless it can run (S35). |
| `Close` after `Done` (E1) | The job is done at `Done`. It saves and closes; a Close step only to leave is a wasted step. |
| `Face changed · Undo` for sittings (E2) | Choosing a sitting loses nothing. The face it opened with stays in the row, so going back is choosing it. Undo is for loss: only `Remove` has it. |
| A second copy of the face while the panel is open (E3, E4) | Two faces, one drop target, a guess. The big face becomes the stage; it is not a button while open. |
| `Try again` buttons (E5) | The control the user pressed is still there and is the retry. Errors are one plain sentence. |
| Status lines in three places, `Saving…` inside `Done` (E6, E7) | One spot under the stage, one line at a time, wait words only after 300 ms. |
| Any star animation, including the hand star's turn-on (E10) | A star that performs says "look at me". Every star is simply on. |
| Hover on lines; hover on file rows lighting dots | Lines are 1 px: not a target. Rows already light dots' meaning through stars; the reverse direction adds a second way to trace. |
| A separate soul tab, soul panel, or soul in Share | One soul view (roadmap). |
| A "new" badge, star size or glow by file count | Scores never glow; new dots landing already say what's new (M5). |

---

## 1. Where the face lives (P11.1)

- **S1 · One face per spot, everywhere.** Every spot that shows the P7 icon shows the face by this order:
  `agent.photo` → else the icon drawn from `look.seed` (a chosen sitting, or the first one) → image `error` → icon.
  Spots: home list (40), left side and chat headers (28), creation header (32), home side panel `.who` (64–72) and
  the **agent page big face** (112, Profile tab). All use `mountIcon` (P7 §2.1); the large ones pass `alive: true` so
  fireflies keep their beat when there is no photo. Never photo and fireflies together (no ring, no badge).
- **S2 · The fireflies are the fallback, always.** Removing the photo, or a photo that fails to load, brings back
  the exact firefly face it had before (pixel-identical, A22). The photo never changes `look.seed`.
- **S3 · Every spot changes in the same frame.** A face change fires one `agent:face` event on `window`
  (`{ id, photo, seed }`); every mounted spot for that id calls `update()`. Small spots crossfade 300 ms opacity
  (instant under Reduce Motion). Other open windows pick it up on their next agent read (focus / reload).
- **S4 · The photo is served small and cached.** `agent.photo` = `/api/agents/:id/face.jpg?v=<8-char hash>`;
  `Cache-Control: max-age=31536000, immutable` (the hash changes with the bytes). Spots set `decoding="async"` and
  keep the night circle (`#0B1410`) under the image, so a slow load shows night, never a white or empty flash.
- **S5 · Not in Share/Export** (Q-5 default, W-2). Export carries `look.seed` and `look.bornAt` as today, never
  `face.jpg`. The import preview shows fireflies.

## 2. The one way in (P11.1)

- **S6 · The big face on the Profile tab is the only entry.** It becomes a button again: `role="button"`,
  `tabindex="0"`, `aria-label="Change [Name]'s face"`, `title` the same, cursor pointer. Click, Enter or Space opens
  the panel. Its P7 hover `notice()` stays (fireflies only; a photo does nothing on hover). **While the panel is open
  it is not a button (E4):** no `role`, no `tabindex`, no label, no hover, no pointer cursor; nothing opens the panel
  again. `Close` and Esc are the way out. It becomes a button again when the panel closes.
- **S7 · Nowhere else.** Not in Settings, not in the card menu, not in the left side, not on the DNA tab (there the
  spot is the soul, S27), not in chat. The 28–40 px spots stay `aria-hidden`, not clickable.
- **S8 · The panel replaces the views**, as Share does (`one-panel.js` `claimPanel`: opening it closes Share and
  vice versa). It sits under the header, same column, same quiet type. Esc or `Close` closes it and returns focus
  to the big face. Nothing to save on close: every choice was already kept.
- **S8a · One face on screen: the big face becomes the stage (E3).** On open, the 112 px big face grows down into
  the 176 px stage (FLIP, 240 ms `outQuad`) and its header spot stays empty (the name stays). On close, the stage
  shrinks back into the header spot the same way (after `Done` this is M2's travel, S21). Reduce Motion: instant
  swap, same frame. So while the panel is open there is exactly one copy of the face, and it is the drop target.
- **S8b · Switching tabs closes the panel (E8).** Clicking DNA or Chat (or ←/→ on the tabs) with the panel open
  closes it first, without motion: an open crop is cancelled (nothing saved), every other choice was already
  kept. Focus goes to the tab, as today.
- **S9 · Stray drops are harmless.** While the agent page is open, `dragover`/`drop` of files outside the panel's
  stage call `preventDefault()` with `dropEffect = 'none'`: no new tab, no action, no cursor promise.
- **S10 · Built once, grown by phase.** `identity-view.js` is rewritten as **`face-view.js`**
  (`mountFace({ face, header, views, agent, app, onChange }) → { open, close, isOpen }`); `icon-mock.js` becomes the
  real sittings source; `characters-mock.js` leaves (S40). Later parts exist in markup as `hidden` until their
  phase ships (Make in P11.2, Generate in P11.6). No placeholders.

## 3. The panel (P11.1 + P11.2 + P11.6)

```
  Tony Robbins's face                                   (h2)

               ╭──────────╮
               │          │        ← the stage: 176 px circle. It IS the big face, grown
               │   face   │          (the only copy on screen; the drop target and the crop)
               ╰──────────╯
            Photo removed · Undo                        ← the one status spot (S27), empty most of the time

        [ Use a photo… ]   Generate…                    ← Generate only where it runs (S35)
        stays on this Mac

   ◯ first sitting   ◯   ◯   ◯   ◯    Draw three more   ← Make (P11.2); hidden while a photo is the face
                                                          with a photo instead:  Remove

                                                Close
```

- **S11 · Order and weight.** Heading `[Name]'s face`. The stage. Then **one primary**: `Use a photo…` (the
  panel's filled button, as `.act.main`). `Generate…` beside it as a quiet text button, only when S35 allows.
  Microcopy `stays on this Mac` (13 px, muted) right under, once (W-4). Then Make. `Close` last, quiet, right-aligned.
  Focus lands on `Use a photo…` when the panel opens.
- **S12 · Two shapes, never both.** *No photo:* the stage shows the current firefly face (alive, 176 px); Make shows
  below. *Photo set:* the stage shows the photo; Make is hidden; `Remove` (quiet text button) shows where Make was.
  `Use a photo…` reads the same in both (a new photo replaces the old one, C7).
- **S13 · Stage size.** 176 css px circle on the night fill; 144 px when the column is under 480 px wide. It is a
  drop target in both shapes.

### 3.1 Getting a photo in: pick, drop, paste (P11.1)

- **S14 · Three ways in, one step after.** `Use a photo…` opens the picker (Mac app: the native picker via the
  existing `/api/pick-files` pattern, images only; browser: `<input type=file accept="image/*">`). A drop on the
  stage, or ⌘V while the panel is open (any focus inside the panel), does the same. All three land in the crop (S17).
- **S15 · The stage says "ready" while dragging an image** (M0): dots ease 12 % toward the rim, 180 ms; a photo
  dims to 70 %. Reduce Motion: the stage rim brightens to `rgba(216,242,106,.5)` 1 px, nothing moves. A non-image
  drag: nothing changes, and the drop is refused (`dropEffect = 'none'`).
- **S16 · Formats.** JPEG, PNG, WebP, GIF (first frame), HEIC/HEIF. Decode with `createImageBitmap` (with
  `imageOrientation: 'from-image'`, so phone photos stand upright). HEIC decodes in the Mac app (WebKit); in a
  browser that can't, the status spot says so (S27b). More than one file dropped: the first image is used, the rest
  ignored silently.

### 3.2 The crop (P11.1)

- **S17 · The crop happens in the stage itself.** The image fills the 176 px circle (cover), first guess = centred;
  for images taller than wide, the top of the circle sits at 1/6 of the image height (the upper-third rule, M1;
  no face detection). It glides there in 200 ms `outQuad` (instant under Reduce Motion); any input stops the glide.
  Outside the circle, the rest of the image shows at 30 % inside a 240 px square, so people see what they're
  cutting.
- **S18 · Move + zoom, nothing else.** Drag (pointer, one finger) moves. Wheel, trackpad pinch and the slider zoom
  around the circle's centre. Zoom range: 1× (cover) to 4×. The image may never leave a gap in the circle (clamp).
  Keyboard, with the stage focused: arrows move 4 px (Shift: 16), `+`/`-` zoom one step (10 %), `0` resets to the
  first guess. One `<input type=range aria-label="Zoom">`, 160 px wide, under the stage.
- **S19 · Live real-size preview** (M1, C1): to the right of the slider, the 28 px face beside the agent's name in
  15 px, exactly as the left side draws it. It updates on every move (rAF-throttled).
- **S20 · One finish word: `Done`** (primary). Beside it `Cancel` (quiet); Esc = Cancel. While cropping, the
  rest of the panel (Make, Remove, Generate, Close) is hidden: one task on screen. Cancel returns to the panel as it
  was, nothing saved.
- **S21 · Done saves and closes (E1).** The client draws the crop to a 512 × 512 canvas and encodes JPEG quality
  0.88 (a fresh encode: no EXIF, no GPS, no camera data, W-5). `PUT /api/agents/:id/face` with `content-type:
  image/jpeg`. `Done` is disabled at once; `Saving…` shows in the status spot only after 300 ms with no answer
  (S27a). On success the panel closes: the crop circle travels back into the big face's header spot as the panel
  goes (M2, 320 ms, FLIP; instant under Reduce Motion), every spot crossfades (S3), focus returns to the big face.
  No `Close` step. Preview = result: the same canvas bytes are shown everywhere.

### 3.3 Remove and Undo (P11.1)

- **S22 · Remove** (photo shape only): no confirm. The photo goes from every spot (300 ms crossfade back to the same
  fireflies, S2); the panel switches to the no-photo shape and `Photo removed · Undo` shows in the status spot under
  the stage (S27, E6). `DELETE /api/agents/:id/face`.
- **S23 · Undo** puts back the same bytes: the client keeps the removed JPEG blob in memory and `PUT`s it again.
  The line stays until the next action in the panel or until the panel closes; then the photo is gone for good
  (the server deletes `face.jpg` on DELETE; no trash folder).
- **S24 · Undo is only for Remove (E2).** Choosing a sitting loses nothing, so it shows no line and has no Undo.
  The way back is in the row itself (S25).

### 3.4 Make: keep a sitting (P11.2)

- **S25 · Row of sittings.** Up to five 64 px circles in one row: first the **first sitting** (the P7 seed the agent
  was born with, `look.firstSeed`, microcopy `first sitting` under it, 12 px, muted), then **the face the panel
  opened with** if it differs (E2: this slot holds it until the panel closes, even after choosing others, so going
  back is one click on it), then three drawn ones. `Draw three more` (quiet text button) at the row's end replaces the three drawn
  ones (M3: grow from centre, 400 ms; skippable). The current face has `aria-pressed="true"` and a 2 px rim in
  `#D8F26A`; the others none.
- **S26 · Choosing is keeping.** A click (or Enter/Space) on a sitting saves at once:
  `PUT /api/agents/:id/face` with `{ "seed": "<seed>" }` (the **same** endpoint as the photo, so Upload and Make
  share one write path). The stage (the big face) crossfades to the sitting, every spot crossfades (S3), the rim
  moves to it. No line, no Undo (S24); the panel stays open so the user can compare, and leaves with `Close` or Esc.
  Going back = choosing the face it opened with (slot 2) or `first sitting`. Old agents never change unless the user
  chooses.

### 3.5 States of the panel

| State | What shows | Rule |
|---|---|---|
| Empty (no photo, first sitting) | Stage with the firefly face, `Use a photo…`, microcopy, Make, `Close` | S11, S12 |
| Photo set | Stage with the photo, `Use a photo…`, microcopy, `Remove`, `Close` | S12 |
| Reading a big image | Stage keeps the current face; after 300 ms with no result, `Reading…` in the status spot. Nothing else moves | **S27a** |
| Cropping | Stage + zoom + preview + `Done` / `Cancel` only | S17–S20 |
| Saving | `Done` disabled at once, crop stays as it is; after 300 ms with no answer, `Saving…` in the status spot. `Done` never changes its word | **S27a**, S21 |
| Saved | The panel closes; the circle travels into the big face (E1) | S21 |
| Can't read the file | Status spot, `role="alert"`: `Can't read this image. Try a JPEG or PNG.` Panel stays as it was; no magic | **S27b** |
| Save failed | Crop stays, `Done` enabled again; status spot: `Couldn't save it. Try again.` Pressing `Done` again is the retry (same bytes) | **S27c** |
| Remove / Undo / sitting failed | The face stays as the server has it (spots never show a face the server doesn't); status spot: `Couldn't change the face. Try again.` The control pressed (`Remove`, `Undo`, the sitting) stays and is the retry | **S27d** |

- **S27 · One status spot (E6, E7).** Every panel status line (`Reading…`, `Saving…`, `Photo removed · Undo`, every
  error) shows in **one** `<p>` directly under the stage, 13 px, muted (errors in the existing error colour), one
  line at a time: a new line replaces the old one; the next action clears it. Wait words (`Reading…`, `Saving…`) show
  only after 300 ms with no result. **No `Try again` button anywhere (E5):** an error is a plain sentence, and the
  control the user pressed stays and is the retry.
| Draft (not built yet) | The big face isn't shown before the birth (P7 §6), so there is no entry. Nothing to design | P7 §6 |
| Mac without Apple Intelligence, or browser | No `Generate…` in the DOM. Nothing else differs | S35 |

## 4. The soul: the constellation (P11.4)

- **S28 · Where it lives.** On the **DNA tab**, the header's face spot shows the constellation instead of the face:
  280 css px square (220 under 480 px wide), centred, the header grows to fit. Switching tabs swaps face ↔
  constellation with a 200 ms crossfade (instant under Reduce Motion). One picture per spot; the name above still
  says whose it is, and the face stays in the chat header. On the DNA tab the spot is **not** a button.
- **S29 · What is drawn.** *Dots* = files, at their meaning-map position (fixed projection, Uncle Bob), coloured by
  topic as today, blinking on their own beats (alive version, P7 §3). *Stars* = the persona's ideas (Core Mental
  Models and Values, 7–12 typical): a steady 7 px disc, `#FFF6D6`, alpha 1, never blinking, never sized or brightened
  by anything. *Lines* = 1 px, `rgba(255,246,214,.12)` at rest, from each star to each of its tagged files' dots.
  No labels at rest. No axes, no legend.
- **S29h · Stars never share a hit area (E9).** Every star is placed by meaning: tagged stars at the centre of
  their files' dots, untagged and hand stars by their own text through the same fixed projection (S29c, S29d).
  With no meaning map (S29f), stars without a place sit on an **even ring** around the box centre, in persona order
  from 12 o'clock clockwise, radius `max(48, n × 28 / 2π)` css px. Then, once at layout (never animated), any star
  closer than 26 px to an earlier one is pushed straight away from it until 26 px apart, clamped inside the box
  (24 px hit areas, so they never touch; the ring's own spacing is ≥ 27 px, so it never needs a push).
  Never stacked at the centre.
- **S29i · No star ever animates (E10).** Every star, hand stars included, is simply on from the first frame: no
  turn-on, no fade, no blink, no landing. Merlin's M6 300 ms turn-on is cut. (Dots still land per M5.)
- **S30 · Point at a star = trace it** (M4). Hit area: a 24 px circle per star (never overlapping, S29h).
  On pointer enter or keyboard focus, in the **same frame**: ① its name shows at once, 13 px, on the field, above
  the star (below if within 24 px of the top), clamped inside the box, max 2 lines, ellipsis after; ② its lines go
  to alpha .5; ③ its files' dots *and* their rows in `Made from` / `RAG files` rise together once (`flash()`,
  120 ms) and hold lit; ④ every other dot, star and line dims to 40 %. Leave or blur: all eases back in 150 ms.
  The star's own pixels never change.
- **S31 · Pin.** Click (or tap) a star pins its trace; click it again, click elsewhere, or Esc unpins. Only one star
  traced at a time.
- **S32 · Point at a dot.** Shows the file's name (same label style), lights its row, no lines, no dimming. Click a
  dot = what clicking its row does today (scroll to it, flash once). Dots are not focusable (they are many); the
  rows below are their keyboard path.
- **S33 · Lines are not targets.** Hovering a line does nothing; a line lights only through its star.
- **S34 · Nothing moves under the hand** (non-moment, W-7). Press-drag on anything in the constellation moves no
  pixel; normal arrow cursor on dots and stars (never a grab hand); no bounce.

### 4.1 Soul states

| State | What shows | Rule |
|---|---|---|
| No files, no ideas | The P7 calm dot, centred. Nothing else | **S29a** |
| Files, no ideas yet | Dots only | **S29b** |
| Ideas without source tags (agents built before P11.3) | Stars with **no lines**, each placed by its own text's meaning (like hand stars), or on the even ring without a meaning map (S29h); on trace: name only, no rise, no dim. One line under the box, 13 px muted: `Sources show after the next build` | **S29c** (W-3, Q-7) |
| A hand-written idea (`by: 'hand'`) | A full star, same size, placed by its own text's meaning (M6), no lines, on from the first frame (no turn-on, S29i); trace shows its name and `Written by you` | **S29d** |
| Loading (projection not ready) | The P7 alive firefly cluster in the same box at once; when positions arrive, a 200 ms crossfade to the constellation. No spinner, no words | **S29e** |
| Projection failed, or spike said no-go | Stay on today's folder-colour cluster, and add tagged stars at the centre of their files; stars without files on the even ring (S29h). No error line (the picture is still true) | **S29f** |
| After a rebuild that added files | First view: only new dots land (M5, ≤ 600 ms, skippable). Old dots never move | **S29g** |

- **S36 · Accessibility of the soul.** The box is `role="group" aria-label="[Name]'s ideas"`. Each star is a
  transparent `<button>` over it, in persona order, `aria-label="[idea] · [n] files"` or `"[idea] · Written by you"`
  or `"[idea]"` (no tags); Enter = pin (S31). File names never appear only on hover: they are all in the rows below.
- **S37 · Private names stay here.** File and idea names are drawn only on this Mac in this view; never in Share,
  Export or the import preview (W-10).

## 5. Generate with Image Playground (P11.6, spike)

- **S35 · Present only where it runs.** `GET /api/app` returns `imageGeneration: true` only in the Mac app when the
  Swift bridge reports `ImagePlaygroundViewController.isAvailable` / `supportsImageGeneration`. Only then
  `face-view.js` creates the `Generate…` button (S11). Otherwise it isn't in the DOM: no grey, no hint, no upsell.
- **S38 · One more source, same road.** `Generate…` opens Apple's sheet with concepts from the persona's Identity
  Card (name, one-line description) and the current photo, if any, as the reference; style Illustration by default
  (W-1; never photoreal by default). The returned image enters the **same crop** (S17). Cancel in Apple's sheet:
  nothing changes. Failure: the status spot (S27), `Couldn't make an image. Try again.`; `Generate…` stays and is
  the retry (E5).

## 6. The sliders go (P11.5)

- **S40 · Gone, nowhere replaced.** Delete `characters-mock.js` and its tests, `TRAITS` from `mock-data.js`,
  `applyTraits` callers, the Traits block of the old Identity panel, and the "Changes the look only…" note.
  `look.traits` is ignored on read and dropped on the next write. No tint, no mood, no look choice replaces them.
  No "where did they go" note. Checks: no `input[type=range]` on any page except the crop zoom (S18); no CSS
  `filter` on any face or constellation canvas.
- **S40a · Every leftover, named (E11).** Builders delete or rewrite each of these; none is optional:
  - `src/server/public/agent-page.html` (was `:198-199`): the `.traits` CSS. *(Gone in c10f5b3; K12 keeps it gone.)*
  - `src/creator/look.mjs`: `newLook()` writes no `traits` key (`:12`); `settledLook()` stops carrying
    `record.look?.traits` (`:31`), so an old `traits` is dropped on the next write; the `{ seed, firstSeed, traits,
    bornAt }` header comment (`:2`) loses `traits`.
  - `scripts/smoke-app.mjs:78`: the `Identity · keep look` PUT to the removed `/look` route with traits goes; if the
    smoke needs a face write, it PUTs `{ "seed": "smoke" }` to `/api/agents/:id/face` (§7).
  - Comments: `src/creator/agents.mjs:56` and `src/creator/agentStore.mjs:6` (`{ seed, firstSeed, traits, bornAt }`
    → `{ seed, firstSeed, bornAt }`).
  - Tests that expect `traits`: `src/creator/look.test.mjs` (`:8`, `:13–15`, `:31`, `:36`, `:46–48` rewritten as
    "an old `traits` is dropped", `:61`, `:67–76`), `src/creator/agents.test.mjs:150`,
    `src/server/agents.test.mjs:273–292`, and `mock-data.test.mjs:25` *(already gone with `mock-data.js`'s `TRAITS`)*.
  - The prototype bundle `presentation/prototype/agent-creator-prototype.html`: rebuilt from the current pages with
    `node presentation/prototype/build.mjs`, so its Traits panel is gone.
  - Not in scope: `playground/` (a dev tool) and `Reports/`, `updates/`, `design/` (history).

## 7. Server shape (one write path, Uncle Bob)

```
PUT    /api/agents/:id/face   image/jpeg (≤ 2 MB, exactly 512×512) → { photo }        // P11.1
PUT    /api/agents/:id/face   { "seed": "…" }  (1–200 chars)        → { seed }         // P11.2
DELETE /api/agents/:id/face                                          → { photo: null }  // P11.1
GET    /api/agents/:id/face.jpg?v=…                                                     // P11.1
agent.look = { seed, firstSeed, bornAt }          // firstSeed: written once = seed at P11.2 migration
agent.photo = "/api/agents/:id/face.jpg?v=…" | null
```

- `face.jpg` lives next to `agent.json` in the agent's folder on this Mac; it is git-ignored and never leaves the Mac.
- The server re-checks: decodes, refuses anything not 512×512 JPEG, re-encodes once more (belt and braces for EXIF).
- A photo PUT clears nothing else; a seed PUT doesn't touch the photo (but the UI only offers it when no photo, S12).

## 8. Accessibility (all phases)

- **S41** Every control is a real `<button>` or `<input>`, ≥ 24 × 24 css px hit area (primary ≥ 32 px tall), visible
  focus ring (existing). Text ≥ 13 px, AA contrast on `#0B1410`.
- **S42** Panel: `role="region" aria-label="[Name]'s face"`; the one status spot (S27) is `aria-live="polite"`,
  and `role="alert"` while it holds an error. `Undo` in it is a real `<button>`. The crop stage is focusable with
  `aria-label="Photo crop. Arrows move, plus and minus zoom"`.
- **S43** Reduce Motion everywhere: Merlin §4's table applies (no pixel changes position).

## 9. Acceptance checks

Headless Chrome **and** WebKit on the app served by Start, DPR 2, never the real screen. Pixels, not only state.
Merlin §8 checks 1–9 apply as written. Added:

- **K1 (S1, S3)** After `Done`, within 350 ms every spot (40, 32, 28, 112) shows photo pixels and 0 icon pixels.
- **K2 (S2)** Remove → every spot pixel-identical to before the photo. `Undo` → the same photo (byte-equal JPEG).
- **K3 (S21, W-5)** Upload a JPEG with GPS EXIF: the stored `face.jpg` has no EXIF/APP1 segment, is 512 × 512.
- **K4 (S16)** An iPhone HEIC in WebKit lands in the crop upright; a 12 MP JPEG shows the crop in ≤ 1.5 s.
- **K5 (S6, S7)** Exactly one element on any page has an accessible name starting `Change` and ending `face`.
- **K6 (S9)** Dropping an image on the page outside the stage: no navigation, no new tab, no request.
- **K7 (S19)** The preview row's 28 px face equals the saved left-side face (A1 tolerance).
- **K8 (S26)** Choose a sitting, reload, rename, restart: the face is that sitting everywhere. `first sitting`
  restores the original pixel-identical.
- **K9 (S30)** Star hover: name visible in the first frame; linked dots and rows lit in the same frame; unlinked
  dots ≤ 45 % of their rest brightness; star pixels unchanged.
- **K10 (S29c)** An agent without tags: 0 line pixels and the `Sources show after the next build` line.
- **K11 (S35)** In the browser and on the mocked unsupported Mac, no element with text `Generate` in the DOM.
- **K12 (S40, S40a)** No range input other than `Zoom`; no `filter` style on any face canvas; a case-insensitive
  search for `traits` in `src/`, `scripts/` and the rebuilt `presentation/prototype/agent-creator-prototype.html`
  finds 0 hits, except the read-side ignore in `look.mjs` and its one test. `playground/` is outside K12.
- **K13 (E1)** Add a photo from the Profile tab in 4 actions (face → `Use a photo…` → pick → `Done`), 3 with a drop;
  after `Done` the panel is closed and focus is on the big face.
- **K14 (E2, E5, E6)** No element with text `Try again` that is a button; no `Face changed` text; at any moment at
  most one status line in the panel.
- **K15 (E3, E4)** While the panel is open, exactly one face (photo or firefly canvas) is visible at ≥ 112 px, and no
  element has `role="button"` with a name starting `Change`.
- **K16 (E8)** Open the panel, start a crop, click DNA: the panel is gone, nothing was PUT, the face is unchanged.
- **K17 (E9, E10)** An untagged agent and a no-meaning-map agent: every pair of star centres ≥ 26 px apart; every
  star's pixels are identical in frame 1 and frame 30 of the DNA tab's first view.

## 10. Rules per phase (for builders)

| Phase | Rules |
|---|---|
| P11.0 Design | This file; Eraser signs |
| P11.1 Upload | S1–S23, S8a, S8b, S27, S27a–d, S41–S43, §7 photo routes; K1–K7, K13–K16 (K12 not yet) |
| P11.2 Make | S24–S26, §7 seed route and `firstSeed`; K8 |
| P11.3 Source tags | No UI. Data feeds S29–S30, S29c |
| P11.4 Constellation | S28–S34, S29a–i, S36–S37; K9–K10, K17, Merlin §8 checks 4–8 (M6's turn-on cut) |
| P11.5 Sliders | S40, S40a; K12 |
| P11.6 Generate spike | S35, S38; K11 |

## 11. Decisions I made without asking (for Columbo and Eraser)

- **Q-1:** the one entry is the big face on the Profile tab (S6). **Q-2:** drops count only on the panel's stage (S9, S14).
- **Q-3:** no re-crop; add the photo again. **Q-4:** yes, removing a photo returns to the kept sitting (S2). **Q-5:** no photo in Export (S5).
- **Q-7 wording:** `Sources show after the next build`.
- **Crop finish word: `Done`** (not `Keep`: Keep is the agent's own finish word and is never reused).
- **The DNA tab shows the constellation in the face's spot** rather than adding a new block, so the soul has one
  place and the header never shows two pictures.
- **With a photo set, Make hides** so a sitting can't be a second way to remove the photo.
- **`look.firstSeed`** is new: needed so `first sitting` survives choosing others.
- **E3 shape:** the big face grows into the stage on open and shrinks back on close (S8a), rather than a second
  face or a stage elsewhere: one picture moves, so people never wonder which one to drop on.
- New on-screen words for Columbo's §6 list: `[Name]'s face`, `Done`, `Cancel`, `Reading…`, `Saving…`,
  `Photo removed · Undo`, `Can't read this image. Try a JPEG or PNG.`, `Couldn't save it. Try again.`,
  `Couldn't change the face. Try again.`, `Couldn't make an image. Try again.`, `Sources show after the next build`.
  (`Face changed · Undo` is cut, E2.)
