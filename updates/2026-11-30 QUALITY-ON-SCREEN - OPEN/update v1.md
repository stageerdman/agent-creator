# Quality on screen (Per-file score + P10 learning insight)

Features `f-per-file-quality-usefulness-score` and
`f-p10-learning-insight-knowledge-quality-s`.

## Goal

Finish what the 2026-11-29 audit left for both. The backend
(`2026-11-28 KNOWLEDGE-QUALITY - CLOSED`) works, but nothing starts
`POST /api/agents/:id/quality/build` and no screen shows the report.
Left: (1) start the build on its own, (2) show progress, per-file scores
with their reasons and the persona rating on the agent page's DNA Quality
part.

## Decisions

- **Trigger: the agent page.** On open, it reads `GET …/quality` (free, no
  AI). When the report is `stale` it starts `POST …/quality/build` and
  shows `Studying · n of m` until done. Scores are cached per file, so a
  re-open with nothing changed costs no call. GET still never calls the AI.
- **One build per agent at a time, not tied to one page.** A second POST
  while one runs joins it (gets its progress and result). The build ignores
  the page closing: what it started, it finishes and saves, so the next
  open shows the scores. Single-flight lives in its own small module.
- **Plain on purpose** (Merlin §5, Jony block C): no colour, no motion, no
  gauge on scores; reasons first, the number last and small. Words come
  from the design: `Only you see this. [Name] doesn't.`, `Likeness`,
  `Easy to study` / `Hard to study` (structure only), `References · n ·
  k hard to study`. Usefulness is shown as its reason, with a band word
  (Core / Relevant / Loosely related / Off topic), since scores drift ±5–10.
- Per-file scores live in the Quality part only (one list, X16), not
  repeated in "RAG files": one place per thing.

## Phases

1. **Single-flight build** — `src/creator/singleFlight.mjs` (join a running
   job, replay its last progress), used by `buildQuality`; the build gets no
   client signal. Tests: two calls → one engine run, both get the report;
   the joiner gets progress.
2. **Pure view rules** — in `agent-page.js`: `qualityView(report, name)` →
   lines the page draws (studying line, Likeness reasons + `n of 100`,
   references count, hard files first with structure reason, usefulness
   band + reason). `ease(structure)`, `band(score)`. Tests in
   `agent-page.test.mjs`.
3. **The page** — Quality part draws `qualityView`; on stale it streams
   the build (reuses `parseEvents`) and redraws on each progress and done;
   an error leaves the last report with one plain line. Test with a fake
   fetch.
4. **Ship** — `npm test` green, server run against a real agent (GET
   answers, page draws), Start still builds, features updated.

## Status

- [x] Phase 1  - [x] Phase 2  - [x] Phase 3  - [x] Phase 4

Phase 4: 497 tests, 495 pass, 2 skipped. Server run: GET …/quality answers on
real agents (83-file agent: no text copies yet, so readable 0 → no build is
started and no AI call is made); /quality-view.js is served.

Phases 2–3 live in their own module, `src/server/public/quality-view.js`
(+ `quality-view.test.mjs`), not in `agent-page.js` (already 200 lines).
`dnaSections` no longer has the old "N of M files learned" line.
