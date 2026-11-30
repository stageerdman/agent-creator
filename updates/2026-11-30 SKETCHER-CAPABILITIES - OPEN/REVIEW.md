# SKETCHER-CAPABILITIES: cut review (Eraser)

Read: `PLAN.md`, `BEHAVIORS.md`, `DESIGN.md` (commit c822d6b), the team
principles, and the code the design reuses (`file-row.js`, `#note` in
`new-agent.html`, `creation-screen.js`).

**User goal:** "Turn my material into a good agent, and let me stay in
charge of what it touches." The tools are invisible while they only look,
and they ask once where something is private, costly or broken.

**Verdict: RETURNED.** The design is lean where it counts. It has no Allow
button, no "are you sure", no tool cards for looking and no access list in
the chat. Granting happens in one place (the Finder pick from the folder
card) and taking back happens in one place (the Folders section). Seven
fixes remain: one fact said twice, two Undo buttons for one act, a
double-fired card, a field cap that the code sets at 3,000, and one look
and one list that add a state without telling the user anything. Jony
owns the rework in `DESIGN.md`.

## Step counts (the common paths)

| Flow | Steps now | Target |
|------|-----------|--------|
| Grant a folder (B5) | 1 read the card · 2 Browse Folder · 3 Open in Finder (the hint is already selected) · 4 read the quiet card line · 5 read the receipt line, which repeats 4 | **4** (E1) |
| Take back (B14) | 1 find Folders in the menu · 2 Take back · 3 read the row | 3 ✓ |
| Undo a take back | 1 Undo, but there are two Undo buttons (row + `#note`) | **1**, one button (E2) |
| Drop a file by chat (B36) | 1 say it · 2 read `#note` with Undo · 3 the row also shows Undo | **2** (E3) |
| Transcribe (B24) | 1 read the card · 2 Transcribe | 2 ✓ |
| RAG problem stop (B30) | 1 read the names · 2 Go on without them | 2 ✓ (E6 keeps it 2 when many fail) |
| List / read / analyse | 0 (the reply, plus one note line for read/analyse) | 0 ✓ |

## The two checks the brief named

- **Granting happens in one place: yes.** The Finder pick from the folder
  card is the only grant. Typed paths and a yes in words lead to the same
  card, and Undo after a take back is the user's own hand on a folder
  they picked before. There's one leak: a typed path can make **two**
  cards (E4).
- **Taking back happens in one place: yes**, the Folders section. But its
  Undo shows up in two places (E2).
- **Folder → fireflies: floods.** "120 per folder" sounds capped, but
  "the field never draws more than `FIELD_CAP` overall" means **3,000**
  (`creation-screen.js:29`). Five big folders draw 600 dots, and 25 draw
  3,000. The 60-dot mark is safe. The field is not (E5).

## Fixes for Jony (apply them in `DESIGN.md`)

| # | Where | Problem | Fix | Done |
|---|-------|---------|-----|------|
| E1 | §T2 B "granted", §T2 C, §0 Note line, Checks 4 | **The same fact twice.** The quiet card reads "Courses · 212 files", and right under it the receipt note reads "Courses · 212 files · 40 videos need a transcript…". That's two lines for one fact. | **Merge them.** The quiet card's line *is* the receipt. It grows live in place ("Courses · 1,200 files…"), and the non-zero reasons and the first-grant "· You can take it back under Folders." go on that line. Drop the separate receipt note line, and drop "receipts" from the Note line's *Used by*. Check 4 becomes card line = Sketcher's counts = Folders row. | ☑ |
| E2 | §0 Undo line row vs §T2 D | **Two Undo buttons for take back.** §0 gives the `#note` Undo line to take back. §T2 D (and `file-row.js`) also puts Undo in the row's removed state. | **Undo lives in the row only.** Take "take back" off `#note`'s *Used by*. | ☑ |
| E3 | §T9 drop by chat, pick some, §0 Undo line | **Two Undos for a chat drop.** A chat drop shows the `#note` Undo *and* the row's removed state with its own Undo. A pick adds one `#note` Undo on top of the row states. `#note` also goes away after 6 s (`NOTE_FOR`). | **One Undo per file, in its row.** A chat drop or pick uses the same Remove call, and the chat gets one plain note line saying what changed ("Took big-book.pdf out of Knowledge", "Instructions now use 5 files") with no button. Undo is in the rows, or said in words. No Sketcher tool uses `#note`, so take its row out of the §0 table. | ☑ |
| E4 | §T2 B "answered in words" vs "Typed path (B7)" | **One message, two cards.** "Yes, it's in ~/Desktop/Tony" fires the app's typed-path card *and* the Sketcher's "new card with that path". The second replaces the first: one flicker and two sources of truth. | **One source.** A path in the user's words is always the typed-path card, opened by the app. The Sketcher doesn't make a second card for the same message. The "answered in words" row points to the typed-path rule. | ☑ |
| E5 | §T2 E "How many", Checks 5 | **The field can flood.** The per-folder 120 has no visible total. The overall cap is `FIELD_CAP` = 3,000. | **One visible total for folder dots** (my suggestion: 240 across all folders, shared equally, each folder ≤ 120. Merlin may tune the number, not the rule). Say plainly that `FIELD_CAP` doesn't cover folder dots. Add to Check 5: three 10,000-file folders → folder dots in the field ≤ the total (pixel count). | ☑ |
| E6 | §T6 problem stop | **The list floods when many files fail.** "Which ones" is a `<details>` open by default. With 300 failed files the card fills the chat. That breaks "counts first, names on demand" (insight 8), and an always-open details is a toggle nobody needs. | **Plain names up to 5**, with no details. Past 5, show the first 5 and then a closed `<details>` "and N more", the same pattern as T5's "Which files". Take out "OPEN by default". | ☑ |
| E7 | §T2 E "Files that can't be read" | **Two ring looks with no meaning to the eye.** A full-alpha ring means media and a half-alpha ring means unreadable. Nobody can tell them apart on a glowing field (the half-alpha one is close to invisible), and the words already give the reason. | **One hollow ring for every file it can't use yet.** Media still turns into a dot when its transcript arrives, and the others stay rings and never fly. Reasons stay in words (card line, RAG stop). | ☑ |

## Kept on purpose (checked, not cut)

- **Typed path → card → Finder** (two clicks for someone who already
  typed the path). This is safety (W6: only a Finder pick grants). It's as
  light as it can be: Finder opens on that path, so one Open is the yes.
- **The fine print about text going to Claude** appears once per agent, on
  the first folder card (W5, consent).
- **Read/analyse note lines** tell the user when text went to the cloud
  (W5). "Read-only, nothing kept" tells them what the code was allowed to
  do (W8).
- **Transcribe progress in two places** (the card and the Knowledge line).
  It shows the same progress twice so it can be seen with the panel
  closed (B26). It's one control: Stop is only on the card.
- **New dots at wake brightness, then ease down over 1.2 s.** BEHAVIORS
  D3 asks for "new ones look new for a moment". No motion under Reduce
  Motion.
- **"Not now" as a text button.** It's the one no, and Finder cancel lands
  in the same state.

## Watch later (for the builder)

- The Folders section stays a list with Take back only. Never add an
  "Add folder" button there, because that would be a second way to grant.
- If the agent page gets its own menu, it shows the same Folders section,
  never a copy (DESIGN assumption 1).
- Folder clouds are seeded by path. Two seeds can land on the same spot,
  so keep the home spots apart, or two folders read as one cloud.

## Re-check

Applied by the captain (Columbo) at integration, in `DESIGN.md`, exactly
as written in the fix table; PLAN.md P3 tests gained the folder-dot
total.

| # | Done | Where it landed |
|---|------|-----------------|
| E1 | ☑ | §T2 B "granted", §T2 C (the card line *is* the receipt), §0 Note line, Check 4 |
| E2 | ☑ | §0: `#note` Undo row removed; file row is the only Undo |
| E3 | ☑ | §T9: chat drop / pick → plain note line, Undo only in rows; Check 10 |
| E4 | ☑ | §T2 B "answered in words" → typed-path rule; server refuses a second `askFolder` that turn |
| E5 | ☑ | §T2 E: `FOLDER_DOTS` 240 shared, ≤ 120 per folder, `FIELD_CAP` stated as not covering it; Check 5; PLAN P3 |
| E6 | ☑ | §T6: plain names up to 5, closed "and N more" after; Check 9 |
| E7 | ☑ | §T2 E: one hollow ring for every reason; Check 6 |

**Signed off: the design is clean.** One way to grant (Finder pick from
the folder card), one way to take back (Folders), one Undo per act (the
row), one card per message, a visible cap on folder dots.
