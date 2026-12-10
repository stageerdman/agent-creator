# P7 · AI makes an icon for each new agent: roadmap

Columbo (UX Detective), 2026-12-10. Feature `f-p7-agent-icon-generation`. Magic UX leads P7.
Read with `Reports/agent-icon-behaviours.md` (the why behind each phase).

## The idea in one line

Every new agent gets its own icon, made by the app from the agent's own DNA, at the moment it is built.
The icon is **the small zoom of the soul**; the constellation (`Reports/agent-soul-dna-research.md` §3) is
**the large zoom**. One object, two sizes, the same fireflies. The icon is for *recognising* the agent, the
constellation is for *understanding* it. A photo, when there is one, takes the icon's spot: one face per spot,
never two.

**What "AI makes" means here (assumption, written down):** the app makes the icon itself, from the agent's
files, topics, persona and its kept seed, with no image model and no cloud call. That is honest (every pixel
maps to real data), free, private and the same every time. AI-painted images belong to P11's Image Playground
step, later, and only as a *photo*, never as the icon.

## Where we are today (from the code)

- The icon already exists: `createDna` in `src/server/public/fireflies-dna.js` draws a firefly cluster from the
  agent's learned files (1 dot per MB, colour per top folder, blink beat from add time). It shows in the home
  list (`agent-home.html`), the left side (`left-side.js`), the agent page and the Identity panel.
- Its **shape comes from the name** (`makeLook(name)`: spiral turn, squash, tilt, beat). So a rename reshapes it.
- `look.seed` is stored by the server (`src/creator/look.mjs`), but the "Draw three more" sittings are still a
  mock and not kept (`icon-mock.js`).
- There is no photo yet (P11 step 1, Upload).
- There is no moment where the icon is *born*: it just appears.

So the MVP is not a new drawing. It is: **make the icon stable, give it a birth moment, and show it the same way
in every spot.**

## Phases

| Phase | Goal | In | Out | Owner |
|---|---|---|---|---|
| **P7.0 Research** | Know how people meet, look for and react to the icon | Behaviour table, deep dives, watch-outs, open questions (`Reports/agent-icon-behaviours.md`) | Look, motion, words | **Columbo** |
| **P7.1 Magic** | One or two moments where the icon is born and settles | When and how it appears during the build, its name in the portrait-studio world, how it stays still afterwards, Reduce Motion, what a photo does to it (`Reports/agent-icon-magic.md`) | Moments on scores, sources, private material, errors, deletion; any moment in Daily Talk before the first words | **Merlin** |
| **P7.2 Spec** | A hand-off a developer can build without asking | Which data drives which visual property; the stable seed; sizes for home list, left side, chat header, creation screen; still vs. alive; Reduce Motion; light and dark; photo-then-icon order; pixel-level acceptance checks (`Reports/agent-icon-spec.md`) | New visual language; editors, pickers, sliders | **Jony** |
| **P7.3 Cut review** | One way to do each thing, no confusing magic | Remove double paths and extra options; sign off or list blockers (`Reports/agent-icon-signoff.md`) | New ideas | **Eraser** |
| **P7.4 Build: a stable icon everywhere** | The same agent always shows the same icon, in every spot | Seed fixed once at creation and kept in `look.seed` (a rename never reshapes it); one shared drawing used by home list, left side, chat header and creation screen; still version at small sizes; Identity panel cut from the agent page; tests that the same agent gives the same pixels in every spot | Constellation, photo upload | **Uncle Bob** (code) |
| **P7.5 Build: the birth moment** | The icon appears as the agent's soul taking shape | Merlin's moment as Jony specified it, in both motion modes; it plays once per agent, on the real finish of the build; never replays on a visit | Celebration on revisits | **Rauno** (motion/UI), Uncle Bob for the hook |

**MVP = P7.0 to P7.5.** Done when a new agent leaves the build with its own icon, that icon is identical in the
home list, left side and chat header, it survives a rename and an app restart, and it never changes shape
afterwards (new learned files may add dots; they never reshuffle the ones there, the cluster's existing rule).

## Later (not in P7's MVP)

Fits the order in `Reports/agent-soul-dna-research.md` §5:

1. **Photo upload (P11 step 1).** When it lands, the order in every small spot is *photo, then icon*. P7.2 writes
   the rule now so P11 only plugs in the image. Owner: P11's roadmap.
2. **Persona → source tags, then the constellation (P11 steps 2–3).** The large zoom on the DNA tab. The icon must read as a small version of it, so P7.2 keeps the same dots, colours and beat.
3. **Keeping a sitting ("Draw three more").** Picking a different drawing of the same files, stored in
   `look.seed`. Small, but it is a second way to change the icon, so it waits until people show they want it
   (behaviour I8). Eraser's call (E1): the Identity panel is **cut from the agent page in P7.4**; it may come back
   as a Feature if people ask.
4. **Trait sliders (P11 step 4).** They don't drive the icon. Removed as a soul input.
5. **AI-painted image via Image Playground (P11 step 5).** Only as a photo, Mac app only, illustration by
   default, hidden where it can't run.

## Never (for this feature)

- A cloud image API (needs a key, sends persona and maybe a real person's face off the Mac).
- An icon editor, colour picker or shape options. The icon is made, not designed by the user.
- An icon that glows, dims or changes with a quality score, a source or private material.
- Two faces in one spot (photo and icon side by side).

## Dependencies and risks

- **Seed migration (P7.4):** agents made before P7 have their shape from their name. Their first stored seed
  must give the *same* drawing they show today, so nobody's known icon changes on update (behaviours W-B).
- **Look-alikes (W-A):** agents with one or two small files are a single dot today and all look the same. P7.2
  must answer this before build.
- **Daily Talk is never slowed** (world rule): the chat header icon is still before the first words.
