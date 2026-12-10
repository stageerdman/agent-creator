# P6 · Agent file: export and import (update v1)

Goal: one agent travels as one file, `<name>.agent` (a zip), exactly as
Agent File v1 in `Reports/agent-file-format-research.md` §5–6 says. Export an
agent; import a file back as a new local agent: valid, name clash, broken.

Owner: Uncle Bob (backend), Rauno (the Share / Import panels in the app).

## Pieces (one job each) — `src/creator/agentFile/`

| File | Job |
|---|---|
| `zipWrite.mjs` | entries → zip bytes (deflate, real CRC32 via `zlib.crc32`) |
| `../sourceText/documents/zip.mjs` (reused) | zip bytes → entries; extended to report symlinks and sizes |
| `manifest.mjs` | record → `agent.json`; `agent.json` → checked manifest (major version, name, instructions) |
| `knowledgePack.mjs` | `knowledge/index.json` ⇄ `chunks.jsonl` + `vectors.f32` (+ model tag) |
| `skillPack.mjs` | `skills/<id>/SKILL.md` ⇄ `skills/<slug>/SKILL.md` with `name`/`description` frontmatter |
| `safePaths.mjs` | refuse zip-slip, absolute paths, symlinks, over-size archives; find the one top folder |
| `exportAgent.mjs` | store → `{ fileName, bytes }` |
| `importAgent.mjs` | bytes → new local agent, or `{ clash }` when a name/UUID is already here |
| `errors.mjs` (shared) | `BadAgentFile` (kind `bad-input`, one plain reason) |

Routes (`src/server/routes/agentFile.mjs`):
- `GET /api/agents/:id/export` → `application/zip`, `Content-Disposition: attachment; filename="<slug>.agent"`.
- `POST /api/agents/import` (raw body) → `200 { agent }`, `409 { clash: { name, existingId } }`,
  `400 { error }` for a broken file. `?clash=keep-both` adds it as "Name (2)". Never overwrites.

## Phases

1. **Zip writer + reader safety** — write, read back, CRC checks; zip-slip / symlink / size refused. Tests.
2. **Manifest** — build and check `agent.json`: missing name/instructions, higher MAJOR refused, unknown fields ignored. Tests.
3. **Knowledge + skills packs** — index ⇄ chunks/vectors; wrong-size or other-model vectors ignored → re-embed. Skills slug + frontmatter. Tests.
4. **Export + import use cases** — round-trip test (name, instructions, chunks, skills, seed, file UUID); name clash; broken files.
5. **Routes** — export download, import upload, error statuses. Server test.
6. **Ship** — status here, feature pct, push.

## Decisions
- The file's `id` (UUID) is derived from the local agent id (`fileIdOf`), or the `fileId` an imported agent kept; a re-import of the same UUID is a clash too. A keep-both copy gets its own.
- Face: the kept photo travels as `face.jpg` (512×512 JPEG, what face/face.mjs keeps), named by `manifest.face.file`; import keeps it only through `setPhoto`'s check, else leaves it out. A firefly icon travels as `look.seed` only (no drawn PNG yet — differs from spec §5, which asks for an always-present face.png).
- A skill's own name travels in SKILL.md frontmatter `metadata.display-name` (the standard's free map); `name` stays the folder slug.
- Imported knowledge needs file records to be searchable (retrieve() only trusts `files` with feed `rag`, `embed: "ok"`). Import writes one record per chunk `source` name, never a user path.
- Never exported: `files` paths, `chat`, `talks`, `sessionId`, `handEdited`, `build`, originals.

## Status
- [x] Phases 1–6 done. Backend shipped: `GET /api/agents/:id/export` → `<slug>.agent` zip; `POST /api/agents/import` (raw body, `?clash=keep-both`) → 200 / 409 `{ clash }` / 400. Tests: `src/creator/agentFile/*.test.mjs`, `src/server/agentFile.test.mjs`.
- [x] In the app (Rauno): `POST /api/agents/import/preview` reads a file without writing; `POST /api/agents/:id/export-save` opens the Mac Save dialog in the app (a browser downloads `/export`). Share panel (`share-view.js`): Travels / Stays here, Export → `Made X.agent · size`, cancel shows nothing, failure one plain line. Import (`agent-file-view.js`): one quiet line at the end of the Home list → file picker → preview (face, name, soul, Travels) → Add to agents; clash → Keep both / Cancel; broken or newer → one reason + Back. `export-import-mock.js` removed. Tests: `share-view.test.mjs`, `agent-file-view.test.mjs`.
