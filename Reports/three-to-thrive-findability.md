# Three to Thrive: can a new user find the run, Stop, Resume and the run card?

Columbo (UX Detective), 2026-12-01. Code at `6f3ef8d` (Phases 1-5 and G1-G25 built).
For: Jony (designs the fixes, `design-jony.md` → Findability), Eraser (cuts, `cuts-eraser.md` → Findability).
Roadmap: `updates/2026-11-30 THREE-TO-THRIVE - OPEN/update v1.md` → "Roadmap: findability", phases F1-F5.

## Summary

The run works, but a first-time user can't see it. On `/new`, the run card sits inside the
Sketcher panel, and that panel starts closed. Its handle says "Sketcher" the whole time, except when
files need you. On the agent page, the run is on the DNA tab (Profile opens first). There it sits under
"RAG files", below three other parts. Neither place ever says "transcribing" on its main line. On `/new`
nothing moves for up to a minute. Stop is easy once you see the line. Resume is called "Continue",
the same word as the button that passes the gate. Two flows only tell the truth after ⌘R (B9, B10).
One flow can't be reached at all: going back to the `/new` run card after you leave the page (B5).

**How this was checked.** I read every file on the path (`new-agent.html`, `left-side.js`, `run-card.js`,
`run-view.js`, `run-model.js`, `run-notify.js`, `creation-screen.js`, `agent-page.js`, `dna-view.js`,
`extract.mjs`, `pdfText.mjs`, `marks.mjs`). I ran the UI tests that drive these screens
(`run-card`, `run-view`, `dna-view`: 29 of 29 pass) and checked what they draw. I couldn't do a
live headless browser walk: Playwright isn't a dependency of this project, and its browser cache
is outside the folders I can reach. I didn't open the installed Mac app window or capture the screen.
So "what the user sees" below is built from the exact strings and DOM the code draws. Where
I guess at what a person does or where they look, it is marked *(assumption)*.

## Scope

**In:** first-time user, Mac app, one new agent; an audio file (`.m4a`/`.mp3`), a video file (`.mp4`)
and a scanned PDF; `/new` (drop → split → run card → Create) and the agent page (Profile | DNA,
Add on DNA); Stop, Resume (Continue), the gate as far as finding it goes; quit and reopen.

**Out (and why):** the Instructions and Skills workflows (they use the same run line, so the same
breaks apply); the wording of each problem's fix (Phase 8, already signed in G1-G25);
Read with Claude quality; transcript quality; plain browser use (the Mac app is the target).

## The walk, file by file

The steps are the same for all three files up to the drop. On `/new` the user clicks the circle, and
**Finder asks for a folder, not a file** (`<input webkitdirectory>`). A person with one audio file
has to put it in a folder first, or drag the file onto the window *(assumption: most will click first)*.
Fireflies fly out, the files light up on the field, the name and menu fill in, and the URL becomes
`/new?agent=…`. About 900 ms later a handle appears at the left edge, labelled **"Sketcher"**.
When the last file's bytes are in, the run starts by itself.

### A. Audio file (`interview.m4a`, about 20 min)

**1. Is it transcribing right now?**
1. The user looks first at the middle: the field, where their file just lit up *(assumption)*. Nothing
   there says "transcribing".
2. The run card exists, but it is inside the Sketcher panel, which is closed (`<aside id="sketcher" hidden inert>`). → **B1 hidden.**
3. The handle still says "Sketcher". It only changes to `n need you` at the gate. → **B2 worded wrong.**
4. If they open the handle, they see the card: `1 file · 1 to transcribe, about 18 min · on this Mac · Stop`,
   then `0 of 1 · about 18 min left · Stop`. The word "transcribing" isn't there. The card draws no file
   rows until the gate, and the per-file `Transcribing · …` note with its bar only exists on the agent page. → **B3 worded wrong.**
5. With one long file, `0 of 1` stays the same for the whole 18 min. The time changes once a minute at
   most (G8). For up to 60 s nothing on screen moves. → **B4 looks frozen.**
6. If they chat with Sketcher, new messages push the card up and out of view. → **B5a off-screen.**
7. On the agent page (after Create, or from Home), Profile opens first. The run is on the DNA tab. → **B6 hidden.**
8. On the DNA tab, the run line and the row `interview.m4a · Transcribing · about 17 min left` (with a bar)
   are inside "RAG files", the fourth part, below Instructions, Skills and Made from. They are usually below the fold. → **B7 off-screen.**
   This is the one place that answers the question well, once it is found.

**2. Where do I stop it?** `Stop` is the only button on the run line. On `/new` it's behind B1; on the
agent page it's behind B6 and B7. Once seen, it is clear: `Stop` → `Stopping…` → `Paused · 0 of 1 have text · Continue`.
A Stop in the middle of a 20-minute file throws away that file's progress *(assumption: Parakeet runs
one file in one go, with no partial save)*. The user isn't told this. → see Watch out W1.

**3. Where do I resume it?** The same spot, on the same button, which now says **`Continue`**. The word
"Resume" never appears. "Continue" is also the gate's button ("go on after you've decided"), so one
word means two things. → **B11 worded wrong.** After quitting and reopening the app, the run comes back
as Paused (G10). But the only way back to it is Home → the agent → the DNA tab → scroll to RAG files. → **B6 + B7.**

**4. Where is the new-project run card?** In the Sketcher log, inside the closed panel (B1). The handle
doesn't say a run is there (B2). After Create, or after Home, there is no way back to `/new?agent=…`.
Home and the agent page lead to the agent page, not to the card. → **B8 not there.**

### B. Video file (`talk.mp4`)

Same as audio: video is "media", and its sound is transcribed in the same queue. Only these differ:
- Plan line: `1 file · 1 to transcribe, about N min · on this Mac`. The time is based on length, so a
  long video looks like a long wait, with nothing saying that only the sound is used *(assumption: people
  expect video to take longer than audio)*.
- A video with no sound goes to the gate as a problem (`no-audio`). On `/new` that is the **only** moment
  the handle changes (`1 need you`). It's also the only moment a notice can fire (G3), and only if the user is in another app.
- Questions 1-4: the same breaks as audio (B1-B8, B11).

### C. Scanned PDF (`contract-scan.pdf`)

- A scanned PDF needs no transcribing, so question 1 becomes "is it reading it?". The plan already knows
  it has no text: `1 file · on this Mac · 1 it can't read`. That line is inside the closed panel (B1).
- Within seconds the run stops at the gate. The handle says **`1 need you`**, which is the only visible change.
  Opening it shows the problem row: `No text · Pictures of pages, no text in them`, with `Read with Claude`,
  `Leave out` and `Fix text`, and `Continue` greyed out with its reason. This flow is the **easiest to find**, because the gate is the one state that reaches the handle.
- Stop: during the few seconds before the gate, the same as above. At the gate there is no Stop. That is right, since nothing is running, but a user who wants "out" has only `Leave out` per file *(assumption: fine)*.
- Resume: `Continue` (B11). After a reload the gate comes back with its rows.
- Run card: the same as B1/B8. On the agent page the problem row sits in RAG files (B6/B7).

### Mixed folder (all three at once)

`3 files · 2 to transcribe, about N min · on this Mac · 1 it can't read`, then `1 of 3 · about N min left`.
The scanned PDF waits silently until all media is done. Then the gate shows `1 need you`. The user is
told about the PDF only at the end, possibly 30+ minutes later *(this is by design: Sketcher doesn't
talk about a file until it has text, §2.2; noted as open question Q4)*.

## All breaks, with what the user saw

| # | Where | Kind | What the user sees | Only after ⌘R? |
|---|---|---|---|---|
| B1 | `/new` | hidden | Fireflies and the name; the run card is in the closed Sketcher panel (`new-agent.html:342`, `run-card.js:17`) | no |
| B2 | `/new` | worded wrong | Handle says "Sketcher" while planning, running, paused, building and done; it says `n need you` only at the gate (`run-card.js:39-41`, `left-side.js:370-382`) | no |
| B3 | `/new` | worded wrong | `0 of 1 · about 18 min left`: no "transcribing", no file name; the card draws no file rows before the gate | no |
| B4 | both | looks frozen | One long file: `0 of 1` for the whole run; the time changes once a minute at most; on `/new` nothing moves (the bar is only on agent-page rows) | no |
| B5a | `/new` | off-screen | The card is added to the log once; Sketcher messages push it up out of view; later drops reuse the old spot | no |
| B6 | agent page | hidden | Profile opens first (`agent-page.js:168`); the run is on DNA | no |
| B7 | agent page | off-screen | The run line is in "RAG files", below Instructions, Skills and Made from (`dna-view.js:174`) | no |
| B8 | `/new` | not there | After Create or Home there is no way back to the run card; Home shows no run state | no |
| B9 | agent page | only after reload | A run started elsewhere (`/new` in another window, or the Sketcher) isn't seen; the page only checks once, when it opens (`dna-view.js:176`) | **yes** |
| B10 | both | only after reload | If the stream drops, the line says `Paused` (`run-view.js:231`) even though the app may still be working *(assumption: the server run goes on without its watcher)*; the truth shows only on reload | **yes** |
| B11 | both | worded wrong | Resume is `Continue`, the same word as the gate's button | no |
| B12 | agent page, idle | not there | No run line at all when nothing runs, so there's nowhere to learn where the run will show | no |
| B13 | `/new` | needs a folder | Clicking the circle opens a folder picker; one file can't be picked | no |
| B14 | agent page | not built (G2) | Add on DNA still uses a browser file picker, not the Mac dialog with a path | no |

**Flows that only work after ⌘R: B9 and B10.** Every other state shows by itself once you are in the right
place. The problem is not that states are stale. The problem is that the place is hidden.

## Behavior table

Scores 1-10. When I wasn't sure, I chose the lower score. Sorted by likelihood + frequency.

| Behavior | Likelihood | Frequency | Reason |
|---|---|---|---|
| **Glance: "is it still working?"** | 10 | 10 | Long audio means minutes to an hour; people check again and again, every few minutes |
| **Look for proof it started, right after the drop** | 10 | 8 | Everyone, every drop; a drop with no visible answer feels like it failed |
| **Leave the screen mid-run and come back** | 9 | 8 | Nobody watches 20 min of progress; they switch apps or go Home |
| **Check how long is left** | 9 | 8 | Decides "wait or go get coffee"; asked at the start and again later |
| **Come back later to resume** (after a Stop, a quit or a sleep) | 8 | 7 | Laptops close; runs of an hour outlive a session |
| **Stop because they dropped the wrong folder** | 8 | 7 | Pick-a-folder makes the wrong folder easy (B13); it happens in the first seconds |
| **Find which file is being worked on** | 7 | 7 | "Is it on my big interview yet?" is how people turn "3 of 19" into meaning |
| **Stop by mistake** | 6 | 5 | One button, same spot as Continue; a click meant for something else; lower, since Stop is small and alone |
| Click Create while the run is still going, then look for the run | 7 | 5 | Create is the natural next step; the run card is left behind (B8) |
| Look for the `/new` run card after reopening the app | 6 | 5 | Reopen lands on Home; the card is gone (B8) |
| React to the "needs you" notice from another app | 6 | 4 | Only at the gate and only when away; welcome when it comes |
| Open Sketcher to ask "how's it going?" | 5 | 5 | Sketcher is the only voice on `/new`; people ask the thing that talks *(assumption)* |
| Add more files while a run is going | 5 | 4 | "Oh, one more recording"; they join the card |
| Stop to free the Mac (battery, fan, a call) | 5 | 3 | Parakeet is heavy; a fan or a meeting prompts it |
| Press ⌘R because nothing changes | 3 | 3 | Most Mac users don't know it; the ones who do will use it when B4/B10 hit |
| Quit the app to "stop" it | 3 | 2 | When Stop can't be found; the run then comes back Paused |

## Deep dives

### 1. Glance: "is it still working?" (10 / 10)

- **Moment:** Weekday, 10:40, MacBook at a desk, email open on top. They dropped a 40-minute
  recording ten minutes ago.
- **Trigger:** A gap between tasks. The fan is quieter, or louder. A nagging "did it get stuck?"
- **Thoughts:** "Is it still doing it? It said 18 minutes, like, ten minutes ago." "Where did that thing go?"
- **Emotions:** before: mild worry. During: if they find nothing that moves, the worry grows into
  "it froze". After: relief only if something clearly moved.
- **Expectations:** One glance, under 3 s, with no click. A verb ("Transcribing interview.m4a"), something
  moving, and a time that has gone down since last time.
- **Success:** "Yep, still going, about 8 minutes." They go back to email.
- **Friction and fears:** the panel is closed (B1); "Sketcher" doesn't mean "run" (B2); `0 of 1` never
  changes (B3, B4); on the agent page they must pick DNA and scroll (B6, B7). Fear: "I'll lose my
  file if I touch something." Quitting or ⌘R are what they do when stuck.
- **Product insight:** the answer must be visible without opening anything, with a verb and the file name. It
  must also show movement inside one long file (the bar exists on agent-page rows already). This is Roadmap F1 + F2.

### 2. Look for proof it started, right after the drop (10 / 8)

- **Moment:** The first time, at a desk. They just picked a folder in Finder.
- **Trigger:** Finder closed. Now what?
- **Thoughts:** "Did it take them? Is it doing the audio too, or just the PDFs?"
- **Emotions:** before: hope and a little doubt. During: the fireflies delight them. After: confusion if
  the magic just sits there without saying "working on it".
- **Expectations:** Within 1-2 s, a line saying what will happen and how long: the plan line
  (`2 to transcribe, about 18 min`) is exactly that. But it's in the closed panel.
- **Success:** "Okay, 18 minutes, on this Mac, I can stop it." They feel in control.
- **Friction and fears:** the plan line is hidden (B1). The field shows the files, not the work. A folder picker
  when they had one file (B13).
- **Product insight:** the plan line is the best line in the product and nobody sees it. It must show up where
  the eyes are at that moment: the middle, near the field and the name *(assumption on where they look; check in F5)*.

### 3. Leave the screen mid-run and come back (9 / 8)

- **Moment:** They clicked Create (or Home) because the page seemed finished. Or they switched to Slack for 15 min.
- **Trigger:** "Let me see if it's done."
- **Thoughts:** "Where was that progress thing?" "Is my agent ready or still cooking?"
- **Emotions:** before: expecting it to be done. During: lost ("the card is gone"). After: doubt: "did
  leaving stop it?"
- **Expectations:** Wherever they land (agent page, Home), the run is the first thing they see, still going.
- **Success:** The agent page opens and says it's still transcribing, with the same numbers.
- **Friction and fears:** Profile opens first (B6), the run is under RAG files (B7), no way back to the `/new` card
  (B8), Home shows nothing. Fear: "Did Create stop the transcription?"
- **Product insight:** one place where a running run always shows, on whatever page they're on, and that place
  shouldn't depend on the page they started from. Roadmap F1 + F4.

### 4. Come back later to resume (8 / 7)

- **Moment:** The next morning, coffee. Yesterday they stopped it, or closed the lid, or quit.
- **Trigger:** "I still need that agent." Or they see it half done.
- **Thoughts:** "Did it keep the part it did?" "Where's resume?" "Do I have to drop them all again?"
- **Emotions:** before: low hopes ("probably have to start over"). During: anxious hunting. After: pleased if it
  says "8 of 19 have text, go on".
- **Expectations:** From Home, 1-2 clicks. A button that says resume or go on, next to how much is done.
- **Success:** `Paused · 8 of 19 have text` and one click, then it goes on from 9.
- **Friction and fears:** Home → agent → DNA → scroll (B6, B7). The word is `Continue`, which they've also seen at the gate
  meaning "I've decided" (B11). Fear: "Continue might re-do everything."
- **Product insight:** the paused state must be as findable as the running one. The word for "go on after a
  Stop" should make clear it keeps what's done, and should differ from the gate's word. Roadmap F3.

### 5. Stop because they dropped the wrong folder (8 / 7)

- **Moment:** Seconds after the drop. They see the name or the file count and realise "that's my Downloads".
- **Trigger:** The number of files, or a name that's wrong.
- **Thoughts:** "No no no, stop, that's my whole Downloads." "Is it sending these anywhere?"
- **Emotions:** a spike of panic, then relief when it stops, then embarrassment.
- **Expectations:** A Stop where the count is, now, with one click. Proof that nothing left the Mac (`on this Mac` helps).
- **Success:** `Stopping…` → stopped, and a clear way to drop the right folder.
- **Friction and fears:** Stop is in the closed panel (B1); the user may quit the app instead (behavior "quit to stop").
  Fear for privacy: "is it reading my private files?"
- **Product insight:** Stop must be visible at the moment of the plan line, so it belongs where the plan line is.
  What happens to the agent made from the wrong folder is out of scope here (Q3).

### 6. Find which file is being worked on (7 / 7)

- **Moment:** Mid-run, mixed folder, at a desk.
- **Trigger:** `5 of 19` means nothing. "Has it reached the board meeting recording yet?"
- **Thoughts:** "Which one is it on? How long for the big one?"
- **Emotions:** curiosity, a mild need for control.
- **Expectations:** The current file's name and its own time left, at a glance.
- **Success:** "Transcribing board-meeting.m4a · about 12 min left."
- **Friction and fears:** `/new` never names the file (B3). The agent page does, in its row, but deep (B7).
- **Product insight:** the file name belongs on the main line while transcribing, not only in a row. F2.

### 7. Stop by mistake (6 / 5)

- **Moment:** At the end of a long day, tired. They mean to click something near the line.
- **Trigger:** A stray click, or a double click on `Continue` right after it was `Stop`.
- **Thoughts:** "Wait, did I just stop it? Did I lose 30 minutes?"
- **Emotions:** a jolt of fear, then relief if one click brings it back with nothing lost.
- **Expectations:** Undo, or the go-on button right there, and an honest count of what's kept.
- **Success:** `Paused · 12 of 19 have text`, one click, and it goes on.
- **Friction and fears:** the file being transcribed starts again from zero *(assumption, W1)*, and nobody said so.
  A double click is mostly safe: during `Stopping…` there is no button.
- **Product insight:** Stop doesn't need a confirm, but it should say what it keeps. Losing the current file's
  progress should be either avoided or said. F3.

## Key insights

1. **The place is the problem, not the states.** Almost every state shows by itself. It shows behind a closed panel
   or a second tab, below the fold. Fix the place first (F1).
2. **The best words are hidden.** The plan line and the row `Transcribing · about 17 min left` with its bar already
   answer the main questions. Move them where people look; don't invent new ones.
3. **The `/new` handle only speaks at the gate.** That's why the scanned PDF is the easiest flow to find and the
   audio file is the hardest, even though the audio file takes longest.
4. **One long file looks frozen.** Counts by file don't move for a single long file. Movement has to come from inside the file.
5. **"Continue" carries two meanings.** That's a small word with a big doubt behind it: "will it start over?"
6. **The `/new` card has no way back.** It's tied to one page visit; the run outlives it.
7. **Two flows need ⌘R** (B9, B10). Both are rare, but they break trust when they hit.

## Watch out (low score, high harm)

- **W1. A Stop throws away the current file's progress** *(assumption: no partial save)*. With a 60-minute file,
  that's up to an hour lost silently. Say it, or keep the work.
- **W2. Paused while it's really running** (B10). The user presses Continue, and a second run may start, or be refused
  *(unknown: what the server does with a second POST while a run is going)*. That could mean double work on the Mac.
- **W3. Quitting to stop.** When Stop can't be found, people quit. The run comes back Paused (fine), but the
  lesson they learn is "quit to stop".
- **W4. A wrong-folder drop of private files.** Panic, if Stop isn't visible in the first seconds. `on this Mac` must stay on screen.
- **W5. Two notices.** G3 says one quiet notice. Any fix that adds a second banner, a toast or a badge for the same
  run breaks that (for Eraser).
- **W6. Two places for one run.** If the fix shows the run on both the card and a new strip, people won't know which one is true.

## Open questions

- **Q1.** Does closing the Mac app window (not quitting) keep the run going? The answer changes where "come back" lands.
- **Q2.** Does a Stop lose the progress inside the current media file (W1)? Can Parakeet keep part of a file?
- **Q3.** After a wrong-folder Stop, what happens to the agent already made from it? (Out of findability scope; flag for the plan.)
- **Q4.** Should a scanned PDF in a mixed folder be shown as "can't read" early on the card, or only at the gate,
  30+ minutes later? §2.2 says only text-ready files are talked about. The plan line already says `1 it can't read`.
- **Q5.** What does the server do with a second `POST /workflows/knowledge` while a run is going (W2)?
- **Q6.** Is "Continue" a decided word (the plan's open questions say "Paused waits for `Continue`"), or open to change
  for the after-Stop case only? Jony's call; I only report that it reads as two meanings.
- **Q7.** Where do first-time users look right after the drop: the field, the name, or the left edge? My guess is the
  field. Check with people in F5.
