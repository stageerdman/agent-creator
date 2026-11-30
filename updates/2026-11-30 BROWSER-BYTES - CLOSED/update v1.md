# Browser bytes: picked and dropped files get learned

Features `f-build-an-agent-chat-drag-drop-or-pick-fo`,
`f-p12-agent-capability-map-good-at-medium`,
`f-p10-learning-insight-knowledge-quality-s`,
`f-per-file-quality-usefulness-score`.

## What is really left (checked against main 2138703)

- F15 (Sketcher reads a file when asked) landed in c8c83e8
  (`sketcher/readAsked.mjs`). The P12 map, per-file scores and the P10
  report are built by the agent page / build screen when stale
  (CAPABILITY-ON-SCREEN, QUALITY-ON-SCREEN).
- **One root cause blocks all four in practice:** every one of them reads
  the agent's `.txt` copies (`sourceText/memory.mjs`). A copy is made only
  from a disk path (`file.source`, set by a chat-typed path scan) or from
  bytes sent to `PUT /api/agents/:id/sources`. Finder picks and drops on
  /new (`file-intake.js`) send only `{ path, size }`, never bytes, so those
  files have no copy: F15 answers "no text yet", the map and the quality
  report find nothing readable (QUALITY-ON-SCREEN phase 4: "83-file agent:
  no text copies yet, so readable 0"), and nothing is embedded.

## Decisions

- **The page sends the bytes it already holds**, right after the file list
  is saved: one `PUT …/sources?path=` per file, one at a time (a local
  server; one at a time keeps agent.json writes in order and the Mac calm).
  The server route, size cap (50 MB) and text extraction already exist.
- Files over the server's 50 MB cap are skipped on the page (the server
  would answer 413). Media and binaries are still sent below the cap: the
  server's extractor is the one place that decides, and marks them.
- `done` is emitted after the list is saved, before the bytes, so the
  screen never waits for 10,000 uploads. Then `stored { sent, total }`
  after each upload, and a failed upload is logged into the event and the
  rest go on (the file just stays "no text yet").
- Entries keep their File out of the JSON sent to `POST …/files` (a
  side map, path → File), so the file list body stays ~60 bytes a file.

## Phases

1. **Intake sends bytes** — `entriesOfFiles` / `entriesOfDrop` keep each
   entry's File; `createIntake` uploads them after `done` via
   `api.putSource(id, path, file)`; `httpApi.putSource`. Tests in
   `file-intake.test.mjs`: bytes go per file after done, over-cap skipped,
   one failure doesn't stop the rest, the files body has no File.
2. **Server proof** — a server test: a file added by POST …/files with no
   source, bytes PUT, then F15's read, the quality report's readable count
   and the capability map's staleness all see it.
3. **Ship** — `npm test` green, server run (PUT answers), Start still
   builds, issues.txt line closed, features updated.

## Status

- [x] Phase 1  - [x] Phase 2  - [x] Phase 3 (2026-11-30)

Phase 1: `file-intake.js` keeps each entry's File in a WeakMap (`fileOf`),
`createIntake` sends the bytes after `done` and emits `stored { path, sent,
total, error? }` per file ("too big" over 50 MB, the server's words on a
failure). Tests: `file-intake.test.mjs` (copy is made and readable, too big
never sent, one failure doesn't stop the rest, entries' JSON is path+size).
Phase 2: `quality.test.mjs` — a knowledge file with no disk path is readable
0 → PUT bytes → readable 1, structure scored, report stale. F15 reads
`file.text === "ok"` copies, which the intake test proves are there; the
capability map reads the same usable copies, so it goes stale the same way.
Phase 3: `npm test` green.

Still open (not this item): `markFiles` is load-modify-save without a lock,
so an upload's text mark could race a chat turn's save of the file list.
Leaving /new mid-upload (Create, then the agent page) stops the rest of the
uploads; those files stay "no text yet". Frontend may show "Reading n of m"
from `stored` events; nothing is required.
