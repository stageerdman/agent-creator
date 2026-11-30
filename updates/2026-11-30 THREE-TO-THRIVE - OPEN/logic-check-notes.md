# Logic check — working notes (Elon), not the report

Read so far: run.mjs, gate.mjs, read.mjs, readWithClaude.mjs, marks.mjs, memory.mjs,
extract.mjs, agents.mjs (80-190), knowledgeBuilder.mjs, merge.mjs, knowledge/sources.mjs,
sections.mjs rebuiltFeed, routes/workflows.mjs, routes/knowledge.mjs, routes/material.mjs
(PUT /sources), public/run-model.js, run-view.js, dna-view.js (60-146).

## CONFIRMED by reading (each still needs a failing test)

A. BROWSER-ADDED AUDIO/VIDEO NEVER TRANSCRIBED (big). dna-view Add… sends POST
   /sections/knowledge/files {path: file.name} then PUT /sources (bytes). memory.putSource
   → extractText throws CantExtract "media" (PENDING) → mark "media", bytes thrown away,
   file has NO `source`. Run: needsReading true (pending) → read.mjs readAll: no source →
   just sends done(pending) → gate problemOf → reason "no-copy", "No text could be read
   from it", fixes leave-out/fix-text. Fix: putSource keeps media bytes in the agent
   folder (e.g. `originals/<path>`) and sets file.source to it (or stores tmp path), so
   the run's readMedia transcribes it. Test: memory.putSource("a.mp3", bytes) then
   runner.run(knowledge) with fake transcriber → expect transcriber called, mark ok.
B. Read with Claude offered for files with no source (browser-added scanned PDF): gate
   fixesOf gives "read-with-claude"; readWithClaude.requireReadable throws BadInput "no
   original" → 400 → UI shows "Couldn't reach Claude. Try again." forever. Fix: problemOf
   drops read-with-claude when !file.source (or fix A stores originals for pdf too).
C. GATE NOT RESTORED AFTER RELOAD: run.mjs tracked() on "problems" sets status
   {state:"stopped", problems} WITHOUT plan; run-model.load() returns false when !s.plan →
   run-view.resume() returns null: the gate vanishes on reload. Fix: keep plan+files in the
   stopped status ({...now, state:"stopped", problems}). Test: run to the gate, then
   runner.status() has plan; and runModel().load(status) === true.
D. Status in memory only; abort/err → "idle" (spec: Paused). After app restart, pending
   media sit unread until next Add (no Continue shown: GET → idle). Fix: on GET idle, if any
   workflow file needsReading/problem, report state "paused" computed from file marks.
E. No `merging` step; build embeds then merges (spec order merge→embed). run-model shows
   "Learning…" for embedding, "Merging…" for anything else (instructions step shows
   "Merging…"). Minor/cosmetic; recommend spec follow code (embedding is what takes time).
F. Leave out: only decision on file; file stays in feed rag; build skips it (text not ok)
   or, for a DOUBTFUL left-out file (text kept doubtful), skipped too. UI drops the row
   onDone but sourcesOf still lists it → on reload the left-out row returns (as unbaked).
   Spec says leave-out "uses takeOut". Fix: knowledge build (or decide leave-out for rag)
   calls takeOut; or sourcesOf hides decision leave-out. Verify UI reload behaviour.
G. Undo of Remove in RAG list (dna-view restore → learnOf) calls POST /knowledge/build
   directly: bypasses the workflow & gate (media restored is never transcribed; problems
   not shown). Fix: restore calls run.start().
H. Only Knowledge has a UI runner; Instructions & Skills workflows have API only (no page
   calls /workflows/instructions|skills). Check personaBuilder whether it reads only "ok".
I. Fix text: PATCH /knowledge/sources text → editCopy marks "ok" → fine for rag files;
   for instructions/skills-only files PATCH 404s (requireSource needs rag). Only matters
   once those have UI.

Still to read: personaBuilder.mjs (does it skip non-ok/left-out?), transcribe.mjs,
pdfText.mjs, tests run.test.mjs / server/workflows.test.mjs (how to build fixtures).
Then write src/creator/workflows/logic-check.test.mjs with {todo:true} failing cases for
A, B, C, (D), F; run npm test; real run with fake Parakeet
(src/creator/sourceText/testing/fakeParakeet.mjs) + live (transcribe.live.test.mjs,
venv /Users/stage/dev/transcriber/.venv).
Open questions to resolve: update v1.md "Still open" (metering sketcher vs transform → code
meters as "sketcher"; AI decide alone vs suggest → code: AI may keep/leave-out alone via
creator patch `decide`, never overrides user, never Read with Claude).
