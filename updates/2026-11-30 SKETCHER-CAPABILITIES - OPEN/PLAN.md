# Sketcher Capabilities: the Sketcher's tools, phase by phase (v1)

Feature `f-sketcher-capabilities`. Research: `BEHAVIORS.md` (Columbo).
Design: `DESIGN.md` (Jony), one section per tool, named by the tool's id
(`T1` … `T9`). Cut review: `REVIEW.md` (Eraser).

## Goal

The Sketcher can do real work on the user's material from the chat, and
only what it needs: list the files, ask for a folder, read a file, analyse
files, transcribe media (with a scoped yes), and run three separate
pipelines (RAG knowledge, instructions, skill). The user can see and fix
what each pipeline made. The Sketcher's start stays small: no general tool
manual in its prompt (the feature names ~30k tokens as what to avoid).

## The tools (every tool the feature names)

| id | tool | what it does | today |
|----|------|--------------|-------|
| T1 | **List files** | Lists the files in the folders the user gave access to and in dropped files, with filters (folder, type, size). | Every turn carries the whole `<files>` block (`intake/fileSummary.mjs`). No asking tool. |
| T2 | **Browse Folder** (request access) | The Sketcher asks for a folder with a card; the user presses **Browse Folder**, picks it in Finder, and the agent may use it. Its files are mapped as fireflies on the left side. | `paths` reads any path typed in chat with no card (`intake/scanAsked.mjs`). |
| T3 | **Read a file** | Reads any file in a granted folder or a dropped file. | `read`: up to 3 DNA files, only when asked (`sketcher/readAsked.mjs`). |
| T4 | **Analyse files** | Runs ready analysis tools or writes short throwaway code to look at files (counts, lengths, duplicates, languages, structure). | None. |
| T5 | **Transcribe** | Turns video and audio into text. Must ask first, for an exact scope ("10 videos, about 10 h"). A yes covers only that scope; a no keeps the chat going. | None. `extract.mjs` marks media `"media"` (needs a transcript). |
| T6 | **Process for RAG knowledge** | Own pipeline: file paths → `.md` each → one `knowledge.md` → problem report → asks the user when files failed → embedding. | Knowledge builder exists (`knowledge/knowledgeBuilder.mjs`, `merge.mjs`, `.txt` copies). No problem-report stop, no `.md` step. |
| T7 | **Process for instructions** | Own pipeline: the current persona/instructions build, fed the files turned to `.md`. | Persona build exists (`persona/`), fed `.txt` copies. |
| T8 | **Process for skill** | Own pipeline, built later. | None. |
| T9 | **See and edit outputs** | See processed files and outputs (the `.md` files, `knowledge.md`, instructions, skills), edit the ones meant to be edited (instructions, skills), drop files from any step, or pick just some files for a step. | Parts exist: swap / take out a knowledge source, hand edits on the Sketch. |

Old tools stay as they are: `name`, `persona`, `instructions`, `files`,
`rules`, `ready`. `paths` is folded into T2 (one way to add a folder: see
Phase 2).

## Rules for every phase

- **Small tool context.** Each tool is one short line in the prompt (what,
  when, its block key). Long rules live in the app, not in the prompt.
  Budget, checked by a test: the fixed system prompt (instructions + tool
  protocol) stays under **4,000 tokens** (`estimateTokens`, P0), and the
  per-turn `<turn_context>` file part under **1,500 tokens** whatever the
  number of files.
- **The app does, the Sketcher asks.** The Sketcher only writes a key in
  its `<draft>` block; the app checks it (access, scope, limits) and runs
  it. A key the app refuses becomes one plain line back to the Sketcher,
  never a broken turn.
- **Nothing outside a grant is touched.** Reads, analysis and transcripts
  only reach dropped files and granted folders. Checked on the real
  resolved path (no `..`, no links out).
- **Every tool is listed on Settings** (`sketcher/sketcherTools.mjs`), with
  the same name the chat uses.
- Each phase ends with its tests; the next phase starts only when they
  pass. Checks look at what the eye sees where there is UI (design rules).

## Phases

### P0 · Lean tool frame
Delivers: one tool registry (`sketcherTools.mjs`) that both the prompt
and Settings read from: id, key, one-line prompt text, one-line Settings
text. The `<files>` block becomes a short summary (counts by folder and
type, at most 40 paths) once a DNA is big; the full list comes from T1.
Token budget helper on the prompt.
*Design:* none (no UI change).
*Tests:* system prompt under 4,000 tokens; `<turn_context>` file part under
1,500 tokens with 10,000 files; every registry key is parsed by the draft
block parser and shown on Settings; an unknown key is ignored with a log
line; the old keys still work (existing Sketcher tests stay green).

### P1 · T1 List files
Delivers: `"list": { "in": "folder/", "types": [...], "limit": 200 }` →
the app answers with paths, sizes and text marks, then the Sketcher
replies (same loop as `read`). Covers granted folders and dropped files
only.
*Design:* `DESIGN.md` § T1.
*Tests:* filter by folder, type and size; limit holds and says "N more";
removed and hidden files never listed; a folder outside any grant gives a
plain refusal line, no turn error; an empty result says so.

### P2 · T2 Browse Folder: ask, allow, deny, take back
Delivers: a grant book per agent (`<agent>/grants.json`: folder, granted
at, how). The Sketcher asks with `"askFolder": { "why": "…", "hint":
"~/Courses" }`; the chat shows the access card; **Browse Folder** opens the
Finder folder picker; a pick is the grant. **Not now** (deny) closes the
card and the chat goes on. A path the user types in chat opens the same
card with that path as the hint (replaces `paths`, so there is one way in).
Access is taken back in one place (where: `DESIGN.md` § T2); taking it back
stops new reads at once and says plainly what stays (copies already made).
Grants survive a restart.
*Design:* `DESIGN.md` § T2.
*Tests:* nothing is scanned or read before a pick; deny and Finder cancel
read nothing and leave no grant; the picked folder (not the hint) is the
one granted; a typed path makes a card, never a scan; take back removes
the grant and the next T1/T3 on it is refused; grants kept across a server
restart; a second card while one is open replaces it (one card at a time);
the installed Mac app opens the native picker (walk in the built app).

### P3 · T2 New folder → fireflies on the left side
Delivers: after a grant the folder is scanned in batches
(`folderScan.mjs`) and its files join the DNA as fireflies on the left
side, using the existing landing (`fireflies-dna.js` `setFiles`, one dot
at a time, 60-dot cap, more only add glow). Files that can't be read keep
their mark (`media`, `binary`, `empty`, `unreadable-pdf`) and look
different (how: `DESIGN.md` § T2). The Sketcher gets one short line: how
many came in, how many can't be read and why.
*Design:* `DESIGN.md` § T2 (mapping part).
*Tests:* the first dots land within 500 ms of the pick on a 10,000-file
folder and the page never freezes; the visible lit dot count never passes
the cap (pixel check in headless browser); folder dots in the field stay
within their total (`FOLDER_DOTS` 240, ≤ 120 per folder; three
10,000-file folders → ≤ 240, pixel check); a folder already granted adds
no duplicates; unreadable files counted and shown as such; Reduce Motion:
dots turn on, nothing flies; the Sketcher's line matches the counts.

### P4 · T3 Read any file in a grant
Delivers: `read` widened from DNA files to any file in a grant or a drop,
still only when the user asks, up to 3 at a time, long files cut with a
plain "first N pages" note. Media goes to T5, never read as bytes.
*Design:* `DESIGN.md` § T3.
*Tests:* a granted file reads; a file outside every grant, a `..` path and
a link pointing out are refused; a revoked folder is refused; media is
refused with "needs a transcript"; the 3-file cap holds; a read never
changes the DNA.

### P5 · T4 Analyse files
Delivers: a small set of ready analysis tools (counts and sizes by type,
word counts, duplicate files, language guess, headings outline) and,
when those don't answer, throwaway code the Sketcher writes, run in a
sandbox: read-only on the granted files, writes only to a temp folder
deleted after, no network, 30 s limit, output capped. The chat shows that
an analysis ran and what it looked at (`DESIGN.md` § T4).
*Design:* `DESIGN.md` § T4.
*Tests:* each ready tool on a fixture folder gives the known answer;
sandboxed code can't read outside the grant, can't write outside temp,
can't reach the network, is stopped at the time limit; its temp folder is
gone after; a crash becomes one plain line, not a failed turn.

### P6 · T5 Transcribe, with a scoped yes
Delivers: `"transcribe": { "files": [...] }` → the app counts files and
total length and shows the approval card ("Transcribe 10 videos, about
10 h?"). **Transcribe** approves exactly those files; **Not now** keeps
the chat going and nothing runs. A later request outside that set needs a
new card. Progress and results come back as text copies
(`sources/<path>.txt`, mark `ok`), failures with a reason. Cancel stops
the rest.
*Design:* `DESIGN.md` § T5.
*Tests:* nothing runs before approval; a yes for 10 files never
transcribes an 11th (the approval is tied to the exact file list); deny
runs nothing and the next turn works; the card's count and hours match
the files; cancel mid-run keeps the finished ones and stops the rest; a
failed file is reported with its reason; restart mid-run resumes or
reports, never repeats a finished file silently.

### P7 · T6 RAG knowledge pipeline
Delivers: its own pipeline module: file paths → one `.md` each (text,
PDF, transcripts from T5) → `knowledge.md` (existing `mergeKnowledge`) →
problem report (which files failed and why). If any failed, it stops and
the Sketcher asks: go on without them, or let the user swap or fix them
(T9). Otherwise, or after "go on", it embeds (existing knowledge base).
*Design:* `DESIGN.md` § T6.
*Tests:* a clean set runs to embedding without stopping; one bad file
stops before embedding and the report names it with its reason; "go on"
embeds the rest and the bad file is not in `knowledge.md`; a swapped file
is picked up on the rerun; the pipeline never touches the instructions
pipeline's state (separate state, separate tests).

### P8 · T7 Instructions pipeline
Delivers: the current persona/instructions build as its own pipeline,
taking the files picked for instructions turned to `.md` (same converter
as P7, one shared step). Hand edits still win (design rules).
*Design:* `DESIGN.md` § T7.
*Tests:* the build reads `.md` inputs; output matches today's build on the
existing fixture (no quality drop: `quality_check` passes on the Tony
reference); a hand-edited field is never overwritten; a failed file is
named, the build goes on with the rest.

### P9 · T9 See and edit outputs, drop or pick files per step
Delivers: the user (and the Sketcher, on request) can open what each step
made: each `.md`, `knowledge.md`, the instructions, later skills. Edit
the ones meant for it (instructions, skills; a `.md` copy as today's swap).
Drop a file from any step, or pick just some files for a step, by chat
("only the live Q&A for instructions") or by hand, one way each
(`DESIGN.md` § T9).
*Design:* `DESIGN.md` § T9.
*Tests:* an edited output is kept and used by the next step; a dropped
file leaves that step's output on the rerun and only that step's; a
pick of 5 files runs that step on those 5 only; edits survive a restart;
a pipeline rerun never undoes a hand edit without asking.

### P10 · T8 Skill pipeline (slot only)
Delivers: the skill pipeline's place: a registry entry marked not ready,
**not** in the Sketcher's prompt (no tokens spent on it), markup reserved
`hidden` (design rules: no dead UI). If the user asks for a skill, the
Sketcher says plainly it is not there yet.
*Design:* `DESIGN.md` § T8.
*Tests:* T8 is absent from the prompt and from visible UI; Settings shows
it only when ready; a skill request gets the honest "not yet" line.

### P11 · Ship
Delivers: full suite, `npm run build:app`, Start opens the newest app, a
walk in the installed app through P2–P6 with a real folder, Settings tool
list matches, this roadmap ticked, feature status.
*Tests:* full suite green; installed-app walk: ask → Browse Folder → pick
→ fireflies → list → read → analyse → transcribe card (deny, then allow
2 files) → RAG run with one bad file → take back access; each step
behaves as its phase says.

## Status

- [x] P0 Lean tool frame
- [x] P1 T1 List files
- [x] P2 T2 Browse Folder: ask, allow, deny, take back. Backend
  (`src/creator/folderAccess/`, routes `POST /api/agents/:id/cards/:cardId`,
  `DELETE|POST /api/agents/:id/grants`, chat SSE `card`); frontend: ask card
  (`folder-card.js`), Folders section (`folders-section.js`), Finder picker
  via the local server (`pick-folder` route, osascript).
- [x] P3 T2 New folder → fireflies. Backend (scan on grant streams `files`
  batches, receipt counts); frontend: field draws `FOLDER_DOTS` (240 shared,
  ≤ 120 a folder) in one cloud per folder, wake → waiting over 1.2 s, hollow
  rings for files it can't use (`creation-screen.js`). Pixel walk in the
  installed app is still with the walk-through above.
- [ ] P4 T3 Read any file in a grant
- [ ] P5 T4 Analyse files
- [ ] P6 T5 Transcribe, with a scoped yes
- [ ] P7 T6 RAG knowledge pipeline
- [ ] P8 T7 Instructions pipeline
- [ ] P9 T9 See and edit outputs
- [ ] P10 T8 Skill pipeline (slot only)
- [ ] P11 Ship

## Open decisions (assumptions until answered)

- **Grants are per agent**, kept until taken back. (BEHAVIORS.md Q1.)
- **Which transcriber** (local or a service, cost) is not chosen; P6 codes
  against one `transcribe(file, { signal }) → text` port so either fits.
- **Sandbox for T4**: Node in a child process with a locked-down working
  folder is the simplest fit for this stack; a spike in this folder
  confirms it can block reads outside the grant and the network on macOS
  before P5 starts.
