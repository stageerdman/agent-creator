# Capability map on screen (P12, the part the user sees)

Feature `f-p12-agent-capability-map-good-at-medium`. Backend: `2026-11-28
CAPABILITY-MAP - OPEN`. Sister update: `2026-11-30 QUALITY-ON-SCREEN`.

## Goal

The 2026-11-29 audit (`Reports/in-progress-features-left.md` §7) left four
things: (1) a trigger, (2) the map on screen while the user builds, (3) a
launch card at Create, (4) the Profile's levels from the real map. Lines
stay specific and niche (the prompt already insists); the screen only shows
them, each with the files it rests on.

## Decisions

- **Trigger: the screens, as the backend design said.** The backend never
  spends an engine call on its own. A screen reads `GET …/capabilities`
  (free) and starts `POST …/capabilities/build` when `stale`.
- **One build per agent** (same as quality): `buildCapabilities` runs
  through `singleFlight.mjs`; a second POST joins; the build gets no client
  signal, so a closed page or a hand-over to `/agents/:id` doesn't waste it.
- **Words (Merlin, SKETCH-REWORK merlin-magic.md ★4):** rows `Good at` /
  `Medium` / `Not trained for`; hints "plenty in the material" / "some in
  the material" / "not in the material yet" (about the material, never the
  person); empty rows "Nothing here yet." and, for Not trained for,
  "Nothing missing that we know of." While building: "Mapping what [Name]
  will be good at…". Plain: no colour, no motion.
- **Each line shows its files** quietly ("from a.md, b.md"), so a user can
  see why a line is there.
- **The guess goes.** `profileLevels()` (skills/folder names) is deleted;
  the Profile shows the map, or the empty-row words when there is none.
- **Launch card = the Create card.** The card Sketcher offers when ready
  carries the three rows under its line, so the user sees what the agent
  can and can't do at the moment they create it.

## Phases

1. **Single-flight build** — `buildCapabilities` joins a running build per
   agent, no client signal. Test: two calls → one engine run, same map.
2. **Pure view + part** — `src/server/public/capability-view.js`:
   `capabilityView(map, name, building)` → rows the page draws;
   `streamCapabilities` (SSE); `mountCapabilities({ host, … })` reads,
   draws, builds when stale, redraws. Tests with a fake fetch.
3. **Profile** — agent page draws `mountCapabilities` into the Profile;
   `profileLevels` removed; check script still sees the three labels.
4. **While building + launch card** — the build screen keeps the map fresh
   after DNA refreshes (stale → build, single-flight) and the Create card
   shows the rows. Tests on the pure parts.
5. **Ship** — `npm test`, server run against a real agent, features updated.

## Status

- [x] Phase 1  - [x] Phase 2  - [x] Phase 3  - [x] Phase 4  - [x] Phase 5

Ship check (2026-11-30): server run on PORT; `/api/agents/:id/capabilities`,
`/capability-view.js` and `/post-stream.js` answer 200. The 33 saved agents
answer `{ map: null, stale: false }`: none of their used files has an
original path, so there's nothing to copy or map. New agents get copies as
their files are used, and the build starts from the screen.
