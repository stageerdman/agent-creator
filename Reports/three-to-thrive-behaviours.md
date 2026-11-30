# THREE TO THRIVE: how people will turn their files into an agent's knowledge (Columbo)

For Jony (design), then Eraser (cuts and sign-off). Roadmap:
`updates/2026-11-30 THREE-TO-THRIVE - OPEN/update v1.md`. Research:
`Reports/three-to-thrive-transformers.md`. Nothing in `src` was changed for
this report.

## Summary

People hire this for one job: **"Take everything I have from this person
(the course, the talks, the books) and make the agent know it. Tell me only
what needs me."** The material is real and messy: hours of course video, a
few podcast mp3s, workbook PDFs (some of them scans), and notes. The
Robbins–Madanes corpus in this project (`updates/2026-11-05 ROBBINS-MADANES
CORPUS - CLOSED`) is exactly that kind of pile.

Main findings:

1. **They drop the whole pile at once and walk away.** Nobody sorts 40 files
   by type first. The first minute decides whether they trust it enough to
   leave (D1, D2).
2. **The waiting is the product.** An hour of audio takes minutes. People
   need to see that it moves, how much is left, and that leaving is safe.
   A bar that stops on one big video looks exactly like a crash (D2).
3. **The question after waiting is "did anything go wrong?"**, not "show me
   everything". Problems must be found in one look, with the reason in
   plain words. A file that silently drops out is the biggest trust risk
   (D3).
4. **At the gate most people want to be done fast.** They keep doubtful
   files after a glance at the first lines, leave out what failed, and
   continue. A few will read carefully. The start of the text is what lets
   them judge in seconds (D4).
5. **They come back later, often after the app was closed.** The screen must
   say where things stand without them having to remember what they did
   (D5).
6. **Scanned PDFs are the one problem with a real fix**, and the fix costs
   tokens and sends the file to Claude. People need to know both before they
   say yes (D4, watch out).

## Scope

**In (the MVP of this feature):** the shared transform step (audio, video,
PDF, text → text), the ok / doubtful / failed marks, progress for one run,
the gate with keep, leave out, fix text and read with Claude, Continue, and
coming back to a run. For the Knowledge workflow first; Instructions uses
the same step and gate.

**Out, and why:**
- How a skill is made from a source: waits for Elon's skills research.
  Skills only reaches "text ready" here.
- How Instructions are written after the text exists: already built, not
  changed.
- Word documents, images, e-books: not in the brief (they get `binary`).
  People will drop them anyway (behaviour 13).
- Speaker names, word timings, transcript polish: cut by the research.
- Several users on one Mac, phone, touch: a single-user Mac app.

## Who and when (assumptions)

- **Main user:** the person who builds agents in this app, at a desk on an
  M-series Mac, making an agent of a teacher or expert from their material.
  They know what a transcript is; they don't want to think about codecs or
  OCR. **Assumption:** this user matters most for the MVP.
- **Second user:** someone less technical the app is shared with. Same
  material, less patience for errors.
- A big run happens a few times per agent: once at the start, then when new
  material arrives. So "frequency" is scored against "in the days an agent
  is being made". When unsure, I kept the lower score.

## Behaviour table (sorted by combined score)

| # | Behaviour | Likelihood | Frequency | Reason |
|---|---|---|---|---|
| 1 | **Leave during a long transcription** (another app, a coffee) and check back | 9 | 7 | Minutes of waiting on a big pile; nobody stares at a bar that long. |
| 2 | **Drop the whole pile at once** (a folder of mixed video, audio, PDF, notes) | 9 | 6 | It's how the material sits on disk. Sorting first is work they won't do. |
| 3 | **Watch the first minute** to see it really started | 8 | 7 | Every run. They leave only after they've seen the first file move. |
| 4 | **Look for "anything wrong?"** when it ends | 8 | 7 | The first question after any long job. |
| 5 | **Keep a doubtful file after a glance** at its first lines | 8 | 6 | Most doubts are "music at the start" or a quiet speaker; good enough. |
| 6 | **Leave out a failed file and continue** | 8 | 6 | A broken video or a silent clip isn't worth a detour. |
| 7 | **Ask the AI what's wrong, or let it decide** ("just handle it") | 7 | 6 | The Sketcher chat is right there and is how they work in this app. |
| 8 | **Come back after the app was closed** (next morning, after a restart) | 7 | 5 | Long runs meet laptops that sleep and apps that get quit. |
| 9 | **Start with one file** (one episode, one PDF) to try it | 8 | 4 | A first try is small. Also "just add this one new talk". |
| 10 | **Add more files while a run is going** | 6 | 4 | They find the second folder while the first is running. |
| 11 | **Read a scanned PDF with Claude** | 6 | 4 | Scanned workbooks are common in courses; one or two per pile. |
| 12 | **Drop files the app can't read** (.docx, images, .epub, .pages) | 6 | 4 | They're in the same folder as everything else. |
| 13 | **Stop a run started by mistake** (wrong folder, too big) | 5 | 3 | Rare, but they need a way out when it happens. |
| 14 | **Use the same files for Knowledge and Instructions** | 5 | 3 | One book can shape the voice and fill the knowledge. |
| 15 | **Fix text by pasting their own** (a transcript they already have, the right page) | 4 | 2 | Only careful users, only for a file that matters to them. |
| 16 | **Drop recordings in a language Parakeet doesn't know** | 3 | 2 | The 25 European languages cover most; a few Asian sources happen. |
| 17 | **Run it again to "refresh"** after nothing changed | 4 | 2 | A habit from other apps. It should be fast and change nothing. |

## Deep dives

### D1. Starting a workflow (behaviours 2, 9, 12)

- **The moment:** a weekday morning at the desk. They just downloaded a
  course (12 videos, 3 mp3s, 4 PDFs, a notes.md) and opened the agent they
  are making.
- **The trigger:** "I've got the material, let's feed it in." Often right
  after telling the Sketcher who the agent is.
- **Thoughts:** "I'll drop the whole folder. Can it take video? Will this
  take all day? Does it go to the cloud?"
- **Emotions:** hopeful and a bit impatient before. A small worry about
  time and privacy. Relief when it says what it will do.
- **Expectations:**
  - One way in: drop or pick files, or say a path to the Sketcher, the same
    ways as today. No new "upload" screen.
  - Before it starts, one plain line on what it found: how many files, how
    many need transcribing, about how long. ("19 files · 12 to transcribe,
    about 8 minutes")
  - It starts by itself. A separate Start button after dropping feels like a
    second step for the same intent.
  - Files it can't use are named at once, not after the long wait.
- **Success:** "It took the whole folder and told me how long. I can go."
- **Friction and fears:** a silent pause after dropping; a time estimate
  that's wildly off; finding out after ten minutes that the .docx files were
  ignored; not knowing whether audio leaves the Mac.
- **Product insight:** the `plan` event (roadmap, *Running a workflow*) is
  the moment of trust: counts, the rough time and "on this Mac" must show
  before the first transcription finishes. Unreadable kinds belong in the
  plan, not at the end. **Assumption:** dropping starts the run (as Add does
  today); Jony and Eraser decide if a start step is needed for big piles.

### D2. Waiting on a long transcription (behaviours 1, 3, 10)

- **The moment:** two minutes in, file 3 of 19 is a 70-minute video. They
  watch it, then switch to email.
- **The trigger:** curiosity first ("is it doing something?"), then boredom.
  They come back when they think it should be done, or when a sound or a
  dock badge tells them.
- **Thoughts:** "It's been on this one for ages. Is it stuck? How much is
  left? Can I close this window? Will it slow my Mac?"
- **Emotions:** calm while things visibly move. Unease when one file sits
  still for minutes. Annoyed if leaving the screen stops the work.
- **Expectations:**
  - Each file shows its own step: waiting, reading, transcribing, done
    (with its mark). The long one shows time left, not just "working".
  - An overall line: files done of total and time left in total.
  - Moving between screens, or to another app, never stops the run.
  - Similar apps (MacWhisper and other Mac batch transcribers) show a queue
    with each file's state, one file at a time.
- **Success:** "I came back and it was done, or almost done, just as it
  said."
- **Friction and fears:** a bar that doesn't move on a long file (it looks
  like a crash; Parakeet may give no progress of its own, so time left
  comes from the file's length); a time left that jumps up; fans and heat
  with no word on why; a second run on another agent that makes both slower
  without saying it is waiting its turn.
- **Product insight:** time left must come from the file's duration and the
  speed measured in Phase 1, and count down smoothly, never past zero. With
  one queue for the whole app, a file waiting behind another agent's run
  needs to say "waiting", not look frozen. Problems found mid-run can show
  on their row at once, but the gate opens only at the end (one stop, not
  many).

### D3. Finding a failed or doubtful file (behaviour 4)

- **The moment:** back at the screen after 10 minutes. 19 rows.
- **The trigger:** the run ended (or they think it did). "Did everything
  work?"
- **Thoughts:** "17 fine, 2 not. Which ones? Why? Is it my file or the
  app?"
- **Emotions:** a quick tension, then relief if the answer is short and
  plain. Blame turns on the app if the reason is a code (`unreadable-media`)
  or vague ("error").
- **Expectations:**
  - The problems are on top, or the only thing shown, with a count.
  - Doubtful and failed look different: one is "look at this", the other is
    "this didn't work".
  - Each says why in plain words ("No sound in this video", "Looks like
    pictures of pages, no text") and, for doubts, shows the first lines of
    the text.
  - NotebookLM's generic "error uploading source" is the known bad example:
    people search the web to guess the cause.
- **Success:** "Two problems, I know what each one is, in five seconds."
- **Friction and fears:** having to scroll 19 rows to find 2; the same red
  for "a little music" and "file broken"; a file that is just missing from
  the list; the reason only in a tooltip.
- **Product insight:** `whyOf(reason)` is the most-read text in this
  feature. Every reason in `marks.mjs` needs a plain line that says what was
  found, not what failed in code. A file must never be dropped without a
  row.

### D4. Dealing with the gate (behaviours 5, 6, 7, 11, 15)

- **The moment:** right after D3. They want to get to the agent.
- **The trigger:** the run stopped and waits for them.
- **Thoughts:** "This one is fine, it's just quiet. Keep. That broken video
  I don't need. Leave out. The scanned workbook matters… what does 'read
  with Claude' mean? Does it cost? Does my PDF go to Anthropic?" Or: "AI,
  just sort it out."
- **Emotions:** a bit of friction ("I wanted to be done"), then control
  when each choice is one click. A pause of doubt at the scanned PDF.
  Satisfaction at Continue.
- **Expectations:**
  - Choices on the row, one click each, with Undo (team rule: undo over
    "are you sure?").
  - Keep is not offered when there is nothing to keep.
  - Read with Claude says plainly that it uses Claude and tokens, for this
    file only.
  - Continue tells them what is still left if they can't continue yet.
  - If the AI decides, it says what it did, and they can change it.
- **Success:** "Two clicks and Continue. And the workbook got read."
- **Friction and fears:** choices hidden behind a menu; Continue greyed out
  with no reason; the AI leaving out a file they cared about without saying
  so; Claude running without their yes; "fix text" opening a big editor when
  they only wanted to keep it.
- **Product insight:** most people will use keep and leave out; fix text is
  rare (score 4/2) and should not crowd the row. The AI may keep or leave
  out, never spend tokens, never undo a user's choice (roadmap, *The gate*).
  Read with Claude is the only step in this feature that sends a file off
  the Mac: say so in the offer.

### D5. Coming back later (behaviour 8, with 1)

- **The moment:** the next morning. The laptop slept, or they quit the app
  in the evening. They open the agent again.
- **The trigger:** "Where was I? Did it finish?"
- **Thoughts:** "Is it still going? Did I lose the transcripts? Do I have
  to do the problems again?"
- **Emotions:** a small worry before. Strong relief if it shows exactly
  where things stand. Real anger if 40 minutes of transcription have to run
  again.
- **Expectations:**
  - The agent shows the run's state at once: done, stopped at the gate with
    the problems, or not finished (with what is left).
  - Finished files are never transcribed again.
  - Decisions they made at the gate are still there.
  - The run doesn't restart on its own after the app opens; they say when
    (assumption: an unfinished run waits for them, because the Mac might be
    on battery).
- **Success:** "It remembered. Two files left, one click to go on."
- **Friction and fears:** a screen that looks like nothing ever happened;
  the whole pile starting over; a half-made knowledge.md treated as
  finished.
- **Product insight:** marks and copies saved per file (roadmap) make this
  possible; `GET …/workflows/:name` must give the screen enough to say
  "stopped", "not finished" or "done" without a new run. Continue is the
  same action in both cases (unfinished and stopped at the gate).

## Watch out (lower scores, but can break trust or cause harm)

- **A file that silently disappears.** The worst outcome. Every file the
  user gave has a row with its mark, from the plan to the end.
- **Parakeet says "success" when it failed** (exit 0, no JSON). If the
  check is wrong, a broken file looks fine. Tested in Phase 2.
- **Read with Claude sends a private PDF to the cloud and spends tokens.**
  Never without the user's yes; the AI never does it alone.
- **Private recordings** (coaching sessions, calls). Transcription stays on
  this Mac; say it once, at the start.
- **The AI leaving out something important.** It must say each decision in
  a line the user sees, and their own choice always wins.
- **A time left that lies.** Worse than no number. Base it on the file's
  length and measured speed; say "about".
- **Heat, fans and battery** on a long run. One file at a time; no surprise
  start on reopen.
- **Wrong-language audio marked ok.** Low confidence is the only signal;
  the limits from Phase 1 matter.
- **Stopping a run** (behaviour 13) must keep what is done and never leave
  a half-written knowledge.md as if it were finished.

## Key insights

1. One drop, one plain plan line (counts, time, on this Mac), then it runs.
2. The run belongs to the app, not to the screen: leaving and coming back
   are normal, not edge cases.
3. Time left per long file and overall is what makes waiting calm.
4. Problems first, in plain words, doubtful and failed clearly different,
   with the start of the text for doubts.
5. The gate is a few one-click choices with Undo; Continue says what is left.
6. Continue after the gate and "go on" after a break are the same action.
7. Only Read with Claude leaves the Mac or costs tokens; it is always the
   user's choice.

## Open questions

- Does dropping start the run at once, or does a big pile need a start
  step after the plan line? (Assumption: it starts at once.)
- Should the gate also stop Instructions and Skills? (Roadmap assumes yes.)
- Should the AI decide on its own at the gate, or only suggest?
- Should an unfinished run go on by itself when the app opens? (Assumption:
  no, it waits for the user.)
- How is the user told a long run has finished when they are in another app
  (a sound, a dock badge, a notification)? None exists today.
- Can the user stop one file, or only the whole run?
- **Assumption:** Parakeet gives no usable progress of its own; time left is
  an estimate. Phase 1 may prove otherwise.

## Sources

- The code: `src/creator/sourceText/extract.mjs`, `memory.mjs`,
  `src/creator/fileMarks.mjs`, `src/creator/knowledge/knowledgeBuilder.mjs`,
  `src/server/public/dna-view.js` (Add… builds once per file),
  `src/server/public/file-row.js` ("gave no text").
- Team reports: `Reports/three-to-thrive-transformers.md`,
  `Reports/settings-behaviours.md` (team rules on undo and plain errors).
- MacWhisper batch transcription help:
  https://macwhisper.helpscoutdocs.com/article/19-batch-transcription
- NotebookLM upload problems (generic error, scanned PDFs):
  https://www.thewindowsclub.com/notebooklm-error-uploading-source and
  https://support.google.com/notebooklm/answer/16269187?hl=en
