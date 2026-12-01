# Firefly progress: how people watch a run, open the app to a waiting queue, Stop and Resume

Columbo (UX Detective), 2026-12-01. For Merlin (`Reports/firefly-progress-magic.md`) and Jony (`design/firefly-progress.md`).
Builds on `Reports/three-to-thrive-findability.md` (B1–B14, W1–W6, Q1–Q7) and the **Findability** section (F0–F10) of
`updates/2026-11-30 THREE-TO-THRIVE - OPEN/design-jony.md`. *(The brief points to the 2026-11-24 folder; the Findability
notes are in the 2026-11-30 one.)* I don't repeat those. Where they already answer something, I give a pointer.

## Summary

Findability put the run in one place: a line under the agent's name, with one button at its end. This round adds a
second signal: **the fireflies themselves show each file's progress.** There is one firefly per file on the `/new` field,
and the colour moves in steps as the file is transcribed.

The job people hire the fireflies for doesn't change: *"show me my material is in there, alive and taken care of,
without making me read."* (`Reports/fireflies-wander-behaviours.md`). Progress makes that job bigger. Now the field
also has to answer **"how far?"** and **"does anything need me?"** from the corner of the eye.

What I found:

1. **The fireflies get looked at first, the words get read second.** Right after a drop and at every glance, the eye
   goes to what moves and glows. On `/new` that is the field on the left. The run line and Stop are under the name,
   in the menu on the right. That gap is the biggest risk in this round (see Q-B).
2. **Colour alone can't carry the state.** The dots are 1.8 px (`creation-screen.js:687`). Hue is hard to tell apart on
   marks that small, even with normal colour vision. About 1 in 12 men can't tell the app's lime, amber and salmon apart
   anyway. Brightness, size and the words must carry every state, and colour only adds to them.
3. **The most dangerous mix-up is "stopped" read as "done".** After a Stop, Findability makes everything still (F2.3).
   A still field of bright dots looks finished. This mix-up does real harm: the user builds an agent from half their files
   and never knows.
4. **With many files, people read the cloud, not single flies.** With 40 or 3,000 files, nobody tracks one dot. They
   read "about half the cloud has turned". So the colour steps must add up to a clear whole.
5. **Nobody needs the separate run card any more.** Every job it did now has a home: the run line, its button, its
   problem rows, and the fireflies. Keeping the card would show the same run twice (W6).

## Scope

**In (MVP):** the `/new` field during a run (Knowledge, Instructions and Skills all use the same run); the agent page's
header (name, DNA logo and run line); Home's row state word only as far as it hands over to the run; one to 3,000
files; audio, video and scanned PDF; Stop, Stopping, Paused and Resume; quit and reopen; one file that fails (needs you).

**Out (and why):**
- The exact colours, steps, motion and timings: that's Merlin's job. I only say what people must be able to read.
- Screens, layout and the data shape: that's Jony's job.
- The gate's fix wording, Read with Claude, and transcript quality: already signed off in G1–G25 and Phase 8.
- Progress inside the agent's **DNA logo** on Home and the agent page: the logo is the agent's face, not a file list. I
  flag it as an open question (Q-E), not a behaviour to design for.
- Plain browser use: the Mac app is the target.

**How this was checked.** I read the field code (`creation-screen.js`), the `/new` markup (`new-agent.html`), the agent
page and Home markup, and the earlier reports named above. I compared with how Mac users already read progress
elsewhere (Finder copy and download progress on file icons, Safari's download list, and sync icons in iCloud Drive
and Dropbox). I also used published guidance on progress indicators (NN/g) and on colour (WCAG 1.4.1, colour-vision
research). I ran no person tests and didn't capture the screen. Guesses about where people look are marked *(assumption)*.

## Behaviour table

Scores from 1 to 10. When I wasn't sure, I chose the lower score. Sorted by likelihood + frequency.

| # | Behaviour | Likelihood | Frequency | Reason |
|---|---|---|---|---|
| 1 | **Glance at the fireflies mid-run: "still going? how far?"** | 10 | 10 | Runs take minutes to an hour; the field is the biggest, brightest thing on `/new`, so it's where a glance lands |
| 2 | **Come back after time away** (another app, another page, the lid closed for a minute) | 9 | 8 | Nobody watches a 20-minute run; coming back means asking "what changed while I was gone?" |
| 3 | **Read many files at once as one cloud** | 8 | 8 | Folders are the normal drop (the picker took folders only until F5); 20 to 300 files is common, so every glance is a whole-cloud glance |
| 4 | **Stop on purpose** (wrong folder, a call, a hot Mac, battery) | 8 | 7 | The same as Findability behaviour 5, plus freeing the Mac. What's new here is that the eyes are on the field when they decide |
| 5 | **First open with a queue waiting** (the app reopens and files are still untranscribed) | 8 | 7 | Laptops close and apps quit mid-run. The queue never restarts by itself (Findability §2.3), so every reopen during a long run lands here |
| 6 | **Resume after closing the app** | 8 | 7 | The act that follows behaviour 5; one hour of audio outlives a session |
| 7 | Notice it's done | 9 | 6 | Every run ends once, so it happens to everyone but only once per run; the moment Merlin wants to make magic |
| 8 | A file fails mid-run (needs you) | 7 | 5 | Scanned PDFs, silent videos, broken files; not in every run, but in many folders. Findability F2.1 adds `· 1 has no text` to the line early |
| 9 | Point at or hover one firefly to see which file it is | 6 | 5 | "Which one is my big interview?" Fireflies aren't controls (fireflies-wander W1), so people will try and get nothing *(assumption)* |
| 10 | Look at the agent's DNA logo (agent page, Home) for progress | 6 | 5 | The logo is fireflies too, so people may expect it to light up the same way *(assumption)* |
| 11 | Add more files while a run is going | 5 | 4 | "One more recording." New dim flies join; the "how far" picture jumps back |
| 12 | Stop by mistake | 6 | 5 | Covered in Findability deep dive 7 and F3; nothing new, except that a still field can hide that it was stopped (see W-B) |
| 13 | Wait with Reduce Motion on | 4 | 8 | Few users, but on every glance: they get no wander, so they need another sign of "alive" |
| 14 | Quit to stop | 3 | 2 | Less likely now that Stop is visible (W3); comes back Paused |

## Deep dives (behaviours 1–6)

### 1. Glance at the fireflies mid-run: "still going? how far?" (10 / 10)

- **Moment:** a weekday morning, MacBook at a desk. Ten minutes ago they dropped a folder with three long interviews.
  They're typing the agent's name, or answering an email in another window with `/new` still visible beside it.
- **Trigger:** a pause in their own work. A small light changing at the edge of their sight.
- **Thoughts:** "Is it still doing it?" · "Is that one nearly through?" · "Do I have time for coffee?"
- **Emotions:** before: mild worry left over from the drop. During: calm if something visibly shifted since last time.
  After: they let go and go back to their task. If nothing changed: "did it freeze?", the same worry Findability B4 found.
- **Expectations:** 0 clicks and under 2 s. The flies being worked on look different from the waiting ones. It should be
  clear that some have moved on since the last glance. The exact number is optional (that's what the line is for).
- **Success:** "Two of them have turned, the third is halfway, fine." They look away.
- **Friction and fears:**
  - Colour steps that are too close together: "Did that one change, or is it the same?" The field reads as frozen.
  - A transcribing fly that looks no different from a waiting one, so they can't tell which file is being worked on.
  - Busy motion (a pulse, a spin, a fast blink) on the active fly. The fireflies-wander research found that motion at
    the corner of the eye pulls hard. A busy fly turns a calm wait into an itch.
  - One 60-minute file: its colour may stay on one step for 10 to 15 minutes, and then it looks frozen again.
- **Product insight:** the active fly needs its own signal of "being worked on now" (a steady glow, a size or a halo, not
  only a hue). It also needs a sign of life that shows at least every 10 s even when its colour step doesn't change. That
  echoes Findability F2.3's breathing dot, now on the fly itself. NN/g's rule supports this: beyond 10 s, show how far,
  not just a loop. *Assumption:* most people can tell 4 or 5 brightness steps apart at a glance, not 8, so Merlin's
  4–6 colour steps is about the limit.

### 2. Come back after time away (9 / 8)

- **Moment:** after 15 minutes in Slack, or after pressing Create and landing on the agent page, or after Home and back.
- **Trigger:** "It must be done by now." Or the fan went quiet.
- **Thoughts:** "What happened while I was gone?" · "Is it still the same run, or did it start over?"
- **Emotions:** they expect to see progress. They feel let down if it looks the same as when they left, and alarmed if
  it looks reset (all dim).
- **Expectations:** the picture has visibly moved on and matches the line's numbers. No replay of everything that
  happened. No reload (Findability F4 covers the data).
- **Success:** "Oh, most of them are through." Said in one look.
- **Friction and fears:**
  - On arrival the field redraws from scratch: every fly is born dim, then lights in turn (today's `born` light-in, line
    580). That reads as **"it started over"**. Done and partly done flies must show their state at once on return.
  - The field (on `/new`) and the line (on both pages) disagree for a moment, so the user doesn't know which to trust (W6).
  - On the agent page there's no field. They glance at the DNA logo and see no progress there (behaviour 10, Q-E).
- **Product insight:** on return, show the current state straight away and save any magic for real changes. The words and
  the flies must come from one source, so they can never disagree.

### 3. Read many files at once as one cloud (8 / 8)

- **Moment:** a researcher drops a folder of 140 voice memos and PDFs. The field fills.
- **Trigger:** the same glance as behaviour 1, but there are too many dots to follow any one.
- **Thoughts:** "About a third done?" · "Is anything red in there?"
- **Emotions:** they're overwhelmed for a second, then calm if the whole cloud reads as one picture.
- **Expectations:** the **share** of the cloud that has turned reads like a fill level. Problems stand out even among
  hundreds. They don't expect to find a named file in the cloud. For that they'd read the line, which names the current
  file (F2.1).
- **Success:** "Half the cloud is bright, nothing's wrong." Then later: "Almost all."
- **Friction and fears:**
  - The flies wander the whole field, so done and waiting ones are mixed evenly. A 30 % change in a scattered cloud is hard
    to see *(assumption)*. Many small changes spread evenly read as "shimmer", not as progress.
  - Only one or two files are transcribed at a time. With 140 files, the cloud changes very slowly. The active fly is one
    dot in 140, easy to lose.
  - Past `FIELD_CAP` (3,000) flies aren't drawn, so the drawn cloud can never show 100 %. If only drawn flies change,
    the picture lies.
  - Problem flies coloured amber or salmon, lost among lime ones, for a colour-blind user (W-A).
- **Product insight:** many files need a clear summary shown by the whole cloud (how many have turned) and, in words,
  in the line. A needs-you fly must stand out by more than hue, even at 3,000 flies. Where a fly is placed and how it
  wanders may matter as much as its colour; that's for Merlin and Jony.

### 4. Stop on purpose (8 / 7)

- **Moment:** (a) seconds after a drop, they see far too many flies: "that's my whole Downloads". (b) 30 minutes in, a
  video call is starting and the fan is loud. (c) The battery reads 15 %.
- **Trigger:** the field itself: too many flies (a), or the Mac itself (b, c).
- **Thoughts:** (a) "Stop, stop, stop. Is it reading my private stuff?" (b) "Pause this, I'll go on later. Do I lose what's done?"
- **Emotions:** (a) a spike of panic, then relief. (b) slight irritation, then trust if the pause is clearly safe.
- **Expectations:** Stop sits right where they're looking, takes one click, and the result shows at once (`Stopping…`,
  then still). For (b): proof that the finished files stay finished.
- **Success:** the active fly stops changing right away. The finished flies stay finished, and the waiting ones stay
  waiting. The line says `Paused · 5 of 19 have text` (F2.1).
- **Friction and fears:**
  - **Their eyes are on the field, and Stop is in the menu under the name** (on `/new`, the field is the left part of the
    window and the menu is 380 px on the right). In case (a), the panic moment, they look for Stop near what alarmed them
    *(assumption, strongest one in this report; see Q-B)*.
  - After Stop, the fly that was cut off drops back (it "starts over", W1). If it falls back silently, they think Stop broke something.
  - The field goes still and looks the same as "done" (W-B).
- **Product insight:** Stop must be found from where the eyes are when the decision is made, and that is the field.
  Paused needs a look of its own that doesn't need motion and can't be mistaken for done.

### 5. First open with a queue waiting (8 / 7)

- **Moment:** the next morning, coffee in hand. Last night they closed the lid or quit mid-run. The app opens on Home (or
  they click the agent, whose row says `Paused`, F1.3) and reach the field or the agent page.
- **Trigger:** "Let's finish that agent." Or they simply opened the app for something else and see it.
- **Thoughts:** "Did it carry on overnight?" · "Did it keep what it did?" · "Why isn't it moving, is it broken?"
- **Emotions:** they expect little ("probably have to start over"). They feel pleasant surprise if the done ones are
  clearly done. If the field is dim and still, they're confused.
- **Expectations:** they see at once which files are done and which are waiting. The app doesn't silently start
  (battery, Findability §2.3), and it's obvious that it's **waiting for them**, not stuck.
- **Success:** "12 done, 7 to go, and Resume is right there." It reads as kept, not lost.
- **Friction and fears:**
  - Paused and waiting flies look the same, so they can't see that the app is waiting for *them*.
  - The field animates every fly in from dim (the light-in), which reads as "starting again".
  - A big welcome effect on the waiting queue. It's tempting as magic, but it can read as "it's running now".
- **Product insight:** this is the first-open moment Merlin is asked to make magic. The evidence says its magic must be
  **recognition**: done flies are there at once, still bright, as if they waited. It shouldn't be motion that looks like
  work. The magic is that nothing was lost.

### 6. Resume after closing the app (8 / 7)

- **Moment:** straight after behaviour 5.
- **Trigger:** they've seen what's left and want it finished.
- **Thoughts:** "Will it redo the ones that are done?" · "Where's the button?"
- **Emotions:** a little doubt, then relief when the next fly starts changing within a second or two.
- **Expectations:** one click, in the same spot where Stop was (Findability F3). The flies then answer at once: the next
  waiting fly becomes the active one. Done flies don't flicker or restart.
- **Success:** the line says Transcribing again, and one fly visibly comes alive. "It kept going from where it was."
- **Friction and fears:** Resume is only in the menu while they look at the field (same as behaviour 4). The done flies
  light up again, which reads as redoing them. Nothing visible happens for several seconds while the model loads
  *(assumption: Parakeet start-up can take seconds)*. A double click, which is harmless thanks to F8 note 10, but the
  user doesn't know that.
- **Product insight:** the first sign after Resume should be on the next fly and in the line within about 1 s, even if
  the model is still warming up (it can show "about to start", but it must show something).

## Watch out (low score or rare, high harm)

- **W-A. Colour-blind users.** About 8 % of men and 0.5 % of women have a colour-vision deficiency, mostly red-green.
  For them the app's own colours (lime `--fly` 216,242,106, amber `#E8C872`, salmon `#F2A08C`) all fall close
  together into one yellow-olive range. A ramp of hues for progress, plus amber or salmon for a problem, would be
  **unreadable** to them. On 1.8 px dots, hue is hard for everyone. WCAG 1.4.1 (Level A): colour may not be the only way
  to tell a state. *What people must still read without colour:* waiting vs. active vs. done vs. needs you vs. paused.
  That means the flies need brightness steps, size, a halo or a mark, and the line's words. Check: a greyscale screenshot
  of the field mid-run must still show all five.
- **W-B. "Stopped" read as "done".** After a Stop, nothing moves (F2.3) and most flies may be bright. A user who glances
  over, sees a still and bright cloud, and presses Create gets an agent built from half their files, and nobody tells
  them. A fly that stopped at the last colour step before done is the worst case. *What must hold:* done looks different
  in kind (the "final firefly"), not just one step further. Paused flies keep a visible "not finished" look with no
  motion. And the line says `Paused` (F2.1).
- **W-C. A dropped-back fly after Stop.** The cut-off file starts over (W1). If its fly silently falls back to dim, it
  looks like Stop destroyed work. Its look and the line's `… starts over` must agree.
- **W-D. Fireflies that look like controls.** Behaviour 9: people will point at a fly to find a file. If it brightens
  under the pointer, they'll think it's a button (fireflies-wander W1). If it does nothing, that's fine. The file names
  live in the line and in RAG files.
- **W-E. A field that lies past 3,000 files.** Flies that aren't drawn can't change, so the drawn cloud must stand in
  for the whole share, or the words must carry it.
- **W-F. Reduced Motion.** With no wander and no breathing, the "alive" sign has to come from state changes (as F2.3's
  switch every 2 s). A frozen field for these users reads as hung.
- **W-G. Magic that looks like work.** A celebration when everything is done is welcome. But a burst on first open, or
  on Resume, before any real work happens, says "running" when it isn't.

## Open questions, answered with evidence

### Q-A. What must the user read at a glance?

In order of how often it is asked:

| Read | What they ask | What must carry it | Evidence |
|---|---|---|---|
| **Alive** | "Is it still going?" | Something visibly changes at least every 10 s on the fly being worked on; nothing busy | Fireflies-wander: a still field reads as "hung"; Findability B4 (frozen for up to 60 s); NN/g: beyond 10 s, show how far |
| **Transcribing, and how far** | "Which one, and roughly how far?" | Which fly is active (it looks different from waiting ones, not by hue alone); how far it is in coarse steps (about a quarter, half, almost); the exact time is in the line | NN/g percent-done for waits over 10 s; Finder shows a coarse fill on the file's own icon while copying, with the exact number in the window |
| **Waiting** | "Has it started on this yet?" | The quietest look; clearly "not started", never "broken" | Behaviour 5: waiting has to look different from stuck |
| **Done** | "Is it finished?" | Unmistakable and different in kind from every in-progress step (the final firefly); for the run, the line's `Done · 18 files` | W-B; iCloud Drive and Dropbox use a different *shape* for synced, not a deeper shade of "syncing" |
| **Needs you** | "Does anything need me?" | The one look allowed to draw the eye; it stands out by shape or glow and words, not by hue | WCAG 1.4.1; W-A; the line already adds `· 1 has no text` early (F2.1) |
| **Paused** | "Did it stop, or finish?" | Not moving and not done; the line says `Paused` with `Resume` | W-B |

They don't need, at a glance: the percent as a number, the file names in the field, or each fly's time left. Those are
read, not glanced at, and the line already holds them.

### Q-B. Where do they look first for Stop and Resume?

**At the end of the progress they're watching, on the right side.** That's how Mac users learned it: Finder's copy
window puts the stop (x) at the right end of the bar, and Safari's download list puts the stop (x) to the right of each
bar and swaps it for a resume arrow in the same spot. Findability F3 already follows this on the line: one button,
pinned top-right, Stop and Resume in the same spot.

**What's new this round:** once the fireflies show progress, they *are* the progress the eye watches, and on `/new` they
sit on the left field. The line and its button are under the name, in the 380 px menu on the right. So in the moments that
matter most (behaviour 4a, panic after a wrong drop; behaviour 6, resume after reopen), people will look **near the
fireflies first** and won't find Stop there *(assumption, based on proximity: people expect a control next to the
thing it acts on)*. On the agent page there is no field, so the line under the name is still where they look. That holds.

What this means for Jony (a research finding, not a design): the run's words and its one button must read as *belonging
to* the fireflies on `/new`. Either they're close together, or the link between them is obvious at a glance. Person
test: after a drop, "stop it now". Measure the time to the click and where the pointer goes first.

### Q-C. Does anyone still need the separate run card on the new-project page?

**No.** Every job the card did now has a home, and keeping it would show the run twice:

| What the card did | Where it lives now |
|---|---|
| The plan line (`19 files · 12 to transcribe, about 8 min · on this Mac`) | The run line under the name (F1.1, F2.1) |
| Stop / Resume / Continue | The one pinned button at the line's end (F3) |
| The problem rows at the gate | `ul.rows` right under the line (F1.1) |
| Per-file progress | The fireflies (this round); per-file words stay in RAG files on the agent page |

Who might still want it: a person who wants a named list of every file's progress during the run. No behaviour above
shows that need with a score of 7 or more; the closest is behaviour 9 (6 / 5), which wants *one* name. That's answered by
the line naming the current file. The card's known costs remain: hidden in a closed panel (B1), pushed out of view (B5a),
no way back (B8), and two places for one run (W6). Note for Jony: the code still mounts the card into `#sketcher-log`
(`new-agent.html:439`), because Findability F1.1 isn't built yet. The spec should say the card is removed, not moved twice.

### Still open (for Merlin and Jony; I can't answer these from evidence)

- **Q-D.** Can 4–6 colour steps be told apart on a 1.8 px dot, in a cloud that wanders, at a glance? It needs a headless
  screenshot check at real size, in colour and greyscale. If not, steps may need size or glow, not hue.
- **Q-E.** Should the agent's DNA logo (agent page, Home) show run progress? People may look there (behaviour 10). But the
  logo is the agent's face, and the Home row already has a state word (F1.3). My lean: no. One place for the run.
- **Q-F.** Where does the active fly sit in a wandering cloud of 140? Can it be found in 2 s? *(Person test.)*
- **Q-G.** What does the cut-off fly look like after Stop: back to waiting, or a distinct "starts over"? (W-C)
- **Q-H.** How long does Resume take to show the first change (model warm-up)? It sets whether behaviour 6 needs an
  "about to start" look.

## Top behaviours (for Merlin and Jony)

1. Glance at the fireflies mid-run (10 / 10): alive + which one + roughly how far, with 0 clicks.
2. Come back after time away (9 / 8): show the current state at once, with no light-in replay.
3. Read many files at once (8 / 8): the whole cloud reads as a share done; needs-you stands out at 3,000.
4. Stop on purpose (8 / 7): found from the field; Paused can't look done.
5. First open with a queue waiting (8 / 7): the magic is recognition (nothing lost), not motion.
6. Resume after closing the app (8 / 7): one click in the same spot, and a visible answer within about 1 s.

## Sources

- `Reports/three-to-thrive-findability.md`, `Reports/fireflies-wander-behaviours.md`
- `updates/2026-11-30 THREE-TO-THRIVE - OPEN/design-jony.md` → Findability F0–F10
- `src/server/public/creation-screen.js` (lines 1–11, 30, 580, 687), `src/server/public/new-agent.html` (lines 247–286, 439)
- [NN/g: Progress indicators](https://nngroup.com/articles/progress-indicators): looped animation for 2–10 s, percent-done beyond 10 s
- [W3C: Understanding SC 1.4.1 Use of Color](https://w3.org/WAI/WCAG22/Understanding/use-of-color.html)
- [Section508.gov: Making color usage accessible](https://www.section508.gov/create/making-color-usage-accessible/): about 1 in 12 men, 1 in 200 women
- [Frontiers in Psychology 2016: colour discrimination in CVD](https://frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2016.00429/text)
- [Ask Dave Taylor: stop and resume a Safari download](https://www.askdavetaylor.com/how_to_resume_interrupted_download_apple_safari_firefox/): the (x) right of the bar becomes a resume arrow in the same place
- [MacWhisper: batch transcription](https://macwhisper.helpscoutdocs.com/article/19-batch-transcription) (no per-file progress described)
