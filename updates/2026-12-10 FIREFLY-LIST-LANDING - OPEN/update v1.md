# Firefly list landing — update v1

Goal: on /new, tapping a section's fireflies (Instructions, Knowledge) turns them into a list.
Each firefly flies to its own row first; that row's file name fades in only when that one
firefly lands — not before, not all at once.

Before: every flight started 30 ms after the last (640 ms each), but every name faded in
together at 240 ms, so names showed up before their fireflies got there.

## Roadmap

- [x] **Phase 1 — timing as a pure rule.** `flightDelay(i)` and `landAt(i)` in
  `src/server/public/creation-screen.js`: firefly i leaves at `min(i, STAGGER_CAP) × STAGGER`
  and lands `FLIGHT` ms later. STAGGER goes 30 → 70 ms so the landings read one by one
  (cap 12, so the last name is in by ~1.5 s however long the list). Tests lock it in.
- [x] **Phase 2 — names wait for their firefly.** `toggle()` gives each row `--land: landAt(i)`;
  the open-row css fades the name in over 200 ms after `var(--land)`. Closing is unchanged:
  names fade out at once (160 ms), then the fireflies fly back. Reduce Motion: no flight, names
  show at once (the existing `transition: none`). Test: opening sets each row's `--land`.
- [x] **Phase 3 — check it in the app.** Full `npm test`, then Start (`npm run start:app`).

## Decisions

- Kept the flight itself (arc, 640 ms, easing) as it was; only the stagger and the name timing changed.
- Fade-in 200 ms, inside the quiet-motion range; the fade-out stays 160 ms.
