# Three to Thrive — the transformers (audio / video / PDF / text → .md)

Research for feature f-three-to-thrive. Question: what is the best local way
to turn a person's audio, video, PDF and text files into clean text for the
Knowledge, Instructions and Skills workflows, what fails, and how do we flag
it so the Knowledge workflow can stop and wait for "continue".

## Answer in one paragraph

Use **one transformer per kind, all local, none of them through Claude**:
audio *and* video go straight into the **`parakeet-mlx` CLI that is already
installed** in `/Users/stage/dev/transcriber/.venv` (same model Pensieve
uses: `mlx-community/parakeet-tdt-0.6b-v3`); PDFs keep the **`unpdf`**
reader we already ship; text files pass through as they are. Each one writes
`sources/<path>.txt` like today, and each returns a **verdict** — `ok`,
`doubtful` (a copy exists but looks bad) or a hard failure (no copy). The
Knowledge workflow stops when any file is not `ok`. No new dependencies, no
new Python code of ours, no AI tokens spent on transformation.

## 1. Requirements, questioned

| Requirement | Verdict |
|---|---|
| "video → name_transcript.md" needs a video step | **Delete.** Parakeet's own audio loader runs `ffmpeg -i <file>` (`parakeet_mlx/audio.py:57`), so it reads the sound out of .mp4/.mov/.mkv itself. No extract-audio step, no temp .wav. Pensieve's temp-wav trick was a defensive guess, not a need. |
| A transcript should be "polished" by Claude (Pensieve does this for Czech Whisper) | **Delete for now.** Parakeet already writes punctuation and capitals. Polishing an hour of audio costs ~25k tokens and can rewrite meaning; RAG retrieval doesn't need perfect commas. Add it back only if the quality check shows it's needed. |
| ".pdf → .md" with real Markdown structure (headings, tables) | **Simplify.** For RAG and for instructions, clean paragraphs matter more than `#` headings. Keep `unpdf` (already in, pure JS). Move to a layout-aware converter (pymupdf4llm / docling) only if a real book shows the need. |
| Store as `name_transcript.md` | **Keep the name, keep the place.** Save the copy at the existing `sources/<path>.txt` (memory.mjs) so merge, embed, quality and capability reports keep working unchanged. `name_transcript.md` is just the name shown to the user / used when exporting. |
| Word timings, speakers | **Delete.** Not needed for knowledge. Keep one `[mm:ss]` stamp per paragraph so an answer can point back to the moment in the recording. |
| Word documents (.docx, .pages, .epub) | Not in the brief. Today they get the mark `binary`. Cheapest later add: macOS's built-in `textutil -convert txt` (doc/docx/rtf/odt/html, no install). Not now. |

## 2. What is on the machine (read from the installed code, 2026-11-30)

- `/Users/stage/dev/transcriber/.venv/bin/parakeet-mlx` — **parakeet-mlx 0.5.2**, the CLI.
- `/Users/stage/dev/transcriber/.venv/bin/python` — same venv Pensieve points at
  (`Pensieve/src-tauri/src/transcribe.rs:119`, override `PENSIEVE_PYTHON`).
- Model `mlx-community/parakeet-tdt-0.6b-v3`, in the Hugging Face cache (Pensieve
  and the transcriber both use it; first use downloads it).
- `ffmpeg` / `ffprobe` on PATH (the transcriber and Pensieve both shell out to them).
- Apple Silicon only (MLX needs Metal). Fine: the app is a macOS Tauri app.

Not done: a live timed run. My shell here may only run git/node/npm, so I
didn't call the venv binary myself, even through node. **The first build
phase should do one live run** (one short mp3, one mp4, one silent clip, one
scanned PDF) to confirm the numbers below.

## 3. The recommended transformers

### Audio and video → transcript (Parakeet)

One CLI call per file. The model loads in a few seconds each time, but in
return each file is isolated, has its own timeout, and shows its own progress:

```
<venv>/bin/parakeet-mlx transcribe <file> \
  --output-format json --output-dir <tmp> --output-template <id> \
  --local-attention          # keeps memory flat on hour-long files
```

- Spawned from Node the same way `src/engine/cliProcess.mjs` spawns `claude`:
  binary path resolved once (env `AGENT_CREATOR_PARAKEET`, else the
  transcriber venv path), `PATH` must include `/opt/homebrew/bin` so the
  ffmpeg lookup works inside the .app.
- JSON output gives `text` plus `sentences[]`, each with `start`, `end`
  and a **`confidence`** (0–1), and tokens with their own confidence.
  That confidence is what we flag on.
- Turn it into Markdown in Node: group sentences into paragraphs at pauses
  > 2 s or every ~6 sentences, put `[mm:ss]` before each paragraph, and add a
  header line `# <name> — transcript` with duration and the model.
- Speed: the transcriber's README says 20–100× realtime → an hour of audio in
  roughly 1–3 minutes on an M-series Mac.
- Language: v3 auto-detects 25 European languages, **including Czech and
  English**; it takes no language setting. The transcriber notes "plainer
  Czech" than the Czech-finetuned Whisper. The feature says Parakeet, so we
  use Parakeet. If Czech quality becomes a complaint, Pensieve's
  `czech-whisper` engine is the swap-in.

### PDF → text (unpdf, as now)

Already in `src/creator/sourceText/extract.mjs`. Add one change: read pages
separately (`mergePages: false`) so we can judge each page, then join with
a blank line.

### Text → text (pass-through, as now)

`.md`/`.txt`/etc. are read as UTF-8 (BOM stripped). Leave them alone.

## 4. What fails, and how to flag it

Two levels. A **hard failure** means no copy is saved. A **doubt** means a
copy is saved but the user should look at it. Both stop the Knowledge
workflow at the "problems" gate. Marks fit the existing `text` field on each
file (`memory.mjs`): `"ok"`, or a reason.

### Audio / video

| What happens | How we see it | Mark |
|---|---|---|
| Transcriber venv or binary missing | spawn ENOENT | hard `no-transcriber` (once per batch, not per file) |
| Model not downloaded and no network | CLI prints "Error loading model", exit 1 | hard `no-transcriber` |
| File corrupt / unsupported codec / DRM (.m4p) | **CLI exit code stays 0** (it catches per-file errors, `cli.py:488`) → *no JSON file written*; stdout has "Failed to load audio" | hard `unreadable-media` |
| Video with no sound track | same as above; ffmpeg says "does not contain any stream" | hard `no-audio` |
| Hangs / Metal wedged | our timeout: 5 min + 0.5 × duration (duration from `ffprobe`) | hard `transcribe-timeout` |
| Music only, silence, noise | transcript empty, or < 20 words per minute of audio | doubt `little-speech` (empty → hard `empty`) |
| Unsupported language (e.g. Chinese) or very bad audio | mean sentence confidence < ~0.6, or > 30 % of sentences < 0.5 (thresholds to set in the live run) | doubt `low-confidence` |
| Several sound tracks (e.g. a commentary track) | ffmpeg takes the default one; can't detect cheaply | not flagged; note in docs |

Rule that matters most: **never trust the exit code — trust that the JSON file exists.**

### PDF

| What happens | How we see it | Mark |
|---|---|---|
| Encrypted / broken file | unpdf throws | hard `unreadable-pdf` (exists today) |
| Scanned PDF (pictures of pages, no text layer) | < 30 characters on most pages | hard `scanned-pdf` — the most common real failure with course PDFs |
| Some pages scanned | > 20 % of pages under 30 chars | doubt `partly-scanned` |
| Broken font mapping (text comes out as junk) | > 1 % `�` or `(cid:NN)` strings, or < 50 % letters | doubt `garbled-pdf` |

**Scanned PDFs: the fix is an action, not a dependency.** At the gate, the AI
offers: "This PDF is pictures of pages. I can read it with Claude" — one
`claude -p` call whose Read tool reads PDFs page by page and writes the text.
It costs tokens and only runs for that file, when the user says yes. No local
OCR install (tesseract/ocrmypdf aren't on the machine, and macOS Vision needs
Swift glue).

### Text

| What happens | How we see it | Mark |
|---|---|---|
| Binary file with a text name | NUL byte | hard `binary` (exists) |
| Empty | trim → "" | hard `empty` (exists) |
| Wrong encoding (old Windows-1250 Czech) | > 1 % `�` after UTF-8 read | doubt `bad-encoding` |

### The gate (what the Knowledge workflow shows)

One list: file, mark, one plain line on why, and the first ~300 characters
of the copy for doubts. The user (or the AI) picks for each file **keep**,
**leave out**, **replace the text** (the `editCopy` route already exists) or,
for scanned PDFs, **read with Claude**. "Continue" goes on to merge →
knowledge.md → embeddings only when no file is left with a hard failure that's
still in use.

## 5. How it fits the code we have

- `extract.mjs` stays the one door from bytes to text. It gains a sibling
  `transcribe.mjs` (spawns Parakeet, → `{ text, verdict }`), and `pdfText`
  returns a verdict too. `isMedia` files go to `transcribe.mjs` instead of
  throwing `CantExtract("media")`.
- `memory.mjs` `keepText` writes the copy when there is one and records the
  mark — `"ok"`, a doubt reason, or a failure reason. Doubts *do* have a copy,
  so `readUsable` must count them as usable once the user keeps them
  (e.g. mark becomes `"ok"` on keep).
- Transcription is slow compared with a PDF read: it needs its own queue (one
  file at a time; MLX uses the whole GPU) and progress events. The existing
  SSE pattern (`src/server/testing/sse.mjs`, `post-stream.js`) carries them.
- The Claude CLI engine (P1, `src/engine/`) is **not** in the path, except for
  the opt-in "read scanned PDF with Claude" fix. Token metering
  (`src/usage/`) tags that call as `transform`.
- Tests: a fake `parakeet-mlx` (a node script that writes a fixed JSON, or
  writes nothing and prints the error) works the same way as
  `src/engine/testing/fakeClaude.mjs`. One `*.live.test.mjs` runs the real
  binary, skipped when the venv is missing — the same rule as
  `embedder.live.test.mjs`.

## 6. Recommendation and build order

1. **Live spike (½ day):** run the real CLI on 4 sample files; record
   speed, peak memory, JSON shape, confidence on good vs. bad audio → set
   the two thresholds.
2. `transcribe.mjs` + fake binary + tests (hard failures first).
3. PDF page check (scanned / garbled) + tests.
4. Marks → gate list on the Knowledge workflow; "continue" only when clean.
5. Opt-in "read with Claude" for scanned PDFs.

Not doing: Claude polish, Whisper, word timings, speakers, docx, local OCR.
Each can come back if a real file shows the need.

## Sources

- `Pensieve/src-tauri/engine/pensieve_transcribe.py`, `Pensieve/src-tauri/src/transcribe.rs`
- `Pensieve/updates/2026-10-17 AUDIO-TRANSCRIPTION - CLOSED/wiki.md`
- `transcriber/README.md` (model table: speed, "never hallucinates", "plainer Czech")
- `transcriber/.venv/.../parakeet_mlx/cli.py` and `audio.py` (v0.5.2: options, JSON with confidence, per-file errors swallowed with exit 0, ffmpeg loader)
- This repo: `src/creator/sourceText/extract.mjs`, `memory.mjs`, `usable.mjs`, `intake/kinds.mjs`
