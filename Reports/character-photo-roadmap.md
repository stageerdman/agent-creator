# P11 · Agents as characters (photo, DNA and soul visual): roadmap

Columbo (UX Detective), 2026-12-10. Magic UX leads P11. Read with `Reports/character-photo-behaviours.md`
(the why behind each phase; behaviours are **C1…**, watch-outs **W-1…**, open questions **Q-1…**).
Builds on `Reports/agent-soul-dna-research.md` (Elon), and on the shipped P7 icon: `Reports/agent-icon-roadmap.md`,
`agent-icon-spec.md`, `agent-icon-signoff.md`.

## The idea in one line

An agent has **one face** (a photo the user gives it, else a firefly sitting they chose, else its P7 icon) and
**one soul** (the constellation: its files placed by meaning, plus a steady star for each core idea, joined to the
files it came from). The face is for *recognising*, the soul is for *understanding*. One face per spot, never two.

## Where we start (from the code on this branch)

- P7.4 shipped: each agent has `look.seed` (`p7:<id>`, old agents keep their name seed) and `look.bornAt`.
  `GET /api/agents/:id/icon` returns `{ seed, bornAt, dna }`. `PUT /look` and `cleanLook` were **removed** with the
  cut Identity panel, so there is no write path for the look today.
- P7.2 spec §4 already holds the order rule for every small spot: `agent.photo` → else the icon; image error → icon.
  The 300 ms photo crossfade and check A22 were deferred to P11 (Eraser E7).
- The Identity panel (Draw three more, Traits sliders) was **cut from the agent page** (Eraser E1). Its files
  (`identity-view.js`, `icon-mock.js`, `characters-mock.js`) are still in the repo. P11 needs **one** place to change
  the face again; Jony names it in P11.0 (Q-1 in the behaviour report).
- Persona parts carry `{ text, files, by }` (`instructionParts.mjs`), but a built part links to *all* files of its
  build, not to the files behind each idea.

## One path per action

Each action the user can take has exactly one path. The spec (Jony) places it; Eraser cuts any second one.

| Action | The one path | Phase |
|---|---|---|
| Open the face's settings | The one "change the face" place Jony names (one entry, Upload · Make · later Generate inside it) | P11.0 |
| Add a photo | That place → pick, drop or paste → crop to a circle → done | P11.1 |
| Replace a photo | Same as add (a new photo replaces the old one) | P11.1 |
| Remove a photo | That place → Remove → `Undo` line (no confirm sheet) | P11.1 |
| Pick a made face | That place → Make → choose one of the sittings (Draw three more gives three new ones) | P11.2 |
| Go back to the first icon | Choosing a sitting is reversible with `Undo`; the original sitting stays first in Make (Jony decides how) | P11.2 |
| See the soul | The DNA tab header (large zoom). No second soul view | P11.4 |
| See where an idea came from | Point at or focus a star → its name shows and its files light | P11.4 |
| Change the soul | **None.** The soul is changed only by changing what the agent is (files, persona, Not [Name]) | P11.5 |
| Generate a face (Mac app, Apple Intelligence only) | Same place → Generate → Apple's Image Playground sheet → the result goes through the same crop as Upload | P11.6 |

## Phases

| Phase | What is in it | Done looks like | Owner | Depends on |
|---|---|---|---|---|
| **P11.0 Design** | Behaviours (Columbo), magic (Merlin, `character-photo-magic.md`), spec (Jony, `character-photo-spec.md`), cut review (Eraser, `character-photo-signoff.md`) | Signoff says SIGNED; every phase below has numbered UI rules; one path per action as in the table above | **Columbo** → Merlin → Jony → Eraser | Elon's research; P7 spec |
| **P11.1 Upload a photo** | Pick, drop or paste an image; crop to a circle; shrink to 512 px and re-encode (strips location and camera data); store as `face.jpg` next to `agent.json` on this Mac, never in the repo; serve it as `agent.photo`; remove with an `Undo` line; the 300 ms crossfade and A22 from P7 | A user adds, replaces and removes a photo in the one place; the photo shows in home list, left side and chat header at once; checks: no EXIF left, 512 px, Undo brings the same photo back, removal brings the P7 icon back pixel-identical, HEIC from an iPhone works in the Mac app | **Uncle Bob** (store, serve, write path), **Rauno** (crop and crossfade UI) | P11.0 signed; P7.4 order rule (`agent.photo` → icon) |
| **P11.2 Make: keep a chosen sitting** | "Draw three more" stops being a mock: choosing a sitting saves its seed in `look.seed` (a new write path, since `PUT /look` was removed); Undo goes back | The chosen sitting is the face in every spot, survives a reload, a rename and an app restart; old agents' faces never change unless the user picks; Undo restores the previous seed | **Uncle Bob** (write path), **Rauno** (Make UI) | P11.1's one place (same entry); P7.4 seed rules |
| **P11.3 Tag each idea with its own sources** | The persona builder (`src/creator/persona/`) tags each Core Mental Model and Value with the files it came from; parts keep `by` so a hand-written idea has no files | Checks: each idea's files are a subset of the agent's files; no idea links to *all* files unless it truly used them all; hand-written ideas have none; old agents without tags show no lines (never fake ones) | **Uncle Bob** (persona builder) | Nothing in P11 (can run alongside P11.1/P11.2) |
| **P11.4 The constellation soul visual** | First a spike: does one fixed MiniLM → 2-D projection separate topics enough to *see*, checked on the Tony Robbins agent? If yes: file dots placed by meaning, one steady star per idea, thin lines to its files, pointing at a star shows its name and lights its files; files blink, stars stay steady, scores never glow; file names only on this Mac, never in Share/Export | Spike result written down (pass or a fallback); on the DNA tab the constellation shows; pixel checks in headless Chrome and WebKit, both motion modes; the small P7 icon still reads as a small version of it | **Elon** (spike), **Uncle Bob** (projection, data), **Rauno** (drawing, hover) | P11.3 (without tags, lines would lie); the spike passing |
| **P11.5 Remove the trait sliders** | Warmth / Edge / Calm / Curiosity leave the app as a soul control: `characters-mock.js` and its tests go; no tint control replaces them (Jony may keep a plain look choice only if a behaviour needs it, none does today) | No slider appears anywhere; no code path tints the face or the soul from traits; nothing visible changes for agents that never had traits set | **Uncle Bob** | P11.4 shipped (the soul has a true picture before the fake one goes); can go earlier if the cut Identity panel already removed every caller |
| **P11.6 Image Playground spike (Mac app only)** | About one day: a small Swift bridge (swift-rs) in the Tauri app opens Apple's Image Playground sheet with the persona's Identity Card as concepts and the uploaded photo (if any) as reference; illustrated style by default; the result enters P11.1's crop; the Generate button exists only when `supportsImageGeneration` is true | A written go / no-go with what it took; if go, a Feature for the real build. In the browser and on Macs without Apple Intelligence the button is absent from the page (not greyed) | **Elon** (spike), Uncle Bob (bridge) | P11.1 (crop and store path to reuse); a Mac with Apple Intelligence to test on |

**MVP = P11.0 to P11.2** (a face the user chose, kept). **Soul = P11.3 to P11.5.** **P11.6 is a spike, not a ship.**

## Out of scope for now

- **Paid cloud image services** (GPT Image, Gemini image, FLUX and the like): they need an API key (the project has
  `secrets: none`) and send persona text and maybe a real person's photo off the Mac. Revisit only if users without
  Apple Intelligence ask (Q-6).
- **Photoreal styles** for anything the app generates. Many agents are real people; a made-up photoreal likeness
  raises consent and look-alike trouble (W-1). Generate defaults to illustration. A user's own uploaded photo is
  their choice and is not restyled.
- A face editor, filters, colour pickers, frames or badges. The face is uploaded or chosen, not designed.
- Photo and icon side by side, or a ring of fireflies around the photo (one face per spot).
- A second soul view (Identity-panel constellation, a soul tab, a share card) until people ask.
- Showing the face or file names in Share/Export beyond what Share already sends (Q-5).
- Trait numbers, radar charts or mood auras as "the soul".

## Dependencies and risks

- **No write path for the look today** (`PUT /look` was removed in P7.4). P11.1 and P11.2 add one, owned by one
  endpoint shape so Upload and Make don't grow two.
- **Where the one place lives** (the Identity panel was cut). If Jony brings back a panel, it must not bring back
  the sliders or the "not kept" mock.
- **Misleading lines** (W-3): P11.4 must not ship before P11.3. Old agents without tags show stars with no lines
  and a plain note, never every-file lines.
- **Spike can fail**: if the fixed projection mixes topics, P11.4 keeps today's folder-colour cluster as the soul
  and still adds stars (placed at the centre of their files). The spike writes this down.
- **Real people's photos** (W-1): stored on this Mac only; never sent anywhere by P11.
