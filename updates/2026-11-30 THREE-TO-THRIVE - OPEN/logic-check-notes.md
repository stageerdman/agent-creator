# Logic check — working notes (Elon), not the report

Read so far: run.mjs, gate.mjs, read.mjs, marks.mjs, memory.mjs, agents.mjs,
knowledgeBuilder.mjs, merge.mjs, knowledge/sources.mjs, sections.mjs rebuiltFeed.

Suspects to verify (each needs a real run / failing test):

1. Knowledge order: spec says merge → embed and a `step merging` event; code
   sends only `step embedding` and knowledgeBuilder.build embeds first, then
   merges. No `merging` event ever sent (run.mjs build()).
2. Leave out: spec says it "uses takeOut"; code only sets `decision` on the
   file (gate.mjs decided). File stays in feed rag; buildPlan skips it with
   reason = its mark. Check what the UI ("left-out rows go") and `skipped` show.
3. Status after Stop/abort: run.mjs catch sets `idle`, spec says Paused.
   Status is in-memory only (Map) — app quit loses "stopped" problems; GET
   after restart says idle. Check whether UI then re-runs.
4. needsReading: failed + not left out → re-read on every Continue (OK, retry).
   no-transcriber files re-tried on each Continue — fine.
5. File with no `source` (browser upload) & failed: readAll just re-sends done.
6. feedFingerprint covers decision.fix; a build that skips because unchanged
   returns { unchanged: true } and `done` — check UI handles it.
7. Instructions builder = personaBuilder.buildPersona — check it only reads
   ok copies and whether it transcribes media itself / ignores left-out.
8. Skills = { textReady: true } — matches spec (stops at text ready).
9. copySources (on Add) leaves media as "media" (PENDING)? check extract.mjs.
10. knowledge build calls memory.copySources again — harmless?

Still to read: routes/workflows.mjs, readWithClaude.mjs, transcribe.mjs,
extract.mjs, pdfText.mjs, personaBuilder, public/run-model.js, run-view.js,
dna-view.js, server/workflows.test.mjs, run.test.mjs. Then real runs with the
fake Parakeet (src/creator/sourceText/testing/fakeParakeet.mjs) and live
Parakeet (transcribe.live.test.mjs) on audio, video, text, scanned PDF.
Open questions to resolve: update v1.md "Still open" (metering, AI decide alone).
