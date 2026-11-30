# SKETCHER-CAPABILITIES: how each tool shows up in the Sketcher chat (Jony)

Feature `f-sketcher-capabilities`. Roadmap: `PLAN.md`. Research:
`BEHAVIORS.md` (Columbo). Cut review: `REVIEW.md` (Eraser).

One section per tool, named by its id. Every phase in `PLAN.md` points here:

| Phase | Section |
|-------|---------|
| P0 Lean tool frame | §0 (no UI; Settings list only) |
| P1 T1 List files | §T1 |
| P2 T2 Browse Folder: ask, allow, deny, take back | §T2 · A–D |
| P3 T2 New folder → fireflies | §T2 · E |
| P4 T3 Read a file | §T3 |
| P5 T4 Analyse files | §T4 |
| P6 T5 Transcribe | §T5 |
| P7 T6 RAG knowledge | §T6 |
| P8 T7 Instructions | §T7 |
| P9 T9 See and edit outputs | §T9 |
| P10 T8 Skill (slot) | §T8 |
| P11 Ship | §Checks (the walk) |

## The user goal

"Turn my material into a good agent, and let me stay in charge of what it
touches" (BEHAVIORS summary, UJ2 · 2–5, UJ3 · 3, UJ8). So the tools stay
invisible while they only look, and become one calm question exactly where
something is **private** (a new folder), **costly** (transcription) or
**broken** (files that failed). Nowhere else.

## What I removed, and why

- **No tool cards for looking.** List (T1), read (T3) and analyse (T4) get
  no card and no buttons. The Sketcher's own reply is the receipt; read and
  analyse add one quiet note line, because those send text to the cloud
  model and the user should see what was touched (W5, D5).
- **No "Allow" button.** The Finder pick *is* the yes (D1, insight 2). A
  separate Allow would be a second way to grant and a grant without Finder.
  The card has **Browse Folder** and **Not now**, nothing else.
- **No "are you sure" anywhere.** Not after the pick, not on take back, not
  on huge folders (Q3: no block). Take back has Undo instead (team rule).
- **No access list in the chat, and none on Settings.** Access lives in one
  place: the **Folders** section of the agent's menu (§T2 · D). The chat
  only asks and reports.
- **No progress card for the pipelines.** RAG and instructions already show
  their work on the menu sections' lines. Only the *problem stop* (T6) is a
  card, because it needs an answer.
- **No file picker inside the transcribe card.** "Only some" is said in
  chat and makes a new, smaller card (D6). The card is a contract, not an
  editor.
- **No second way to pick files for a step.** Picking *some* files is chat
  only; dropping *one* file is its Remove row (the Sketcher uses the same
  call). One end state either way (§T9).
- **No labels on the field.** The fireflies confirm; words inform (insight
  5). Folder names live in the folder card's line and the Folders list.
- **No new wait state.** Every tool runs inside a turn, so the existing
  "Sketching…" line covers it. Transcription is the one job that outlives a
  turn, and it lives on its own card.
- **T8 shows nothing.** Markup reserved `hidden`, honest line in words.

## §0 · The parts every tool reuses (P0)

Nothing new is invented where the chat already has a part.

| Part | Exists as | Used by |
|------|-----------|---------|
| **Sketcher line** | `.sketcher.md` in `#sketcher-log` (markdown) | every tool's reply |
| **Wait line** | `.sketcher.wait` "Sketching…" with its answering flash on each event | every tool while it runs in a turn |
| **Note line** | `.note` (today: "Stopped"), plain, small, dim | read, analyse, T7 "Left out of the instructions", T9 change notes (no receipts: the folder card line is the receipt, E1) |
| **Error line** | `.sketcher.err`, plain | a tool's failure the user must know |
| **Card** | `.card` = one `<p>` + one button; goes `.quiet` (button removed) when answered or superseded | T2 ask, T5 ask/run, T6 stop |
| **File row** | `file-row.js` (Remove → Taking out… → removed + Undo) | Folders list (T2 · D), per-step lists (T9). **The only Undo** for take back and drop (E2, E3) |
| **Field / mark** | `#field` (`createField`, `feed`, dim/bright/red), `#mark` (`fireflies-dna.js`, 60-dot cap) | T2 · E, T5, T6 |
| **Sheet** | `#sheet` dialog opened from a menu section | T9 outputs |
| **Settings list** | Settings → Sketcher → "What it can do" | every tool, from `sketcherTools.mjs` |

No Sketcher tool uses the `#note` Undo line (it vanishes after 6 s and
would be a second Undo next to the row's).

**One new thing: the card gets an optional second button.** A card that
asks a yes/no question has `[primary] [Not now]`. "Not now" is a text
button (no fill), right after the primary, same height. It is the same
`.card` part with a `.no` button, not a new component. Rules for all cards:

- Only one card asks at a time. A new asking card **removes** an
  unanswered one (its Sketcher message stays; the card itself was never
  answered, so there's nothing to keep). An answered card stays `.quiet`
  with its outcome as its line.
- A card never takes focus from the message box. It is announced by the
  log's `aria-live="polite"`; Tab from the box reaches its buttons
  (primary first). Buttons are ≥ 32 px high, ≥ 44 px wide hit area.
- Typing in the box while a card asks is fine; the box is never locked.
  A reply in words answers the card the same way (B15): the Sketcher's turn
  decides; if it was a no, the card goes quiet with "Not now".
- No glow, colour or motion on cards (no magic on private material,
  errors or deletion). Cards appear in the same frame as their line.
- On reload, `a.chat` brings answered cards back as quiet lines; an open
  card comes back open if the server still holds it (`a.cards`, below).

**Settings (P0).** Each tool is one row under "What it can do", the same
name the chat uses, one plain line from the registry. T8 is absent until
ready. No toggles, no marks (S3). Rows:

| id | Settings name | Settings line |
|----|---------------|---------------|
| T1 | List files | Lists the files in folders you gave it and files you dropped. |
| T2 | Browse Folder | Asks to see a folder. You pick it in Finder. |
| T3 | Read a file | Reads a file you point to, up to 3 at a time. |
| T4 | Analyse files | Counts, sizes, duplicates, languages and outlines of your files. |
| T5 | Transcribe | Turns video and audio into text, after you say yes to the exact files. |
| T6 | Process for knowledge | Turns your files into what the agent knows. |
| T7 | Process for instructions | Builds the agent's voice and instructions from your files. |
| T9 | See and edit outputs | Opens what each step made, so you can fix it. |

**Server → chat events this design needs** (added to the existing SSE
stream of `POST /api/agents/:id/chat`; names are my proposal, the builder
may rename them but keep one event per card):

```
event: card   data: { id, kind: 'folder',     hint, why }
event: card   data: { id, kind: 'transcribe', files: [{path, seconds}], count, seconds }
event: card   data: { id, kind: 'problems',   files: [{path, reason}] }
event: note   data: { text }            // one quiet note line (read, analyse, T9 changes)
event: card   data: { id, line }        // in-place update of a card's line (folder count, transcribe progress)
```

Cards are answered with `POST /api/agents/:id/cards/:cardId { answer }`
(`'yes'` with `{ path }` for a folder, `'yes'` / `'no'` / `'stop'`).
`GET /api/agents/:id` carries `cards` (open ones) and `grants`.

---

## §T1 · List files (P1)

**User goal:** "Did it get everything?" (B1, B2, B3, D4).

**In the chat:** nothing but the Sketcher's reply. Counts first, names
on request (insight 8). The wait line flashes once when the list comes
back (an event, as today). No note line: listing reads no file content,
sends nothing new to the cloud, and B3 asks for quiet.

| State | What shows |
|-------|-----------|
| working | "Sketching…" (existing), one answering flash |
| done | Sketcher's reply, e.g. "212 files in 3 folders: 140 PDFs, 60 videos, 12 notes." |
| more than the limit | the reply ends "…and 1,840 more. Ask for a folder or a type to see them." (the app's "N more" fact; the Sketcher words it) |
| empty | "Nothing there yet." in the reply |
| outside a grant (B4) | the Sketcher doesn't list; it asks with a **folder card** (§T2) |
| failed | Sketcher says it in its reply ("I couldn't list Bonus just now."); never a turn error |

**Tap:** nothing. Names on demand are asked in words.

---

## §T2 · Browse Folder (P2, P3)

**User goal:** say yes to one folder, see what came in, keep going; say no
freely; take it back in one place (D1, D2, D3).

### A · The ask card (P2)

Appears under the Sketcher message that explains why (the `why` is in the
Sketcher's own words above the card, never repeated on it).

```
┌────────────────────────────────────────────┐
│ See a folder?                              │
│ Sketcher suggests ~/Courses.               │   ← only when there is a hint
│ Only the folder you pick. What Sketcher    │
│ reads is sent to Claude to work on.        │   ← small, dim, once
│                                            │
│ [ Browse Folder ]  Not now                 │
└────────────────────────────────────────────┘
```

- **Words:** title "See a folder?". Hint line "Sketcher suggests
  ~/Courses." (path shown with `~`, middle-truncated past 40 chars,
  full path in `title`). Fine print "Only the folder you pick. What
  Sketcher reads is sent to Claude to work on." This is the one place W5
  is said; it is on the first folder card per agent only, later cards drop
  it.
- **Browse Folder** opens the Finder folder dialog, starting in the hint
  if it exists, else in the user's home. Mac app: the native dialog
  (Tauri dialog, `directory: true`, `defaultPath: hint`) returns a real
  path; the browser dev page may fall back to a typed path prompt, which
  is out of design scope.
- **Not now** closes the question. Nothing is read.

### B · Its states

| State | Card shows | Chat / field |
|-------|-----------|--------------|
| asking | as above | — |
| choosing (Finder open) | button reads "Choosing…", disabled; Not now hidden | — |
| granted | `.quiet`: the receipt line (C), "**Courses** · 212 files · …" (the *picked* folder's real name and count, B8, W1) | the fireflies (E) |
| already seen (pick is a granted folder, or inside one) | `.quiet`: "Already sees **Courses**" | no new dots |
| denied (Not now) | `.quiet`: "Not now" | the Sketcher gets one line ("The user said not now.") and goes on; no red, no new turn forced |
| Finder cancelled | same as denied: "Not now" | same |
| answered in words (B15) | `.quiet`: "Not now" if the Sketcher read it as a no. A path in the words follows the **typed-path rule** below (the app opens the card; the Sketcher never makes a second one for the same message, E4) | — |
| failed (dialog error, folder unreadable, grant not saved) | stays asking; one error line under it: "Couldn't open that folder. Try Browse Folder again." | nothing granted |
| replaced (a new card asks before this one is answered) | removed | — |

macOS may show its own "would like to access files in…" prompt after the
pick (W7). We add nothing on top of it: no extra sheet, no second
confirm. If macOS denies, it's the **failed** row.

**Typed path (B7).** A path the user types ("~/Desktop/Tony",
"/Users/…") never scans. The app opens the same ask card with that path as
the hint, under the user's line, without the Sketcher having to ask. One
way in, one source: in a turn where the app opened a typed-path card,
the server refuses the Sketcher's own `askFolder` (one line back to it,
nothing in the chat), so one message never makes two cards.

**Nagging (W13).** After a no, the app refuses a new `askFolder` from the
Sketcher for the same hint until the user brings folders up again or the
hint is a different folder; refused quietly (one line back to the
Sketcher, nothing in the chat).

### C · The receipt (P2/P3)

The receipt **is** the quiet card's line. There is no separate note line
(E1: one fact, one place). The moment the grant is saved, the card goes
`.quiet` and its line reads:

> **Courses** · 212 files · 40 videos need a transcript · 3 can't be read

- Parts after the count show only when non-zero. Reasons in plain words:
  `media` → "need a transcript", `unreadable-pdf` → "are scans",
  `binary`/`empty` → "can't be read" (merged).
- The count grows live while the scan runs ("Courses · 1,200 files…",
  with the ellipsis until the scan ends, then the final line). The line
  is updated in place, at most twice a second. No spinner.
- First grant for this agent only, the card line ends with "· You can
  take it back under Folders." Said once, quietly (D1).
- The Sketcher's next words use the same counts (it gets one line with
  them, P3).

### D · Seeing and taking back access: the **Folders** section (P2)

**The one place.** A fourth section in the agent's menu (`#menu`), under
Skills: `<section data-section="folders">`, heading **Folders**. It is
`hidden` while the agent has no grants (no dead UI) and shows after the
first. The menu is on every screen where the Sketcher is, so a returning
maker (UJ8, B13) finds it where the agent's other parts are. The chat
never lists or revokes; Settings never lists grants.

Each grant is one `file-row.js` row:

```
Courses            212 files   Take back
Desktop/Tony       1,014 files Take back
```

- Name = the folder's last part (two parts if two grants would read the
  same), full path in `title`. Count in the row's note.
- Verb: **Take back** (one word for one action). `aria-label` "Take back
  access to Courses".
- **Take back** → "Taking back…" → removed state, in place:
  "~~Courses~~ · taken back · what it learned stays in Knowledge · Undo"
  (the name at 40 %, file-row's removed look). Only "what it learned
  stays…" shows when some of its files were already learned, otherwise
  "taken back · Undo".
- From that moment new reads, lists and analyses on it are refused. The
  folder's waiting (not yet learned) fireflies leave the field at once (a
  state, no fade: no magic on deletion). Learned ones stay in the mark:
  that knowledge really still exists (W9). Removing it is T9's Remove on
  those files in the Knowledge section; the row's note says where
  ("stays in Knowledge"), with no link (one way to remove).
- **Undo** gives the same grant back (the user's own hand on the same
  folder; nothing the Sketcher writes can do this). It rescans (E).
- After a reload a taken-back row is gone; to see the folder again the
  Sketcher asks with a card.
- Failure: file-row's line "Couldn't change it. Try again.", row as before.
- Keyboard: rows are in the menu's tab order; Take back and Undo are
  buttons. Screen readers hear the row note change (file-row's
  `role="status"` region).

### E · New folder → fireflies on the left side (P3)

**When.** The first dots appear in the field ≤ 500 ms after the pick, from
the scan's first batch, while it keeps scanning. Nothing waits for the
whole folder.

**How many.** Two counts, both visible caps:
- **Field:** all granted folders together draw **at most 240 dots**
  (`FOLDER_DOTS`), shared equally between folders, and one folder never
  draws more than 120 (one per file, in scan order). One folder: 120. Two:
  120 each. Four: 60 each. A new folder re-shares the total; extra dots
  of older folders leave the field (a state, no fade). Files past a
  folder's share are counted in the receipt, not drawn. `FIELD_CAP`
  (3,000) does **not** cover folder dots; `FOLDER_DOTS` does (E5).
- **Mark:** unchanged: learned files fly into the mark under the 60-dot
  cap; more only add glow (`fireflies-dna.js`).
- Arrival pace: `feed()` as today, ≤ 24 dots per frame, each fading in over
  `FADE_IN` (300 ms). 120 dots are all in within ~1 s.

**How grouped.** A folder's dots wander around **one shared home spot**
for that folder (seeded by the folder path, inside the field's padding),
within a radius of 18 % of the field's shorter side, instead of the whole
field. So "the Courses folder" reads as one loose cloud; dropped files
keep today's spread. Two folders = two clouds. Placement is deterministic
(same folder, same place after reload).

**How labelled.** No label on the canvas. The card line (C) and the
Folders row name it. (The field is `aria-hidden`; the card line is the
accessible version.)

**New looks new, briefly.** A new folder's dots arrive at wake brightness
(`WAKE`) and ease down to the normal waiting look over 1.2 s after the
last one lands. Then they are like any other waiting file. Reduce Motion:
dots turn on at the waiting look, no wake, nothing moves (DNA rule).

**Files it can't use yet** get one look, never red (red = removed): a
**hollow ring** (1 px stroke, firefly colour, waiting alpha), no fill.
One ring for every reason (E7); the reason is in words only (the card
line, the RAG stop).
- `media`: the ring turns into a normal dot when its transcript arrives
  (§T5).
- `unreadable-pdf`, `binary`, `empty`: stay rings and never fly into the
  mark.
- Rings count toward the folder's share and are named in the receipt and
  in the RAG stop (§T6) with the same reasons (D7: one set of facts).

**Duplicates.** A file already in the DNA (same real path) is not drawn
again. A folder inside a granted one is "Already sees" (B).

**Too-big folders (W1, B12).** No block. The receipt shows the real name
and count ("Desktop · 9,412 files") right away, and Take back is one step
in Folders. The field still draws only the folder's share (≤ 120).

---

## §T3 · Read a file (P4)

**User goal:** "It really looked" (B16, B17, D5).

**In the chat:** the Sketcher's reply, plus one note line **above** it,
per read:

> Read intro.pdf · first 20 pages

| State | What shows |
|-------|-----------|
| working | "Sketching…", one flash per file read |
| done | note "Read intro.pdf" (add "· first N pages" when cut), then the reply |
| several | one note: "Read intro.pdf, welcome.md, notes.txt" (≤ 3) |
| media (B18) | no read. The Sketcher offers a transcript; if the user wants it, a **transcribe card** (§T5) |
| outside a grant (B19) | refused; the Sketcher asks with a **folder card** (§T2) |
| taken back / missing | the Sketcher says plainly it can't see that file any more; no card unless it needs one |
| failed | the reply says so; no note line (nothing was read) |

**Tap:** nothing. File names are plain text, not links (no second way to
open files; outputs open in §T9).

---

## §T4 · Analyse files (P5)

**User goal:** numbers before a decision; trust that nothing else was
touched (B20–B23, W8).

**In the chat:** one note line per analysis, above the Sketcher's reply,
saying what it looked at:

> Looked at 212 files in Courses · counts by type

> Ran a small check on 212 files in Courses · read-only, nothing kept

The second form is for throwaway code; "read-only, nothing kept" is the
honest promise the sandbox enforces (W8), said every time code runs.

| State | What shows |
|-------|-----------|
| working | "Sketching…" (an analysis may take up to 30 s; the wait line's answering flash fires when it ends) |
| done | note + the Sketcher's reply with the answer |
| time limit | note "Stopped a check on Courses after 30 s" and the Sketcher says what it got |
| crash / refused | the Sketcher says it couldn't, in its reply; no error line, no failed turn |

**Tap:** nothing. No "show code" (no user goal; Eraser may confirm).

---

## §T5 · Transcribe (P6)

**User goal:** know exactly what I agree to, and get exactly that (D6).

### The card

```
┌────────────────────────────────────────────┐
│ Transcribe 10 videos, about 10 h?          │
│ ▸ Which files                              │   ← <details>, closed
│                                            │
│ [ Transcribe ]  Not now                    │
└────────────────────────────────────────────┘
```

- Title: "Transcribe {count} {videos|recordings|videos and recordings},
  about {h} h?" Hours rounded to the nearest hour; under one hour,
  minutes ("about 40 min"). Count and length from the app, never from the
  Sketcher.
- "Which files": a `<details>` (the same pattern as Where from) with one
  path per line and its length ("lesson-03.mp4 · 58 min").
- No price line (no transcriber chosen; Q6). If one is chosen that costs
  money, the price goes on the title line, not a new line.

### Its states (the same card, in place)

| State | Card shows | Tap |
|-------|-----------|-----|
| asking | as above | Transcribe · Not now |
| running | "Transcribing 3 of 10 · about 7 h left" | **Stop** (the primary, outlined) |
| done | `.quiet`: "Transcribed 10 videos" | — |
| done with failures | `.quiet`: "Transcribed 9 of 10" + `<details>` "1 couldn't": "lesson-07.mp4 · no sound track" | — |
| stopped | `.quiet`: "Stopped · 4 of 10 transcribed" | — |
| denied | `.quiet`: "Not now" | — |
| failed to start | stays asking + error line "Couldn't start. Try Transcribe again." | Transcribe |

- The running card is updated in place at most once a second. It stays in
  the log; if the user scrolls away, the menu's Knowledge line also says
  "Transcribing 3 of 10…" (the existing section line), so progress can be
  seen with the panel closed (B26).
- Esc does **not** stop transcription (Esc stops a turn; this is a job).
  Stop is on the card only.
- **Only some (B25)** is said in chat; the Sketcher makes a new card with
  the smaller list, which removes the unanswered one.
- **New media later (B28, W10)** always needs a new card.
- **Field:** each finished file's hollow ring becomes a normal waiting dot
  in the same frame, then learns and flies to the mark as any file does.
- **Restart mid-run:** on reload the card comes back running if the job
  resumed, or `.quiet` "Stopped · 4 of 10 transcribed" if not. Finished
  files are never redone silently.

---

## §T6 · Process for RAG knowledge (P7)

**User goal:** it learns; if something failed, I'm told which and choose
(D7).

**While running:** no chat card. The Knowledge section's line in the menu
says "Learning 212 files…" (existing line). The field and mark do what
they already do (learned dots fly in).

**Clean run:** no stop, no card. When done, the Knowledge line reads as
today; the Sketcher may say it in words.

**The problem stop (only when a file failed):**

```
┌────────────────────────────────────────────┐
│ 3 files couldn't be turned into text       │
│ big-book.pdf · a scan                      │   ← plain names, up to 5
│ notes-2019.txt · empty                     │
│ slides.key · can't be read                 │
│ Swap them in Knowledge, or go on without   │
│ them.                                      │
│                                            │
│ [ Go on without them ]                     │
└────────────────────────────────────────────┘
```

- **Names (E6):** up to 5 failed files are plain lines, no toggle. Past
  5, the first 5 show, then a closed `<details>` "and {n} more" holds the
  rest (the same pattern as T5's "Which files"). Counts first, names on
  demand.
- One button. Fixing is not a second button: it happens in the Knowledge
  section (§T9 swap/Remove) or in words to the Sketcher. Each fixed or
  removed file leaves the card's list live; when the list is empty, the
  run goes on by itself and the card goes `.quiet` "All fixed · learning".
- **Go on without them** → `.quiet` "Went on without 3 files". Those files
  are remembered as skipped: a rerun doesn't stop for them again (D7).
- Reasons are the same words as the receipt (§T2 · C).
- Nothing already done is lost while the card waits; the card can wait
  across a reload (`a.cards`).
- Failure of the run itself: error line "Couldn't finish learning. Tell
  Sketcher to try again." (words are the one way to retry; no Retry
  button).

---

## §T7 · Process for instructions (P8)

**User goal:** the Sketch fills in with their voice (B32).

**In the chat:** nothing new. The System prompt section's line and its
fireflies show the build, as today. A file that failed gives one note
line once, after the build:

> Left out of the instructions: big-book.pdf (a scan)

- Hand edits win: a field the user edited is never rewritten; no line
  about it unless the Sketcher wanted to change it, then it asks in words.
- **Steer (B33)** is said in chat; see §T9 "pick".

---

## §T8 · Process for skill (P10)

Nothing on screen. Registry entry marked not ready, absent from Settings
and the prompt; any markup for it stays `hidden`. A skill request gets the
Sketcher's plain line: "I can't make skills yet. I can put this in its
instructions instead." No card, no button.

---

## §T9 · See and edit outputs, drop or pick files per step (P9)

**User goal:** fix the voice, leave a file out of one step, see what it
read (D8).

**Where outputs open: the menu sections' sheet (`#sheet`), as today.**

| Output | Opens from | Editable? |
|--------|-----------|-----------|
| Instructions / persona | System prompt section's icon | yes (hand edits win) |
| `knowledge.md` | Knowledge section's icon | no (read-only text; built, not edited, B39) |
| One file's `.md` copy | a file's name in that section's list | yes, as today's swap (saving it is the swap) |
| Skills | Skills section (later) | yes |

**Per-step file lists.** Each section's opened swarm (`.names`) lists the
files that step uses, each a `file-row.js` row with **Remove** = leave
this file out of *this step only*. The row's removed state says the step:
"~~big-book.pdf~~ · taken out of Knowledge · still on this Mac · Undo".
That row Undo is the **only** Undo for a drop (E3).

**Drop by chat** ("leave out the 2019 course"): the Sketcher makes the
same Remove call; the row shows the same removed state with its Undo.
In the chat, one note line says what changed, with no button: "Took
big-book.pdf out of Knowledge". One end state.

**Pick some files for a step** ("only the live Q&A for instructions"):
chat only. The Sketcher applies it with the same Remove call on the
others; one note line in the chat says what changed, with no button:
"Instructions now use 5 files". Undo is in the rows, or said in words.
No picker UI (one way).

**The Sketcher opening an output on request** ("show me what it read from
big-book"): it opens the same sheet. No inline file viewer in the chat.

**Rerun after edits:** a rerun never overwrites a hand edit; if it would,
the Sketcher asks in words first.

---

## Words (new on-screen words; to add to magic-merlin.md §6)

See a folder? · Sketcher suggests {path}. · Only the folder you pick. What
Sketcher reads is sent to Claude to work on. · Browse Folder · Not now ·
Choosing… · {folder} · {n} files (the card line; "{n} files…" while
scanning) · Already sees {folder} · You can take it back under Folders. ·
Folders · Take back · Taking back… · taken back · what it learned stays in
Knowledge · Read {file} · first N pages · Looked at {n} files in {folder} ·
Ran a small check on … · read-only, nothing kept · Transcribe {n} …, about
{h} h? · Which files · Transcribe · Transcribing {i} of {n} · Stop ·
Transcribed {n} · Stopped · {i} of {n} transcribed · {n} files couldn't be
turned into text · and {n} more · Go on without them · Went on without {n}
files · All fixed · learning · Left out of the instructions: … · Took
{file} out of {step} · {step} now use {n} files · taken out of {step} ·
still on this Mac · need a transcript · are scans · can't be read.

Plain labels; no theme words on facts (no magic on sources, private
material, errors or deletion).

## Accessibility

- Every card button is a `<button>`, reachable by Tab from the message
  box, with visible focus; Enter/Space press it. Primary first.
- Cards and note lines land in `#sketcher-log` (`aria-live="polite"`);
  the running transcribe line updates at most once a second so screen
  readers aren't flooded.
- Text on the glass panel keeps AA contrast over the brightest thing
  behind it (glass rule), including the dim fine print and `.quiet` cards.
- Hollow rings differ from dots by shape, not only colour.
- Reduce Motion: no wake, no flights, dots just turn on; cards never move.

## Checks (what the eye sees; feeds P11's walk)

1. Folder card: only Browse Folder and Not now; nothing read before a pick;
   Not now and Finder cancel → "Not now", no grant.
2. Pick a different folder than the hint → the quiet card names the pick.
3. Typed path → one card (never two for one message), never a scan.
4. Card line counts = Sketcher's counts = Folders row count; no separate
   receipt line.
5. 10,000-file folder: first dots ≤ 500 ms, ≤ 120 field dots for it
   (pixel count of new dots), mark never over 60 lit, page never freezes.
   Three 10,000-file folders → folder dots in the field ≤ 240 in total
   (pixel count).
6. Files it can't use yet drawn as one hollow ring, never red; only
   media rings ever become dots.
7. Folders section hidden at 0 grants; Take back → refused next list/read;
   learned dots stay; Undo restores.
8. Transcribe card count/hours = files; Stop keeps finished ones; an 11th
   never runs.
9. RAG stop names up to 5 failed files, the rest under a closed "and N
   more"; fixing all of them resumes on its own; Go on remembers.
10. Drop by row and by chat end in the same state, with exactly one Undo
    (in the row); take back has exactly one Undo (in the row).
11. Reduce Motion on every one of the above.

## Assumptions (simplest choice, to confirm)

- The Folders section in `#menu` is the one place; it exists on every
  screen with the Sketcher (today `new-agent.html`). If the agent page
  gets a menu of its own, it shows the same section, not a second list.
- 240 folder dots in total (`FOLDER_DOTS`), ≤ 120 per folder, and an
  18 % cloud radius are our numbers; Merlin may tune the numbers, not the
  rule (one visible total, shared equally).
- Event names (`card`, `note`) and `POST …/cards/:id` are proposals for
  the backend builder.
- Undo on Take back re-grants the same folder without Finder: it is the
  user's own hand on a folder they already picked, never the Sketcher's.
