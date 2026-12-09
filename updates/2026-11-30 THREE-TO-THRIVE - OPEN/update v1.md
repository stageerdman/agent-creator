# Three to Thrive: files become text, problems stop at a gate, then the workflow goes on

Feature `f-three-to-thrive`. Research: `Reports/three-to-thrive-transformers.md`
(Elon). How people will use it: `Reports/three-to-thrive-behaviours.md`
(Columbo). Screens: `design-jony.md` in this folder (Jony), cuts:
`cuts-eraser.md` (Eraser).

## Goal

The user gives an agent a pile of audio, video, PDF and text files. Each file
becomes text on this Mac, with no AI tokens. Every file gets one of three
marks: **ok**, **doubtful** (a copy exists but looks bad) or **failed** (no
copy). If any file is not ok, the workflow stops at **the gate**, shows each
problem with its reason and the start of its text, and waits. After the
problems are dealt with, **Continue** goes on:

| Workflow | After the files are text |
|---|---|
| **Knowledge** | merge into `knowledge.md` → embeddings (today's `knowledgeBuilder.build`) |
| **Instructions** | make the instructions the way we do today (persona / instructions builders) |
| **Skills** | stops at "text ready". How a skill is made from a source waits for Elon's skills research (not in this roadmap) |

All three share **one transform step and one gate**. One way to do each
thing: the gate looks and works the same in every workflow.

## Where we start

- `src/creator/sourceText/extract.mjs` turns bytes into text. Audio and video
  throw `CantExtract("media")` today (mark `text: "media"`).
- PDFs are read by `unpdf` with all pages merged, so a scanned PDF either
  fails as `empty` or comes through as a few stray characters.
- Copies live at `sources/<path>.txt` (`memory.mjs`); `markFiles`
  (`fileMarks.mjs`) puts the `text` mark on each file.
- Knowledge is built on each Add (`dna-view.js` → `POST /knowledge/build`),
  one file after another. A file that gave no text says `gave no text`, and
  the build quietly goes on without it.
- Long work already streams over SSE (`post-stream.js`, quality and capability
  builds).

## Design (decided)

### Marks

One field, as today: `file.text` is `"ok"` or a reason. A new
`src/creator/sourceText/marks.mjs` says which reasons are which:

| Level | Reasons | Copy saved? |
|---|---|---|
| failed | `no-transcriber`, `unreadable-media`, `no-audio`, `transcribe-timeout`, `empty`, `scanned-pdf`, `unreadable-pdf`, `binary` | no |
| doubtful | `little-speech`, `low-confidence`, `partly-scanned`, `garbled-pdf`, `bad-encoding` | yes |

`levelOf(reason)` → `"ok" | "doubtful" | "failed"`. `whyOf(reason)` → one
plain line for the screen (the words are Jony's; the module holds them so the
server, the Sketcher and the screen say the same thing). `no-transcriber` is
one problem for the whole run, not one per file.

### Transformers

- `src/creator/sourceText/transcribe.mjs`: one `parakeet-mlx` process per
  run (all of its media files, model loaded once, G15), JSON output,
  `--local-attention`, run directly, not through `python -m` (W4). Binary from env
  `AGENT_CREATOR_PARAKEET`, else `/Users/stage/dev/transcriber/.venv/bin/parakeet-mlx`;
  `PATH` gets `/opt/homebrew/bin`. Duration from `ffprobe` first (for the
  timeout and the time estimate). **A file is judged by whether its JSON file
  exists, never by the exit code.** Output: Markdown with a header line
  (`# <name> — transcript`, duration, model) and one `[mm:ss]` stamp per
  paragraph. Returns `{ text, verdict }`.
- One transcription at a time for the whole app (MLX takes the whole GPU): a
  single queue, shared by all agents and all workflows.
- `pdfText` reads pages one by one (`mergePages: false`), judges each page,
  joins them with a blank line, returns `{ text, verdict }`.
- Text files pass through. One new check: `bad-encoding` (> 1 % `�`).
- The name the user sees and exports is `<name>_transcript.md` for audio and
  video and `<name>.md` for PDF. The copy on disk stays `sources/<path>.txt`.

### Running a workflow

`POST /api/agents/:id/workflows/:name` (`knowledge` | `instructions` |
`skills`), answered as an SSE stream:

```
plan     { files: [{ path, name, kind, durationSec? }], toDo, alreadyText }
         ← files[].level is set at once for kinds known to fail (`binary`)
file     { path, step: "waiting" | "reading" | "transcribing"
                     | "reading-with-claude" | "done",
           level?, reason?, elapsedSec?, etaSec?,
           behind? }                        ← behind: the other agent's name
                                              while the single queue is busy
problems { problems: [Problem] }            ← the gate; the stream ends here
step     { name: "merging" | "embedding" | "instructions", done?, total? }
done     { … what the workflow's builder returns today }
error    { message }
```

- A file that already has a copy and an `ok` mark is not read again. So
  **Continue is the same call again**: it skips what is done, re-checks the
  decisions and goes on. No second "continue" route.
- `etaSec` = `durationSec ÷ speed`. The speed factor comes from Phase 1 and is
  updated from the last real runs on this Mac.
- `GET /api/agents/:id/workflows/:name` → the run as it is now (`running`
  with each file's step, `stopped` with the problems, `done`, or `idle`). A
  screen that opens in the middle of a run (or comes back to one) uses this
  to rejoin it, then listens again.
- If the app quits during a run, nothing that was finished is lost: each mark
  and copy is saved as its file finishes. The file being transcribed starts
  again next time. Nothing restarts by itself: the screen shows Paused.
- `transcribe-timeout` retries once by itself (the file goes to the back of
  the queue as `waiting`). Only a second timeout becomes a problem.
- **Nothing changed, nothing built:** if a workflow's feed (file set, size or
  hash, decisions, target agent and workflow) is the same as at its last
  build, the builder is skipped and the stream goes from `plan` to `done`.
- **Big media goes by path.** `file-intake.js` caps uploads at
  `MAX_FILE_BYTES = 50 MB`; a 70-minute video is bigger. In the Mac app the
  transcriber is handed the file's real path (or the file is uploaded in
  chunks), so a long video always reaches the gate. No "file too large"
  message for normal long videos.
- `error.message` is a plain line written by the server (like `whyOf`),
  never exception text.

### The gate

```
Problem = { path, name, kind: "audio" | "video" | "pdf" | "text",
            level: "doubtful" | "failed", reason, why,
            start: "<first ~300 characters of the copy>" | null,
            fixes: ["keep" | "leave-out" | "fix-text" | "read-with-claude", …] }
            ← `no-transcriber` is one grouped Problem with `paths: [...]`
              and only "leave-out"; it acts on all of them
```

| Fix | For | What it does | Route |
|---|---|---|---|
| keep (shown as **Use it**) | doubtful | mark becomes `"ok"`, `kept: <reason>` stays as a note | `POST …/sources/decide { path, fix: "keep" }` |
| leave out | both | the file is taken out (same state as today's `takeOut`); it stays in the agent's files | `POST …/sources/decide { path, fix: "leave-out" }` (uses `takeOut`) |
| fix text | both | the user's text becomes the copy; mark `"ok"` | `adjustSource { text }` (exists) |
| read with Claude | `scanned-pdf`, `partly-scanned` | Phase 5 | `POST …/sources/decide { path, fix: "read-with-claude" }` |
| undo | after keep / leave out | the file is undecided again | `POST …/sources/decide { path, fix: "undo" }` |

- **One decision per file, per agent** (not per workflow): a file left out
  on `/new` is left out of Knowledge too, so one pile never stops the user
  twice. A new size or hash drops the decision and the file is judged again.

- **Continue** is possible when no file in the workflow is still `failed` or
  undecided `doubtful`. Until then the screen says what is left (design rule:
  nothing blocks without a visible reason).
- **The AI can decide too.** The Sketcher sees the problems in its prompt and
  may answer with `<draft>{"decide": {"<path>": "keep" | "leave-out"}}`. It
  says what it chose in one plain line. It never reads with Claude on its own
  (that costs tokens) and never writes a copy's text. Hand edits win: a
  decision the user made is never changed by the AI.

### Read with Claude (opt-in)

One `claude -p` call that reads the PDF with its Read tool and writes the
text. Only for that file, only when the user asks. Metered as `sketcher` in
`src/usage/` (so the Consumption tab keeps its three figures; see open
questions). The result is checked like any PDF: `ok`, or still a problem.

## Phases

Each phase ends with its own tests and `npm test` green.

1. **Live test run (½ day).** Run the real Parakeet CLI from a
   `transcribe.live.test.mjs` (skipped when the venv is missing) on four
   samples kept in `test/fixtures/three-to-thrive/`: a short mp3 with clear
   speech, a short mp4, a silent clip, a scanned PDF. Write down the speed
   factor, peak memory, the real JSON shape, and confidence on good versus bad
   audio. **Set the two limits** (`little-speech` words per minute,
   `low-confidence` mean and share) and the default speed factor in
   `marks.mjs`. Save the real JSON outputs as fixtures for the fake.
   *Tests: the live test passes on this Mac and records the numbers in this
   file under Status; the fixtures exist.*
2. **The transcribe module with a fake Parakeet.** `transcribe.mjs`,
   `marks.mjs`, `testing/fakeParakeet.mjs` (a node script like
   `fakeClaude.mjs`: writes a fixture JSON, writes nothing and prints "Failed
   to load audio", hangs, or is missing). `extract.mjs` sends media there
   instead of throwing. The single queue.
   *Tests, hard failures first: missing binary → one `no-transcriber`; exit 0
   with no JSON → `unreadable-media`; "does not contain any stream" →
   `no-audio`; hang → `transcribe-timeout`; empty → `empty`; few words →
   `little-speech`; low confidence → `low-confidence`; good → `ok` with
   `[mm:ss]` paragraphs and the header; two files never run at once.*
3. **The PDF page check.** `pdfText` per page, `scanned-pdf`,
   `partly-scanned`, `garbled-pdf`; `bad-encoding` for text.
   *Tests: small PDF fixtures (text, scanned, half scanned, cid junk); a
   Windows-1250 text file; existing extract tests still pass.*
4. **The gate (backend).** The workflow route and its stream, `GET` for the
   run as it is now, `Problem`s, `sources/decide`, Continue as the same call,
   the Sketcher's `decide` key, `fix: "undo"`, decisions per agent, the
   enum additions above (`reading-with-claude`, `behind`, `plan.files[].level`),
   the timeout retry, the grouped `no-transcriber` problem, skipping an
   unchanged build, and big media by path. Knowledge and Instructions wired
   to their builders; Skills stops at "text ready".
   *Tests (server end to end with the fake Parakeet and fake embedder): a
   clean run goes all the way to `done`; one failed file stops at `problems`
   and nothing is merged or embedded; keep / leave out / fix text each clear
   their problem; Continue skips files that are done; `GET` mid-run shows
   each file's step; a restart keeps the finished marks; the AI's `decide`
   is applied and never overrides a user decision; undo makes a file
   undecided; a file left out for one workflow is left out for the agent's
   other workflows; a changed file is judged again; one timeout retries, two
   make a problem; 12 media files with no transcriber give one problem; a
   second run with nothing changed never calls the builder (the same files on
   another agent do); a file over 50 MB reaches the transcriber by path; an
   `error` never carries exception text.*
5. **Read with Claude.** The opt-in fix for scanned PDFs.
   *Tests with the fake Claude: the call happens only on the user's fix, it
   is metered, a good result clears the problem, a bad one stays a problem
   with its reason; a CLI failure leaves the file as it was with a plain
   line.*
6. **UX: starting a workflow.** As `design-jony.md` says: where each of the
   three starts, what the user sees before the first file is read (how many
   files, which need transcribing, a rough time for the audio).
   *Tests: DOM tests for the start in each workflow; the plan figures match
   the `plan` event.*
7. **UX: progress.** Per file (waiting, reading, transcribing with time
   left, done with its mark) and overall, built for an hour of audio. Leaving
   the screen and coming back rejoins the run.
   *Tests: DOM tests driven by a fake stream; time left counts down and never
   goes below zero; reopening mid-run shows the same states from `GET`; Reduce
   Motion; offscreen headless browser check that what the eye sees matches
   (design rule: checks look at what the eye sees).*
8. **UX: problems and the gate.** Each problem with its mark, reason and the
   start of its text; the four fixes; what is left before Continue; the AI's
   decisions shown as its own line.
   *Tests: each fix in the DOM calls its route and clears the row; Continue
   is `aria-disabled` with a visible reason until all are dealt with, and
   pressing it jumps to what's left; failed files
   offer no Use it; Read with Claude shows only for scanned PDFs; keyboard path
   through the gate; every item in `design-jony.md` §10 is checked.*
9. **Ship.** `npm test` green, Start still opens the newest app, the Mac app
   rebuilt and installed, feature updated.

## Roadmap: findability (NEW, 2026-12-01)

Why: Phases 1-5 work, but a first-time user can't find the run. On `/new`
the run card sits inside the closed Sketcher panel. On the agent page it
sits on the DNA tab, below three other parts. The main line never says
"transcribing", and some states only show after a reload (⌘R). The
breaks, with what the user sees, are in
`Reports/three-to-thrive-findability.md` (B1-B14). Jony designs the fixes
(`design-jony.md`, Findability), Eraser cuts (`cuts-eraser.md`, Findability).

Rule for every phase: **no flow may need ⌘R.** Mac users don't know it.
Every test below is checked by a person, in the Mac app opened with Start,
with no help and no reload. Use the samples in
`test/fixtures/three-to-thrive/`: an audio file, a video file and a scanned PDF.
Each phase also adds a DOM or offscreen headless check that what the eye sees
matches (design rule), and keeps `npm test` green.

F1. **The run is never hidden.** While a run is going, on `/new` and on
    the agent page, its line is on screen without opening a panel,
    switching a tab or scrolling.
    *Tests: a first-time user who just dropped a folder can point at the run
    within 3 s, on `/new` and on the agent page. After Create, they find the
    same run on the agent page without opening any tab. The card is in one
    place only, with no second copy and no extra notice.*
F2. **It says what it is doing.** The line names the work and shows that it
    is moving: transcribing (which file, time left), reading, or waiting.
    *Tests: a first-time user can say "it is transcribing" within 3 s. With
    a 20-minute audio file, they can tell within 10 s that it hasn't frozen.
    A scanned PDF says it has no text before the gate, in words they can
    repeat back.*
F3. **One Stop, one Resume, in the same spot.** Stop is on the run's line,
    and the way to go on sits in exactly the same place. The word for going
    on after a Stop is not the same word as going on after the gate.
    *Tests: 5 of 5 first-time users find Stop without help. They find the way
    to go on after a Stop without help, and can say what it will do. A Stop by
    mistake loses no finished file and is undone in one click. After quitting
    and reopening the app, they find the paused run and resume it in 2 clicks
    or fewer from home.*
F4. **Every state arrives by itself.** Running, need-you, paused, building
    and done all show by themselves wherever the run is shown (the Home
    row word too), including when a run was started somewhere else or the
    stream drops.
    *Tests: walk audio, video and scanned PDF from drop to done and never press
    ⌘R. Start a run, go Home, come back: the run is there. Break the stream:
    the page never says Paused while the app is still working. A run started
    on `/new` shows on an open agent page within 3 s.*
F5. **Check with people.** Five first-time users (one on battery, one in a
    hurry), with the three files and no help. Ask four questions: Is it
    transcribing right now? Where do you stop it? Where do you resume it?
    Where is the new-project run card?
    *Tests: every person answers all four. Each answer takes 10 s or less,
    and nobody reloads. Every break in the report is closed or written down
    as a known gap.*

Order: F1 → F2 → F3 → F4 → F5. F1 comes first because nothing else can be
found until the run is on screen. F4 can be built alongside F2-F3.

Status (2026-12-09, after the end-to-end check):

- [x] F1  - [x] F3
- [x] F2: Rauno, D1: the agent page's line names the verb and the file (`Transcribing x on this Mac · 5 of 19 …`), as `/new` does. (b42bcac)
- [x] F4: Rauno, P4: Home rows say the word for a whole-agent Build too (`n need you`, `Paused` after a disk change). Uncle Bob's server gives the Build's `run`; Home redraws it every 5 s (ba22c77).
- [ ] F5: needs five real first-time users.

## Not doing (from the research)

Claude polish of transcripts, Whisper, word timings, speakers, .docx, local
OCR, a separate video step. Each comes back only if a real file shows the
need.

## Open questions

Answered by the design (`design-jony.md`), kept here so nobody reopens them:

- A Start step after the drop? **No.** The drop is the start; `Stop` covers
  the wrong folder.
- Start only part of a big pile? **No.** The plan line gives the time first;
  `Stop` keeps what's done; `Leave out` exists at the gate.
- The same gate for all three workflows? **Yes**, one component, same words.
- Stop or retry one file? **No.** One `Stop` per run; only a timeout retries,
  by itself.
- Resume by itself after the app quits? **No.** It shows Paused and waits for
  `Resume`.

Still open:

- Read with Claude: metered as `sketcher` (no change to the Consumption tab)
  or a new `transform` source (the tab gets a fourth figure)? The design
  works either way.
- Should the AI decide alone, or only suggest? This plan lets it keep or
  leave out, never spend tokens and never touch a user's decision.
- Telling the user a long run finished while they're in another app (sound,
  dock badge): not built. Propose it as its own feature only if first users
  forget long runs.

## Status

Ticked from the end-to-end check on 2026-12-09 (`Reports/three-to-thrive-e2e-check.md`,
Columbo; `Reports/three-to-thrive-e2e-ui-check.md`, Jony; sign-off
`Reports/three-to-thrive-e2e-signoff.md`). P = Columbo's problems, D = Jony's.
All three workflows finished on a real mixed folder; the open boxes are unfixed problems.

- [x] Phase 1  - [x] Phase 2  - [x] Phase 3  - [x] Phase 5
- [ ] Phase 4: Uncle Bob, P8: after a whole Build each workflow's `GET` says done, not `idle`; P7: skill files marked processed after the skills step.
- [ ] Phase 6: Rauno, P1: after a drop the Sketcher opens by itself with one line ("I'll sort these for you"). Uncle Bob, P3: a skill route in the Sketcher's file tool, so Skills can be started by asking. Rauno's part done (91be0c5); waiting on Uncle Bob P3.
- [x] Phase 7: Rauno, D1 (verb + file on the agent page), D2 (cut names at 28, full name in `title`), P9 (`1 file changed · Build to read it again` + mark the row), P2 (no `Agent built` before a Build), P5 (`about 1–2 min`), D5 (1 px rule under the sticky line).
- [ ] Phase 8: Rauno, P6 (count only files with text, `8 have text · 2 left out`, and show the left-out rows), D3 (`taken out` from the row's `where`), D4 (`No text · [why]`, not `gave no text`). Uncle Bob + Rauno, D6 (drop `· left out` from the why-lines). Uncle Bob, P10 (Sketcher says `Build`, not `Create`: `creatorPrompt.mjs:84`). Rauno's part done (b42bcac, 672dc6b, b19a16b, 53be8bc); waiting on Uncle Bob P10.
- [ ] Phase 9: Columbo, after Phases 4 and 6-8: `npm test` green, Mac app rebuilt and installed, feature shipped.
- Phases 6-8 were built as the one-card Build (UI commits 31795b9, 8aa5ba5,
  7420a5c, a99a916, 6f3ef8d, 3192b6a); the boxes above are open for the fixes only.
- Findability: F1 and F3 work; F2 and F4 have one fix each; F5 (the check with five people) is open.
  2026-12-09: the run line sits in the agent page's header above the tabs
  (sticky), and at the gate Continue or `n need you` opens DNA first (F1.2).
  Home rows show the run's one word (`Transcribing…` · `Reading…` ·
  `Waiting…` · `Paused` · `[n] need you` · `Learning…`) and ask every 5 s
  while visible (F1.3, F4.1). A dropped stream rejoins and never shows Paused
  while the app is still working (F4.3). Design F5/B13: in the Mac app the
  `/new` circle opens one Mac dialog for files and folders (files only if
  that dialog can't open). B14 was closed by G2. The checks are scripted
  DOM and server tests (`findability.test.mjs` and others); no real people
  have tried it yet, and the files-and-folders dialog has not been opened
  on a Mac by hand.

### Server ids from the decided fixes (2026-12-09 logic check)

`Reports/three-to-thrive-gaps-and-decided-fixes.md`. Each is green in
`npm test`, with no `todo` left in `src/creator/workflows/logic-check.test.mjs`.

- [x] **I**: text breaks for files outside Knowledge fixed.
- [x] **G17**: Undo of a removed file goes through the run and skips files that already have text.
- [x] **G10 / G16 / G25**: Paused is worked out from the files on disk. Closing the page only stops watching; Stop really stops the run.
- [x] **G15**: one Parakeet process per run, so the model loads once (378df4e, 5681656).
- [x] **W4**: Parakeet is called directly, with a live smoke test on two 2-second clips (378df4e, 32aebc6).
- [x] **G18**: a new version with no text keeps the old text and gets a quiet note. On page open, the status sees originals changed
  on disk (`GET …/build` → not `built`, with `changed: n`; a workflow
  is `paused`, not `idle`). **Change from the decided fix:** they are re-read when
  the user presses Build, not by themselves. Build Moment (X8) says only a
  click starts a build.

### Phase 1 numbers (live, this Mac, 2026-11-30)

- **Command.** The venv's `parakeet-mlx` shim is broken (its shebang points
  at a moved venv), so we run `<venv>/bin/python -m parakeet_mlx.cli <file>
  --output-format json --output-dir D --output-template T --local-attention`.
  0.5.2 has no `transcribe` subcommand. `AGENT_CREATOR_PARAKEET` overrides.
- **Speed.** 60 s of clear speech in 5.7 s wall, of which ~3 s is loading the
  model: factor **20** plus 3 s load (`marks.mjs` `SPEED`). Timeout = 300 s +
  half the length (unknown length: 30 min).
- **Confidence.** Clear speech: 0.97–0.99 per sentence. Bad audio could not be
  made live, so the research limits stand: mean < 0.6, or > 30 % of sentences
  under 0.5 → `low-confidence`; < 20 words a minute → `little-speech`.
- **Failures, all exit 0.** Silence and a pure tone → JSON with `text: ""` →
  `empty`. A video with no audio → no JSON, prints "Output file does not
  contain any stream" → `no-audio`. A garbage file → no JSON, "Failed to load
  audio … Invalid data" → `unreadable-media`. "Error loading model" or
  "FFmpeg is not installed" → `no-transcriber`.
- **JSON shape.** `{ text, sentences: [{ text, start, end, duration,
  confidence, tokens }] }`. Fixtures are synthetic in that shape
  (`testing/fakeParakeet.mjs`); the real sample held personal speech, so it
  is not kept. `transcribe.live.test.mjs` makes its samples with `say` and
  ffmpeg instead.
