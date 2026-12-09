# Three to Thrive: end-to-end check of all three workflows

Date: 2026-12-09 · Checked by: Columbo (Magic UX) · App: real server on a spare port (3505), fresh home folder, empty speech-model cache · No code was changed.

## Summary

**All three workflows finished: yes.** I made one agent ("Crumb") from a real mixed folder and ran Knowledge, Instructions and Skills to the end. The gate ("1 need you") worked, a dropped connection could rejoin, the first speech-model download worked, and a file changed on disk made the agent "not built" again (G18).

The main gaps are about **finding the way** and **counting honestly**:
- After the drop, the only way forward (the Sketcher) is hidden behind a small tab (P1).
- The Sketcher can't make a skill (P3).
- Home never shows the run words ("n need you", "Paused") during or after a whole-agent Build (P4).
- The gate says "10 have text" when two of those files have no text, and the two left-out files never get their rows (P6).

None of these stopped a workflow. But a first-time user would likely get stuck at P1 and P3 without help.

**Test folder (11 files + 1 added later from disk):** method.md, starter-notes.txt, rye.odt, story.rtf, handout.docx, baker-book.epub, crumb-guide.pdf (partly scanned), broken.docx (broken on purpose), deck.key (can't be read), voice-memo.m4a (audio), shaping-two-tracks.mp4 (video with two sound tracks), and later oven-log.md (added from disk with its path, for G18).

**Limits of this check:** the sandbox closes headless Chrome after about 10 seconds. So long runs were driven through the app's own API (the same calls the page makes), and the screens were checked with short snapshots. "Lost touch" (30 s) and "Paused" (2 min) could not be watched on screen.

## Workflows

| Workflow | Finished? | Steps seen |
|---|---|---|
| **Knowledge** | **Yes** | Drop folder → 11 files in, each marked (ok / partly-scanned / broken-doc / not-readable-yet / media) → Sketcher sends all 11 to Knowledge → Build → reading; audio "getting" the speech model (W2), then transcribing; video transcribed in about 10 s → stops at the gate with "1 need you" (crumb-guide.pdf, partly scanned; fixes Use it / Read with Claude / Leave out / Fix text) → Use it → Continue → "Writing Knowledge · 6 files" → "Agent built". Text copies and knowledge index written. broken.docx and deck.key left out (no text), but not shown on screen (P6). |
| **Instructions** | **Yes** | Sketcher sends method.md, story.rtf and voice-memo.m4a (later also starter-notes.txt and handout.docx) to Instructions → read during the same Build → instructions text written. It really uses the method, the story and the voice memo. |
| **Skills** | **Yes, by hand only** | The Sketcher refused to make a skill (P3). Made "Starter care" by hand (Create new skill, 2 files) → Build ran the skills step ("alreadyText 2") → done. Its own run (`/workflows/skills`) → done, unchanged. The skill's files still say "unprocessed" (P7). |

### Extra moments

| Moment | Result |
|---|---|
| Page reload while running | **Works.** Opening the page fresh mid-build showed the same "Writing Knowledge · 6 files" line. After the reload: "Agent built · 22:19 — Crumb is built. Talk to Crumb." |
| Dropped connection (rejoin) | **Works through the API.** I cut the Build stream at 20 s. `GET /build` gave a snapshot (running, same file states) and the build finished. "Lost touch" / "Paused · Resume" on screen: couldn't check (Chrome limit). |
| First speech-model download (W2) | **Works**, but slower than promised. The line says "about 1 min". The real download plus first read took about 1 min 47 s (P5). |
| Gate with "n need you" | **Works on the agent page** ("1 need you · 10 have text" + Continue, with fixes on the row). **Missing on Home** (P4). Count is wrong (P6). |
| Changed file on disk (G18) | **Server works:** after editing oven-log.md on disk, Build says `ready · changed 1` and Knowledge says `paused` (11 of 12). Nothing started by itself. **Screen is vague:** the design page says "12 files · waiting for Build", with no word about which file changed. Home shows only the description (P4, P9). Only applies to files added with a path on disk (Mac picker / scan). Files dropped in the browser have no original on disk to compare. |
| Video with two sound tracks (G20) | **Couldn't confirm.** The transcript has only the first track's line. My test file was cut to 5 s when I made it (`-shortest`), so the second track may have been lost in my file, not by the app. See open questions. |

## Problems

| # | Problem | Severity | How to repeat | Owner | Fix |
|---|---|---|---|---|---|
| P1 | After the drop, nothing is sorted and the Sketcher (the only way forward) is folded behind a small ">" tab at the left edge. Nothing tells a first-timer to open it. | **High** | /new → Select Folder → pick a folder. The page shows 11 fireflies and three empty sections ("nothing yet · drag files here"); the chat stays closed. | Rauno (F1–F5) | Open the Sketcher by itself after a drop, with a first line such as "I'll sort these for you", or sort the files right away. |
| P3 | The Sketcher can't make a skill. Asked "make a skill called Starter care from …", it says it can't and puts the files in Instructions. Skills can only be made by dragging or with "Create new skill". | **High** | Chat: "make a skill called X from file A and B". `GET /api/sketcher/tools` has no skill tool. | Uncle Bob (Sketcher tools) | Add a skill route to the Sketcher's file tool (e.g. `skill:<name>`) so it can create a skill and put files in it. |
| P4 | Home row never shows the run word during or after a whole-agent Build. At the gate it doesn't say "1 need you", and after a disk change it doesn't say "Paused". It shows the description, and `GET /api/agents` gives `run: null`. | **High** | Start Build on an agent with a partly-scanned PDF → open Home at the gate. Or edit a disk file of a built agent → open Home. | Rauno (F1.3) | Make `workflows.phase()` (src/creator/workflows/run.mjs:131) also read the whole-agent Build status and the G18 "changed" count, so Home says "n need you", "Transcribing…" or "Paused". |
| P6 | The gate and the end line count files with no text: "1 need you · 10 have text", then "All set · 11 have text", while broken.docx and deck.key have no text. Their left-out rows ("Couldn't open it · left out", "Can't read .key files yet") never show, at the gate or after. | **Medium** | Build with a broken .docx and a .key in Knowledge → look at the run line at the gate and after Use it. | Rauno (run card) | Count only files with text ("8 have text · 2 left out") and always show the left-out rows under the run line. |
| P2 | A draft that was never built shows "Agent built · 22:12" in the chat. | **Medium** | Drop a folder on /new → open the Sketcher before any Build. | Rauno (run card) | Show the "Agent built" line only after a Build has finished; before that show nothing or "Files added". |
| P9 | After a file changes on disk (G18), the design page says only "12 files · waiting for Build". It doesn't say that a file changed, or which one. | **Medium** | Add a file by path (Mac picker), Build, edit the file on disk, reopen /new?agent=… | Rauno (run card / Phases 6–8) | Use the server's `changed` count in the line: "1 file changed · Build to read it again", and mark that file's row. |
| P5 | The first speech-model download line says "about 1 min", but it took about 1 min 47 s (download + first read). | **Low** | Empty HF_HOME, Build with one audio file. | Rauno (W2) | Say "1–2 min", or show real download progress. |
| P7 | The skill's files stay "unprocessed" after Build, even though the skill works. | **Low** | Make a skill with 2 text files → Build → `GET /skills/<id>`. | Uncle Bob (server) | Mark skill files processed when the skills step finishes. |
| P8 | After a whole Build, each workflow's own status says "idle", while `/build` says "built". | **Low** | Build → `GET /workflows/knowledge` (and instructions, skills). | Uncle Bob (server) | Set each workflow's status to done/built when a whole Build covered it. |
| P10 | The Sketcher says "press Create" in one reply and "press Build" in the next, for the same button. Also the row "crumb-guide.pdf · used · Undo" has stray dots. | **Low** | Chat twice with the Sketcher on a new draft. Press Use it at the gate. | Rauno (wording; Jony to confirm) | Always say "Build" (the button's word). Write the row as "crumb-guide.pdf — used · Undo", or the design's form. |

## Open questions

1. **G20 two-track mix:** does the app really mix both sound tracks? My test video lost its second track when I made it. Retest with a full-length video that has two real tracks.
2. **G18 for browser drops:** files dropped in the browser are copied in and have no original on disk, so G18 can never flag them. Is that intended, or should the Mac app always keep the disk path?
3. **Lost touch / Paused · Resume on screen:** not watched here because of the Chrome time limit. Jony's UI check, or a person, should watch it once.
4. **Is the Sketcher meant to make skills (P3)?** If the answer is no, the design needs another clear way to Skills for first-timers, because dragging onto "Skills" is the only path today.
5. **Speech quality:** "boule" was heard as "booty" in the video. This is a model limit, not an app bug, but users may notice. Is a "check the transcript" hint wanted?
6. **F5:** none of this replaces five real first-time users.
